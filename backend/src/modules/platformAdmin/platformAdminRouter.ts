import crypto from "node:crypto";
import { Router, type NextFunction, type Request, type Response } from "express";
import { z } from "zod";
import type { BackendEnvConfig } from "../../config/env.ts";
import type { AuthDataStore } from "../../db/store.ts";
import type { AuthService, PublicAuthUser } from "../auth/authService.ts";

interface PlatformAdminRequest extends Request {
  platformAdminUser?: PublicAuthUser;
}

const updateStatusSchema = z.object({
  billingStatus: z.enum(["trial", "paid", "unpaid", "suspended"]).optional(),
  trialEndsAt: z.string().datetime().nullable().optional(),
  paidUntil: z.string().datetime().nullable().optional(),
  billingNotes: z.string().max(1000).nullable().optional(),
});

const recordPaymentSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().trim().min(3).max(6).default("USD"),
  paymentMethod: z
    .enum(["bank_transfer", "knet", "instapay", "payment_link", "cash"])
    .default("bank_transfer"),
  referenceNo: z.string().trim().max(120).nullable().optional(),
  periodMonths: z.number().int().min(1).max(60).default(1),
  paidAt: z.string().datetime().optional(),
  notes: z.string().max(1000).nullable().optional(),
});

const createInvoiceSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().trim().min(3).max(6).default("KWD"),
  periodMonths: z.number().int().min(1).max(60).default(1),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().max(1000).nullable().optional(),
});

const markInvoicePaidSchema = z.object({
  paymentMethod: z
    .enum(["bank_transfer", "knet", "instapay", "payment_link", "cash"])
    .default("bank_transfer"),
  referenceNo: z.string().trim().max(120).nullable().optional(),
  notes: z.string().max(1000).nullable().optional(),
});

const updateInvoiceStatusSchema = z.object({
  status: z.enum(["pending", "paid", "overdue", "void"]),
});

const upsertLimitsSchema = z.object({
  maxBranches: z.number().int().min(0).nullable().optional(),
  maxVehicles: z.number().int().min(0).nullable().optional(),
  maxUsers: z.number().int().min(0).nullable().optional(),
  maxStorageMb: z.number().int().min(0).nullable().optional(),
  maxApiRequestsMonthly: z.number().int().min(0).nullable().optional(),
  notes: z.string().max(1000).nullable().optional(),
});

