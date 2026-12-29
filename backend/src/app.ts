import path from "node:path";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import { SYSTEM_ENABLED } from "../../system-switch.ts";
import { createCorsPolicy } from "./security/corsPolicy.ts";
import type { BackendEnvConfig } from "./config/env.ts";
import type { AuthDataStore } from "./db/store.ts";
import { createAuthRouter } from "./modules/auth/authRouter.ts";
import { AuthService } from "./modules/auth/authService.ts";
import type { EmailDeliveryAdapter } from "./modules/auth/emailDelivery.ts";
import { createTeamRouter } from "./modules/team/teamRouter.ts";
import { TeamService } from "./modules/team/teamService.ts";
import { createNetworkRouter } from "./modules/network/networkRouter.ts";
import { NetworkService } from "./modules/network/networkService.ts";
import { createFleetRouter } from "./modules/fleet/fleetRouter.ts";
import { FleetService } from "./modules/fleet/fleetService.ts";
import { createWorkspaceRouter } from "./modules/workspace/workspaceRouter.ts";
import { WorkspaceService } from "./modules/workspace/workspaceService.ts";
import { createPartnerRouter } from "./modules/partner/partnerRouter.ts";
import { createPartnerIntegrationsRouter } from "./modules/partner/partnerIntegrationsRouter.ts";
import { createPlatformAdminRouter } from "./modules/platformAdmin/platformAdminRouter.ts";
import { createWebsiteSettingsRouter } from "./modules/storeback/websiteSettingsRouter.ts";
import { createStorefrontRouter } from "./modules/storeback/storefrontRouter.ts";

export function createApp(options: {
  env: BackendEnvConfig;
  store: AuthDataStore;
  emailAdapter: EmailDeliveryAdapter;
}): {
  app: Express;
  authService: AuthService;
  workspaceService: WorkspaceService;
  teamService: TeamService;
  networkService: NetworkService;
  fleetService: FleetService;
} {
  const { env, store, emailAdapter } = options;

  const app = express();
  app.disable("x-powered-by");

  app.use(cors(createCorsPolicy(env)));

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: "cross-origin" },
      crossOriginOpenerPolicy: false,
    }),
  );

  const authService = new AuthService({
    store,
    emailAdapter,
    sessionTtlHours: env.sessionTtlHours,
    requireEmailVerification: env.requireEmailVerification ?? env.nodeEnv !== "development",
    platformAdminEmails: env.platformAdminEmails,
  });

  const teamService = new TeamService({
    store,
    emailAdapter,
    sessionTtlHours: env.sessionTtlHours,
  });

  const networkService = new NetworkService(store, emailAdapter);
  const fleetService = new FleetService(store, emailAdapter);
  const workspaceService = new WorkspaceService(store, teamService);

  app.get("/api/v1/health", (_req, res) => {
    res.status(200).json({
      ok: true,
      service: "revix-system-backend",
      phase: 5,
      systemEnabled: SYSTEM_ENABLED,
      status: SYSTEM_ENABLED ? "active" : "paused",
    });
  });

  if (!SYSTEM_ENABLED && env.nodeEnv !== "test") {
    app.use((_req, res) => {
      res.status(503).json({
        ok: false,
        error: {
          code: "SYSTEM_DISABLED",
          message: "The system is temporarily paused.",
        },
      });
    });

    return { app, authService, workspaceService, teamService, networkService, fleetService };
  }

  app.use(cookieParser());
  app.use(express.json({ limit: "10mb" }));
  app.use(
    "/uploads",
    express.static(env.uploadsDir, {
      maxAge: "7d",
      immutable: true,
    }),
  );
  const legacyUploadsDir = path.resolve(process.cwd(), "uploads");
  if (legacyUploadsDir !== env.uploadsDir) {
    app.use(
      "/uploads",
      express.static(legacyUploadsDir, { maxAge: "7d", immutable: true }),
    );
  }

  app.use(
    "/api/v1/auth",
    createAuthRouter({
      authService,
      env,
    }),
  );

  app.use(
    "/api/v1/workspace/integrations",
    createPartnerIntegrationsRouter({
      authService,
      teamService,
      store,
      env,
    }),
  );

  app.use(
    "/api/v1/workspace/website",
    createWebsiteSettingsRouter({
      authService,
      teamService,
      store,
      env,
    }),
  );

  app.use(
    "/api/v1/storefront",
    createStorefrontRouter({
      store,
      env,
      emailAdapter,
    }),
  );

  app.use(
    "/api/v1/workspace",
    createWorkspaceRouter({
      authService,
      workspaceService,
      env,
    }),
  );

  app.use(
    "/api/v1/partner/:companySlug",
    createPartnerRouter({ store, emailAdapter }),
  );

  app.use(
    "/api/v1/team",
    createTeamRouter({
      authService,
      teamService,
      env,
    }),
  );

  app.use(
    "/api/v1/network",
    createNetworkRouter({
      authService,
      teamService,
      networkService,
      env,
    }),
  );

  app.use(
    "/api/v1/fleet",
    createFleetRouter({
      authService,
      teamService,
      fleetService,
      env,
    }),
  );

  app.use(
    "/api/v1/platform-admin",
    createPlatformAdminRouter({
      authService,
      store,
      env,
    }),
  );

  app.use((_req, res) => {
    res.status(404).json({
      ok: false,
      error: {
        code: "NOT_FOUND",
        message: "The requested API endpoint does not exist.",
      },
    });
  });

  return { app, authService, workspaceService, teamService, networkService, fleetService };
}
