import crypto from "node:crypto";
import { Router, type NextFunction, type Request, type Response } from "express";
import { z } from "zod";
import type { BackendEnvConfig } from "../../config/env.ts";
import type { AuthDataStore } from "../../db/store.ts";
import type { CompanyWebsiteRecord, StorefrontCustomerRecord } from "../../db/contracts/storefront.ts";
import type { CompanyRecord, PartnerApiKeyRecord } from "../../db/contracts/workspace.ts";
import type { EmailDeliveryAdapter } from "../auth/emailDelivery.ts";
import { hashPassword, verifyPassword } from "../../security/passwordHash.ts";
import { PartnerApiError, PartnerOfferService } from "../partner/partnerOfferService.ts";
import {
  applyProfitMarginToRateCard,
  applyProfitMarginToTotal,
  applyProfitPercentToPrice,
  buildWhatsappBookingUrl,
  computeStorefrontQuoteBreakdown,
  shouldApplyProfitMargin,
} from "./storefrontPricing.ts";

interface StorefrontRequest extends Request {
  website?: CompanyWebsiteRecord;
  company?: CompanyRecord;
  storefrontCustomer?: StorefrontCustomerRecord | null;
}

const SESSION_COOKIE_PREFIX = "revix_sf_";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

function hashSessionToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

function makeCookieName(slug: string): string {
  return `${SESSION_COOKIE_PREFIX}${slug.replace(/[^a-z0-9]/g, "_")}`;
}

function buildWebsitePartnerKey(company: CompanyRecord, website: CompanyWebsiteRecord): PartnerApiKeyRecord {
  return {
    id: `website:${website.id}`,
    companyId: company.id,
    partnerName: `${company.name} Website`,
    partnerWebsiteUrl: website.customDomain ? `https://${website.customDomain}` : `/site/${website.siteSlug}`,
    partnerEmail: website.supportEmail || company.email || null,
    environment: "production",
    keyPrefix: "web",
    keyHash: "internal-website",
    scopes: ["read", "book", "cancel"],
    status: "active",
    lastUsedAt: null,
    requestCount: 0,
    createdByUserId: null,
    createdAt: website.createdAt,
    updatedAt: website.updatedAt,
  };
}

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional().nullable(),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(128),
});

const quoteSchema = z.object({
  pickup_location: z.string().trim().min(1),
  return_location: z.string().trim().optional(),
  pickup_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  return_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  pickup_time: z.string().optional(),
  return_time: z.string().optional(),
  driver_age: z.number().int().min(18).max(120).default(25),
  vehicle_id: z.string().trim().min(1),
  selected_extras: z
    .array(z.object({ id: z.string().min(1), quantity: z.number().int().min(1).max(20) }))
    .optional(),
});

const createBookingSchema = quoteSchema.extend({
  expected_total: z.number().nonnegative(),
  currency: z.string().trim().min(3).max(6),
  notes: z.string().max(1000).optional(),
  customer: z.object({
    first_name: z.string().trim().min(1).max(80),
    last_name: z.string().trim().min(1).max(80),
    email: z.string().trim().email().max(160),
    phone: z.string().trim().min(5).max(40),
    country_of_residence: z.string().trim().min(2).max(80).default("SA"),
    flight_number: z.string().trim().max(40).optional(),
  }),
});

const lookupSchema = z.object({
  reference: z.string().trim().min(3).max(64),
  email: z.string().trim().email().max(160),
});

const contactSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional(),
  subject: z.string().trim().min(2).max(160).optional(),
  message: z.string().trim().min(5).max(2000),
});

function sendError(res: Response, err: unknown) {
  if (err instanceof PartnerApiError) {
    res.status(err.status).json({
      ok: false,
      error: { code: err.code, message: err.message, ...(err.details ? { details: err.details } : {}) },
    });
    return;
  }
  console.error("[StorebackAPI] unexpected error:", err);
  res.status(500).json({ ok: false, error: { code: "INTERNAL_SERVER_ERROR", message: "Temporary server error." } });
}

class ShortTtlCache<T> {
  private map = new Map<string, { value: T; expiresAt: number }>();
  private readonly ttlMs: number;
  constructor(ttlMs: number) {
    this.ttlMs = ttlMs;
  }
  get(key: string): T | undefined {
    const hit = this.map.get(key);
    if (!hit) return undefined;
    if (Date.now() > hit.expiresAt) {
      this.map.delete(key);
      return undefined;
    }
    return hit.value;
  }
  set(key: string, value: T): void {
    if (this.map.size > 500) this.map.clear();
    this.map.set(key, { value, expiresAt: Date.now() + this.ttlMs });
  }
}

