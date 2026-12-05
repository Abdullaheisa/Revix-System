"use client";

import { Fragment, useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import {
  useGetPlatformOverviewQuery,
  useListPlatformCompaniesQuery,
  type PlatformCompanyDto,
  type PlatformTelemetryHistoryPointDto,
} from "@/store/api/platformAdminApi";
import { DataTable } from "@/components/ui/DataTable";
import { TableEmptyRow } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { RevixIcon } from "@/components/ui/RevixIcons";
import {
  MODE_LABELS,
  evaluateServerHealth,
  formatStorageBytes,
  formatUptime,
} from "./platformAdminMeta";

interface PlatformResourcesViewProps {
  isRtl: boolean;
}

function TelemetrySparkline({
  points,
  valueSelector,
  maxHint,
  strokeColor,
  fillColor,
}: {
  points: PlatformTelemetryHistoryPointDto[];
  valueSelector: (p: PlatformTelemetryHistoryPointDto) => number;
  maxHint?: number;
  strokeColor: string;
  fillColor: string;
}) {
  if (!points || points.length < 2) {
    return (
      <div className="flex h-14 items-center justify-center rounded-lg bg-slate-50 text-[11px] text-slate-400">
        Collecting live samples...
      </div>
    );
  }

  const w = 280;
  const h = 52;
  const vals = points.map(valueSelector);
  const maxVal = Math.max(maxHint ?? 0, ...vals, 1);

  const coords = vals.map((v, idx) => {
    const x = (idx / (vals.length - 1)) * w;
    const y = h - Math.min(1, Math.max(0, v / maxVal)) * (h - 8) - 4;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const linePoints = coords.join(" ");
  const areaPoints = `0,${h} ${linePoints} ${w},${h}`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-14 w-full overflow-visible"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polygon points={areaPoints} fill={fillColor} />
      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={linePoints}
      />
    </svg>
  );
}

export function PlatformResourcesView({ isRtl }: PlatformResourcesViewProps) {
  const [livePolling, setLivePolling] = useState(true);
  const [treeMode, setTreeMode] = useState<"tree" | "flat">("tree");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const {
    data: overviewRes,
    isLoading: isOverviewLoading,
    refetch: refetchOverview,
  } = useGetPlatformOverviewQuery(undefined, {
    pollingInterval: livePolling ? 5000 : 0,
  });

  const {
    data: companiesRes,
    isLoading: isLoadingCompanies,
    refetch: refetchCompanies,
  } = useListPlatformCompaniesQuery(undefined, {
    pollingInterval: livePolling ? 15000 : 0,
  });

  const overview = overviewRes?.data;
  const telemetry = overview?.serverTelemetry;
  const companies = useMemo(() => companiesRes?.data ?? [], [companiesRes?.data]);
  const health = evaluateServerHealth(telemetry);

  // Calculate weighted load units across all companies to show honest % load attribution
  const calcLoadWeight = (c: PlatformCompanyDto) => {
    const storageKb = (c.storageTotalBytes ?? 0) / 1024;
    const records = c.dbRecordCount ?? 0;
    const api = c.partnerApiRequestsTotal ?? 0;
    return Math.max(1, records * 12 + storageKb * 0.5 + api * 2 + c.vehicleCount * 15);
  };

  const totalPlatformWeight = useMemo(
    () => companies.reduce((sum, c) => sum + calcLoadWeight(c), 0) || 1,
    [companies],
  );

  const childrenByParent = useMemo(() => {
    const map = new Map<string, PlatformCompanyDto[]>();
    const ids = new Set(companies.map((c) => c.id));
    for (const c of companies) {
      if (c.operatingMode === "local_partner" && c.parentCompanyId && ids.has(c.parentCompanyId)) {
        const arr = map.get(c.parentCompanyId) ?? [];
        arr.push(c);
        map.set(c.parentCompanyId, arr);
      }
    }
    return map;
  }, [companies]);

  const sortedRows = useMemo(() => {
    const ids = new Set(companies.map((c) => c.id));
    const base =
      treeMode === "flat"
        ? [...companies]
        : companies.filter(
            (c) =>
              c.operatingMode !== "local_partner" ||
              !c.parentCompanyId ||
              !ids.has(c.parentCompanyId),
          );

    return base.sort((a, b) => {
      const aKids = treeMode === "tree" ? childrenByParent.get(a.id) ?? [] : [];
      const bKids = treeMode === "tree" ? childrenByParent.get(b.id) ?? [] : [];
      const aScore = [a, ...aKids].reduce((s, x) => s + calcLoadWeight(x), 0);
      const bScore = [b, ...bKids].reduce((s, x) => s + calcLoadWeight(x), 0);
      return bScore - aScore;
    });
  }, [companies, treeMode, childrenByParent]);

  const isContainerMode = telemetry?.allocationMode === "container";
  const heapUsed = telemetry?.heapUsedBytes ?? 0;
  const heapLimit = telemetry?.heapLimitBytes ?? telemetry?.ramTotalBytes ?? 1;
  const heapPct = heapLimit > 0 ? Math.min(100, Math.round((heapUsed / heapLimit) * 100)) : 0;

  const renderAttributionRow = (c: PlatformCompanyDto, isChild = false) => {
    const modeMeta = MODE_LABELS[c.operatingMode];
    const kids = treeMode === "tree" && !isChild ? childrenByParent.get(c.id) ?? [] : [];
    const isExpanded = Boolean(expandedIds[c.id]);

    const group = [c, ...kids];
    const branches = group.reduce((s, x) => s + x.branchCount, 0);
    const vehicles = group.reduce((s, x) => s + x.vehicleCount, 0);
    const contracts = group.reduce((s, x) => s + x.contractCount, 0);
    const records = group.reduce((s, x) => s + (x.dbRecordCount ?? 0), 0);
    const storage = group.reduce((s, x) => s + (x.storageTotalBytes ?? 0), 0);
    const api = group.reduce((s, x) => s + x.partnerApiRequestsTotal, 0);
    const sharePct = Number(
      Math.min(
        100,
        (group.reduce((s, x) => s + calcLoadWeight(x), 0) / totalPlatformWeight) * 100,
      ).toFixed(1),
    );

    return (
      <Fragment key={c.id}>
        <tr className={isChild ? "bg-slate-50/90" : "bg-white hover:bg-slate-50/70"}>
          <td className="px-4 py-3">
            <div className={`flex items-center gap-2 ${isChild ? "ps-6" : ""}`}>
              {isChild ? (
                <span className="font-mono text-xs text-slate-400">└─</span>
              ) : kids.length > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    setExpandedIds((p) => ({ ...p, [c.id]: !p[c.id] }))
                  }
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-slate-200 bg-slate-50 text-slate-600 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  <RevixIcon
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={13}
                  />
                </button>
              ) : null}
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Link
                    href={`/platform-admin/companies/${c.id}`}
                    className="font-bold text-slate-900 hover:text-revix-primary hover:underline"
                  >
                    {c.name}
                  </Link>
                  {kids.length > 0 && (
                    <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-mono text-[10px] font-bold text-indigo-800">
                      +{kids.length} {isRtl ? "محلية" : "local"}
                    </span>
                  )}
                </div>
                <div className="text-[10.5px] text-slate-500">
                  {modeMeta ? (isRtl ? modeMeta.ar : modeMeta.en) : c.operatingMode}
                </div>
              </div>
            </div>
          </td>
          <td className="px-3 py-3 text-center font-mono font-semibold text-slate-800" dir="ltr">
            {branches}B · {vehicles}V · {contracts}C
          </td>
          <td className="px-3 py-3 text-center font-mono font-semibold text-slate-800" dir="ltr">
            {records.toLocaleString()}
          </td>
          <td className="px-3 py-3 text-center font-mono font-bold text-slate-900" dir="ltr">
            {formatStorageBytes(storage)}
          </td>
          <td className="px-3 py-3 text-center font-mono font-semibold text-slate-800" dir="ltr">
            {api.toLocaleString()}
          </td>
          <td className="px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 min-w-[70px]">
                <div
                  className="h-full rounded-full bg-revix-primary"
                  style={{ width: `${Math.max(3, sharePct)}%` }}
                />
              </div>
              <span className="w-11 text-end font-mono text-[11px] font-bold text-slate-800" dir="ltr">
                {sharePct}%
              </span>
            </div>
          </td>
          <td className="px-4 py-3 text-end">
            <Link
              href={`/platform-admin/companies/${c.id}`}
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-slate-800 hover:border-revix-primary hover:text-revix-primary"
            >
              <span>{isRtl ? "فحص" : "Inspect"}</span>
              <RevixIcon name="arrow-up-right" size={12} />
            </Link>
          </td>
        </tr>
        {isExpanded && kids.map((child) => renderAttributionRow(child, true))}
      </Fragment>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            {isRtl
              ? "مراقبة موارد السيرفر الفعلية وتوزيع الأحمال"
              : "Live Server Telemetry & Tenant Load Attribution"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            {isRtl
              ? "قياس دقيق وحقيقي لاستهلاك عملية Revix (RSS / V8 Heap / Container cgroup)، المعالج، قاعدة بيانات PostgreSQL، ونصيب كل شركة."
              : "Accurate process-level & container-cgroup telemetry for Revix RAM, CPU, Event Loop, PostgreSQL, and per-tenant footprint."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLivePolling((v) => !v)}
            className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-xs font-bold transition-colors ${
              livePolling
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                livePolling ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
              }`}
            />
            <span>{livePolling ? (isRtl ? "تحديث حي (5ث)" : "Live (5s)") : isRtl ? "متوقف مؤقتاً" : "Paused"}</span>
          </button>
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
            <span>{isRtl ? "قراءة الآن" : "Sample Now"}</span>
          </Button>
        </div>
      </div>

      {/* Diagnostic Verdict Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${health.badgeCls}`}
            >
              <RevixIcon name="activity" size={18} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-extrabold text-slate-900">
                  {isRtl ? health.titleAr : health.titleEn}
                </h2>
                <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-slate-600" dir="ltr">
                  {isContainerMode
                    ? "Mode: Linux Container Quota (cgroup)"
                    : "Mode: Dedicated Node.js Process & V8 Ceiling"}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {isRtl ? health.reasonAr : health.reasonEn}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {isContainerMode
                  ? isRtl
                    ? "يتم حساب النسبة المئوية للرامات والمعالج بناءً على السعة المخصصة لحاوية السيرفر فقط، وليس السيرفر الفيزيائي المشترك."
                    : "RAM & CPU percentages reflect your isolated container limits, never the shared cloud host."
                  : isRtl
                    ? "تعمل البيئة بدون حد حاوية cgroup — يتم حساب ذاكرة تطبيق Revix الفعلية (RSS & V8 Heap) بمعزل عن استهلاك برامج نظام التشغيل الأخرى."
                    : "Running outside a constrained container — measuring Revix's exact RSS & V8 Heap isolated from OS background apps."}
              </p>
            </div>
          </div>

          {telemetry && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-end">
              <div className="text-[10.5px] font-semibold text-slate-500">
                {isRtl ? "مدة التشغيل المستمر" : "Process Uptime"}
              </div>
              <div className="font-mono text-base font-extrabold text-slate-900" dir="ltr">
                {formatUptime(telemetry.uptimeSeconds)}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4 Deep Infrastructure Gauges */}
      {isOverviewLoading && !telemetry ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
          {isRtl ? "جاري قراءة مؤشرات السيرفر الحية..." : "Sampling live server telemetry..."}
        </div>
      ) : telemetry ? (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {/* 1. Revix Memory (RSS & Container/Heap) */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>
                  {isContainerMode
                    ? isRtl
                      ? "رامات الحاوية (Container RAM)"
                      : "Container RAM"
                    : isRtl
                      ? "ذاكرة Revix الفعلية (Node RSS)"
                      : "Revix App Memory (RSS)"}
                </span>
                <span className="font-mono text-xs font-extrabold text-revix-primary" dir="ltr">
                  {health.ramPct}%
                </span>
              </div>

              <div className="font-mono text-xl font-extrabold text-slate-900" dir="ltr">
                {formatStorageBytes(telemetry.ramUsedBytes)}{" "}
                <span className="text-xs font-semibold text-slate-400">
                  / {formatStorageBytes(telemetry.ramTotalBytes)}
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${
                    health.ramPct >= 85
                      ? "bg-rose-500"
                      : health.ramPct >= 70
                        ? "bg-amber-500"
                        : "bg-emerald-600"
                  }`}
                  style={{ width: `${Math.max(3, health.ramPct)}%` }}
                />
              </div>

              <div className="space-y-1 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
                <div className="flex justify-between">
                  <span>V8 JS Heap</span>
                  <span className="font-mono font-semibold text-slate-900" dir="ltr">
                    {formatStorageBytes(telemetry.heapUsedBytes)} / {formatStorageBytes(telemetry.heapLimitBytes)} ({heapPct}%)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{isRtl ? "البافرز (Buffers)" : "External / Buffers"}</span>
                  <span className="font-mono font-semibold text-slate-800" dir="ltr">
                    {formatStorageBytes(telemetry.externalBytes)}
                  </span>
                </div>
                {telemetry.hostRamTotalBytes != null && !isContainerMode && (
                  <div className="flex justify-between text-[10.5px] text-slate-400">
                    <span>{isRtl ? "ذاكرة نظام التشغيل الكلية" : "Host OS Total RAM"}</span>
                    <span className="font-mono" dir="ltr">
                      {formatStorageBytes(telemetry.hostRamTotalBytes)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* 2. CPU & Event Loop */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>{isRtl ? "المعالج واستجابة السيرفر" : "CPU & Event Loop"}</span>
                <span className="font-mono text-xs font-extrabold text-sky-700" dir="ltr">
                  {telemetry.processCpuPercent ?? 0}%
                </span>
              </div>

              <div className="font-mono text-xl font-extrabold text-slate-900" dir="ltr">
                {telemetry.processCpuPercent ?? 0}%{" "}
                <span className="text-xs font-semibold text-slate-400">
                  ({telemetry.cpuCores} vCPU)
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${
                    health.cpuPct >= 85
                      ? "bg-rose-500"
                      : health.cpuPct >= 65
                        ? "bg-amber-500"
                        : "bg-sky-600"
                  }`}
                  style={{ width: `${Math.max(3, health.cpuPct)}%` }}
                />
              </div>

              <div className="space-y-1 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
                <div className="flex justify-between">
                  <span>{isRtl ? "زمن حلقة الأحداث (p99)" : "Event Loop p99"}</span>
                  <span className="font-mono font-semibold text-slate-900" dir="ltr">
                    {telemetry.eventLoopP99Ms ?? 0} ms
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{isRtl ? "المتوسط (Mean)" : "Event Loop Mean"}</span>
                  <span className="font-mono font-semibold text-slate-800" dir="ltr">
                    {telemetry.eventLoopMeanMs ?? 0} ms
                  </span>
                </div>
                <div className="truncate text-[10.5px] text-slate-400" dir="ltr" title={telemetry.cpuModel}>
                  {telemetry.cpuModel || `${telemetry.cpuCores} Cores`}
                </div>
              </div>
            </div>

            {/* 3. PostgreSQL Database */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>{isRtl ? "قاعدة البيانات (PostgreSQL)" : "PostgreSQL Engine"}</span>
                <span className="font-mono text-xs font-extrabold text-indigo-700" dir="ltr">
                  {health.dbConnPct}% Conns
                </span>
              </div>

              <div className="font-mono text-xl font-extrabold text-slate-900" dir="ltr">
                {formatStorageBytes(telemetry.dbSizeBytes)}
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all"
                  style={{ width: `${Math.max(4, health.dbConnPct)}%` }}
                />
              </div>

              <div className="space-y-1 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
                <div className="flex justify-between">
                  <span>{isRtl ? "الاتصالات النشطة" : "Active Connections"}</span>
                  <span className="font-mono font-semibold text-slate-900" dir="ltr">
                    {telemetry.dbActiveConnections ?? 1} / {telemetry.dbMaxConnections ?? 100}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{isRtl ? "إجمالي سجلات الشركات" : "Tenant DB Rows"}</span>
                  <span className="font-mono font-semibold text-slate-800" dir="ltr">
                    {(telemetry.totalDbRecords ?? 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* 4. Storage & Uploads */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>{isRtl ? "ملفات وتخزين الشركات" : "Tenant Storage & Disk"}</span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700" dir="ltr">
                  {overview?.totalCompanies ?? companies.length} Tenants
                </span>
              </div>

              <div className="font-mono text-xl font-extrabold text-slate-900" dir="ltr">
                {formatStorageBytes(
                  telemetry.totalTenantStorageBytes ?? telemetry.uploadsDiskBytes,
                )}
              </div>

              <div className="space-y-1 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
                <div className="flex justify-between">
                  <span>{isRtl ? "مجلد المرفوعات (Disk)" : "Uploads Folder"}</span>
                  <span className="font-mono font-semibold text-slate-900" dir="ltr">
                    {formatStorageBytes(telemetry.uploadsDiskBytes)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{isRtl ? "إجمالي السيارات / العقود" : "Total Fleet / Contracts"}</span>
                  <span className="font-mono font-semibold text-slate-800" dir="ltr">
                    {overview?.totalVehicles ?? 0}V · {overview?.totalContracts ?? 0}C
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{isRtl ? "إجمالي طلبات API" : "Partner API Calls"}</span>
                  <span className="font-mono font-semibold text-slate-800" dir="ltr">
                    {(overview?.totalApiRequests ?? 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Live 60s Sparklines */}
          {telemetry.history && telemetry.history.length > 1 && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">
                    {isRtl ? "منحنى استهلاك المعالج المباشر (آخر دقيقة)" : "Live Process CPU % (Last 60s)"}
                  </span>
                  <span className="font-mono font-bold text-sky-700" dir="ltr">
                    {telemetry.processCpuPercent ?? 0}%
                  </span>
                </div>
                <TelemetrySparkline
                  points={telemetry.history}
                  valueSelector={(p) => p.cpuPercent}
                  maxHint={100}
                  strokeColor="#0284c7"
                  fillColor="rgba(2, 132, 199, 0.10)"
                />
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">
                    {isRtl ? "منحنى ذاكرة Revix RSS المباشر (آخر دقيقة)" : "Live Revix Memory RSS (Last 60s)"}
                  </span>
                  <span className="font-mono font-bold text-emerald-700" dir="ltr">
                    {formatStorageBytes(telemetry.processRssBytes)}
                  </span>
                </div>
                <TelemetrySparkline
                  points={telemetry.history}
                  valueSelector={(p) => p.rssBytes}
                  maxHint={telemetry.ramTotalBytes}
                  strokeColor="#059669"
                  fillColor="rgba(5, 150, 105, 0.10)"
                />
              </div>
            </div>
          )}
        </>
      ) : null}

      {/* Per-Company Load Attribution Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              {isRtl
                ? "توزيع أحمال السيرفر على الشركات والشبكات"
                : "Tenant & Network Server Load Attribution"}
            </h2>
            <p className="text-[11px] text-slate-500">
              {isRtl
                ? "مرتبة تنازلياً حسب الاستهلاك الفعلي للتخزين وسجلات قاعدة البيانات والأسطول وطلبات الـ API."
                : "Ranked by combined storage bytes, database records, fleet size, and API traffic."}
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setTreeMode("tree")}
              className={`cursor-pointer rounded-md px-2.5 py-1 font-semibold ${
                treeMode === "tree"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {isRtl ? "تجميع الشبكات (الأم + المحلية)" : "Network Rollup"}
            </button>
            <button
              type="button"
              onClick={() => setTreeMode("flat")}
              className={`cursor-pointer rounded-md px-2.5 py-1 font-semibold ${
                treeMode === "flat"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {isRtl ? "كل شركة منفردة" : "Individual Companies"}
            </button>
          </div>
        </div>

        <DataTable className="text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-600">
              <th className="px-4 py-3 text-start">{isRtl ? "الشركة / الشبكة" : "Company / Network"}</th>
              <th className="px-3 py-3 text-center">{isRtl ? "الفروع · السيارات · العقود" : "Scale"}</th>
              <th className="px-3 py-3 text-center">{isRtl ? "سجلات DB" : "DB Rows"}</th>
              <th className="px-3 py-3 text-center">{isRtl ? "حجم التخزين" : "Storage"}</th>
              <th className="px-3 py-3 text-center">{isRtl ? "طلبات API" : "API Calls"}</th>
              <th className="px-4 py-3 text-start">{isRtl ? "نسبة الحمل من المنصة" : "Platform Load Share"}</th>
              <th className="px-4 py-3 text-end">{isRtl ? "التفاصيل" : "Inspect"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80">
            {isLoadingCompanies ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-xs text-slate-500">
                  {isRtl ? "جاري التحميل..." : "Loading..."}
                </td>
              </tr>
            ) : sortedRows.length === 0 ? (
              <TableEmptyRow
                colSpan={7}
                title={isRtl ? "لا توجد شركات" : "No companies"}
                description={isRtl ? "لم يتم تسجيل شركات بعد." : "No companies registered yet."}
              />
            ) : (
              sortedRows.map((c) => renderAttributionRow(c, false))
            )}
          </tbody>
        </DataTable>
      </div>
    </div>
  );
}
