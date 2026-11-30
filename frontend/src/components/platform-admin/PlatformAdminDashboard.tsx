"use client";

import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import {
  useGetPlatformOverviewQuery,
  useListPlatformCompaniesQuery,
  type CompanyBillingStatus,
} from "@/store/api/platformAdminApi";
import { DetailTileGrid } from "@/components/shared/workspace";
import { SectionCard } from "@/components/ui/SectionCard";
import { DataTable } from "@/components/ui/DataTable";
import { TableEmptyRow } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { RevixIcon } from "@/components/ui/RevixIcons";
import {
  BILLING_STATUS_META,
  MODE_LABELS,
  fmtDate,
  formatStorageBytes,
} from "./platformAdminMeta";

interface PlatformAdminDashboardProps {
  isRtl: boolean;
}

export function PlatformAdminDashboard({ isRtl }: PlatformAdminDashboardProps) {
  const { data: overviewRes, refetch: refetchOverview } =
    useGetPlatformOverviewQuery();
  const {
    data: companiesRes,
    isLoading: isLoadingCompanies,
    refetch: refetchCompanies,
  } = useListPlatformCompaniesQuery();

  const overview = overviewRes?.data;
  const companies = useMemo(() => companiesRes?.data ?? [], [companiesRes?.data]);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | CompanyBillingStatus>("all");

  // Top-level list shows Parent (network_main) & Independent companies only;
  // Local partner companies are nested inside their Parent Company's page.
  const topLevelCompanies = useMemo(
    () => companies.filter((c) => c.operatingMode !== "local_partner"),
    [companies],
  );

  const filteredCompanies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return topLevelCompanies.filter((c) => {
      if (statusFilter !== "all" && c.billingStatus !== statusFilter) return false;
      if (!q) return true;
      const telemetry = overview?.serverTelemetry;
  const ramPct =
    telemetry && telemetry.ramTotalBytes > 0
      ? Math.round((telemetry.ramUsedBytes / telemetry.ramTotalBytes) * 100)
      : 0;
  const serverHealthBadge =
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
        c.name.toLowerCase().includes(q) ||
        c.legalName.toLowerCase().includes(q) ||
        c.ownerName.toLowerCase().includes(q) ||
        c.ownerEmail.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.countryCode.toLowerCase().includes(q)
      );
    });
  }, [topLevelCompanies, searchQuery, statusFilter]);

  const revenueSummary = useMemo(() => {
    const entries = Object.entries(overview?.revenueByCurrency ?? {});
    if (entries.length === 0) return "0";
    return entries
      .map(([curr, total]) => `${Number(total).toLocaleString()} ${curr}`)
      .join(" · ");
  }, [overview?.revenueByCurrency]);

  const telemetry = overview?.serverTelemetry;
  const ramPct =
    telemetry && telemetry.ramTotalBytes > 0
      ? Math.round((telemetry.ramUsedBytes / telemetry.ramTotalBytes) * 100)
      : 0;
  const serverHealthBadge =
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
      {/* Page Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-revix-dark sm:text-xl">
            {isRtl ? "نظرة عامة والشركات" : "Platform Overview & Companies"}
          </h1>
          <p className="text-xs text-revix-secondary">
            {isRtl
              ? "اضغط على أي شركة أم أو مستقلة لفتح صفحتها الكاملة ومتابعة فروعها وسياراتها وشركاتها المحلية واستهلاكها الحقيقي."
              : "Open any parent or independent company to view its local partners, real resource usage, invoices, limits, and actions."}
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
          <span>{isRtl ? "تحديث البيانات" : "Refresh"}</span>
        </Button>
      </div>

      {/* Executive KPIs */}
      <DetailTileGrid
        columns={4}
        items={[
          {
            label: isRtl ? "الشركات الرئيسية والمستقلة" : "Parent & Independent",
            value: String(overview?.topLevelCompanies ?? topLevelCompanies.length),
            valueClassName: "font-mono text-lg font-extrabold text-revix-dark",
          },
          {
            label: isRtl ? "الشركات المحلية (داخل الشبكات)" : "Local Partner Companies",
            value: String(overview?.localPartnerCompanies ?? 0),
            valueClassName: "font-mono text-lg font-extrabold text-revix-primary",
          },
          {
            label: isRtl ? "دافعة / تجربة / موقوفة" : "Paid / Trial / Suspended",
            value: `${overview?.paidCompanies ?? 0} / ${overview?.trialCompanies ?? 0} / ${overview?.suspendedCompanies ?? 0}`,
            valueClassName: "font-mono text-base font-extrabold text-emerald-700",
          },
          {
            label: isRtl ? "إجمالي المحصّل" : "Total Collected",
            value: revenueSummary,
            valueClassName: "font-mono text-base font-extrabold text-revix-primary",
          },
          {
            label: isRtl ? "إجمالي الفروع" : "Total Branches",
            value: String(overview?.totalBranches ?? 0),
            valueClassName: "font-mono font-bold text-revix-dark",
          },
          {
            label: isRtl ? "إجمالي السيارات" : "Total Vehicles",
            value: String(overview?.totalVehicles ?? 0),
            valueClassName: "font-mono font-bold text-revix-dark",
          },
          {
            label: isRtl ? "إجمالي العقود" : "Total Contracts",
            value: String(overview?.totalContracts ?? 0),
            valueClassName: "font-mono font-bold text-revix-dark",
          },
          {
            label: isRtl ? "طلبات Partner API" : "Partner API Requests",
            value: Number(overview?.totalApiRequests ?? 0).toLocaleString(),
            valueClassName: "font-mono font-bold text-revix-dark",
          },
        ]}
      />

      {telemetry && (
        <SectionCard
          title={isRtl ? "صحة السيرفر واستهلاك الموارد الفعلي" : "Live Server Health & Capacity"}
          rightSlot={
            <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${serverHealthBadge.cls}`}>
              {isRtl ? serverHealthBadge.ar : serverHealthBadge.en}
            </span>
          }
        >
          <DetailTileGrid
            columns={4}
            items={[
              {
                label: isRtl ? "المعالج (CPU)" : "CPU Cores & Load",
                value: (
                  <span dir="ltr" className="inline-block">
                    {`${telemetry.cpuCores} Cores · Load ${telemetry.loadAvg1m}`}
                  </span>
                ),
                valueClassName: "font-mono font-bold text-revix-dark",
              },
              {
                label: isRtl ? "الرامات المستخدمة (RAM)" : "System RAM Usage",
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
                label: isRtl ? "استهلاك الباك إند / ملفات القرص" : "Node RSS / Uploads Disk",
                value: (
                  <span dir="ltr" className="inline-block">
                    {`${formatStorageBytes(telemetry.processRssBytes)} / ${formatStorageBytes(telemetry.uploadsDiskBytes)}`}
                  </span>
                ),
                valueClassName: "font-mono font-semibold text-revix-dark",
              },
            ]}
          />
        </SectionCard>
      )}

      {/* Top-level Companies Table */}
      <SectionCard
        title={isRtl ? "الشركات الأم والمستقلة" : "Parent & Independent Companies"}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isRtl ? "بحث باسم الشركة أو المالك..." : "Search company or owner..."}
              className="h-9 w-56 rounded-lg border border-revix-border bg-white px-3 text-xs outline-none focus:border-revix-primary"
            />
            <div className="flex flex-wrap gap-1">
              {(["all", "paid", "trial", "unpaid", "suspended"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    statusFilter === st
                      ? "border-revix-primary bg-revix-primary text-white"
                      : "border-revix-border bg-white text-revix-secondary hover:text-revix-dark"
                  }`}
                >
                  {st === "all"
                    ? isRtl
                      ? "الكل"
                      : "All"
                    : isRtl
                      ? BILLING_STATUS_META[st].ar
                      : BILLING_STATUS_META[st].en}
                </button>
              ))}
            </div>
          </div>
        }
      >
        <DataTable className="text-xs">
          <thead>
            <tr className="border-b border-revix-border bg-revix-surface/70 text-[11px] font-semibold text-revix-secondary">
              <th className="px-3.5 py-2.5 text-start">{isRtl ? "الشركة والنوع" : "Company"}</th>
              <th className="px-3 py-2.5 text-start">{isRtl ? "المالك" : "Owner"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "الشركات المحلية" : "Local Partners"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "الفروع / السيارات / العقود" : "Branches / Fleet / Contracts"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "حالة الدفع" : "Billing Status"}</th>
              <th className="px-3 py-2.5 text-start">{isRtl ? "تاريخ الانتهاء" : "Valid Until"}</th>
              <th className="px-3.5 py-2.5 text-end">{isRtl ? "فتح الملف" : "Manage"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-revix-border/60">
            {isLoadingCompanies ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-xs text-revix-secondary">
                  {isRtl ? "جاري تحميل الشركات..." : "Loading companies..."}
                </td>
              </tr>
            ) : filteredCompanies.length === 0 ? (
              <TableEmptyRow
                colSpan={7}
                title={isRtl ? "لا توجد شركات مطابقة" : "No matching companies"}
                description={
                  isRtl
                    ? "لم يتم العثور على شركات مطابقة للبحث أو الفلتر الحالي."
                    : "No companies match the current search or filter."
                }
              />
            ) : (
              filteredCompanies.map((c) => {
                const meta = BILLING_STATUS_META[c.billingStatus] ?? BILLING_STATUS_META.trial;
                const modeMeta = MODE_LABELS[c.operatingMode];
                const validDate =
                  c.billingStatus === "paid" ? fmtDate(c.paidUntil) : fmtDate(c.trialEndsAt);

                const telemetry = overview?.serverTelemetry;
  const ramPct =
    telemetry && telemetry.ramTotalBytes > 0
      ? Math.round((telemetry.ramUsedBytes / telemetry.ramTotalBytes) * 100)
      : 0;
  const serverHealthBadge =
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
                  <tr key={c.id} className="transition-colors hover:bg-revix-surface/40">
                    <td className="px-3.5 py-3">
                      <Link
                        href={`/platform-admin/companies/${c.id}`}
                        className="font-bold text-revix-primary hover:underline"
                      >
                        {c.name}
                      </Link>
                      <div className="mt-0.5 text-[11px] text-revix-secondary">
                        {c.countryCode} · {modeMeta ? (isRtl ? modeMeta.ar : modeMeta.en) : c.operatingMode}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-semibold text-revix-dark">{c.ownerName || "—"}</div>
                      <div className="font-mono text-[11px] text-revix-secondary" dir="ltr">
                        {c.ownerEmail || c.email || "—"}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center whitespace-nowrap">
                      {c.operatingMode === "network_main" ? (
                        <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-revix-primary">
                          {c.localPartnerCount} {isRtl ? "شركة محلية" : "local"}
                        </span>
                      ) : (
                        <span className="text-revix-muted">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center font-mono text-[11px] font-semibold text-revix-dark whitespace-nowrap">
                      {c.branchCount} {isRtl ? "فرع" : "Br"} · {c.vehicleCount} {isRtl ? "سيارة" : "Veh"} · {c.contractCount} {isRtl ? "عقد" : "Ctr"}
                    </td>
                    <td className="px-3 py-3 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.cls}`}
                      >
                        {isRtl ? meta.ar : meta.en}
                      </span>
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-revix-dark whitespace-nowrap" dir="ltr">
                      {validDate}
                    </td>
                    <td className="px-3.5 py-3 text-end whitespace-nowrap">
                      <Link
                        href={`/platform-admin/companies/${c.id}`}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-revix-border bg-white px-3 text-[11px] font-bold text-revix-primary transition-colors hover:border-revix-primary/40 hover:bg-emerald-50/50"
                      >
                        <span>{isRtl ? "فتح الصفحة" : "Open"}</span>
                        <RevixIcon name="arrow-up-right" size={13} />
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
