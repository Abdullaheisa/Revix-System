import Image from "next/image";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { ResponsiveContainer } from "@/components/shared/ResponsiveContainer";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { RevixWordmark } from "@/components/home/HomeNavbar";

export interface AuthShellProps {
  isRtl: boolean;
  brandName: string;
  brandDescriptor: string;
  backToHome: string;
  headerExtraLink?: {
    href: string;
    label: string;
  };
  maxWidthClassName?: string;
  children: ReactNode;
}

export function AuthShell({
  isRtl,
  brandName,
  brandDescriptor,
  backToHome,
  headerExtraLink,
  maxWidthClassName = "max-w-[460px]",
  children,
}: AuthShellProps) {
  const pillars = isRtl
    ? [
        {
          icon: "car-front" as const,
          title: "الأسطول والحجوزات في لحظة واحدة",
          desc: "تتبع حالة كل مركبة ومنع التعارضات عبر الفروع.",
        },
        {
          icon: "landmark" as const,
          title: "محاسبة مزدوجة وعملات مستقلة",
          desc: "عملة كل فرع تُحدد وفق دولته مع سجل قيود مترابط.",
        },
        {
          icon: "network" as const,
          title: "شركة مستقلة أو شبكة شركاء",
          desc: "عزل كامل للبيانات مع صلاحيات واضحة للشركات المحلية.",
        },
      ]
    : [
        {
          icon: "car-front" as const,
          title: "Fleet & reservations in one view",
          desc: "Real-time vehicle status and conflict-free branch scheduling.",
        },
        {
          icon: "landmark" as const,
          title: "Double-entry ledger & branch FX",
          desc: "Branch currencies determined by country with unified accounting.",
        },
        {
          icon: "network" as const,
          title: "Standalone or partner network",
          desc: "Strict multi-tenant isolation with scoped local partner access.",
        },
      ];

  return (
    <div className="grid min-h-dvh grid-cols-1 bg-[#F7F8F6] text-revix-dark lg:grid-cols-12">
      {/* Form Workspace Column */}
      <div className="flex flex-col bg-white lg:col-span-7">
        <header className="border-b border-gray-200/80 bg-white/95">
          <ResponsiveContainer className="flex min-h-[60px] items-center justify-between gap-2 py-2">
            <Link
              href="/"
              aria-label={backToHome}
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg px-1.5 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-revix-primary"
            >
              <RevixWordmark
                alt={brandName}
                descriptor={brandDescriptor}
                className="h-[19px] sm:h-[21px]"
              />
            </Link>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              {headerExtraLink ? (
                <Link
                  href={headerExtraLink.href}
                  className="inline-flex min-h-[40px] items-center rounded-lg px-3 text-[13.5px] font-medium text-revix-secondary transition-colors hover:bg-revix-tint hover:text-revix-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-revix-primary"
                >
                  <span>{headerExtraLink.label}</span>
                </Link>
              ) : null}

              <Link
                href="/"
                className="hidden min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-[13.5px] font-medium text-revix-secondary transition-colors hover:bg-revix-tint hover:text-revix-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-revix-primary sm:inline-flex"
              >
                <RevixIcon
                  name={isRtl ? "arrow-right" : "arrow-left"}
                  size={15}
                />
                <span>{backToHome}</span>
              </Link>
              <LanguageSwitcher />
            </div>
          </ResponsiveContainer>
        </header>

        <main className="flex flex-1 flex-col bg-[#F7F8F6] px-4 py-6 sm:px-6 sm:py-10 lg:bg-white">
          <div
            className={`mx-auto my-auto w-full ${maxWidthClassName} rounded-2xl border border-gray-200/90 bg-white px-5 py-6 shadow-[0_14px_36px_-18px_rgba(12,57,32,0.12)] sm:px-8 sm:py-8 lg:border-gray-200/80 lg:shadow-none`}
          >
            <div className="mx-auto w-full max-w-[400px]">{children}</div>
          </div>
        </main>
      </div>

      {/* Sage-Emerald Brand & Operational Showcase Panel (Desktop) */}
      <aside
        aria-label={isRtl ? "نبذة عن نظام ريفيكس" : "About Revix System"}
        className="relative hidden overflow-hidden border-s border-gray-200/90 bg-[#F2F7F4] text-gray-950 lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-12"
      >
        {/* Architectural grid + soft sage glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(20,83,45,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,83,45,0.045) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 end-[-15%] h-[360px] w-[360px] rounded-full bg-[#14532D]/[0.08] blur-[100px]"
        />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#14532D]/20 bg-white px-3 py-1 text-[12px] font-semibold text-[#14532D] shadow-2xs">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#14532D]"
            />
            <span>
              {isRtl
                ? "مساحة عمل شركات تأجير السيارات"
                : "Car Rental Operations OS"}
            </span>
          </div>

          <h2 className="mt-5 text-[28px] font-extrabold leading-[1.2] tracking-[-0.02em] text-gray-950 xl:text-[32px]">
            {isRtl
              ? "تحكّم كامل في المبيعات، الأسطول، والمالية."
              : "Unified control over sales, fleet, and finance."}
          </h2>
          <p className="mt-3 text-[14.5px] leading-[1.7] text-gray-600">
            {isRtl
              ? "منصة واحدة تربط فروع شركتك وشبكة شركائك المحليين بعزل تام للبيانات ودقة محاسبية لحظية."
              : "One workspace connecting your branches and local partner network with strict tenant isolation and real-time accounting."}
          </p>

          {/* Compact System Preview */}
          <div className="mt-7 overflow-hidden rounded-xl border border-gray-200/90 bg-white shadow-[0_18px_48px_-20px_rgba(20,83,45,0.16)]">
            <div className="flex items-center justify-between border-b border-gray-200/80 bg-gray-50/90 px-3 py-1.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-gray-300" />
                <span className="h-2 w-2 rounded-full bg-gray-300" />
                <span className="h-2 w-2 rounded-full bg-gray-300" />
              </div>
              <span className="font-mono text-[10.5px] text-gray-500">
                revix.app/workspace
              </span>
            </div>
            <Image
              src="/images/showcase/overview-revix.png"
              alt={isRtl ? "لوحة تحكم نظام ريفيكس" : "Revix Workspace Overview"}
              width={1200}
              height={750}
              className="aspect-[16/9] w-full object-cover object-top"
            />
          </div>

          {/* 3 Operational Pillars */}
          <ul className="mt-7 space-y-3">
            {pillars.map((pillar) => (
              <li
                key={pillar.title}
                className="flex items-start gap-3 rounded-xl border border-gray-200/90 bg-white p-3.5 shadow-2xs"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EDF4EF] text-[#14532D]">
                  <RevixIcon name={pillar.icon} size={16} />
                </span>
                <div>
                  <p className="text-[13.5px] font-semibold text-gray-900">
                    {pillar.title}
                  </p>
                  <p className="mt-0.5 text-[12.5px] leading-[1.5] text-gray-500">
                    {pillar.desc}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Security Footer */}
        <div className="relative z-10 mt-8 flex items-center justify-between border-t border-gray-200/80 pt-5 text-[12px] text-gray-500">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#14532D]">
            <RevixIcon name="shield-check" size={14} />
            <span>
              {isRtl ? "جلسات مشفرة وعزل تام" : "Encrypted & tenant-isolated"}
            </span>
          </span>
          <span className="font-mono text-[11px] text-gray-400">
            Argon2id • PostgreSQL
          </span>
        </div>
      </aside>
    </div>
  );
}
