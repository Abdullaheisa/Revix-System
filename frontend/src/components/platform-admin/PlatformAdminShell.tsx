"use client";

import type { ReactNode } from "react";
import { useLocale } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useGetMeQuery, useLogoutMutation, type AuthUserDto } from "@/store/api/authApi";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { RevixIcon, type RevixIconName } from "@/components/ui/RevixIcons";

interface PlatformAdminShellProps {
  children: (ctx: { isRtl: boolean; adminUser: AuthUserDto }) => ReactNode;
}

const NAV_ITEMS: Array<{
  href: string;
  matchExact?: boolean;
  icon: RevixIconName;
  labelAr: string;
  labelEn: string;
}> = [
  {
    href: "/platform-admin",
    matchExact: true,
    icon: "layout-dashboard",
    labelAr: "نظرة عامة والشركات",
    labelEn: "Overview & Companies",
  },
  {
    href: "/platform-admin/invoices",
    icon: "file-text",
    labelAr: "الفواتير والمدفوعات",
    labelEn: "Invoices & Payments",
  },
  {
    href: "/platform-admin/limits",
    icon: "settings",
    labelAr: "الحدود والموارد",
    labelEn: "Limits & Quotas",
  },
  {
    href: "/platform-admin/resources",
    icon: "activity",
    labelAr: "استهلاك السيرفر الكلي",
    labelEn: "Total Resources",
  },
  {
    href: "/platform-admin/users",
    icon: "users-round",
    labelAr: "المستخدمون وطرق الدفع",
    labelEn: "Users & Payments",
  },
];

export function PlatformAdminShell({ children }: PlatformAdminShellProps) {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const pathname = usePathname() || "";
  const router = useRouter();
  const { data: meData, isLoading } = useGetMeQuery();
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const user = meData?.data?.user ?? null;

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-revix-surface">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-revix-primary border-t-transparent" />
      </div>
    );
  }

  if (!user || !user.isPlatformAdmin) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center bg-revix-surface px-4 text-center"
        dir={isRtl ? "rtl" : "ltr"}
      >
        <div className="max-w-md rounded-2xl border border-revix-border bg-white p-8 shadow-sm space-y-4">
          <h1 className="text-lg font-bold text-revix-dark">
            {isRtl ? "غير مصرح بالوصول" : "Access Restricted"}
          </h1>
          <p className="text-xs text-revix-secondary leading-relaxed">
            {isRtl
              ? "هذه اللوحة مخصصة لمالك منصة Revix فقط."
              : "This console is restricted to the Revix Platform Owner."}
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

  return (
    <div
      className="flex min-h-screen bg-revix-surface text-revix-dark"
      dir={isRtl ? "rtl" : "ltr"}
    >
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-e border-revix-border bg-white lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-revix-border px-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-revix-primary font-mono text-xs font-extrabold text-white">
            RX
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold text-revix-dark">
              {isRtl ? "إدارة منصة Revix" : "Revix Owner"}
            </div>
            <div className="truncate text-[11px] text-revix-secondary">
              {isRtl ? "لوحة التحكم المركزية" : "Platform Control Center"}
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const isActive = item.matchExact
              ? pathname === item.href || pathname.startsWith("/platform-admin/companies")
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-emerald-50 text-revix-primary"
                    : "text-revix-secondary hover:bg-revix-surface hover:text-revix-dark"
                }`}
              >
                <RevixIcon name={item.icon} size={16} />
                <span>{isRtl ? item.labelAr : item.labelEn}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-revix-border p-3 text-[11px]">
          <div className="rounded-xl bg-revix-surface/70 px-3 py-2.5">
            <div className="font-bold text-revix-dark truncate">{user.fullName}</div>
            <div className="font-mono text-[10.5px] text-revix-secondary truncate" dir="ltr">
              {user.email}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-revix-border bg-white px-4 sm:px-6">
          <div className="flex items-center gap-2 lg:hidden">
            {NAV_ITEMS.map((item) => {
              const isActive = item.matchExact
                ? pathname === item.href || pathname.startsWith("/platform-admin/companies")
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
                    isActive
                      ? "bg-emerald-50 text-revix-primary"
                      : "text-revix-secondary hover:bg-revix-surface"
                  }`}
                >
                  {isRtl ? item.labelAr : item.labelEn}
                </Link>
              );
            })}
          </div>

          <div className="hidden text-xs font-semibold text-revix-secondary lg:block">
            {isRtl ? "مراقبة الشركات · الفواتير · الموارد والحدود" : "Companies · Invoices · Real Resource Usage & Limits"}
          </div>

          <div className="flex items-center gap-2">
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
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
            >
              <RevixIcon name="log-out" size={13} />
              <span>{isRtl ? "خروج" : "Log Out"}</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-6 sm:px-6">
          {children({ isRtl, adminUser: user })}
        </main>
      </div>
    </div>
  );
}
