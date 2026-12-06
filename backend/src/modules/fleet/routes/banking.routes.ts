import type { Response, Router } from "express";
import type { AuthenticatedTenantRequest } from "../../team/rbacMiddleware.ts";
import type { FleetRouteContext } from "../fleetRouteContext.ts";
import { handleFleetError } from "../fleetHttp.ts";
import { createBankAccountSchema, updateBankAccountSchema } from "../fleetSchemas.ts";

export function registerBankingRoutes(router: Router, { fleetService, guards }: FleetRouteContext): void {
  router.get(
    "/bank-accounts/overview",
    guards.requirePermission("finance", "read"),
    async (req: AuthenticatedTenantRequest, res: Response) => {
      try {
        const rawDays = Number(req.query.days ?? 30);
        const days = Number.isFinite(rawDays) ? rawDays : 30;
        const accountId = typeof req.query.accountId === "string" ? req.query.accountId : undefined;
        const overview = await fleetService.getBankingOverview(req.tenantActor!, {
          days,
          accountId,
        });
        res.status(200).json({ ok: true, data: overview });
      } catch (err) {
        handleFleetError(res, err);
      }
    },
  );

  router.get(
    "/bank-accounts",
    guards.requirePermission("finance", "read"),
    async (req: AuthenticatedTenantRequest, res: Response) => {
      try {
        const accountType =
          req.query.accountType === "bank" || req.query.accountType === "credit_card"
            ? req.query.accountType
            : undefined;
        const activeOnly = req.query.activeOnly === "true";
        const accounts = await fleetService.listBankAccounts(req.tenantActor!, {
          accountType,
          activeOnly,
        });
        res.status(200).json({ ok: true, data: accounts });
      } catch (err) {
        handleFleetError(res, err);
      }
    },
  );

  router.post(
    "/bank-accounts",
    guards.requirePermission("finance", "create"),
    async (req: AuthenticatedTenantRequest, res: Response) => {
      const parsed = createBankAccountSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid bank account payload.",
            details: parsed.error.flatten(),
          },
        });
        return;
      }
      try {
        const created = await fleetService.createBankAccount(req.tenantActor!, parsed.data);
        res.status(201).json({ ok: true, data: created });
      } catch (err) {
        handleFleetError(res, err);
      }
    },
  );

  router.patch(
    "/bank-accounts/:id",
    guards.requirePermission("finance", "update"),
    async (req: AuthenticatedTenantRequest, res: Response) => {
      const rawId = req.params.id;
      const accountId = Array.isArray(rawId) ? rawId[0] : rawId;
      if (!accountId) {
        res.status(400).json({ ok: false, error: { code: "BAD_REQUEST", message: "Account ID is required." } });
        return;
      }
      const parsed = updateBankAccountSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid bank account update payload.",
            details: parsed.error.flatten(),
          },
        });
        return;
      }
      try {
        const updated = await fleetService.updateBankAccount(req.tenantActor!, accountId, parsed.data);
        res.status(200).json({ ok: true, data: updated });
      } catch (err) {
        handleFleetError(res, err);
      }
    },
  );

  router.delete(
    "/bank-accounts/:id",
    guards.requirePermission("finance", "delete"),
    async (req: AuthenticatedTenantRequest, res: Response) => {
      const rawId = req.params.id;
      const accountId = Array.isArray(rawId) ? rawId[0] : rawId;
      if (!accountId) {
        res.status(400).json({ ok: false, error: { code: "BAD_REQUEST", message: "Account ID is required." } });
        return;
      }
      try {
        const result = await fleetService.deleteBankAccount(req.tenantActor!, accountId);
        res.status(200).json({ ok: true, data: result });
      } catch (err) {
        handleFleetError(res, err);
      }
    },
  );
}