export function createPlatformAdminRouter(options: {
  authService: AuthService;
  store: AuthDataStore;
  env: BackendEnvConfig;
}): Router {
  const { authService, store, env } = options;
  const router = Router();

  async function requirePlatformAdmin(
    req: PlatformAdminRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    const rawSession = req.cookies?.[env.sessionCookieName] as string | undefined;
    const user = await authService.authenticateSession(rawSession);
    if (!user) {
      res.status(401).json({
        ok: false,
        error: { code: "UNAUTHORIZED", message: "Please sign in first." },
      });
      return;
    }
    if (!user.isPlatformAdmin) {
      res.status(403).json({
        ok: false,
        error: {
          code: "FORBIDDEN",
          message: "Platform owner permissions required.",
        },
      });
      return;
    }
    req.platformAdminUser = user;
    next();
  }

  router.use(requirePlatformAdmin);

  router.get("/overview", async (_req, res, next) => {
    try {
      const rows = await store.listPlatformCompanies(env.uploadsDir);
      const payments = await store.listPlatformCompanyPayments();
      const serverTelemetry = await store.getPlatformServerTelemetry(env.uploadsDir);

      let paidCompanies = 0;
      let trialCompanies = 0;
      let unpaidCompanies = 0;
      let suspendedCompanies = 0;
      let totalBranches = 0;
      let totalVehicles = 0;
      let totalContracts = 0;
      let totalApiRequests = 0;
      let topLevelCompanies = 0;
      let localPartnerCompanies = 0;

      for (const r of rows) {
        const st = r.company.billingStatus ?? "trial";
        if (st === "paid") paidCompanies++;
        else if (st === "unpaid") unpaidCompanies++;
        else if (st === "suspended") suspendedCompanies++;
        else trialCompanies++;

        if (r.company.operatingMode === "local_partner") localPartnerCompanies++;
        else topLevelCompanies++;

        totalBranches += r.branchCount;
        totalVehicles += r.vehicleCount;
        totalContracts += r.contractCount;
        totalApiRequests += r.partnerApiRequestsTotal;
      }

      const revenueByCurrency: Record<string, number> = {};
      for (const p of payments) {
        const curr = p.currency.toUpperCase();
        revenueByCurrency[curr] = (revenueByCurrency[curr] ?? 0) + p.amount;
      }

      res.status(200).json({
        ok: true,
        data: {
          totalCompanies: rows.length,
          topLevelCompanies,
          localPartnerCompanies,
          paidCompanies,
          trialCompanies,
          unpaidCompanies,
          suspendedCompanies,
          totalBranches,
          totalVehicles,
          totalContracts,
          totalApiRequests,
          totalPaymentsCount: payments.length,
          revenueByCurrency,
          serverTelemetry,
        },
      });
    } catch (err) {
      next(err);
    }
  });

  router.get("/companies", async (_req, res, next) => {
    try {
      const rows = await store.listPlatformCompanies(env.uploadsDir);
      res.status(200).json({
        ok: true,
        data: rows.map((r) => ({
          id: r.company.id,
          ownerUserId: r.company.ownerUserId,
          parentCompanyId: r.resolvedParentCompanyId ?? r.company.parentCompanyId ?? null,
          name: r.company.name,
          legalName: r.company.legalName,
          logoUrl: r.company.logoUrl,
          phone: r.company.phone,
          email: r.company.email,
          countryCode: r.company.countryCode,
          city: r.company.city,
          baseCurrency: r.company.baseCurrency,
          operatingMode: r.company.operatingMode,
          ownerName: r.ownerName,
          ownerEmail: r.ownerEmail,
          branchCount: r.branchCount,
          vehicleCount: r.vehicleCount,
          contractCount: r.contractCount,
          memberCount: r.memberCount,
          localPartnerCount: r.localPartnerCount,
          storageTotalBytes: r.storageTotalBytes,
          dbRecordCount: r.dbRecordCount,
          partnerApiRequestsTotal: r.partnerApiRequestsTotal,
          limits: r.limits,
          billingStatus: r.company.billingStatus ?? "trial",
          trialEndsAt: r.company.trialEndsAt ?? null,
          paidUntil: r.company.paidUntil ?? null,
          lastPaidAmount: r.company.lastPaidAmount ?? null,
          lastPaidCurrency: r.company.lastPaidCurrency ?? null,
          lastPaidAt: r.company.lastPaidAt ?? null,
          billingNotes: r.company.billingNotes ?? null,
          totalPaidAmount: r.totalPaidAmount,
          createdAt: r.company.createdAt,
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  router.get("/payments", async (_req, res, next) => {
    try {
      const payments = await store.listPlatformCompanyPayments();
      res.status(200).json({ ok: true, data: payments });
    } catch (err) {
      next(err);
    }
  });

  router.get("/companies/:companyId/payments", async (req, res, next) => {
    try {
      const companyId = String(req.params.companyId || "");
      const payments = await store.listPlatformCompanyPayments(companyId);
      res.status(200).json({ ok: true, data: payments });
    } catch (err) {
      next(err);
    }
  });

  router.patch("/companies/:companyId/status", async (req, res, next) => {
    try {
      const parsed = updateStatusSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid billing status payload.",
            details: parsed.error.flatten(),
          },
        });
        return;
      }

      const companyId = String(req.params.companyId || "");
      const updated = await store.updateCompanyBillingStatus(companyId, {
        billingStatus: parsed.data.billingStatus,
        trialEndsAt:
          parsed.data.trialEndsAt === undefined
            ? undefined
            : parsed.data.trialEndsAt
              ? new Date(parsed.data.trialEndsAt)
              : null,
        paidUntil:
          parsed.data.paidUntil === undefined
            ? undefined
            : parsed.data.paidUntil
              ? new Date(parsed.data.paidUntil)
              : null,
        billingNotes: parsed.data.billingNotes,
      });

      if (!updated) {
        res.status(404).json({
          ok: false,
          error: { code: "COMPANY_NOT_FOUND", message: "Company not found." },
        });
        return;
      }

      res.status(200).json({ ok: true, data: updated });
    } catch (err) {
      next(err);
    }
  });

  router.post("/companies/:companyId/payments", async (req: PlatformAdminRequest, res, next) => {
    try {
      const parsed = recordPaymentSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid payment payload.",
            details: parsed.error.flatten(),
          },
        });
        return;
      }

      const companyId = String(req.params.companyId || "");
      const result = await store.recordPlatformCompanyPayment({
        id: crypto.randomUUID(),
        companyId,
        amount: parsed.data.amount,
        currency: parsed.data.currency.toUpperCase(),
        paymentMethod: parsed.data.paymentMethod,
        referenceNo: parsed.data.referenceNo ?? null,
        periodMonths: parsed.data.periodMonths,
        paidAt: parsed.data.paidAt ? new Date(parsed.data.paidAt) : new Date(),
        notes: parsed.data.notes ?? null,
        recordedByUserId: req.platformAdminUser?.id ?? null,
      });

      if (!result) {
        res.status(404).json({
          ok: false,
          error: { code: "COMPANY_NOT_FOUND", message: "Company not found." },
        });
        return;
      }

      res.status(201).json({ ok: true, data: result });
    } catch (err) {
      next(err);
    }
  });

  router.get("/companies/:companyId", async (req, res, next) => {
    try {
      const companyId = String(req.params.companyId || "");
      const detail = await store.getPlatformCompanyDetail(companyId, env.uploadsDir);
      if (!detail) {
        res.status(404).json({
          ok: false,
          error: { code: "COMPANY_NOT_FOUND", message: "Company not found." },
        });
        return;
      }
      const payments = await store.listPlatformCompanyPayments(companyId);
      const invoices = await store.listPlatformInvoices(companyId);
      const { overview, metrics, treeMetrics, localCompanies, parentCompany, limits } = detail;
      res.status(200).json({
        ok: true,
        data: {
          company: {
            id: overview.company.id,
            name: overview.company.name,
            legalName: overview.company.legalName,
            logoUrl: overview.company.logoUrl,
            phone: overview.company.phone,
            email: overview.company.email,
            countryCode: overview.company.countryCode,
            city: overview.company.city,
            baseCurrency: overview.company.baseCurrency,
            operatingMode: overview.company.operatingMode,
            ownerName: overview.ownerName,
            ownerEmail: overview.ownerEmail,
            branchCount: overview.branchCount,
            vehicleCount: overview.vehicleCount,
            contractCount: overview.contractCount,
            memberCount: overview.memberCount,
            localPartnerCount: overview.localPartnerCount,
            partnerApiRequestsTotal: overview.partnerApiRequestsTotal,
            billingStatus: overview.company.billingStatus ?? "trial",
            trialEndsAt: overview.company.trialEndsAt ?? null,
            paidUntil: overview.company.paidUntil ?? null,
            lastPaidAmount: overview.company.lastPaidAmount ?? null,
            lastPaidCurrency: overview.company.lastPaidCurrency ?? null,
            lastPaidAt: overview.company.lastPaidAt ?? null,
            billingNotes: overview.company.billingNotes ?? null,
            totalPaidAmount: overview.totalPaidAmount,
            createdAt: overview.company.createdAt,
            limits,
          },
          metrics,
          treeMetrics,
          parentCompany,
          localCompanies: localCompanies.map((r) => ({
            id: r.company.id,
            name: r.company.name,
            legalName: r.company.legalName,
            logoUrl: r.company.logoUrl,
            phone: r.company.phone,
            email: r.company.email,
            countryCode: r.company.countryCode,
            city: r.company.city,
            baseCurrency: r.company.baseCurrency,
            operatingMode: r.company.operatingMode,
            ownerName: r.ownerName,
            ownerEmail: r.ownerEmail,
            branchCount: r.branchCount,
            vehicleCount: r.vehicleCount,
            contractCount: r.contractCount,
            memberCount: r.memberCount,
            localPartnerCount: r.localPartnerCount,
            partnerApiRequestsTotal: r.partnerApiRequestsTotal,
            storageTotalBytes: r.storageTotalBytes,
            metrics: r.metrics,
            billingStatus: r.company.billingStatus ?? "trial",
            trialEndsAt: r.company.trialEndsAt ?? null,
            paidUntil: r.company.paidUntil ?? null,
            lastPaidAmount: r.company.lastPaidAmount ?? null,
            lastPaidCurrency: r.company.lastPaidCurrency ?? null,
            lastPaidAt: r.company.lastPaidAt ?? null,
            billingNotes: r.company.billingNotes ?? null,
            totalPaidAmount: r.totalPaidAmount,
            createdAt: r.company.createdAt,
            limits: r.limits,
          })),
          payments,
          invoices,
          limits,
        },
      });
    } catch (err) {
      next(err);
    }
  });

  router.get("/invoices", async (_req, res, next) => {
    try {
      const invoices = await store.listPlatformInvoices();
      res.status(200).json({ ok: true, data: invoices });
    } catch (err) {
      next(err);
    }
  });

  router.post("/companies/:companyId/invoices", async (req: PlatformAdminRequest, res, next) => {
    try {
      const parsed = createInvoiceSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid invoice payload.",
            details: parsed.error.flatten(),
          },
        });
        return;
      }
      const companyId = String(req.params.companyId || "");
      const inv = await store.createPlatformInvoice({
        id: crypto.randomUUID(),
        companyId,
        amount: parsed.data.amount,
        currency: parsed.data.currency.toUpperCase(),
        periodMonths: parsed.data.periodMonths,
        dueDate: parsed.data.dueDate,
        notes: parsed.data.notes ?? null,
        createdByUserId: req.platformAdminUser?.id ?? null,
      });
      if (!inv) {
        res.status(404).json({
          ok: false,
          error: { code: "COMPANY_NOT_FOUND", message: "Company not found." },
        });
        return;
      }
      res.status(201).json({ ok: true, data: inv });
    } catch (err) {
      next(err);
    }
  });

  router.post("/invoices/:invoiceId/pay", async (req: PlatformAdminRequest, res, next) => {
    try {
      const parsed = markInvoicePaidSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: { code: "VALIDATION_ERROR", message: "Invalid payment payload." },
        });
        return;
      }
      const invoiceId = String(req.params.invoiceId || "");
      const result = await store.markPlatformInvoicePaid({
        invoiceId,
        paymentMethod: parsed.data.paymentMethod,
        referenceNo: parsed.data.referenceNo ?? null,
        notes: parsed.data.notes ?? null,
        recordedByUserId: req.platformAdminUser?.id ?? null,
      });
      if (!result) {
        res.status(404).json({
          ok: false,
          error: { code: "INVOICE_NOT_FOUND", message: "Invoice not found." },
        });
        return;
      }
      res.status(200).json({ ok: true, data: result });
    } catch (err) {
      next(err);
    }
  });

  router.patch("/invoices/:invoiceId/status", async (req, res, next) => {
    try {
      const parsed = updateInvoiceStatusSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: { code: "VALIDATION_ERROR", message: "Invalid status." },
        });
        return;
      }
      const invoiceId = String(req.params.invoiceId || "");
      const updated = await store.updatePlatformInvoiceStatus(invoiceId, parsed.data.status);
      if (!updated) {
        res.status(404).json({
          ok: false,
          error: { code: "INVOICE_NOT_FOUND", message: "Invoice not found." },
        });
        return;
      }
      res.status(200).json({ ok: true, data: updated });
    } catch (err) {
      next(err);
    }
  });

  router.put("/companies/:companyId/limits", async (req, res, next) => {
    try {
      const parsed = upsertLimitsSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid limits payload.",
            details: parsed.error.flatten(),
          },
        });
        return;
      }
      const companyId = String(req.params.companyId || "");
      const updated = await store.upsertCompanyResourceLimits(companyId, parsed.data);
      if (!updated) {
        res.status(404).json({
          ok: false,
          error: { code: "COMPANY_NOT_FOUND", message: "Company not found." },
        });
        return;
      }
      res.status(200).json({ ok: true, data: updated });
    } catch (err) {
      next(err);
    }
  });

  router.get("/users", async (_req, res, next) => {
    try {
      const users = await store.listPlatformUsers();
      res.status(200).json({ ok: true, data: users });
    } catch (err) {
      next(err);
    }
  });

  router.get("/users/:userId", async (req, res, next) => {
    try {
      const userId = String(req.params.userId || "");
      const detail = await store.getPlatformUserDetail(userId);
      if (!detail) {
        res.status(404).json({
          ok: false,
          error: { code: "USER_NOT_FOUND", message: "User not found." },
        });
        return;
      }
      res.status(200).json({ ok: true, data: detail });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
