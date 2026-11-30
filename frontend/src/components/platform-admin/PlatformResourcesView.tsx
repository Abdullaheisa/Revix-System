"use client";

import { useMemo } from "react";
import { Link } from "@/i18n/navigation";
import {
  useGetPlatformOverviewQuery,
  useListPlatformCompaniesQuery,
} from "@/store/api/platformAdminApi";
import { DetailTileGrid } from "@/components/shared/workspace";
import { SectionCard } from "@/components/ui/SectionCard";
import { DataTable } from "@/components/ui/DataTable";
import { TableEmptyRow } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { MODE_LABELS, formatStorageBytes } from "./platformAdminMeta";

interface PlatformResourcesViewProps {
  isRtl: boolean;
}

export function PlatformResourcesView({ isRtl }: PlatformResourcesViewProps) {
  const {
    data: overviewRes,
    isLoading: isOverviewLoading,
    refetch: refetchOverview,
  } = useGetPlatformOverviewQuery();
  const {
    data: companiesRes,
    isLoading,
    refetch: refetchCompanies,
  } = useListPlatformCompaniesQuery();

  const overview = overviewRes?.data;
  const telemetry = overview?.serverTelemetry;
  const companies = useMemo(() => companiesRes?.data ?? [], [companiesRes?.data]);

  const ramPct =
    telemetry && telemetry.ramTotalBytes > 0
      ? Math.round((telemetry.ramUsedBytes / telemetry.ramTotalBytes) * 100)
      : 0;

  const healthMeta =
    ramPct >= 85
      ? {
          ar: "يُفضل ترقية السيرفر قريباً",
          en: "Upgrade Recommended",
          cls: "border-rose-200 bg-rose-50 text-rose-700",
        }
      : ramPct >= 70
        ? {
            ar: "ضغط متوسط — تحت المراقبة",
            en: "Moderate Load",
            cls: "border-amber-200 bg-amber-50 text-amber-700",
          }
        : {
            ar: "حالة السيرفر ممتازة",
            en: "Server Healthy",
            cls: "border-emerald-200 bg-emerald-50 text-emerald-700",
          };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-revix-dark sm:text-xl">
            {isRtl ? "الاستهلاك الكلي للموارد والسيرفر" : "Total Platform Resources & Server Health"}
          </h1>
          <p className="text-xs text-revix-secondary">
            {isRtl
              ? "قياس حي لاستهلاك السيرفر الكلي واستهلاك كل شركة لتحديد متى يحتاج السيرفر إلى ترقية."
              : "Live server capacity telemetry and per-company consumption breakdown."}
          </p>
        </div>

        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            void refetchOverview();
            void refetchCompanies();
          }}
          className="!min-h-0 h-9 px-3 text-xs"
        >
          <RevixIcon name="refresh-cw" size={14} />
          <span>{isRtl ? "تحديث القراءات" : "Refresh Telemetry"}</span>
        </Button>
      </div>

      <SectionCard
        title={isRtl ? "مؤشرات السيرفر الحية (Host & Database)" : "Live Server Telemetry"}
        rightSlot={
          telemetry ? (
            <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${healthMeta.cls}`}>
              {isRtl ? healthMeta.ar : healthMeta.en}
            </span>
          ) : null
        }
      >
        {isOverviewLoading && !telemetry ? (
          <p className="py-4 text-center text-xs text-revix-secondary">
            {isRtl ? "جاري قراءة موارد السيرفر..." : "Reading live server telemetry..."}
          </p>
        ) : telemetry ? (
          <div className="space-y-3">
            <DetailTileGrid
              columns={4}
              items={[
                {
                  label: isRtl ? "المعالج (CPU) / التشغيل" : "CPU Cores / Uptime",
                  value: (
                    <span dir="ltr" className="inline-block">
                      {`${telemetry.cpuCores} Cores · ${Math.floor(telemetry.uptimeSeconds / 3600)}h ${Math.floor((telemetry.uptimeSeconds % 3600) / 60)}m`}
                    </span>
                  ),
                  valueClassName: "font-mono font-bold text-revix-dark",
                },
                {
                  label: isRtl ? "الرامات (RAM)" : "System RAM",
                  value: (
                    <span dir="ltr" className="inline-block">
                      {`${formatStorageBytes(telemetry.ramUsedBytes)} / ${formatStorageBytes(telemetry.ramTotalBytes)} (${ramPct}%)`}
                    </span>
                  ),
                  valueClassName: "font-mono font-bold text-revix-primary",
                },
                {
                  label: isRtl ? "حجم قاعدة البيانات (PostgreSQL)" : "PostgreSQL DB Size",
                  value: (
                    <span dir="ltr" className="inline-block">
                      {formatStorageBytes(telemetry.dbSizeBytes)}
                    </span>
                  ),
                  valueClassName: "font-mono font-bold text-revix-dark",
                },
                {
                  label: isRtl ? "استهلاك Node RSS / ملفات القرص" : "Node RSS / Uploads Disk",
                  value: (
                    <span dir="ltr" className="inline-block">
                      {`${formatStorageBytes(telemetry.processRssBytes)} / ${formatStorageBytes(telemetry.uploadsDiskBytes)}`}
                    </span>
                  ),
                  valueClassName: "font-mono font-semibold text-revix-dark",
                },
              ]}
            />
            <div className="rounded-lg border border-revix-border/70 bg-revix-surface/40 p-3">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-revix-secondary">
                <span>{isRtl ? "نسبة استهلاك الذاكرة العشوائية (RAM)" : "System RAM Utilization"}</span>
                <span className="font-mono font-bold text-revix-dark">{ramPct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full transition-all ${
                    ramPct >= 85 ? "bg-rose-500" : ramPct >= 70 ? "bg-amber-500" : "bg-emerald-600"
                  }`}
                  style={{ width: `${Math.min(100, Math.max(2, ramPct))}%` }}
                />
              </div>
            </div>
          </div>
        ) : (
          <p className="py-4 text-center text-xs text-amber-700">
            {isRtl
              ? "تعذر قراءة مؤشرات السيرفر حالياً — تأكد من إعادة تشغيل السيرفر الخلفي."
              : "Server telemetry unavailable — ensure the backend server is restarted."}
          </p>
        )}
      </SectionCard>

      <SectionCard title={isRtl ? "إجمالي الاستهلاك عبر كل الشركات" : "Total Consumption Across All Companies"}>
        <DetailTileGrid
          columns={4}
          items={[
            {
              label: isRtl ? "إجمالي الشركات (رئيسية + محلية)" : "Total Companies (All)",
              value: `${overview?.totalCompanies ?? companies.length} (${overview?.topLevelCompanies ?? 0} + ${overview?.localPartnerCompanies ?? 0})`,
              valueClassName: "font-mono font-bold text-revix-dark",
            },
            {
              label: isRtl ? "إجمالي الفروع" : "Total Branches",
              value: String(overview?.totalBranches ?? 0),
              valueClassName: "font-mono font-bold text-revix-dark",
            },
            {
              label: isRtl ? "إجمالي السيارات" : "Total Vehicles",
              value: String(overview?.totalVehicles ?? 0),
              valueClassName: "font-mono font-bold text-revix-primary",
            },
            {
              label: isRtl ? "إجمالي العقود / طلبات API" : "Total Contracts / API Req",
              value: `${overview?.totalContracts ?? 0} / ${Number(overview?.totalApiRequests ?? 0).toLocaleString()}`,
              valueClassName: "font-mono font-bold text-revix-dark",
            },
          ]}
        />
      </SectionCard>

      <SectionCard title={isRtl ? "توزيع الاستهلاك لكل شركة" : "Per-Company Resource Breakdown"}>
        <DataTable className="text-xs">
          <thead>
            <tr className="border-b border-revix-border bg-revix-surface/70 text-[11px] font-semibold text-revix-secondary">
              <th className="px-3.5 py-2.5 text-start">{isRtl ? "الشركة" : "Company"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "النوع" : "Type"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "الفروع" : "Branches"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "السيارات" : "Vehicles"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "العقود" : "Contracts"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "الموظفون" : "Users"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "طلبات API" : "API Requests"}</th>
              <th className="px-3.5 py-2.5 text-end">{isRtl ? "التفاصيل" : "Details"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-revix-border/60">
            {isLoading ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-xs text-revix-secondary">
                  {isRtl ? "جاري التحميل..." : "Loading..."}
                </td>
              </tr>
            ) : companies.length === 0 ? (
              <TableEmptyRow
                colSpan={8}
                title={isRtl ? "لا توجد شركات" : "No companies"}
                description={isRtl ? "لم يتم تسجيل شركات بعد." : "No companies registered yet."}
              />
            ) : (
              companies.map((c) => {
                const modeMeta = MODE_LABELS[c.operatingMode];
                return (
                  <tr key={c.id} className="hover:bg-revix-surface/35">
                    <td className="px-3.5 py-2.5 font-bold">
                      <Link
                        href={`/platform-admin/companies/${c.id}`}
                        className="text-revix-primary hover:underline"
                      >
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 text-center text-[11px] text-revix-secondary">
                      {modeMeta ? (isRtl ? modeMeta.ar : modeMeta.en) : c.operatingMode}
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono font-semibold">{c.branchCount}</td>
                    <td className="px-3 py-2.5 text-center font-mono font-semibold">{c.vehicleCount}</td>
                    <td className="px-3 py-2.5 text-center font-mono font-semibold">{c.contractCount}</td>
                    <td className="px-3 py-2.5 text-center font-mono font-semibold">{c.memberCount}</td>
                    <td className="px-3 py-2.5 text-center font-mono font-semibold">
                      {c.partnerApiRequestsTotal.toLocaleString()}
                    </td>
                    <td className="px-3.5 py-2.5 text-end">
                      <Link
                        href={`/platform-admin/companies/${c.id}`}
                        className="inline-flex h-7 items-center gap-1 rounded border border-revix-border bg-white px-2.5 text-[11px] font-bold text-revix-primary hover:bg-emerald-50/50"
                      >
                        <span>{isRtl ? "فتح" : "Open"}</span>
                        <RevixIcon name="arrow-up-right" size={12} />
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </DataTable>
      </SectionCard>
    </div>
  );
}
