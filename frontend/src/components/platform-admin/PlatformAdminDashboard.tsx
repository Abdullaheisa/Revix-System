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
  fmtDate,
} from "./platformAdminMeta";

interface PlatformAdminDashboardProps {
  isRtl: boolean;
}

function getExpiryInfo(
  c: PlatformCompanyDto,
  isRtl: boolean,
): {
  label: string;
  dateText: string;
  pillText: string;
  pillCls: string;
  needsAttention: boolean;
} {
  if (c.billingStatus === "suspended") {
    return {
      label: isRtl ? "حالة الحساب" : "Account status",
      dateText: isRtl ? "الحساب موقوف حالياً" : "Currently suspended",
      pillText: isRtl ? "موقوف" : "Suspended",
      pillCls: "bg-[#B42318]/10 text-[#B42318]",
      needsAttention: true,
    };
  }

  const target = c.billingStatus === "paid" ? c.paidUntil : c.trialEndsAt;
  const label =
    c.billingStatus === "paid"
      ? isRtl
        ? "ساري حتى"
        : "Paid until"
      : isRtl
        ? "تنتهي التجربة"
        : "Trial ends";

  if (!target) {
    return {
      label,
      dateText: isRtl ? "غير محدد" : "Not set",
      pillText: isRtl ? "بدون تاريخ" : "No expiry",
      pillCls: "bg-[#EDF1EE] text-[#5A6A61]",
      needsAttention: false,
    };
  }

  const dateText = fmtDate(target);
  const diffDays = Math.ceil(
    (new Date(target).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays < 0) {
    const abs = Math.abs(diffDays);
    return {
      label,
      dateText,
      pillText: isRtl ? `منتهي منذ ${abs} يوم` : `Expired ${abs}d ago`,
      pillCls: "bg-[#B42318]/10 text-[#B42318]",
      needsAttention: true,
    };
  }
  if (diffDays <= 7) {
    return {
      label,
      dateText,
      pillText:
        diffDays === 0
          ? isRtl
            ? "ينتهي اليوم"
            : "Ends today"
          : isRtl
            ? `متبقي ${diffDays} أيام`
            : `${diffDays}d left`,
      pillCls: "bg-amber-50 text-amber-800 border border-amber-200",
      needsAttention: true,
    };
  }
  return {
    label,
    dateText,
    pillText: isRtl ? `متبقي ${diffDays} يوم` : `${diffDays}d left`,
    pillCls: "bg-[#EDF1EE] text-[#14532D]",
    needsAttention: false,
  };
}

function getCompanyInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "RX";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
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
  const companies = useMemo(
    () => companiesRes?.data ?? [],
    [companiesRes?.data],
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | CompanyBillingStatus
  >("all");
  const [viewMode, setViewMode] = useState<"tree" | "flat">("tree");
  const [expandedParentIds, setExpandedParentIds] = useState<
    Record<string, boolean>
  >({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Quick Record Payment Modal
  const [payingCompany, setPayingCompany] = useState<PlatformCompanyDto | null>(
    null,
  );
  const [payAmount, setPayAmount] = useState("");
  const [payCurrency, setPayCurrency] = useState("KWD");
  const [payMethod, setPayMethod] =
    useState<PlatformPaymentMethod>("bank_transfer");
  const [payMonths, setPayMonths] = useState(1);
  const [payRef, setPayRef] = useState("");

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

  const statusCounts = useMemo(() => {
    const counts = {
      all: companies.length,
      paid: 0,
      trial: 0,
      unpaid: 0,
      suspended: 0,
    };
    for (const c of companies) {
      counts[c.billingStatus] = (counts[c.billingStatus] ?? 0) + 1;
    }
    return counts;
  }, [companies]);

  const attentionCount = useMemo(
    () => companies.filter((c) => getExpiryInfo(c, isRtl).needsAttention).length,
    [companies, isRtl],
  );

  const topRows = useMemo(() => {
    if (viewMode === "flat") return companies;
    const companyIdSet = new Set(companies.map((c) => c.id));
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
      if (statusFilter !== "all" && c.billingStatus !== statusFilter) {
        return false;
      }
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

  const revenueEntries = useMemo(
    () => Object.entries(overview?.revenueByCurrency ?? {}),
    [overview?.revenueByCurrency],
  );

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
      setErrorMsg(
        getApiErrorMessage(err) || (isRtl ? "تعذر التحديث." : "Failed."),
      );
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
      setErrorMsg(
        getApiErrorMessage(err) ||
          (isRtl ? "تعذر تحديث الحالة." : "Failed."),
      );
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
      setErrorMsg(
        getApiErrorMessage(err) ||
          (isRtl ? "تعذر تسجيل الدفعة." : "Failed."),
      );
    }
  }

  const renderCompanyCard = (c: PlatformCompanyDto, isChild = false) => {
    const meta =
      BILLING_STATUS_META[c.billingStatus] ?? BILLING_STATUS_META.trial;
    const modeMeta = MODE_LABELS[c.operatingMode];
    const expiry = getExpiryInfo(c, isRtl);
    const kids =
      viewMode === "tree" && !isChild ? childrenByParent.get(c.id) ?? [] : [];
    const isExpanded = Boolean(expandedParentIds[c.id]);

    return (
      <Fragment key={c.id}>
        <div
          className={`rounded-2xl border transition-colors ${
            isChild
              ? "ms-6 border-[#DCE4DF] bg-[#EDF1EE]/40 p-4 sm:ms-10"
              : "border-[#DCE4DF] bg-white p-5 hover:border-[#CBD7CF]"
          }`}
        >
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            {/* 1. Company Identity & Owner */}
            <div className="flex min-w-0 flex-1 items-start gap-3.5">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-extrabold ${
                  isChild
                    ? "border-[#CBD7CF] bg-white text-[#175B31]"
                    : "border-[#DCE4DF] bg-[#EDF1EE] text-[#14532D]"
                }`}
              >
                {getCompanyInitials(c.name)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/platform-admin/companies/${c.id}`}
                    className="text-[15px] font-extrabold text-[#0E3B20] hover:text-[#14532D] hover:underline"
                  >
                    {c.name}
                  </Link>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.cls}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${meta.dotCls}`} />
                    {isRtl ? meta.ar : meta.en}
                  </span>
                  <span
                    className={`inline-flex rounded-md border px-2 py-0.5 text-[10.5px] font-semibold ${
                      modeMeta?.badgeCls ??
                      "border-[#DCE4DF] bg-[#EDF1EE] text-[#3A463F]"
                    }`}
                  >
                    {modeMeta
                      ? isRtl
                        ? modeMeta.ar
                        : modeMeta.en
                      : c.operatingMode}
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5A6A61]">
                  <span>
                    {isRtl ? "المالك:" : "Owner:"}{" "}
                    <strong className="font-semibold text-[#12351F]">
                      {c.ownerName || "—"}
                    </strong>
                  </span>
                  {(c.ownerEmail || c.email) && (
                    <span className="truncate font-mono text-[11.5px]" dir="ltr">
                      {c.ownerEmail || c.email}
                    </span>
                  )}
                  <span className="rounded bg-[#EDF1EE] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#14532D]">
                    {c.countryCode}
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Clear 4-Metric Strip + Subscription Validity */}
            <div className="flex flex-wrap items-center gap-3 xl:justify-end">
              {/* Simple 4 Numbers */}
              <div className="grid grid-cols-4 divide-x divide-[#DCE4DF] rounded-xl border border-[#DCE4DF] bg-[#EDF1EE]/35 text-center rtl:divide-x-reverse">
                <div className="px-3 py-1.5">
                  <div className="font-mono text-sm font-extrabold text-[#0E3B20]">
                    {c.branchCount}
                  </div>
                  <div className="text-[10.5px] text-[#5A6A61]">
                    {isRtl ? "الفروع" : "Branches"}
                  </div>
                </div>
                <div className="px-3 py-1.5">
                  <div className="font-mono text-sm font-extrabold text-[#0E3B20]">
                    {c.vehicleCount}
                  </div>
                  <div className="text-[10.5px] text-[#5A6A61]">
                    {isRtl ? "السيارات" : "Vehicles"}
                  </div>
                </div>
                <div className="px-3 py-1.5">
                  <div className="font-mono text-sm font-extrabold text-[#0E3B20]">
                    {c.contractCount}
                  </div>
                  <div className="text-[10.5px] text-[#5A6A61]">
                    {isRtl ? "العقود" : "Contracts"}
                  </div>
                </div>
                <div className="px-3 py-1.5">
                  <div className="font-mono text-sm font-extrabold text-[#0E3B20]">
                    {c.memberCount}
                  </div>
                  <div className="text-[10.5px] text-[#5A6A61]">
                    {isRtl ? "الموظفون" : "Users"}
                  </div>
                </div>
              </div>

              {/* Subscription Validity Box */}
              <div className="min-w-[165px] rounded-xl border border-[#DCE4DF] bg-white px-3.5 py-2">
                <div className="text-[10.5px] font-medium text-[#5A6A61]">
                  {expiry.label}
                </div>
                <div className="mt-0.5 flex items-center gap-2">
                  <span
                    className="font-mono text-xs font-bold text-[#0E3B20]"
                    dir="ltr"
                  >
                    {expiry.dateText}
                  </span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${expiry.pillCls}`}
                  >
                    {expiry.pillText}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar: Network Expand (if parent) + Clear Actions */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF1EE] pt-3.5">
            <div>
              {kids.length > 0 ? (
                <button
                  type="button"
                  onClick={() => toggleExpand(c.id)}
                  aria-expanded={isExpanded}
                  className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-[#CBD7CF] bg-[#EDF1EE]/70 px-3 text-xs font-bold text-[#14532D] transition-colors hover:bg-[#EDF1EE]"
                >
                  <RevixIcon name="network" size={13} />
                  <span>
                    {isRtl
                      ? `تتبعها ${kids.length} شركة محلية`
                      : `${kids.length} local partner(s)`}
                  </span>
                  <RevixIcon
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={13}
                  />
                </button>
              ) : (
                <span className="text-[11.5px] text-[#5A6A61]">
                  {c.totalPaidAmount > 0
                    ? isRtl
                      ? `إجمالي المدفوع: ${c.totalPaidAmount.toLocaleString()} ${c.lastPaidCurrency || c.baseCurrency}`
                      : `Total paid: ${c.totalPaidAmount.toLocaleString()} ${c.lastPaidCurrency || c.baseCurrency}`
                    : isRtl
                      ? "لم تُسجّل مدفوعات بعد"
                      : "No payments recorded yet"}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPayingCompany(c);
                  setPayCurrency(c.baseCurrency || "KWD");
                }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#14532D] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#0E3B20]"
              >
                <RevixIcon name="credit-card" size={13} />
                <span>{isRtl ? "تسجيل دفعة" : "Record Payment"}</span>
              </button>

              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => void handleExtendTrial14d(c)}
                className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-[#DCE4DF] bg-white px-3 text-xs font-semibold text-[#12351F] transition-colors hover:bg-[#EDF1EE] disabled:opacity-50"
              >
                {isRtl ? "تمديد 14 يوم" : "+14 Days"}
              </button>

              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => void handleToggleSuspend(c)}
                className={`inline-flex h-9 cursor-pointer items-center rounded-xl border px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
                  c.billingStatus === "suspended"
                    ? "border-[#CBD7CF] bg-[#EDF1EE] text-[#14532D] hover:bg-[#DCE4DF]"
                    : "border-[#B42318]/25 bg-[#B42318]/[0.06] text-[#B42318] hover:bg-[#B42318]/12"
                }`}
              >
                {c.billingStatus === "suspended"
                  ? isRtl
                    ? "إعادة تفعيل"
                    : "Activate"
                  : isRtl
                    ? "إيقاف مؤقت"
                    : "Suspend"}
              </button>

              <Link
                href={`/platform-admin/companies/${c.id}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#CBD7CF] bg-white px-3.5 text-xs font-bold text-[#0E3B20] transition-colors hover:border-[#14532D] hover:bg-[#EDF1EE]/60"
              >
                <span>{isRtl ? "فتح الملف" : "Open Details"}</span>
                <RevixIcon name="arrow-up-right" size={13} />
              </Link>
            </div>
          </div>
        </div>

        {isExpanded && kids.map((child) => renderCompanyCard(child, true))}
      </Fragment>
    );
  };

  const totalCompaniesCount = overview?.totalCompanies ?? companies.length;
  const paidCount = overview?.paidCompanies ?? statusCounts.paid;
  const trialCount = overview?.trialCompanies ?? statusCounts.trial;
  const inactiveCount =
    (overview?.unpaidCompanies ?? statusCounts.unpaid) +
    (overview?.suspendedCompanies ?? statusCounts.suspended);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-[#0E3B20] sm:text-2xl">
            {isRtl ? "الشركات والاشتراكات" : "Companies & Subscriptions"}
          </h1>
          <p className="mt-1 text-[13px] text-[#5A6A61]">
            {isRtl
              ? "نظرة واضحة على كل شركة، حالة اشتراكها، تاريخ الانتهاء، والإجراءات السريعة."
              : "Clear overview of every company, subscription status, expiry date, and quick billing actions."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/platform-admin/invoices"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#DCE4DF] bg-white px-3.5 text-xs font-bold text-[#0E3B20] transition-colors hover:bg-[#EDF1EE]"
          >
            <RevixIcon name="wallet" size={14} className="text-[#14532D]" />
            <span>{isRtl ? "الفواتير" : "Invoices"}</span>
          </Link>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              void refetchOverview();
              void refetchCompanies();
            }}
            className="!min-h-0 h-10 rounded-xl border-[#DCE4DF] px-3.5 text-xs text-[#0E3B20]"
          >
            <RevixIcon name="refresh-cw" size={14} />
            <span>{isRtl ? "تحديث" : "Refresh"}</span>
          </Button>
        </div>
      </div>

      {feedback && <Alert variant="success" message={feedback} />}
      {errorMsg && <Alert variant="error" message={errorMsg} />}

      {/* 4 Clear Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#DCE4DF] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6A61]">
            <span>{isRtl ? "إجمالي الشركات" : "Total Companies"}</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EDF1EE] text-[#14532D]">
              <RevixIcon name="building-2" size={16} />
            </span>
          </div>
          <div className="mt-3 font-mono text-3xl font-extrabold text-[#0E3B20]">
            {totalCompaniesCount}
          </div>
          <p className="mt-2 text-xs text-[#5A6A61]">
            {isRtl
              ? `${overview?.topLevelCompanies ?? 0} رئيسية ومستقلة · ${overview?.localPartnerCompanies ?? 0} محلية`
              : `${overview?.topLevelCompanies ?? 0} main · ${overview?.localPartnerCompanies ?? 0} local`}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE4DF] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6A61]">
            <span>{isRtl ? "الاشتراكات النشطة" : "Active Subscriptions"}</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EDF1EE] text-[#14532D]">
              <RevixIcon name="shield-check" size={16} />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-extrabold text-[#14532D]">
              {paidCount}
            </span>
            <span className="text-xs font-medium text-[#5A6A61]">
              {isRtl ? "شركة مدفوعة" : "paid"}
            </span>
          </div>
          <p className="mt-2 text-xs text-[#5A6A61]">
            {isRtl
              ? `${trialCount} في فترة التجربة · ${inactiveCount} متوقفة`
              : `${trialCount} in trial · ${inactiveCount} inactive`}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE4DF] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6A61]">
            <span>{isRtl ? "تحتاج متابعة" : "Needs Attention"}</span>
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                attentionCount > 0
                  ? "bg-amber-50 text-amber-700"
                  : "bg-[#EDF1EE] text-[#14532D]"
              }`}
            >
              <RevixIcon name="clock" size={16} />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span
              className={`font-mono text-3xl font-extrabold ${
                attentionCount > 0 ? "text-amber-700" : "text-[#0E3B20]"
              }`}
            >
              {attentionCount}
            </span>
            <span className="text-xs font-medium text-[#5A6A61]">
              {isRtl ? "شركة" : "companies"}
            </span>
          </div>
          <p className="mt-2 text-xs text-[#5A6A61]">
            {isRtl
              ? "تنتهي قريباً أو منتهية أو موقوفة"
              : "Expiring within 7d, expired, or suspended"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE4DF] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6A61]">
            <span>{isRtl ? "الإيرادات المحصّلة" : "Collected Revenue"}</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EDF1EE] text-[#14532D]">
              <RevixIcon name="wallet" size={16} />
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-1.5" dir="ltr">
            {revenueEntries.length === 0 ? (
              <span className="font-mono text-3xl font-extrabold text-[#0E3B20]">
                0
              </span>
            ) : (
              revenueEntries.map(([curr, total]) => (
                <span
                  key={curr}
                  className="inline-flex items-baseline gap-1 rounded-lg border border-[#DCE4DF] bg-[#EDF1EE]/60 px-2.5 py-1 font-mono text-sm font-extrabold text-[#0E3B20]"
                >
                  <span>{Number(total).toLocaleString()}</span>
                  <span className="text-[10.5px] font-bold text-[#14532D]">
                    {curr}
                  </span>
                </span>
              ))
            )}
          </div>
          <p className="mt-2 text-xs text-[#5A6A61]">
            {isRtl
              ? `إجمالي العمليات المسجلة: ${overview?.totalPaymentsCount ?? 0}`
              : `Recorded payments: ${overview?.totalPaymentsCount ?? 0}`}
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-2xl border border-[#DCE4DF] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "paid", "trial", "unpaid", "suspended"] as const).map(
              (st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                      active
                        ? "border-[#14532D] bg-[#14532D] text-white"
                        : "border-[#DCE4DF] bg-[#EDF1EE]/40 text-[#3A463F] hover:bg-[#EDF1EE] hover:text-[#0E3B20]"
                    }`}
                  >
                    <span>
                      {st === "all"
                        ? isRtl
                          ? "جميع الشركات"
                          : "All Companies"
                        : isRtl
                          ? BILLING_STATUS_META[st].ar
                          : BILLING_STATUS_META[st].en}
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[10.5px] ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-white text-[#5A6A61]"
                      }`}
                    >
                      {statusCounts[st]}
                    </span>
                  </button>
                );
              },
            )}
          </div>

          {/* Search + Tree Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <RevixIcon
                name="search"
                size={14}
                className="pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 text-[#5A6A61]"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isRtl
                    ? "ابحث باسم الشركة أو المالك..."
                    : "Search company or owner..."
                }
                className="h-9 w-64 rounded-xl border border-[#DCE4DF] bg-[#EDF1EE]/45 ps-9 pe-8 text-xs text-[#12351F] outline-none transition-colors placeholder:text-[#5A6A61] focus:border-[#14532D] focus:bg-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={isRtl ? "مسح البحث" : "Clear search"}
                  className="absolute top-1/2 end-2.5 -translate-y-1/2 cursor-pointer text-[#5A6A61] hover:text-[#0E3B20]"
                >
                  <RevixIcon name="x" size={13} />
                </button>
              )}
            </div>

            <div className="inline-flex rounded-xl border border-[#DCE4DF] bg-[#EDF1EE]/65 p-0.5 text-[11.5px]">
              <button
                type="button"
                onClick={() => setViewMode("tree")}
                className={`cursor-pointer rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                  viewMode === "tree"
                    ? "bg-white text-[#0E3B20] shadow-2xs"
                    : "text-[#5A6A61] hover:text-[#0E3B20]"
                }`}
              >
                {isRtl ? "شجري" : "Grouped"}
              </button>
              <button
                type="button"
                onClick={() => setViewMode("flat")}
                className={`cursor-pointer rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                  viewMode === "flat"
                    ? "bg-white text-[#0E3B20] shadow-2xs"
                    : "text-[#5A6A61] hover:text-[#0E3B20]"
                }`}
              >
                {isRtl ? "الكل" : "Flat"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Companies List */}
      <div className="space-y-3">
        {isLoadingCompanies ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="animate-pulse rounded-2xl border border-[#DCE4DF] bg-white p-5"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-xl bg-[#EDF1EE]" />
                  <div className="space-y-2">
                    <div className="h-4 w-44 rounded bg-[#EDF1EE]" />
                    <div className="h-3 w-64 rounded bg-[#EDF1EE]/70" />
                  </div>
                </div>
                <div className="h-12 w-72 rounded-xl bg-[#EDF1EE]" />
              </div>
            </div>
          ))
        ) : filteredTopRows.length === 0 ? (
          <div className="rounded-2xl border border-[#DCE4DF] bg-white px-6 py-12 text-center">
            <p className="text-sm font-bold text-[#0E3B20]">
              {isRtl ? "لا توجد شركات مطابقة" : "No matching companies"}
            </p>
            <p className="mt-1 text-xs text-[#5A6A61]">
              {isRtl
                ? "جرّب تعديل كلمة البحث أو اختيار فلتر آخر."
                : "Try adjusting your search query or selecting another filter."}
            </p>
          </div>
        ) : (
          filteredTopRows.map((c) => renderCompanyCard(c, false))
        )}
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
                onChange={(e) =>
                  setPayMethod(e.target.value as PlatformPaymentMethod)
                }
                options={(
                  Object.keys(PAYMENT_METHOD_META) as PlatformPaymentMethod[]
                ).map((m) => ({
                  value: m,
                  label: isRtl
                    ? PAYMENT_METHOD_META[m].ar
                    : PAYMENT_METHOD_META[m].en,
                }))}
              />
            </div>
            <FormInput
              type="number"
              min={1}
              max={60}
              label={isRtl ? "عدد الأشهر" : "Period (Months)"}
              value={String(payMonths)}
              onChange={(e) =>
                setPayMonths(Math.max(1, Number(e.target.value) || 1))
              }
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
