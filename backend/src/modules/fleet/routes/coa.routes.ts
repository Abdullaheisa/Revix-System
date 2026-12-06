import type { Response, Router } from "express";
import type { AuthenticatedTenantRequest } from "../../team/rbacMiddleware.ts";
import type { FleetRouteContext } from "../fleetRouteContext.ts";
import { handleFleetError } from "../fleetHttp.ts";
import { createChartAccountSchema, updateChartAccountSchema } from "../fleetSchemas.ts";

export function registerChartOfAccountsRoutes(
  router: Router,
  { fleetService, guards }: FleetRouteContext,
): void {
  router.get(
    "/chart-of-accounts",
    guards.requirePermission("finance", "read"),
    async (req: AuthenticatedTenantRequest, res: Response) => {
      try {
        const rawCat = typeof req.query.category === "string" ? req.query.category : undefined;
        const category =
          rawCat === "asset" ||
          rawCat === "liability" ||
          rawCat === "equity" ||
          rawCat === "income" ||
          rawCat === "expense"
            ? rawCat
            : undefined;
        const activeOnly = req.query.activeOnly === "true";
        const accounts = await fleetService.listChartAccounts(req.tenantActor!, {
          category,
          activeOnly,
        });
        res.status(200).json({ ok: true, data: accounts });
      } catch (err) {
        handleFleetError(res, err);
      }
    },
  );

  router.get(
    "/chart-of-accounts/:id/transactions",
    guards.requirePermission("finance", "read"),
    async (req: AuthenticatedTenantRequest, res: Response) => {
      const rawId = req.params.id;
      const accountId = Array.isArray(rawId) ? rawId[0] : rawId;
      if (!accountId) {
        res.status(400).json({ ok: false, error: { code: "BAD_REQUEST", message: "Account ID is required." } });
        return;
      }
      try {
        const detail = await fleetService.getChartAccountDetail(req.tenantActor!, accountId);
        res.status(200).json({ ok: true, data: detail });
      } catch (err) {
        handleFleetError(res, err);
      }
    },
  );

  router.post(
    "/chart-of-accounts",
    guards.requirePermission("finance", "create"),
    async (req: AuthenticatedTenantRequest, res: Response) => {
      const parsed = createChartAccountSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid chart of accounts payload.",
            details: parsed.error.flatten(),
          },
        });
        return;
      }
      try {
        const created = await fleetService.createChartAccount(req.tenantActor!, parsed.data);
        res.status(201).json({ ok: true, data: created });
      } catch (err) {
        handleFleetError(res, err);
      }
    },
  );

  router.patch(
    "/chart-of-accounts/:id",
    guards.requirePermission("finance", "update"),
    async (req: AuthenticatedTenantRequest, res: Response) => {
      const rawId = req.params.id;
      const accountId = Array.isArray(rawId) ? rawId[0] : rawId;
      if (!accountId) {
        res.status(400).json({ ok: false, error: { code: "BAD_REQUEST", message: "Account ID is required." } });
        return;
      }
      const parsed = updateChartAccountSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid chart of accounts update payload.",
            details: parsed.error.flatten(),
          },
        });
        return;
      }
      try {
        const updated = await fleetService.updateChartAccount(req.tenantActor!, accountId, parsed.data);
        res.status(200).json({ ok: true, data: updated });
      } catch (err) {
        handleFleetError(res, err);
      }
    },
  );

  router.delete(
    "/chart-of-accounts/:id",
    guards.requirePermission("finance", "delete"),
    async (req: AuthenticatedTenantRequest, res: Response) => {
      const rawId = req.params.id;
      const accountId = Array.isArray(rawId) ? rawId[0] : rawId;
      if (!accountId) {
        res.status(400).json({ ok: false, error: { code: "BAD_REQUEST", message: "Account ID is required." } });
        return;
      }
      try {
        const result = await fleetService.deleteChartAccount(req.tenantActor!, accountId);
        res.status(200).json({ ok: true, data: result });
      } catch (err) {
        handleFleetError(res, err);
      }
    },
  );
}
