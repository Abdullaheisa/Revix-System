"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { useLocale } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import {
  useGetMeQuery,
  useLogoutMutation,
  type AuthUserDto,
} from "@/store/api/authApi";
import { useGetPlatformOverviewQuery } from "@/store/api/platformAdminApi";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { RevixIcon, type RevixIconName } from "@/components/ui/RevixIcons";
import {
  evaluateServerHealth,
  formatStorageBytes,
  formatUptime,
} from "./platformAdminMeta";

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
    labelAr: "الشركات والاشتراكات",
    labelEn: "Companies & Billing",
    group: "operations",
  },
  {
    href: "/platform-admin/invoices",
    icon: "wallet",
    labelAr: "الفواتير والتحصيل",
    labelEn: "Invoices & Payments",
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
    labelAr: "موارد السيرفر",
    labelEn: "Server Monitor",
    group: "infrastructure",
  },
  {
    href: "/platform-admin/users",
    icon: "users-round",
    labelAr: "المستخدمون وطرق الدفع",
    labelEn: "Users & Methods",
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
    pollingInterval: 30000,
  });
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const user = meData?.data?.user ?? null;

  const overview = overviewRes?.data;
  const telemetry = overview?.serverTelemetry;
  const health = evaluateServerHealth(telemetry);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#EDF1EE]/60">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#14532D] border-t-transparent" />
      </div>
    );
  }

  if (!user || !user.isPlatformAdmin) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center bg-[#EDF1EE]/60 px-4 text-center"
        dir={isRtl ? "rtl" : "ltr"}
      >
        <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#DCE4DF] bg-white p-8 shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#B42318]/10 text-[#B42318]">
            <RevixIcon name="shield" size={22} />
          </div>
          <h1 className="text-lg font-bold text-[#0E3B20]">
            {isRtl ? "غير مصرح بالوصول" : "Access Restricted"}
          </h1>
          <p className="text-xs leading-relaxed text-[#5A6A61]">
            {isRtl
              ? "لوحة إدارة المنصة مخصصة لمالك نظام Revix فقط."
              : "This control plane is restricted to the Revix Platform Owner."}
          </p>
          <div className="flex justify-center pt-2">
            <Link
              href={user ? "/workspace" : "/login"}
              className="inline-flex h-10 items-center rounded-xl bg-[#14532D] px-5 text-xs font-bold text-white transition-colors hover:bg-[#0E3B20]"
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

  const initials = (user.fullName || user.email || "RX")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col border-e border-[#DCE4DF] bg-white text-[#12351F]">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between gap-3 border-b border-[#EDF1EE] px-5">
        <Link
          href="/platform-admin"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-2.5"
        >
          <Image
            src="/revix-wordmark.png"
            alt="Revix"
            width={92}
            height={19}
            className="h-[17px] w-auto object-contain"
          />
          <span className="rounded-md border border-[#DCE4DF] bg-[#EDF1EE] px-2 py-0.5 text-[10px] font-bold text-[#14532D]">
            {isRtl ? "الإدارة" : "ADMIN"}
          </span>
        </Link>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label={isRtl ? "إغلاق القائمة" : "Close menu"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#5A6A61] hover:bg-[#EDF1EE] hover:text-[#0E3B20] lg:hidden"
          >
            <RevixIcon name="x" size={18} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav
        aria-label={isRtl ? "قائمة إدارة المنصة" : "Platform admin navigation"}
        className="flex-1 space-y-6 overflow-y-auto px-3 py-5"
      >
        <div className="space-y-1">
          <div className="px-3 pb-1.5 text-[10.5px] font-bold tracking-wider text-[#5A6A61] uppercase">
            {isRtl ? "الشركات والاشتراكات" : "Tenants & Billing"}
          </div>
          {NAV_ITEMS.filter((i) => i.group === "operations").map((item) => {
            const active = isItemActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`flex min-h-[42px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition-colors ${
                  active
                    ? "border border-[#CBD7CF] bg-[#EDF1EE] text-[#0E3B20]"
                    : "border border-transparent text-[#3A463F] hover:bg-[#EDF1EE]/60 hover:text-[#0E3B20]"
                }`}
              >
                <RevixIcon
                  name={item.icon}
                  size={16}
                  className={active ? "text-[#14532D]" : "text-[#5A6A61]"}
                />
                <span className="flex-1 truncate">
                  {isRtl ? item.labelAr : item.labelEn}
                </span>
                {item.matchExact && overview?.totalCompanies != null && (
                  <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-[#14532D] border border-[#DCE4DF]">
                    {overview.totalCompanies}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        <div className="space-y-1">
          <div className="px-3 pb-1.5 text-[10.5px] font-bold tracking-wider text-[#5A6A61] uppercase">
            {isRtl ? "البنية والحسابات" : "Infrastructure & Users"}
          </div>
          {NAV_ITEMS.filter((i) => i.group === "infrastructure").map((item) => {
            const active = isItemActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`flex min-h-[42px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition-colors ${
                  active
                    ? "border border-[#CBD7CF] bg-[#EDF1EE] text-[#0E3B20]"
                    : "border border-transparent text-[#3A463F] hover:bg-[#EDF1EE]/60 hover:text-[#0E3B20]"
                }`}
              >
                <RevixIcon
                  name={item.icon}
                  size={16}
                  className={active ? "text-[#14532D]" : "text-[#5A6A61]"}
                />
                <span className="flex-1 truncate">
                  {isRtl ? item.labelAr : item.labelEn}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Compact Server Status Link */}
      <div className="px-3 pb-3">
        <Link
          href="/platform-admin/resources"
          onClick={onNavigate}
          className="block rounded-xl border border-[#DCE4DF] bg-[#EDF1EE]/55 p-3 transition-colors hover:border-[#CBD7CF] hover:bg-[#EDF1EE]"
        >
          <div className="flex items-center justify-between gap-2 text-[11.5px]">
            <span className="flex items-center gap-1.5 font-bold text-[#0E3B20]">
              <span className={`h-2 w-2 rounded-full ${health.dotCls}`} />
              {isRtl ? "حالة النظام" : "System Status"}
            </span>
            <span className="font-mono text-[10.5px] font-semibold text-[#5A6A61]" dir="ltr">
              {telemetry ? formatUptime(telemetry.uptimeSeconds) : "—"}
            </span>
          </div>
          {telemetry && (
            <div className="mt-2 flex items-center justify-between border-t border-[#DCE4DF]/70 pt-2 text-[10.5px] text-[#5A6A61]">
              <span>PostgreSQL</span>
              <span className="font-mono font-semibold text-[#12351F]" dir="ltr">
                {formatStorageBytes(telemetry.dbSizeBytes)}
              </span>
            </div>
          )}
        </Link>
      </div>

      {/* Owner Footer */}
      <div className="border-t border-[#EDF1EE] p-3 text-[11px]">
        <div className="flex items-center gap-2.5 rounded-xl border border-[#DCE4DF] bg-white px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#14532D] font-mono text-[11px] font-bold text-white">
            {initials || "RX"}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate font-bold text-[#0E3B20]">
              {user.fullName}
            </div>
            <div
              className="truncate font-mono text-[10px] text-[#5A6A61]"
              dir="ltr"
            >
              {user.email}
            </div>
          </div>
          <span className="shrink-0 rounded-md bg-[#EDF1EE] px-1.5 py-0.5 text-[9.5px] font-bold text-[#14532D]">
            OWNER
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="flex min-h-screen bg-[#EDF1EE]/55 text-[#12351F]"
      dir={isRtl ? "rtl" : "ltr"}
    >
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0E3B20]/35 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw]">
            {renderSidebarContent(() => setMobileOpen(false))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#DCE4DF] bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={isRtl ? "فتح القائمة" : "Open menu"}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#DCE4DF] bg-white text-[#12351F] hover:bg-[#EDF1EE] lg:hidden"
            >
              <RevixIcon name="menu" size={18} />
            </button>

            <div className="hidden items-center gap-2 sm:flex">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4DF] bg-[#EDF1EE]/70 px-3 py-1 text-[11.5px] font-semibold text-[#14532D]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2E7D52]" />
                {isRtl ? "لوحة تحكم مالك المنصة" : "Platform Owner Control"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/workspace"
              className="hidden h-9 items-center gap-1.5 rounded-xl border border-[#DCE4DF] bg-white px-3.5 text-xs font-semibold text-[#12351F] transition-colors hover:bg-[#EDF1EE] sm:inline-flex"
            >
              <RevixIcon name="layout-dashboard" size={14} className="text-[#14532D]" />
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
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#B42318]/25 bg-[#B42318]/[0.06] px-3.5 text-xs font-semibold text-[#B42318] transition-colors hover:bg-[#B42318]/12 disabled:opacity-50"
            >
              <RevixIcon name="log-out" size={14} />
              <span>{isRtl ? "خروج" : "Log Out"}</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1380px] flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {children({ isRtl, adminUser: user })}
        </main>
      </div>
    </div>
  );
}
