"use client";

import { useState, type ReactNode } from "react";
import { useLocale } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useGetMeQuery, useLogoutMutation, type AuthUserDto } from "@/store/api/authApi";
import { useGetPlatformOverviewQuery } from "@/store/api/platformAdminApi";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { RevixIcon, type RevixIconName } from "@/components/ui/RevixIcons";
import { evaluateServerHealth, formatStorageBytes } from "./platformAdminMeta";

interface PlatformAdminShellProps {
  children: (ctx: { isRtl: boolean; adminUser: AuthUserDto }) => ReactNode;
}

interface NavItem {
  href: string;
  matchExact?: boolean;
  icon: RevixIconName;
  labelAr: string;
  labelEn: string;
  group: "operations" | "infrastructure";
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/platform-admin",
    matchExact: true,
    icon: "building-2",
    labelAr: "الشركات والشبكات",
    labelEn: "Companies & Networks",
    group: "operations",
  },
  {
    href: "/platform-admin/invoices",
    icon: "wallet",
    labelAr: "الفواتير والتحصيل",
    labelEn: "Invoices & Billing",
    group: "operations",
  },
  {
    href: "/platform-admin/limits",
    icon: "layers",
    labelAr: "الحدود والباقات",
    labelEn: "Quotas & Limits",
    group: "operations",
  },
  {
    href: "/platform-admin/resources",
    icon: "activity",
    labelAr: "موارد السيرفر الحية",
    labelEn: "Server & Load",
    group: "infrastructure",
  },
  {
    href: "/platform-admin/users",
    icon: "users-round",
    labelAr: "المستخدمون وطرق الدفع",
    labelEn: "Users & Payments",
    group: "infrastructure",
  },
];