export function createStorefrontRouter(options: {
  store: AuthDataStore;
  env: BackendEnvConfig;
  emailAdapter?: EmailDeliveryAdapter;
}): Router {
  const { store, env, emailAdapter } = options;
  const router = Router();
  const offerService = new PartnerOfferService(store, emailAdapter);
  const websiteCache = new ShortTtlCache<{ website: CompanyWebsiteRecord; company: CompanyRecord }>(15_000);
  const locationsCache = new ShortTtlCache<unknown[]>(30_000);
  const offersCache = new ShortTtlCache<unknown>(20_000);

  const loadWebsite = async (req: StorefrontRequest, res: Response, next: NextFunction) => {
    try {
      const slug = String(req.params.siteSlug || "").trim().toLowerCase();
      if (!slug) {
        res.status(404).json({ ok: false, error: { code: "WEBSITE_NOT_FOUND", message: "Website not found." } });
        return;
      }
      const cached = websiteCache.get(slug);
      if (cached) {
        req.website = cached.website;
        req.company = cached.company;
      } else {
        const website = await store.findEnabledWebsiteBySlug(slug);
        if (!website) {
          res.status(404).json({ ok: false, error: { code: "WEBSITE_NOT_FOUND", message: "Website not found or disabled." } });
          return;
        }
        const company = await store.findCompanyById(website.companyId);
        if (!company || company.operatingMode === "local_partner") {
          res.status(404).json({ ok: false, error: { code: "WEBSITE_NOT_FOUND", message: "Website not found." } });
          return;
        }
        websiteCache.set(slug, { website, company });
        req.website = website;
        req.company = company;
      }

      const activeWebsite = req.website!;
      const rawToken = req.cookies?.[makeCookieName(activeWebsite.siteSlug)] as string | undefined;
      if (rawToken) {
        const session = await store.findActiveStorefrontCustomerSessionByTokenHash(hashSessionToken(rawToken), new Date());
        if (session && session.websiteId === activeWebsite.id) {
          const customer = await store.findStorefrontCustomerById(activeWebsite.id, session.customerId);
          req.storefrontCustomer = customer && customer.status === "active" ? customer : null;
        }
      }
      next();
    } catch (err) {
      next(err);
    }
  };

  function getScopeOptions(req: StorefrontRequest) {
    return {
      includeNetwork: req.company!.operatingMode === "network_main" && Boolean(req.website!.includeLocalPartners),
    };
  }

  function toPublicCustomer(c: StorefrontCustomerRecord) {
    return { id: c.id, fullName: c.fullName, email: c.email, phone: c.phone, createdAt: c.createdAt };
  }

  function setCustomerCookie(res: Response, slug: string, rawToken: string) {
    res.cookie(makeCookieName(slug), rawToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: env.nodeEnv === "production",
      path: "/api/v1/storefront",
      maxAge: SESSION_TTL_MS,
    });
  }

  // Config & Brand Identity
  router.get("/:siteSlug/config", loadWebsite, async (req: StorefrontRequest, res) => {
    const website = req.website!;
    const company = req.company!;
    res.status(200).json({
      ok: true,
      data: {
        siteSlug: website.siteSlug,
        defaultLocale: website.defaultLocale,
        includeLocalPartners: website.includeLocalPartners,
        hero: {
          titleAr: website.heroTitleAr,
          titleEn: website.heroTitleEn,
          subtitleAr: website.heroSubtitleAr,
          subtitleEn: website.heroSubtitleEn,
          backgroundUrl: website.heroBackgroundUrl,
        },
        brand: {
          name: company.name,
          legalName: company.legalName,
          logoUrl: company.logoUrl,
          brandColor: company.brandColor || "#14532D",
          phone: website.whatsappPhone || company.phone,
          whatsappPhone: website.whatsappPhone || company.phone,
          email: website.supportEmail || company.email,
          address: company.address,
          city: company.city,
          countryCode: company.countryCode,
          baseCurrency: company.baseCurrency,
          operatingMode: company.operatingMode,
          socials: {
            instagram: website.socialInstagram,
            facebook: website.socialFacebook,
            x: website.socialX,
          },
        },
      },
    });
  });

  // Locations (strictly company-scoped)
  router.get("/:siteSlug/locations", loadWebsite, async (req: StorefrontRequest, res) => {
    try {
      const cacheKey = `${req.website!.id}:${req.website!.includeLocalPartners ? "1" : "0"}`;
      const hit = locationsCache.get(cacheKey);
      if (hit) {
        res.status(200).json({ ok: true, data: hit });
        return;
      }
      const locations = await offerService.getLocations(req.company!, getScopeOptions(req));
      const payload = locations.map((loc) => ({
        id: loc.id,
        code: loc.code,
        name: loc.name,
        nameAr: loc.nameAr,
        city: loc.city,
        country: loc.country,
        currency: loc.currency,
        type: loc.type,
        category: loc.category,
        companyName: loc.companyName,
      }));
      locationsCache.set(cacheKey, payload);
      res.status(200).json({ ok: true, data: payload });
    } catch (err) {
      sendError(res, err);
    }
  });

  // Catalog (strictly company-scoped + profit margin applied)
  router.get("/:siteSlug/catalog", loadWebsite, async (req: StorefrontRequest, res) => {
    try {
      const website = req.website!;
      const result = await offerService.getCatalog(
        req.company!,
        {
          limit: Math.min(50, Number(req.query.limit || 24)),
          cursor: req.query.cursor ? String(req.query.cursor) : undefined,
          category: req.query.category ? String(req.query.category) : undefined,
          transmission: req.query.transmission ? String(req.query.transmission) : undefined,
        },
        getScopeOptions(req),
      );
      const data = result.data.map((item) => {
        const isLocalPartner =
          Boolean(item.companyName) &&
          item.companyName.trim().toLowerCase() !== req.company!.name.trim().toLowerCase();
        const applyMargin = shouldApplyProfitMargin(website, isLocalPartner);
        return {
          ...item,
          pricing: {
            ...item.pricing,
            rates: applyMargin
              ? applyProfitMarginToRateCard(item.pricing.rates, website.profitMarginType, website.profitMarginValue)
              : item.pricing.rates,
          },
        };
      });
      res.status(200).json({ ok: true, data: { ...result, data } });
    } catch (err) {
      sendError(res, err);
    }
  });

  // Active extras
  router.get("/:siteSlug/extras", loadWebsite, async (req: StorefrontRequest, res) => {
    try {
      const extras = await store.listStorefrontExtras(req.website!.id, { activeOnly: true });
      res.status(200).json({
        ok: true,
        data: extras.map((e) => ({
          id: e.id,
          nameAr: e.nameAr,
          nameEn: e.nameEn,
          descriptionAr: e.descriptionAr,
          descriptionEn: e.descriptionEn,
          pricingType: e.pricingType,
          price: e.price,
          maxQuantity: e.maxQuantity,
        })),
      });
    } catch (err) {
      sendError(res, err);
    }
  });

  // Availability search (strictly company-scoped + profit margin + extras)
  router.get("/:siteSlug/offers", loadWebsite, async (req: StorefrontRequest, res) => {
    try {
      const website = req.website!;
      const offersCacheKey = JSON.stringify({
        wid: website.id,
        p: String(req.query.pickup_location || "").toUpperCase(),
        r: String(req.query.return_location || "").toUpperCase(),
        pd: String(req.query.pickup_date || ""),
        rd: String(req.query.return_date || ""),
        pt: String(req.query.pickup_time || ""),
        rt: String(req.query.return_time || ""),
        age: Number(req.query.driver_age || 25),
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Math.min(50, Number(req.query.limit)) : 24,
        cat: String(req.query.category || ""),
        tr: String(req.query.transmission || ""),
      });
      const cachedOffers = offersCache.get(offersCacheKey);
      if (cachedOffers) {
        res.status(200).json({ ok: true, data: cachedOffers });
        return;
      }
      const [result, extras] = await Promise.all([
        offerService.searchAvailability(
          req.company!,
          {
            pickup_location: String(req.query.pickup_location || ""),
            return_location: req.query.return_location ? String(req.query.return_location) : undefined,
            pickup_date: String(req.query.pickup_date || ""),
            return_date: String(req.query.return_date || ""),
            pickup_time: req.query.pickup_time ? String(req.query.pickup_time) : undefined,
            return_time: req.query.return_time ? String(req.query.return_time) : undefined,
            driver_age: Number(req.query.driver_age || 25),
            page: req.query.page ? Number(req.query.page) : 1,
            limit: req.query.limit ? Math.min(50, Number(req.query.limit)) : 24,
            category: req.query.category ? String(req.query.category) : undefined,
            transmission: req.query.transmission ? String(req.query.transmission) : undefined,
          },
          getScopeOptions(req),
        ),
        store.listStorefrontExtras(website.id, { activeOnly: true }),
      ]);

      const availableExtras = extras.map((e) => ({
        id: e.id,
        nameAr: e.nameAr,
        nameEn: e.nameEn,
        descriptionAr: e.descriptionAr,
        descriptionEn: e.descriptionEn,
        pricingType: e.pricingType,
        price: e.price,
        maxQuantity: e.maxQuantity,
      }));

      const data = result.data.map((item) => {
        const isLocalPartner =
          Boolean(item.companyName) &&
          item.companyName.trim().toLowerCase() !== req.company!.name.trim().toLowerCase();
        const applyMargin = shouldApplyProfitMargin(website, isLocalPartner);
        const margin = applyProfitMarginToTotal(
          item.pricing.dailyRate,
          item.pricing.durationDays,
          applyMargin ? website.profitMarginType : "none",
          applyMargin ? website.profitMarginValue : 0,
        );
        const offerExtras = availableExtras.map((e) => ({
          ...e,
          price: applyProfitPercentToPrice(
            e.price,
            website.profitMarginType,
            website.profitMarginValue,
            applyMargin,
          ),
        }));
        return {
          ...item,
          pricing: {
            currency: item.pricing.currency,
            durationDays: item.pricing.durationDays,
            dailyRate: margin.effectiveDailyRate,
            totalPrice: margin.vehicleOnlyTotal,
          },
          availableExtras: offerExtras,
        };
      });

      const responsePayload = { ...result, data };
      offersCache.set(offersCacheKey, responsePayload);
      res.status(200).json({ ok: true, data: responsePayload });
    } catch (err) {
      sendError(res, err);
    }
  });

  // Authoritative quote
  router.post("/:siteSlug/quote", loadWebsite, async (req: StorefrontRequest, res) => {
    try {
      const parsed = quoteSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
        return;
      }
      const website = req.website!;
      const [baseQuote, catalogExtras, offersData] = await Promise.all([
        offerService.quoteOffer(req.company!, parsed.data, getScopeOptions(req)),
        store.listStorefrontExtras(website.id, { activeOnly: true }),
        offerService.buildOffers(req.company!, getScopeOptions(req)),
      ]);
      const matchedOffer = offersData.offers.find((o) => o.vehicleId === baseQuote.vehicleId);
      const breakdown = computeStorefrontQuoteBreakdown({
        baseDailyRate: baseQuote.pricing.dailyRate,
        durationDays: baseQuote.durationDays,
        website,
        isLocalPartner: matchedOffer ? matchedOffer.ownerCompanyId !== req.company!.id : false,
        selectedExtras: parsed.data.selected_extras,
        catalogExtras,
      });

      res.status(200).json({
        ok: true,
        data: {
          vehicleId: baseQuote.vehicleId,
          durationDays: breakdown.durationDays,
          selectedExtras: breakdown.selectedExtras,
          pricing: {
            currency: baseQuote.pricing.currency,
            dailyRate: breakdown.dailyRate,
            vehicleOnlyTotal: breakdown.vehicleOnlyTotal,
            paidExtrasTotal: breakdown.paidExtrasTotal,
            totalPrice: breakdown.grandTotal,
            grandTotal: breakdown.grandTotal,
          },
          securityDeposit: baseQuote.securityDeposit,
        },
      });
    } catch (err) {
      sendError(res, err);
    }
  });

  // Terms
  router.get("/:siteSlug/terms", loadWebsite, async (req: StorefrontRequest, res) => {
    const company = req.company!;
    res.status(200).json({ ok: true, data: { termsAr: company.contractTermsAr ?? null, termsEn: company.contractTermsEn ?? null } });
  });

  // Customer Auth (isolated per website)
  router.post("/:siteSlug/auth/register", loadWebsite, async (req: StorefrontRequest, res) => {
    try {
      const parsed = registerSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
        return;
      }
      const website = req.website!;
      if (await store.findStorefrontCustomerByEmail(website.id, parsed.data.email)) {
        res.status(409).json({ ok: false, error: { code: "EMAIL_EXISTS", message: "Email already exists on this website." } });
        return;
      }
      const customer = await store.createStorefrontCustomer({
        websiteId: website.id,
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone ?? null,
        passwordHash: await hashPassword(parsed.data.password),
      });
      const rawToken = crypto.randomBytes(32).toString("base64url");
      await store.createStorefrontCustomerSession({
        customerId: customer.id,
        websiteId: website.id,
        tokenHash: hashSessionToken(rawToken),
        expiresAt: new Date(Date.now() + SESSION_TTL_MS),
      });
      setCustomerCookie(res, website.siteSlug, rawToken);
      res.status(201).json({ ok: true, data: { customer: toPublicCustomer(customer) } });
    } catch (err) {
      sendError(res, err);
    }
  });

  router.post("/:siteSlug/auth/login", loadWebsite, async (req: StorefrontRequest, res) => {
    try {
      const parsed = loginSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
        return;
      }
      const website = req.website!;
      const customer = await store.findStorefrontCustomerByEmail(website.id, parsed.data.email);
      if (!customer || customer.status !== "active" || !(await verifyPassword(parsed.data.password, customer.passwordHash))) {
        res.status(401).json({ ok: false, error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password." } });
        return;
      }
      const rawToken = crypto.randomBytes(32).toString("base64url");
      await store.createStorefrontCustomerSession({
        customerId: customer.id,
        websiteId: website.id,
        tokenHash: hashSessionToken(rawToken),
        expiresAt: new Date(Date.now() + SESSION_TTL_MS),
      });
      setCustomerCookie(res, website.siteSlug, rawToken);
      res.status(200).json({ ok: true, data: { customer: toPublicCustomer(customer) } });
    } catch (err) {
      sendError(res, err);
    }
  });

  router.post("/:siteSlug/auth/logout", loadWebsite, async (req: StorefrontRequest, res) => {
    const website = req.website!;
    const cookieName = makeCookieName(website.siteSlug);
    const rawToken = req.cookies?.[cookieName] as string | undefined;
    if (rawToken) {
      await store.revokeStorefrontCustomerSessionByTokenHash(hashSessionToken(rawToken), new Date());
    }
    res.clearCookie(cookieName, { path: "/api/v1/storefront" });
    res.status(200).json({ ok: true });
  });

  router.get("/:siteSlug/auth/me", loadWebsite, async (req: StorefrontRequest, res) => {
    res.status(200).json({ ok: true, data: { customer: req.storefrontCustomer ? toPublicCustomer(req.storefrontCustomer) : null } });
  });

  // Bookings (strictly scoped, profit + extras verified server-side, saved to Revix sys reservations)
  router.post("/:siteSlug/bookings", loadWebsite, async (req: StorefrontRequest, res) => {
    try {
      const parsed = createBookingSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
        return;
      }
      const company = req.company!;
      const website = req.website!;
      const data = parsed.data;
      const scope = getScopeOptions(req);
      const partnerKey = buildWebsitePartnerKey(company, website);

      const { locations, offers } = await offerService.buildOffers(company, scope);
      const matchLocation = (raw: string) => {
        const q = raw.trim().toLowerCase();
        const parenCode = q.match(/\(([a-z]{3})\)/i)?.[1]?.toLowerCase() ?? "";
        return locations.find(
          (l) =>
            l.id.toLowerCase() === q ||
            l.code.toLowerCase() === q ||
            (parenCode !== "" && l.code.toLowerCase() === parenCode) ||
            l.city.toLowerCase() === q ||
            l.name.toLowerCase() === q ||
            l.nameAr.toLowerCase() === q,
        );
      };
      const pickupLoc = matchLocation(data.pickup_location);
      if (!pickupLoc) {
        throw new PartnerApiError(400, "INVALID_LOCATION", `Unknown pickup location: ${data.pickup_location}`);
      }
      const returnLoc = data.return_location ? (matchLocation(data.return_location) ?? pickupLoc) : pickupLoc;

      const offer = offers.find(
        (o) =>
          o.vehicleId === data.vehicle_id &&
          pickupLoc._branchRefs.some((ref) => ref.ownerCompanyId === o.ownerCompanyId && o.branchIds.has(ref.branchId)),
      );
      if (!offer) {
        throw new PartnerApiError(404, "VEHICLE_NOT_FOUND", "Vehicle offer not found at pickup location.");
      }

      const startMs = new Date(`${data.pickup_date}T00:00:00Z`).getTime();
      const endMs = new Date(`${data.return_date}T00:00:00Z`).getTime();
      if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) {
        throw new PartnerApiError(400, "INVALID_RENTAL_PERIOD", "return_date must be on or after pickup_date.");
      }
      const durationDays = Math.max(1, Math.ceil((endMs - startMs) / (1000 * 60 * 60 * 24)));
      const baseDailyRate =
        durationDays >= 8
          ? Number(offer.dailyRate8Plus || offer.dailyRate3to7 || offer.dailyRate1to2 || 0)
          : durationDays >= 3
            ? Number(offer.dailyRate3to7 || offer.dailyRate1to2 || 0)
            : Number(offer.dailyRate1to2 || offer.dailyRate3to7 || offer.dailyRate8Plus || 0);

      const catalogExtras = await store.listStorefrontExtras(website.id, { activeOnly: true });
      const breakdown = computeStorefrontQuoteBreakdown({
        baseDailyRate,
        durationDays,
        website,
        isLocalPartner: offer.ownerCompanyId !== company.id,
        selectedExtras: data.selected_extras,
        catalogExtras,
      });

      if (
        Math.abs(Number(data.expected_total) - breakdown.grandTotal) > 0.01 ||
        data.currency.trim().toUpperCase() !== offer.currency
      ) {
        throw new PartnerApiError(409, "PRICE_CHANGED", "The total price or currency changed.", {
          expectedTotal: breakdown.grandTotal,
          currency: offer.currency,
        });
      }

      const targetBranchRef =
        pickupLoc._branchRefs.find((ref) => ref.ownerCompanyId === offer.ownerCompanyId && offer.branchIds.has(ref.branchId)) ??
        pickupLoc._branchRefs[0]!;
      const returnBranchRef =
        returnLoc._branchRefs.find((ref) => ref.ownerCompanyId === offer.ownerCompanyId) ?? targetBranchRef;

      const fullName = `${data.customer.first_name.trim()} ${data.customer.last_name.trim()}`.trim();
      const existingCustomers = await store.listCustomers(offer.ownerCompanyId);
      let customer = existingCustomers.find(
        (c) =>
          c.phone.trim() === data.customer.phone.trim() ||
          (c.email && c.email.toLowerCase() === data.customer.email.trim().toLowerCase()),
      );
      if (!customer) {
        customer = await store.createCustomer({
          companyId: offer.ownerCompanyId,
          fullName,
          phone: data.customer.phone.trim(),
          email: data.customer.email.trim(),
          nationality: data.customer.country_of_residence.trim().toUpperCase(),
          notes: `Website booking via ${company.name} (/site/${website.siteSlug})`,
          source: "website",
          partnerKeyId: null,
          partnerName: partnerKey.partnerName,
        });
      }

      const externalId = `WEB-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
      const extrasSummary = breakdown.selectedExtras.map((e) => `${e.nameAr} x${e.quantity}`).join("، ");

      const isLocalPartnerBooking = offer.ownerCompanyId !== company.id;
      const localPartnerCompany = isLocalPartnerBooking
        ? await store.findCompanyById(offer.ownerCompanyId)
        : null;

      const reservation = await store.createReservation({
        companyId: offer.ownerCompanyId,
        branchId: targetBranchRef.branchId,
        returnBranchId: returnBranchRef.branchId,
        customerId: customer.id,
        variantId: offer.variantId,
        allowSimilar: true,
        source: "website",
        partnerKeyId: null,
        partnerName: partnerKey.partnerName,
        externalBookingRef: externalId,
        externalMetadata: {
          offerId: offer.vehicleId,
          storefrontWebsiteId: website.id,
          storefrontSiteSlug: website.siteSlug,
          isLocalPartnerBooking,
          mainCompanyId: company.id,
          mainCompanyName: company.name,
          supplierCompanyId: offer.ownerCompanyId,
          supplierCompanyName: offer.companyName,
          supplierEmail: localPartnerCompany?.email ?? company.email ?? null,
          supplierPhone: localPartnerCompany?.phone ?? company.phone ?? null,
          supplierAddress: localPartnerCompany?.address ?? company.address ?? null,
          vehicleImageUrl: offer.imageUrl ?? null,
          vehicleCategory: offer.category ?? null,
          vehicleSpecs: offer.specifications ?? null,
          fuelPolicy: offer.fuelPolicy ?? null,
          mileagePolicy: offer.mileagePolicy ?? null,
          extraKmPrice: offer.extraKmPrice ?? null,
          damageExcess: offer.excess ?? null,
          deliveryPolicy: offer.deliveryPolicy ?? null,
          pickupLocationCode: pickupLoc.code,
          pickupLocationName: pickupLoc.nameAr || pickupLoc.name,
          returnLocationName: returnLoc.nameAr || returnLoc.name,
          flightNumber: data.customer.flight_number || null,
          driverAge: data.driver_age,
          customerEmail: data.customer.email,
          customerPhone: data.customer.phone,
          countryOfResidence: data.customer.country_of_residence,
          baseDailyRate: breakdown.baseDailyRate,
          baseVehicleTotal: breakdown.baseVehicleTotal,
          profitMarginType: breakdown.profitMarginType,
          profitMarginValue: breakdown.profitMarginValue,
          profitMarginAmount: breakdown.profitMarginAmount,
          vehicleOnlyTotal: breakdown.vehicleOnlyTotal,
          selectedExtras: breakdown.selectedExtras,
          paidExtrasTotal: breakdown.paidExtrasTotal,
        },
        status: "confirmed",
        pickupDate: data.pickup_date,
        pickupTime: data.pickup_time || "10:00",
        returnDate: data.return_date,
        returnTime: data.return_time || "10:00",
        dailyRate: isLocalPartnerBooking ? breakdown.baseDailyRate : breakdown.dailyRate,
        totalDays: breakdown.durationDays,
        estimatedTotal: isLocalPartnerBooking ? breakdown.baseVehicleTotal : breakdown.grandTotal,
        notes: [data.notes?.trim() || "", extrasSummary ? `Extras: ${extrasSummary}` : ""].filter(Boolean).join(" | ") || `Website booking via /site/${website.siteSlug}`,
      });

      const companyNotifyEmail =
        website.bookingNotificationEmail?.trim() || website.supportEmail?.trim() || company.email?.trim() || null;

      if (emailAdapter?.sendPartnerBookingNotificationEmail) {
        const basePayload = {
          localCompanyName: offer.companyName,
          mainCompanyName: company.name,
          partnerName: `${company.name} Website`,
          bookingReference: reservation.reservationNumber,
          externalBookingId: externalId,
          vehicleName: offer.displayName,
          vehicleCategory: offer.category,
          vehicleSpecs: `${offer.specifications.transmission} · ${offer.specifications.fuel} · ${offer.specifications.seats} seats`,
          branchName: pickupLoc.nameAr || pickupLoc.name,
          returnBranchName: returnLoc.nameAr || returnLoc.name,
          pickupDate: data.pickup_date,
          pickupTime: data.pickup_time || "10:00",
          returnDate: data.return_date,
          returnTime: data.return_time || "10:00",
          totalDays: breakdown.durationDays,
          dailyRate: breakdown.dailyRate,
          totalAmount: breakdown.grandTotal,
          currency: offer.currency,
          securityDepositAmount: offer.securityDeposit.amount,
          mileagePolicy: offer.mileagePolicy,
          fuelPolicy: offer.fuelPolicy,
          customerName: fullName,
          customerPhone: data.customer.phone.trim(),
          customerEmail: data.customer.email.trim(),
          customerCountry: data.customer.country_of_residence.trim().toUpperCase(),
          driverAge: data.driver_age,
          flightNumber: data.customer.flight_number || undefined,
          notes: [data.notes?.trim() || "", extrasSummary ? `الإضافات: ${extrasSummary}` : ""].filter(Boolean).join(" | ") || undefined,
          locale: website.defaultLocale,
        };
        // Notify main company (full retail breakdown)
        if (companyNotifyEmail) {
          void emailAdapter.sendPartnerBookingNotificationEmail({ ...basePayload, toEmail: companyNotifyEmail, isMainCompanyCopy: true }).catch(() => {});
        }
        // Notify local partner company strictly WITHOUT parent company's profit margin
        if (isLocalPartnerBooking && localPartnerCompany?.email?.trim()) {
          void emailAdapter.sendPartnerBookingNotificationEmail({
            ...basePayload,
            toEmail: localPartnerCompany.email.trim(),
            dailyRate: breakdown.baseDailyRate,
            totalAmount: breakdown.baseVehicleTotal,
            notes: `Website booking via ${company.name} (/site/${website.siteSlug}) — Net supplier price (parent markup excluded)`,
            isMainCompanyCopy: false,
          }).catch(() => {});
        }
        // Notify customer (retail breakdown)
        void emailAdapter.sendPartnerBookingNotificationEmail({ ...basePayload, toEmail: data.customer.email.trim(), isMainCompanyCopy: false }).catch(() => {});
      }

      const whatsappUrl = website.whatsappNotificationsEnabled
        ? buildWhatsappBookingUrl({
            phone: website.whatsappPhone || company.phone || data.customer.phone,
            companyName: company.name,
            bookingReference: reservation.reservationNumber,
            vehicleName: offer.displayName,
            pickupDate: data.pickup_date,
            returnDate: data.return_date,
            pickupLocation: pickupLoc.nameAr || pickupLoc.name,
            totalAmount: breakdown.grandTotal,
            currency: offer.currency,
            customerName: fullName,
            extrasSummary: extrasSummary || undefined,
            locale: website.defaultLocale,
          })
        : null;

      res.status(201).json({
        ok: true,
        data: {
          isReplay: false,
          booking: {
            bookingReference: reservation.reservationNumber,
            externalBookingId: externalId,
            status: "CONFIRMED",
            companyName: offer.companyName,
            vehicleId: offer.vehicleId,
            vehicleName: offer.displayName,
            pickupLocation: pickupLoc.code,
            rentalDurationDays: breakdown.durationDays,
            pricing: {
              currency: offer.currency,
              dailyRate: breakdown.dailyRate,
              vehicleOnlyTotal: breakdown.vehicleOnlyTotal,
              paidExtrasTotal: breakdown.paidExtrasTotal,
              totalPrice: breakdown.grandTotal,
              grandTotal: breakdown.grandTotal,
            },
            securityDeposit: offer.securityDeposit,
            selectedExtras: breakdown.selectedExtras,
            cancelledAt: null,
          },
          notifications: {
            companyEmailDispatchedTo: companyNotifyEmail,
            customerEmailDispatchedTo: data.customer.email.trim(),
            whatsappUrl,
          },
        },
      });
    } catch (err) {
      sendError(res, err);
    }
  });

  router.get("/:siteSlug/bookings/my", loadWebsite, async (req: StorefrontRequest, res) => {
    try {
      const customer = req.storefrontCustomer;
      if (!customer) {
        res.status(401).json({ ok: false, error: { code: "UNAUTHORIZED", message: "Please sign in." } });
        return;
      }
      const company = req.company!;
      const website = req.website!;
      const scope = getScopeOptions(req);
      const companyIds = [company.id];
      if (scope.includeNetwork) {
        const links = await store.listNetworkLinksForMain(company.id);
        for (const link of links) {
          if (link.status === "active") companyIds.push(link.localCompanyId);
        }
      }
      const all = (await Promise.all(companyIds.map((cid) => store.listReservations(cid)))).flat();
      const emailLower = customer.email.toLowerCase();
      const keyId = `website:${website.id}`;
      const mine = all.filter((r) => {
        if (r.partnerKeyId && r.partnerKeyId !== keyId) return false;
        const meta = (r.externalMetadata ?? {}) as Record<string, unknown>;
        return typeof meta.customerEmail === "string" && meta.customerEmail.toLowerCase() === emailLower;
      });
      res.status(200).json({ ok: true, data: mine });
    } catch (err) {
      sendError(res, err);
    }
  });

  router.post("/:siteSlug/bookings/lookup", loadWebsite, async (req: StorefrontRequest, res) => {
    try {
      const parsed = lookupSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
        return;
      }
      const booking = await offerService.getBooking(req.company!, buildWebsitePartnerKey(req.company!, req.website!), parsed.data.reference);
      res.status(200).json({ ok: true, data: booking });
    } catch (err) {
      sendError(res, err);
    }
  });

  router.post("/:siteSlug/contact", loadWebsite, async (req: StorefrontRequest, res) => {
    const parsed = contactSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
      return;
    }
    res.status(200).json({ ok: true, data: { received: true } });
  });

  router.post("/:siteSlug/subscriptions", loadWebsite, async (_req, res) => {
    res.status(200).json({ ok: true, data: { subscribed: true } });
  });

  return router;
}
