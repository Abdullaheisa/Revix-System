import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { Router, type Response } from "express";
import { z } from "zod";
import type { BackendEnvConfig } from "../../config/env.ts";
import type { AuthDataStore } from "../../db/store.ts";
import type { AuthService } from "../auth/authService.ts";
import type { TeamService } from "../team/teamService.ts";
import {
  createRbacGuards,
  type AuthenticatedTenantRequest,
} from "../team/rbacMiddleware.ts";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const upsertWebsiteSchema = z.object({
  siteSlug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(64)
    .regex(SLUG_REGEX, "Slug must contain lowercase letters, numbers, and hyphens only."),
  customDomain: z.string().trim().toLowerCase().max(190).nullable().optional(),
  isEnabled: z.boolean(),
  heroTitleAr: z.string().trim().max(160).nullable().optional(),
  heroTitleEn: z.string().trim().max(160).nullable().optional(),
  heroSubtitleAr: z.string().trim().max(400).nullable().optional(),
  heroSubtitleEn: z.string().trim().max(400).nullable().optional(),
  heroBackgroundUrl: z.string().trim().max(600).nullable().optional(),
  whatsappPhone: z.string().trim().max(40).nullable().optional(),
  supportEmail: z.string().trim().email().max(160).nullable().optional().or(z.literal("")),
  bookingNotificationEmail: z.string().trim().email().max(160).nullable().optional().or(z.literal("")),
  whatsappNotificationsEnabled: z.boolean().optional(),
  profitMarginType: z.enum(["none", "percent", "fixed_per_day", "fixed_per_booking"]).optional(),
  profitMarginValue: z.number().min(0).max(100000).optional(),
  applyProfitToOwnFleet: z.boolean().optional(),
  applyProfitToLocalPartners: z.boolean().optional(),
  socialInstagram: z.string().trim().max(255).nullable().optional(),
  socialFacebook: z.string().trim().max(255).nullable().optional(),
  socialX: z.string().trim().max(255).nullable().optional(),
  defaultLocale: z.enum(["ar", "en"]).default("en"),
  includeLocalPartners: z.boolean().default(true),
});

const profitMarginSchema = z.object({
  profitMarginType: z.enum(["none", "percent", "fixed_per_day", "fixed_per_booking"]),
  profitMarginValue: z.number().min(0).max(100000),
  applyProfitToOwnFleet: z.boolean().optional(),
  applyProfitToLocalPartners: z.boolean().optional(),
});