export function PlatformAdminShell({ children }: PlatformAdminShellProps) {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const pathname = usePathname() || "";
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: meData, isLoading } = useGetMeQuery();
  const { data: overviewRes } = useGetPlatformOverviewQuery(undefined, {
    pollingInterval: 15000,
  });
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const user = meData?.data?.user ?? null;

  const telemetry = overviewRes?.data?.serverTelemetry;
  const health = evaluateServerHealth(telemetry);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-revix-primary border-t-transparent" />
      </div>
    );
  }

  if (!user || !user.isPlatformAdmin) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center"
        dir={isRtl ? "rtl" : "ltr"}
      >
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <RevixIcon name="shield" size={22} />
          </div>
          <h1 className="text-lg font-bold text-slate-900">
            {isRtl ? "غير مصرح بالوصول" : "Access Restricted"}
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            {isRtl
              ? "مركز قيادة المنصة مخصص لمالك نظام Revix فقط."
              : "This control plane is restricted to the Revix Platform Owner."}
          </p>
          <div className="flex justify-center pt-2">
            <Link
              href={user ? "/workspace" : "/login"}
              className="inline-flex h-9 items-center rounded-lg bg-revix-primary px-4 text-xs font-bold text-white hover:bg-revix-primary-hover"
            >
              {user
                ? isRtl
                  ? "العودة لمساحة العمل"
                  : "Back to Workspace"
                : isRtl
                  ? "تسجيل الدخول"
                  : "Sign In"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isItemActive = (item: NavItem) =>
    item.matchExact
      ? pathname === item.href || pathname.startsWith("/platform-admin/companies")
      : pathname.startsWith(item.href);

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col bg-[#0B1911] text-slate-200">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between gap-3 border-b border-white/10 px-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/30 font-mono text-xs font-extrabold text-emerald-300">
            RX
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold text-white">
              {isRtl ? "مركز قيادة Revix" : "Revix Control Plane"}
            </div>
            <div className="truncate text-[11px] text-emerald-300/75">
              {isRtl ? "إدارة المالك والبنية التحتية" : "Owner & Infrastructure"}
            </div>
          </div>
        </div>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label={isRtl ? "إغلاق القائمة" : "Close menu"}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
          >
            <RevixIcon name="x" size={18} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        <div className="space-y-1">
          <div className="px-3 pb-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
            {isRtl ? "الشركات والاشتراكات" : "Tenants & Billing"}
          </div>
          {NAV_ITEMS.filter((i) => i.group === "operations").map((item) => {
            const active = isItemActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                    : "text-slate-300 hover:bg-white/[0.06] hover:text-white border border-transparent"
                }`}
              >
                <RevixIcon name={item.icon} size={16} />
                <span>{isRtl ? item.labelAr : item.labelEn}</span>
              </Link>
            );
          })}
        </div>

        <div className="space-y-1">
          <div className="px-3 pb-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
            {isRtl ? "السيرفر والحسابات" : "Infrastructure & Users"}
          </div>
          {NAV_ITEMS.filter((i) => i.group === "infrastructure").map((item) => {
            const active = isItemActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                    : "text-slate-300 hover:bg-white/[0.06] hover:text-white border border-transparent"
                }`}
              >
                <RevixIcon name={item.icon} size={16} />
                <span>{isRtl ? item.labelAr : item.labelEn}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Live Server Mini-Widget inside Sidebar */}
      {telemetry && (
        <div className="px-3 pb-3">
          <Link
            href="/platform-admin/resources"
            onClick={onNavigate}
            className="block rounded-xl border border-white/10 bg-white/[0.04] p-3 transition-colors hover:bg-white/[0.08]"
          >
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="flex items-center gap-1.5 font-bold text-white">
                <span className={`h-2 w-2 rounded-full ${health.dotCls}`} />
                {isRtl ? "حالة السيرفر" : "Server Pulse"}
              </span>
              <span className="font-mono text-[10.5px] text-emerald-300" dir="ltr">
                CPU {health.cpuPct}%
              </span>
            </div>
            <div className="mt-2 space-y-1.5">
              <div className="flex items-center justify-between text-[10.5px] text-slate-300">
                <span>{isRtl ? "ذاكرة Revix" : "App RAM"}</span>
                <span className="font-mono font-semibold text-white" dir="ltr">
                  {formatStorageBytes(telemetry.processRssBytes)} ({health.ramPct}%)
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all ${
                    health.level === "critical"
                      ? "bg-rose-400"
                      : health.level === "warning"
                        ? "bg-amber-400"
                        : "bg-emerald-400"
                  }`}
                  style={{ width: `${Math.max(4, health.ramPct)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>PostgreSQL</span>
                <span className="font-mono" dir="ltr">
                  {formatStorageBytes(telemetry.dbSizeBytes)}
                </span>
              </div>
            </div>
          </Link>
        </div>
      )}

      {/* Owner Footer */}
      <div className="border-t border-white/10 p-3 text-[11px]">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] px-3 py-2.5">
          <div className="min-w-0">
            <div className="truncate font-bold text-white">{user.fullName}</div>
            <div className="truncate font-mono text-[10px] text-slate-400" dir="ltr">
              {user.email}
            </div>
          </div>
          <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
            ROOT
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="flex min-h-screen bg-[#F8FAFC] text-slate-900"
      dir={isRtl ? "rtl" : "ltr"}
    >
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">
            {renderSidebarContent(() => setMobileOpen(false))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={isRtl ? "فتح القائمة" : "Open menu"}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <RevixIcon name="menu" size={18} />
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${health.badgeCls}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${health.dotCls}`} />
                {isRtl ? health.titleAr : health.titleEn}
              </span>
              {telemetry && (
                <span className="hidden md:inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-600" dir="ltr">
                  <span>
                    {telemetry.allocationMode === "container" ? "Container" : "Node Process"}
                  </span>
                  <span>·</span>
                  <span>RSS {formatStorageBytes(telemetry.processRssBytes)}</span>
                  <span>·</span>
                  <span>DB {formatStorageBytes(telemetry.dbSizeBytes)}</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/workspace"
              className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
              <RevixIcon name="layout-dashboard" size={13} />
              <span>{isRtl ? "مساحة العمل" : "Workspace"}</span>
            </Link>
            <LanguageSwitcher />
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={async () => {
                try {
                  await logout().unwrap();
                } finally {
                  router.replace("/login");
                }
              }}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50"
            >
              <RevixIcon name="log-out" size={13} />
              <span>{isRtl ? "خروج" : "Log Out"}</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1360px] flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {children({ isRtl, adminUser: user })}
        </main>
      </div>
    </div>
  );
}
