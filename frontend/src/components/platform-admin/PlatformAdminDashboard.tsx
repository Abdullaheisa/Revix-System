"use client";

import { Fragment, useMemo, useState, type FormEvent } from "react";
import { Link } from "@/i18n/navigation";
import {
  useGetPlatformOverviewQuery,
  useListPlatformCompaniesQuery,
  useRecordCompanyPaymentMutation,
  useUpdateCompanyBillingStatusMutation,
  type CompanyBillingStatus,
  type PlatformCompanyDto,
  type PlatformPaymentMethod,
} from "@/store/api/platformAdminApi";
import { StudioModal } from "@/components/shared/workspace";
import { DataTable } from "@/components/ui/DataTable";
import { TableEmptyRow } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormField";
import { RevixSelect } from "@/components/ui/RevixSelect";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { Alert } from "@/components/ui/Alert";
import { getApiErrorMessage } from "@/lib/api/errors";
import {
  BILLING_STATUS_META,
  MODE_LABELS,
  PAYMENT_METHOD_META,
  evaluateServerHealth,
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

  const [updateBillingStatus, { isLoading: isUpdatingStatus }] =
    useUpdateCompanyBillingStatusMutation();
  const [recordPayment, { isLoading: isRecordingPayment }] =
    useRecordCompanyPaymentMutation();

  const overview = overviewRes?.data;
  const companies = useMemo(() => companiesRes?.data ?? [], [companiesRes?.data]);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | CompanyBillingStatus>("all");
  const [viewMode, setViewMode] = useState<"tree" | "flat">("tree");
  const [expandedParentIds, setExpandedParentIds] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Quick Record Payment Modal
  const [payingCompany, setPayingCompany] = useState<PlatformCompanyDto | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payCurrency, setPayCurrency] = useState("KWD");
  const [payMethod, setPayMethod] = useState<PlatformPaymentMethod>("bank_transfer");
  const [payMonths, setPayMonths] = useState(1);
  const [payRef, setPayRef] = useState("");

  // Map children by parentCompanyId
  const childrenByParent = useMemo(() => {
    const map = new Map<string, PlatformCompanyDto[]>();
    const companyIdSet = new Set(companies.map((c) => c.id));
    for (const c of companies) {
      if (
        c.operatingMode === "local_partner" &&
        c.parentCompanyId &&
        companyIdSet.has(c.parentCompanyId)
      ) {
        const list = map.get(c.parentCompanyId) ?? [];
        list.push(c);
        map.set(c.parentCompanyId, list);
      }
    }
    return map;
  }, [companies]);

  const topRows = useMemo(() => {
    if (viewMode === "flat") return companies;
    const companyIdSet = new Set(companies.map((c) => c.id));
    // Include parent/independent companies + any local company that has no linked parent
    return companies.filter(
      (c) =>
        c.operatingMode !== "local_partner" ||
        !c.parentCompanyId ||
        !companyIdSet.has(c.parentCompanyId),
    );
  }, [companies, viewMode]);

  const filteredTopRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matchesCompany = (c: PlatformCompanyDto) => {
      if (statusFilter !== "all" && c.billingStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.legalName.toLowerCase().includes(q) ||
        c.ownerName.toLowerCase().includes(q) ||
        c.ownerEmail.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.countryCode.toLowerCase().includes(q)
      );
    };

    return topRows.filter((row) => {
      if (matchesCompany(row)) return true;
      if (viewMode === "tree") {
        const kids = childrenByParent.get(row.id) ?? [];
        return kids.some(matchesCompany);
      }
      return false;
    });
  }, [topRows, searchQuery, statusFilter, viewMode, childrenByParent]);

  const revenueSummary = useMemo(() => {
    const entries = Object.entries(overview?.revenueByCurrency ?? {});
    if (entries.length === 0) return "0";
    return entries
      .map(([curr, total]) => `${Number(total).toLocaleString()} ${curr}`)
      .join(" · ");
  }, [overview?.revenueByCurrency]);

  const telemetry = overview?.serverTelemetry;
  const health = evaluateServerHealth(telemetry);

  const toggleExpand = (id: string) => {
    setExpandedParentIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  async function handleExtendTrial14d(c: PlatformCompanyDto) {
    setErrorMsg(null);
    setFeedback(null);
    const base =
      c.trialEndsAt && new Date(c.trialEndsAt) > new Date()
        ? new Date(c.trialEndsAt)
        : new Date();
    base.setDate(base.getDate() + 14);
    try {
      await updateBillingStatus({
        companyId: c.id,
        billingStatus: c.billingStatus === "paid" ? "paid" : "trial",
        trialEndsAt: base.toISOString(),
      }).unwrap();
      setFeedback(
        isRtl
          ? `تم تمديد الفترة التجريبية لشركة ${c.name} لمدة 14 يوماً.`
          : `Extended trial by 14 days for ${c.name}.`,
      );
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err) || (isRtl ? "تعذر التحديث." : "Failed."));
    }
  }

  async function handleToggleSuspend(c: PlatformCompanyDto) {
    setErrorMsg(null);
    setFeedback(null);
    const nextStatus: CompanyBillingStatus =
      c.billingStatus === "suspended" ? "trial" : "suspended";
    try {
      await updateBillingStatus({
        companyId: c.id,
        billingStatus: nextStatus,
      }).unwrap();
      setFeedback(
        nextStatus === "suspended"
          ? isRtl
            ? `تم إيقاف شركة ${c.name}.`
            : `Suspended ${c.name}.`
          : isRtl
            ? `تم إعادة تفعيل شركة ${c.name}.`
            : `Reactivated ${c.name}.`,
      );
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err) || (isRtl ? "تعذر تحديث الحالة." : "Failed."));
    }
  }

  async function handleQuickPayment(e: FormEvent) {
    e.preventDefault();
    if (!payingCompany) return;
    setErrorMsg(null);
    setFeedback(null);
    const amt = Number(payAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setErrorMsg(isRtl ? "أدخل مبلغاً صحيحاً." : "Enter a valid amount.");
      return;
    }
    try {
      await recordPayment({
        companyId: payingCompany.id,
        amount: amt,
        currency: payCurrency,
        paymentMethod: payMethod,
        periodMonths: payMonths,
        referenceNo: payRef.trim() || null,
      }).unwrap();
      setFeedback(
        isRtl
          ? `تم تسجيل دفعة لشركة ${payingCompany.name} وتفعيل الاشتراك.`
          : `Payment recorded for ${payingCompany.name}.`,
      );
      setPayingCompany(null);
      setPayAmount("");
      setPayRef("");
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err) || (isRtl ? "تعذر تسجيل الدفعة." : "Failed."));
    }
  }

  const renderCompanyRow = (c: PlatformCompanyDto, isChild = false) => {
    const meta = BILLING_STATUS_META[c.billingStatus] ?? BILLING_STATUS_META.trial;
    const modeMeta = MODE_LABELS[c.operatingMode];
    const validDate =
      c.billingStatus === "paid" ? fmtDate(c.paidUntil) : fmtDate(c.trialEndsAt);
    const kids = viewMode === "tree" && !isChild ? childrenByParent.get(c.id) ?? [] : [];
    const isExpanded = Boolean(expandedParentIds[c.id]);

    const treeBranches = kids.reduce((acc, k) => acc + k.branchCount, c.branchCount);
    const treeVehicles = kids.reduce((acc, k) => acc + k.vehicleCount, c.vehicleCount);
    const treeStorage = kids.reduce(
      (acc, k) => acc + (k.storageTotalBytes ?? 0),
      c.storageTotalBytes ?? 0,
    );

    return (
      <Fragment key={c.id}>
        <tr
          className={`transition-colors ${
            isChild
              ? "bg-slate-50/90 hover:bg-slate-100/75"
              : "bg-white hover:bg-slate-50/70"
          }`}
        >
          {/* Company & Hierarchy */}
          <td className="px-4 py-3.5">
            <div className={`flex items-start gap-2.5 ${isChild ? "ps-6" : ""}`}>
              {isChild ? (
                <span className="mt-1 font-mono text-xs text-slate-400 select-none">
                  {isRtl ? "└─" : "└─"}
                </span>
              ) : kids.length > 0 ? (
                <button
                  type="button"
                  onClick={() => toggleExpand(c.id)}
                  title={isRtl ? "عرض / إخفاء الشركات المحلية" : "Toggle local companies"}
                  className="mt-0.5 inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  <RevixIcon
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={13}
                  />
                </button>
              ) : (
                <span className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-100 text-slate-400">
                  <RevixIcon name="building-2" size={12} />
                </span>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Link
                    href={`/platform-admin/companies/${c.id}`}
                    className="font-bold text-slate-900 hover:text-revix-primary hover:underline"
                  >
                    {c.name}
                  </Link>
                  <span
                    className={`inline-flex rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                      modeMeta?.badgeCls ?? "border-slate-200 bg-slate-100 text-slate-700"
                    }`}
                  >
                    {modeMeta ? (isRtl ? modeMeta.ar : modeMeta.en) : c.operatingMode}
                  </span>
                  {kids.length > 0 && (
                    <button
                      type="button"
                      onClick={() => toggleExpand(c.id)}
                      className="cursor-pointer rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-mono text-[10px] font-bold text-indigo-800 hover:bg-indigo-100"
                    >
                      {kids.length} {isRtl ? "محلية" : "local"}
                    </button>
                  )}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                  <span className="font-mono font-semibold">{c.countryCode}</span>
                  <span>·</span>
                  <span>{c.ownerName || "—"}</span>
                  {c.ownerUserId ? (
                    <Link
                      href={`/platform-admin/users/${c.ownerUserId}`}
                      className="font-mono text-[10.5px] text-revix-primary hover:underline"
                      dir="ltr"
                    >
                      ({c.ownerEmail || c.email})
                    </Link>
                  ) : (
                    <span className="font-mono text-[10.5px]" dir="ltr">
                      ({c.ownerEmail || c.email})
                    </span>
                  )}
                </div>
              </div>
            </div>
          </td>

          {/* Scale: Branches / Vehicles / Contracts */}
          <td className="px-3 py-3.5 text-center whitespace-nowrap">
            <div className="font-mono text-xs font-bold text-slate-900" dir="ltr">
              {c.branchCount}B · {c.vehicleCount}V · {c.contractCount}C
            </div>
            {kids.length > 0 && (
              <div className="mt-0.5 text-[10.5px] font-medium text-emerald-700">
                {isRtl ? "إجمالي الشجرة:" : "Tree:"}{" "}
                <span className="font-mono font-bold" dir="ltr">
                  {treeBranches}B · {treeVehicles}V
                </span>
              </div>
            )}
          </td>

          {/* Server Footprint */}
          <td className="px-3 py-3.5 text-center whitespace-nowrap">
            <div className="font-mono text-xs font-bold text-slate-800" dir="ltr">
              {formatStorageBytes(kids.length > 0 ? treeStorage : c.storageTotalBytes)}
            </div>
            <div className="mt-0.5 font-mono text-[10.5px] text-slate-500" dir="ltr">
              {(c.dbRecordCount ?? 0).toLocaleString()} rows ·{" "}
              {c.partnerApiRequestsTotal.toLocaleString()} API
            </div>
          </td>

          {/* Billing Status & Expiry */}
          <td className="px-3 py-3.5 text-center whitespace-nowrap">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.cls}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${meta.dotCls}`} />
              {isRtl ? meta.ar : meta.en}
            </span>
            <div className="mt-1 font-mono text-[10.5px] text-slate-500" dir="ltr">
              {validDate}
            </div>
          </td>

          {/* Quick Actions */}
          <td className="px-4 py-3.5 text-end whitespace-nowrap">
            <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPayingCompany(c);
                  setPayCurrency(c.baseCurrency || "KWD");
                }}
                className="inline-flex h-7 cursor-pointer items-center rounded-lg bg-revix-primary px-2.5 text-[11px] font-bold text-white transition-colors hover:bg-revix-primary-hover"
              >
                {isRtl ? "تسجيل دفعة" : "Pay"}
              </button>
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => void handleExtendTrial14d(c)}
                className="inline-flex h-7 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                +14d
              </button>
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => void handleToggleSuspend(c)}
                className={`inline-flex h-7 cursor-pointer items-center rounded-lg border px-2 text-[11px] font-semibold transition-colors disabled:opacity-50 ${
                  c.billingStatus === "suspended"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                }`}
              >
                {c.billingStatus === "suspended"
                  ? isRtl
                    ? "تفعيل"
                    : "Activate"
                  : isRtl
                    ? "إيقاف"
                    : "Suspend"}
              </button>
              <Link
                href={`/platform-admin/companies/${c.id}`}
                className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-[11px] font-bold text-slate-900 transition-colors hover:border-revix-primary hover:text-revix-primary"
              >
                <span>{isRtl ? "التفاصيل" : "Open"}</span>
                <RevixIcon name="arrow-up-right" size={12} />
              </Link>
            </div>
          </td>
        </tr>

        {isExpanded && kids.map((child) => renderCompanyRow(child, true))}
      </Fragment>
    );
  };

  const totalCompaniesCount = overview?.totalCompanies ?? companies.length;
  const paidPct =
    totalCompaniesCount > 0
      ? Math.round(((overview?.paidCompanies ?? 0) / totalCompaniesCount) * 100)
      : 0;
  const trialPct =
    totalCompaniesCount > 0
      ? Math.round(((overview?.trialCompanies ?? 0) / totalCompaniesCount) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            {isRtl ? "إدارة الشركات والشبكات" : "Companies & Network Control"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            {isRtl
              ? "تحكم مركزي في الشركات الأم والشركات المحلية التابعة لها، الاشتراكات، التحصيل، واستهلاك الموارد الحقيقي."
              : "Centralized control over parent networks, local partner companies, billing status, and real infrastructure load."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/platform-admin/resources"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-50"
          >
            <RevixIcon name="activity" size={14} className="text-revix-primary" />
            <span>{isRtl ? "تقرير موارد السيرفر" : "Server Telemetry"}</span>
          </Link>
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
            <span>{isRtl ? "تحديث" : "Refresh"}</span>
          </Button>
        </div>
      </div>

      {feedback && <Alert variant="success" message={feedback} />}
      {errorMsg && <Alert variant="error" message={errorMsg} />}

      {/* 4 High-Contrast Executive KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Network Topology */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{isRtl ? "هيكل الشركات بالمنصة" : "Platform Companies"}</span>
            <span className="rounded-lg bg-emerald-50 p-1.5 text-revix-primary">
              <RevixIcon name="network" size={15} />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-extrabold text-slate-900" dir="ltr">
              {totalCompaniesCount}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              {isRtl ? "شركة مسجلة" : "total"}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-600">
            <span>
              {isRtl ? "أم ومستقلة:" : "Top-level:"}{" "}
              <strong className="font-mono text-slate-900">
                {overview?.topLevelCompanies ?? 0}
              </strong>
            </span>
            <span>
              {isRtl ? "محلية تابعة:" : "Local:"}{" "}
              <strong className="font-mono text-indigo-700">
                {overview?.localPartnerCompanies ?? 0}
              </strong>
            </span>
          </div>
        </div>

        {/* Card 2: Subscription Health */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{isRtl ? "توزيع الاشتراكات" : "Billing Health"}</span>
            <span className="rounded-lg bg-sky-50 p-1.5 text-sky-700">
              <RevixIcon name="shield-check" size={15} />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2" dir="ltr">
            <span className="font-mono text-2xl font-extrabold text-emerald-700">
              {overview?.paidCompanies ?? 0}
            </span>
            <span className="text-xs text-slate-400">/</span>
            <span className="font-mono text-lg font-bold text-sky-700">
              {overview?.trialCompanies ?? 0}
            </span>
            <span className="text-xs text-slate-400">/</span>
            <span className="font-mono text-lg font-bold text-rose-600">
              {(overview?.unpaidCompanies ?? 0) + (overview?.suspendedCompanies ?? 0)}
            </span>
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="bg-emerald-500" style={{ width: `${paidPct}%` }} />
              <div className="bg-sky-500" style={{ width: `${trialPct}%` }} />
            </div>
            <div className="flex justify-between text-[10.5px] text-slate-500">
              <span>{isRtl ? "نشط / تجربة / متوقف" : "Paid / Trial / Inactive"}</span>
              <Link href="/platform-admin/invoices" className="font-bold text-revix-primary hover:underline">
                {isRtl ? "الفواتير ←" : "Invoices →"}
              </Link>
            </div>
          </div>
        </div>

        {/* Card 3: Collected Revenue */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{isRtl ? "إجمالي الإيرادات المحصّلة" : "Collected Revenue"}</span>
            <span className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700">
              <RevixIcon name="wallet" size={15} />
            </span>
          </div>
          <div className="mt-3 truncate font-mono text-xl font-extrabold text-slate-900" dir="ltr">
            {revenueSummary}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-600">
            <span>
              {isRtl ? "عمليات الدفع:" : "Payments:"}{" "}
              <strong className="font-mono text-slate-900">
                {overview?.totalPaymentsCount ?? 0}
              </strong>
            </span>
            <Link href="/platform-admin/users" className="font-bold text-revix-primary hover:underline">
              {isRtl ? "طرق الدفع ←" : "Methods →"}
            </Link>
          </div>
        </div>

        {/* Card 4: Operational & Server Pulse */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{isRtl ? "الأسطول ونبض السيرفر" : "Fleet & Server Load"}</span>
            <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${health.badgeCls}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${health.dotCls}`} />
              {telemetry ? `RAM ${health.ramPct}%` : "—"}
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-3 font-mono" dir="ltr">
            <div>
              <span className="text-xl font-extrabold text-slate-900">
                {overview?.totalVehicles ?? 0}
              </span>
              <span className="ms-1 text-[11px] font-sans text-slate-500">
                {isRtl ? "سيارة" : "veh"}
              </span>
            </div>
            <span className="text-slate-300">·</span>
            <div>
              <span className="text-lg font-bold text-slate-800">
                {overview?.totalBranches ?? 0}
              </span>
              <span className="ms-1 text-[11px] font-sans text-slate-500">
                {isRtl ? "فرع" : "br"}
              </span>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-600">
            <span className="font-mono" dir="ltr">
              {telemetry
                ? `RSS ${formatStorageBytes(telemetry.processRssBytes)} · DB ${formatStorageBytes(telemetry.dbSizeBytes)}`
                : `${overview?.totalContracts ?? 0} Contracts`}
            </span>
            <Link href="/platform-admin/resources" className="font-bold text-revix-primary hover:underline">
              {isRtl ? "السيرفر ←" : "Inspect →"}
            </Link>
          </div>
        </div>
      </div>

      {/* Companies Interactive Tree Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-extrabold text-slate-900">
              {isRtl ? "سجل الشركات والشبكات التابعة" : "Companies & Sub-Networks Directory"}
            </h2>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setViewMode("tree")}
                className={`cursor-pointer rounded-md px-2.5 py-1 font-semibold transition-colors ${
                  viewMode === "tree"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {isRtl ? "عرض شجري" : "Tree View"}
              </button>
              <button
                type="button"
                onClick={() => setViewMode("flat")}
                className={`cursor-pointer rounded-md px-2.5 py-1 font-semibold transition-colors ${
                  viewMode === "flat"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {isRtl ? "عرض مسطح (الكل)" : "Flat List"}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isRtl ? "بحث باسم الشركة، المالك، الدولة..." : "Search company, owner, country..."}
                className="h-9 w-60 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 outline-none transition-colors focus:border-revix-primary focus:bg-white"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              {(["all", "paid", "trial", "unpaid", "suspended"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                    statusFilter === st
                      ? "border-revix-primary bg-revix-primary text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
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
        </div>

        <DataTable className="text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-600">
              <th className="px-4 py-3 text-start">{isRtl ? "الشركة والمالك" : "Company & Owner"}</th>
              <th className="px-3 py-3 text-center">{isRtl ? "الفروع / الأسطول / العقود" : "Branches / Fleet / Contracts"}</th>
              <th className="px-3 py-3 text-center">{isRtl ? "استهلاك السيرفر" : "Server Footprint"}</th>
              <th className="px-3 py-3 text-center">{isRtl ? "الاشتراك والصلاحية" : "Billing & Expiry"}</th>
              <th className="px-4 py-3 text-end">{isRtl ? "إجراءات سريعة" : "Quick Actions"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80">
            {isLoadingCompanies ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-xs text-slate-500">
                  {isRtl ? "جاري تحميل بيانات الشركات..." : "Loading companies..."}
                </td>
              </tr>
            ) : filteredTopRows.length === 0 ? (
              <TableEmptyRow
                colSpan={5}
                title={isRtl ? "لا توجد شركات مطابقة" : "No matching companies"}
                description={
                  isRtl
                    ? "جرّب تعديل البحث أو تغيير فلتر حالة الاشتراك."
                    : "Try adjusting your search query or status filter."
                }
              />
            ) : (
              filteredTopRows.map((c) => renderCompanyRow(c, false))
            )}
          </tbody>
        </DataTable>
      </div>

      {/* Quick Record Payment Modal */}
      <StudioModal
        isOpen={Boolean(payingCompany)}
        onClose={() => setPayingCompany(null)}
        maxWidthClass="max-w-lg"
        title={
          payingCompany
            ? `${isRtl ? "تسجيل دفعة اشتراك — " : "Record Payment — "}${payingCompany.name}`
            : ""
        }
      >
        <form
          onSubmit={handleQuickPayment}
          className="space-y-4 text-xs"
          dir={isRtl ? "rtl" : "ltr"}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormInput
              type="number"
              step="0.01"
              min={0.01}
              required
              label={isRtl ? "المبلغ *" : "Amount *"}
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              placeholder="0.00"
              className="font-mono"
            />
            <div>
              <label className="mb-1.5 block text-[14px] font-medium text-revix-dark">
                {isRtl ? "العملة" : "Currency"}
              </label>
              <RevixSelect
                value={payCurrency}
                onChange={(e) => setPayCurrency(e.target.value)}
                options={[
                  { value: "KWD", label: "KWD" },
                  { value: "SAR", label: "SAR" },
                  { value: "AED", label: "AED" },
                  { value: "EGP", label: "EGP" },
                  { value: "USD", label: "USD" },
                ]}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[14px] font-medium text-revix-dark">
                {isRtl ? "طريقة الدفع" : "Payment Method"}
              </label>
              <RevixSelect
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as PlatformPaymentMethod)}
                options={(
                  Object.keys(PAYMENT_METHOD_META) as PlatformPaymentMethod[]
                ).map((m) => ({
                  value: m,
                  label: isRtl ? PAYMENT_METHOD_META[m].ar : PAYMENT_METHOD_META[m].en,
                }))}
              />
            </div>
            <FormInput
              type="number"
              min={1}
              max={60}
              label={isRtl ? "عدد الأشهر" : "Period (Months)"}
              value={String(payMonths)}
              onChange={(e) => setPayMonths(Math.max(1, Number(e.target.value) || 1))}
              className="font-mono"
            />
          </div>
          <FormInput
            label={isRtl ? "رقم المرجع / التحويل" : "Reference Number"}
            value={payRef}
            onChange={(e) => setPayRef(e.target.value)}
            placeholder={isRtl ? "اختياري..." : "Optional reference..."}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setPayingCompany(null)}
            >
              {isRtl ? "إلغاء" : "Cancel"}
            </Button>
            <Button type="submit" isLoading={isRecordingPayment}>
              {isRtl ? "تأكيد الدفعة وتفعيل الشركة" : "Confirm Payment"}
            </Button>
          </div>
        </form>
      </StudioModal>
    </div>
  );
}