const createExtraSchema = z.object({
  nameAr: z.string().trim().min(2).max(120),
  nameEn: z.string().trim().min(2).max(120),
  descriptionAr: z.string().trim().max(300).nullable().optional(),
  descriptionEn: z.string().trim().max(300).nullable().optional(),
  pricingType: z.enum(["per_day", "per_booking"]).default("per_day"),
  price: z.number().min(0).max(100000),
  maxQuantity: z.number().int().min(1).max(20).default(1),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

const updateExtraSchema = createExtraSchema.partial();

function isPgUniqueError(err: unknown): string | null {
  if (!err || typeof err !== "object") return null;
  const e = err as { code?: string; constraint?: string };
  if (e.code !== "23505") return null;
  return e.constraint || "unique_violation";
}

function slugifyName(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return cleaned.length >= 2 ? cleaned : "my-rental";
}

export function createWebsiteSettingsRouter(options: {
  authService: AuthService;
  teamService: TeamService;
  store: AuthDataStore;
  env: BackendEnvConfig;
}): Router {
  const { authService, teamService, store, env } = options;
  const router = Router();
  const guards = createRbacGuards({ authService, teamService, env });

  router.get("/", guards.requirePermission("company", "read"), async (req: AuthenticatedTenantRequest, res: Response, next) => {
    try {
      const company = req.tenantActor!.company;
      const eligible = company.operatingMode !== "local_partner";
      const website = eligible ? await store.getCompanyWebsite(company.id) : null;

      res.status(200).json({
        ok: true,
        data: {
          eligible,
          suggestedSlug: slugifyName(company.partnerSlug || company.name),
          website,
          brand: {
            name: company.name,
            legalName: company.legalName,
            logoUrl: company.logoUrl,
            brandColor: company.brandColor,
            phone: company.phone,
            email: company.email,
            address: company.address,
            city: company.city,
            countryCode: company.countryCode,
            baseCurrency: company.baseCurrency,
            contractLanguage: company.contractLanguage ?? "ar",
            operatingMode: company.operatingMode,
          },
        },
      });
    } catch (err) {
      next(err);
    }
  });

  router.put("/", guards.requirePermission("company", "update"), async (req: AuthenticatedTenantRequest, res: Response, next) => {
    try {
      const company = req.tenantActor!.company;
      if (company.operatingMode === "local_partner") {
        res.status(403).json({
          ok: false,
          error: {
            code: "WEBSITE_NOT_ELIGIBLE",
            message: "Local partner companies cannot create a standalone website.",
          },
        });
        return;
      }

      const parsed = upsertWebsiteSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: { code: "VALIDATION_ERROR", message: "Invalid website settings.", details: parsed.error.flatten() },
        });
        return;
      }

      const data = parsed.data;
      try {
        const website = await store.upsertCompanyWebsite(company.id, {
          siteSlug: data.siteSlug,
          customDomain: data.customDomain || null,
          isEnabled: data.isEnabled,
          heroTitleAr: data.heroTitleAr ?? null,
          heroTitleEn: data.heroTitleEn ?? null,
          heroSubtitleAr: data.heroSubtitleAr ?? null,
          heroSubtitleEn: data.heroSubtitleEn ?? null,
          heroBackgroundUrl: data.heroBackgroundUrl || null,
          whatsappPhone: data.whatsappPhone ?? null,
          supportEmail: data.supportEmail || null,
          bookingNotificationEmail:
            data.bookingNotificationEmail === undefined ? undefined : data.bookingNotificationEmail || null,
          whatsappNotificationsEnabled: data.whatsappNotificationsEnabled,
          profitMarginType: data.profitMarginType,
          profitMarginValue: data.profitMarginValue,
          applyProfitToOwnFleet: data.applyProfitToOwnFleet,
          applyProfitToLocalPartners:
            company.operatingMode === "network_main" ? data.applyProfitToLocalPartners : false,
          socialInstagram: data.socialInstagram ?? null,
          socialFacebook: data.socialFacebook ?? null,
          socialX: data.socialX ?? null,
          defaultLocale: data.defaultLocale,
          includeLocalPartners: company.operatingMode === "network_main" ? data.includeLocalPartners : false,
        });
        res.status(200).json({ ok: true, data: { website } });
      } catch (err) {
        const constraint = isPgUniqueError(err);
        if (constraint) {
          res.status(409).json({
            ok: false,
            error: {
              code: constraint.includes("domain") ? "DOMAIN_TAKEN" : "SLUG_TAKEN",
              message: constraint.includes("domain")
                ? "This custom domain is already used by another company."
                : "This website slug is already taken.",
            },
          });
          return;
        }
        throw err;
      }
    } catch (err) {
      next(err);
    }
  });

  router.put("/profit", guards.requirePermission("company", "update"), async (req: AuthenticatedTenantRequest, res: Response, next) => {
    try {
      const company = req.tenantActor!.company;
      const website = await store.getCompanyWebsite(company.id);
      if (!website) {
        res.status(404).json({
          ok: false,
          error: { code: "WEBSITE_NOT_INITIALIZED", message: "Please save your website general settings first." },
        });
        return;
      }
      const parsed = profitMarginSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: { code: "VALIDATION_ERROR", message: "Invalid profit margin settings.", details: parsed.error.flatten() },
        });
        return;
      }
      const updated = await store.upsertCompanyWebsite(company.id, {
        ...website,
        profitMarginType: parsed.data.profitMarginType,
        profitMarginValue: parsed.data.profitMarginValue,
        applyProfitToOwnFleet: parsed.data.applyProfitToOwnFleet ?? website.applyProfitToOwnFleet,
        applyProfitToLocalPartners:
          company.operatingMode === "network_main"
            ? (parsed.data.applyProfitToLocalPartners ?? website.applyProfitToLocalPartners)
            : false,
      });
      res.status(200).json({ ok: true, data: { website: updated } });
    } catch (err) {
      next(err);
    }
  });

  router.post("/hero-background", guards.requirePermission("company", "update"), async (req: AuthenticatedTenantRequest, res: Response, next) => {
    try {
      const company = req.tenantActor!.company;
      if (company.operatingMode === "local_partner") {
        res.status(403).json({
          ok: false,
          error: { code: "WEBSITE_NOT_ELIGIBLE", message: "Local partner companies cannot configure a website." },
        });
        return;
      }
      const rawDataUrl = typeof req.body?.imageDataUrl === "string" ? req.body.imageDataUrl.trim() : "";
      const match = rawDataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        res.status(400).json({
          ok: false,
          error: { code: "INVALID_IMAGE", message: "Please upload a valid PNG, JPEG, or WebP image." },
        });
        return;
      }
      const mimeExt = match[1] === "jpeg" ? "jpg" : match[1];
      const buffer = Buffer.from(match[2]!, "base64");
      if (buffer.byteLength === 0 || buffer.byteLength > 5 * 1024 * 1024) {
        res.status(400).json({
          ok: false,
          error: { code: "IMAGE_TOO_LARGE", message: "Image size must be 5 MB or less." },
        });
        return;
      }

      const relDir = path.join("website-hero", company.id);
      const absDir = path.join(env.uploadsDir, relDir);
      await fs.mkdir(absDir, { recursive: true });
      const filename = `${crypto.randomUUID()}.${mimeExt}`;
      await fs.writeFile(path.join(absDir, filename), buffer);

      const heroBackgroundUrl = `/uploads/website-hero/${company.id}/${filename}`;
      const existing = await store.getCompanyWebsite(company.id);
      const website = existing
        ? await store.upsertCompanyWebsite(company.id, { ...existing, heroBackgroundUrl })
        : null;

      res.status(200).json({ ok: true, data: { heroBackgroundUrl, website } });
    } catch (err) {
      next(err);
    }
  });

  router.get("/extras", guards.requirePermission("company", "read"), async (req: AuthenticatedTenantRequest, res: Response, next) => {
    try {
      const website = await store.getCompanyWebsite(req.tenantActor!.company.id);
      const extras = website ? await store.listStorefrontExtras(website.id) : [];
      res.status(200).json({ ok: true, data: { extras } });
    } catch (err) {
      next(err);
    }
  });

  router.post("/extras", guards.requirePermission("company", "update"), async (req: AuthenticatedTenantRequest, res: Response, next) => {
    try {
      const company = req.tenantActor!.company;
      const website = await store.getCompanyWebsite(company.id);
      if (!website) {
        res.status(404).json({
          ok: false,
          error: { code: "WEBSITE_NOT_INITIALIZED", message: "Please save website settings first." },
        });
        return;
      }
      const parsed = createExtraSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
        return;
      }
      const extra = await store.createStorefrontExtra({ websiteId: website.id, companyId: company.id, ...parsed.data });
      res.status(201).json({ ok: true, data: { extra } });
    } catch (err) {
      next(err);
    }
  });

  router.put("/extras/:extraId", guards.requirePermission("company", "update"), async (req: AuthenticatedTenantRequest, res: Response, next) => {
    try {
      const website = await store.getCompanyWebsite(req.tenantActor!.company.id);
      if (!website) {
        res.status(404).json({ ok: false, error: { code: "WEBSITE_NOT_INITIALIZED", message: "Website not found." } });
        return;
      }
      const parsed = updateExtraSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
        return;
      }
      const updated = await store.updateStorefrontExtra(website.id, String(req.params.extraId), parsed.data);
      if (!updated) {
        res.status(404).json({ ok: false, error: { code: "EXTRA_NOT_FOUND", message: "Extra not found." } });
        return;
      }
      res.status(200).json({ ok: true, data: { extra: updated } });
    } catch (err) {
      next(err);
    }
  });

  router.delete("/extras/:extraId", guards.requirePermission("company", "update"), async (req: AuthenticatedTenantRequest, res: Response, next) => {
    try {
      const website = await store.getCompanyWebsite(req.tenantActor!.company.id);
      if (!website) {
        res.status(404).json({ ok: false, error: { code: "WEBSITE_NOT_INITIALIZED", message: "Website not found." } });
        return;
      }
      const deleted = await store.deleteStorefrontExtra(website.id, String(req.params.extraId));
      if (!deleted) {
        res.status(404).json({ ok: false, error: { code: "EXTRA_NOT_FOUND", message: "Extra not found." } });
        return;
      }
      res.status(200).json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
