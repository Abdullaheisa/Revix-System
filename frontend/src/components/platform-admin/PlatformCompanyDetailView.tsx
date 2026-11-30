"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Link } from "@/i18n/navigation";
import {
  useCreatePlatformInvoiceMutation,
  useGetPlatformCompanyDetailQuery,
  useMarkPlatformInvoicePaidMutation,
  useRecordCompanyPaymentMutation,
  useUpdateCompanyBillingStatusMutation,
  useUpdatePlatformInvoiceStatusMutation,
  useUpsertCompanyResourceLimitsMutation,
  type PlatformInvoiceDto,
  type PlatformPaymentMethod,
} from "@/store/api/platformAdminApi";
import { DetailTileGrid, StudioModal } from "@/components/shared/workspace";
import { SectionCard } from "@/components/ui/SectionCard";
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
  INVOICE_STATUS_META,
  MODE_LABELS,
  PAYMENT_METHOD_META,
  fmtDate,
  formatStorageBytes,
} from "./platformAdminMeta";

interface PlatformCompanyDetailViewProps {
  companyId: string;
  isRtl: boolean;
}

function UsageBar({
  label,
  used,
  limit,
  unit = "",
  isRtl,
}: {
  label: string;
  used: number;
  limit: number | null;
  unit?: string;
  isRtl: boolean;
}) {
  const hasLimit = limit != null && limit > 0;
  const pct = hasLimit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const remaining = limit != null ? Math.max(0, Number((limit - used).toFixed(2))) : null;
  const barColor =
    !hasLimit
      ? "bg-emerald-500/35"
      : pct < 75
        ? "bg-revix-primary"
        : pct < 95
          ? "bg-amber-500"
          : "bg-rose-600";

  return (
    <div className="rounded-xl border border-revix-border bg-white p-4 space-y-2.5 shadow-xs">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-bold text-revix-dark">{label}</span>
        <span className="font-mono font-bold text-revix-dark" dir="ltr">
          {used.toLocaleString()}
          {unit ? ` ${unit}` : ""} /{" "}
          {limit != null
            ? `${limit.toLocaleString()}${unit ? ` ${unit}` : ""}`
            : isRtl
              ? "غير محدود"
              : "Unlimited"}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-revix-surface">
        <div
          className={`h-full rounded-full transition-all ${barColor}`}
          style={{ width: hasLimit ? `${Math.max(2, pct)}%` : "100%" }}
        />
      </div>
      <div className="flex items-center justify-between text-[11px] text-revix-secondary">
        <span>
          {isRtl ? "المتبقي:" : "Remaining:"}{" "}
          <strong className="font-mono text-revix-dark" dir="ltr">
            {remaining != null
              ? `${remaining.toLocaleString()}${unit ? ` ${unit}` : ""}`
              : isRtl
                ? "مفتوح"
                : "Unlimited"}
          </strong>
        </span>
        <span className="font-mono font-semibold" dir="ltr">
          {hasLimit ? `${pct}%` : isRtl ? "مفتوح" : "Open"}
        </span>
      </div>
    </div>
  );
}

export function PlatformCompanyDetailView({
  companyId,
  isRtl,
}: PlatformCompanyDetailViewProps) {
  const { data, isLoading, error, refetch } =
    useGetPlatformCompanyDetailQuery(companyId);

  const [updateBillingStatus, { isLoading: isUpdatingStatus }] =
    useUpdateCompanyBillingStatusMutation();
  const [recordPayment, { isLoading: isRecordingPayment }] =
    useRecordCompanyPaymentMutation();
  const [createInvoice, { isLoading: isCreatingInvoice }] =
    useCreatePlatformInvoiceMutation();
  const [markInvoicePaid, { isLoading: isPayingInvoice }] =
    useMarkPlatformInvoicePaidMutation();
  const [updateInvoiceStatus] = useUpdatePlatformInvoiceStatusMutation();
  const [upsertLimits, { isLoading: isSavingLimits }] =
    useUpsertCompanyResourceLimitsMutation();

  const detail = data?.data;
  const company = detail?.company;
  const metrics = detail?.metrics;
  const treeMetrics = detail?.treeMetrics ?? null;
  const localCompanies = detail?.localCompanies ?? [];
  const parentCompany = detail?.parentCompany ?? null;
  const payments = detail?.payments ?? [];
  const invoices = detail?.invoices ?? [];
  const limits = detail?.limits;

  const [activeTab, setActiveTab] = useState<
    "overview" | "local" | "billing" | "limits"
  >("overview");
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Payment Modal
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [payAmount, setPayAmount] = useState("");
  const [payCurrency, setPayCurrency] = useState("KWD");
  const [payMethod, setPayMethod] = useState<PlatformPaymentMethod>("bank_transfer");
  const [payMonths, setPayMonths] = useState(1);
  const [payRef, setPayRef] = useState("");
  const [payNotes, setPayNotes] = useState("");

  // Invoice Modal
  const [isInvOpen, setIsInvOpen] = useState(false);
  const [invAmount, setInvAmount] = useState("");
  const [invCurrency, setInvCurrency] = useState("KWD");
  const [invMonths, setInvMonths] = useState(1);
  const [invDueDate, setInvDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  });
  const [invNotes, setInvNotes] = useState("");

  // Pay existing invoice modal
  const [payingInvoice, setPayingInvoice] = useState<PlatformInvoiceDto | null>(null);
  const [invPayMethod, setInvPayMethod] = useState<PlatformPaymentMethod>("bank_transfer");
  const [invPayRef, setInvPayRef] = useState("");

  // Limits form
  const [maxBranches, setMaxBranches] = useState("");
  const [maxVehicles, setMaxVehicles] = useState("");
  const [maxUsers, setMaxUsers] = useState("");
  const [maxStorageMb, setMaxStorageMb] = useState("");
  const [maxApiMonthly, setMaxApiMonthly] = useState("");
  const [limitsNotes, setLimitsNotes] = useState("");

  useEffect(() => {
    if (!limits) return;
    setMaxBranches(limits.maxBranches != null ? String(limits.maxBranches) : "");
    setMaxVehicles(limits.maxVehicles != null ? String(limits.maxVehicles) : "");
    setMaxUsers(limits.maxUsers != null ? String(limits.maxUsers) : "");
    setMaxStorageMb(limits.maxStorageMb != null ? String(limits.maxStorageMb) : "");
    setMaxApiMonthly(
      limits.maxApiRequestsMonthly != null ? String(limits.maxApiRequestsMonthly) : "",
    );
    setLimitsNotes(limits.notes || "");
  }, [limits]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-revix-primary border-t-transparent" />
      </div>
    );
  }

  if (error || !company || !metrics) {
    return (
      <div className="rounded-2xl border border-revix-border bg-white p-8 text-center space-y-3">
        <p className="text-sm font-bold text-revix-dark">
          {isRtl ? "تعذر تحميل بيانات الشركة" : "Company not found"}
        </p>
        <Link
          href="/platform-admin"
          className="inline-flex h-9 items-center rounded-lg bg-revix-primary px-4 text-xs font-bold text-white"
        >
          {isRtl ? "العودة للقائمة" : "Back to Companies"}
        </Link>
      </div>
    );
  }

  const stMeta = BILLING_STATUS_META[company.billingStatus] ?? BILLING_STATUS_META.trial;
  const modeMeta = MODE_LABELS[company.operatingMode];
  const isParentNetwork = company.operatingMode === "network_main";
  const storageUsedMb = Number((metrics.storageTotalBytes / (1024 * 1024)).toFixed(2));

  async function handleStatusAction(
    nextStatus: "paid" | "trial" | "unpaid" | "suspended",
    extendDays?: number,
  ) {
    if (!company) return;
    setActionError(null);
    setActionMsg(null);
    try {
      let trialEndsAt: string | undefined;
      if (extendDays) {
        const base =
          company.trialEndsAt && new Date(company.trialEndsAt).getTime() > Date.now()
            ? new Date(company.trialEndsAt)
            : new Date();
        base.setDate(base.getDate() + extendDays);
        trialEndsAt = base.toISOString();
      }
      await updateBillingStatus({
        companyId: company.id,
        billingStatus: nextStatus,
        ...(trialEndsAt ? { trialEndsAt } : {}),
      }).unwrap();
      setActionMsg(isRtl ? "تم تحديث حالة الشركة بنجاح." : "Company status updated.");
    } catch (err) {
      setActionError(getApiErrorMessage(err) || (isRtl ? "فشل التحديث." : "Update failed."));
    }
  }

  async function handleSubmitPayment(e: FormEvent) {
    e.preventDefault();
    if (!company) return;
    setActionError(null);
    const amt = Number(payAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setActionError(isRtl ? "أدخل مبلغاً صحيحاً." : "Enter a valid amount.");
      return;
    }
    try {
      await recordPayment({
        companyId: company.id,
        amount: amt,
        currency: payCurrency,
        paymentMethod: payMethod,
        referenceNo: payRef.trim() || null,
        periodMonths: payMonths,
        notes: payNotes.trim() || null,
      }).unwrap();
      setIsPayOpen(false);
      setPayAmount("");
      setPayRef("");
      setPayNotes("");
      setActionMsg(isRtl ? "تم تسجيل الدفعة وتفعيل الشركة." : "Payment recorded & company activated.");
    } catch (err) {
      setActionError(getApiErrorMessage(err) || (isRtl ? "فشل تسجيل الدفعة." : "Failed."));
    }
  }

  async function handleSubmitInvoice(e: FormEvent) {
    e.preventDefault();
    if (!company) return;
    setActionError(null);
    const amt = Number(invAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setActionError(isRtl ? "أدخل مبلغ الفاتورة." : "Enter a valid amount.");
      return;
    }
    try {
      await createInvoice({
        companyId: company.id,
        amount: amt,
        currency: invCurrency,
        periodMonths: invMonths,
        dueDate: invDueDate,
        notes: invNotes.trim() || null,
      }).unwrap();
      setIsInvOpen(false);
      setInvAmount("");
      setInvNotes("");
      setActionMsg(isRtl ? "تم إصدار الفاتورة بنجاح." : "Invoice issued.");
    } catch (err) {
      setActionError(getApiErrorMessage(err) || (isRtl ? "فشل إصدار الفاتورة." : "Failed."));
    }
  }

  async function handleConfirmInvoicePay(e: FormEvent) {
    e.preventDefault();
    if (!payingInvoice) return;
    try {
      await markInvoicePaid({
        invoiceId: payingInvoice.id,
        paymentMethod: invPayMethod,
        referenceNo: invPayRef.trim() || null,
      }).unwrap();
      setPayingInvoice(null);
      setInvPayRef("");
      setActionMsg(isRtl ? "تم تحصيل الفاتورة وتفعيل الشركة." : "Invoice paid & company activated.");
    } catch (err) {
      setActionError(getApiErrorMessage(err) || (isRtl ? "فشل تحصيل الفاتورة." : "Failed."));
    }
  }

  async function handleSaveLimits(e: FormEvent) {
    e.preventDefault();
    if (!company) return;
    setActionError(null);
    setActionMsg(null);
    const parseLimit = (raw: string): number | null => {
      const t = raw.trim();
      if (!t) return null;
      const n = Number.parseInt(t, 10);
      return Number.isFinite(n) && n >= 0 ? n : null;
    };
    try {
      await upsertLimits({
        companyId: company.id,
        maxBranches: parseLimit(maxBranches),
        maxVehicles: parseLimit(maxVehicles),
        maxUsers: parseLimit(maxUsers),
        maxStorageMb: parseLimit(maxStorageMb),
        maxApiRequestsMonthly: parseLimit(maxApiMonthly),
        notes: limitsNotes.trim() || null,
      }).unwrap();
      setActionMsg(isRtl ? "تم حفظ حدود الشركة بنجاح." : "Company limits saved.");
    } catch (err) {
      setActionError(getApiErrorMessage(err) || (isRtl ? "فشل حفظ الحدود." : "Failed."));
    }
  }

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-revix-secondary">
        <Link href="/platform-admin" className="font-semibold hover:text-revix-primary">
          {isRtl ? "الشركات" : "Companies"}
        </Link>
        <span>/</span>
        {parentCompany && (
          <>
            <Link
              href={`/platform-admin/companies/${parentCompany.id}`}
              className="font-semibold text-revix-primary hover:underline"
            >
              {parentCompany.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="font-bold text-revix-dark">{company.name}</span>
      </div>

      {/* Header + Actions */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-revix-border bg-white p-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-lg font-extrabold text-revix-dark sm:text-xl">
              {company.name}
            </h1>
            <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${stMeta.cls}`}>
              {isRtl ? stMeta.ar : stMeta.en}
            </span>
            <span className="rounded-full border border-revix-border bg-revix-surface px-2.5 py-0.5 text-[11px] font-semibold text-revix-secondary">
              {modeMeta ? (isRtl ? modeMeta.ar : modeMeta.en) : company.operatingMode}
            </span>
          </div>
          <p className="text-xs text-revix-secondary">
            {company.countryCode} · {company.city || "—"} ·{" "}
            {isRtl ? "المالك:" : "Owner:"}{" "}
            <span className="font-semibold text-revix-dark">{company.ownerName || "—"}</span>{" "}
            <span className="font-mono" dir="ltr">({company.ownerEmail || company.email})</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="primary"
            onClick={() => setIsPayOpen(true)}
            className="!min-h-0 h-9 px-3 text-xs"
          >
            {isRtl ? "تسجيل دفعة" : "Record Payment"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setIsInvOpen(true)}
            className="!min-h-0 h-9 px-3 text-xs"
          >
            {isRtl ? "إصدار فاتورة" : "Issue Invoice"}
          </Button>
          <button
            type="button"
            disabled={isUpdatingStatus}
            onClick={() => void handleStatusAction("trial", 14)}
            className="h-9 cursor-pointer rounded-lg border border-revix-border bg-white px-3 text-xs font-semibold text-revix-dark hover:bg-revix-surface"
          >
            {isRtl ? "+14 يوم تجربة" : "+14d Trial"}
          </button>
          {company.billingStatus === "suspended" ? (
            <button
              type="button"
              disabled={isUpdatingStatus}
              onClick={() => void handleStatusAction("paid")}
              className="h-9 cursor-pointer rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
            >
              {isRtl ? "تفعيل الشركة" : "Activate"}
            </button>
          ) : (
            <button
              type="button"
              disabled={isUpdatingStatus}
              onClick={() => void handleStatusAction("suspended")}
              className="h-9 cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              {isRtl ? "إيقاف الشركة" : "Suspend"}
            </button>
          )}
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-revix-border bg-white text-revix-secondary hover:text-revix-dark"
            title={isRtl ? "تحديث" : "Refresh"}
          >
            <RevixIcon name="refresh-cw" size={14} />
          </button>
        </div>
      </div>

      {actionMsg && <Alert variant="success" message={actionMsg} />}
      {actionError && <Alert variant="error" message={actionError} />}

      {/* Tabs */}
      <nav className="flex gap-1 overflow-x-auto border-b border-revix-border">
        {[
          {
            id: "overview" as const,
            label: isRtl ? "الإحصائيات والموارد الحقيقية" : "Overview & Real Usage",
          },
          ...(isParentNetwork || localCompanies.length > 0
            ? [
                {
                  id: "local" as const,
                  label: isRtl
                    ? `الشركات المحلية (${localCompanies.length})`
                    : `Local Companies (${localCompanies.length})`,
                },
              ]
            : []),
          {
            id: "billing" as const,
            label: isRtl ? "الفواتير والمدفوعات" : "Invoices & Payments",
          },
          {
            id: "limits" as const,
            label: isRtl ? "الحدود والتحكم (Limits)" : "Limits & Quotas",
          },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 cursor-pointer border-b-2 px-4 py-2.5 text-xs transition-colors ${
                active
                  ? "border-revix-primary font-bold text-revix-primary"
                  : "border-transparent font-medium text-revix-secondary hover:text-revix-dark"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* TAB 1: Overview & Real Resource Usage */}
      {activeTab === "overview" && (
        <div className="space-y-5">
          <SectionCard title={isRtl ? "الإحصائيات التشغيلية الفعلية" : "Real Operational Metrics"}>
            <DetailTileGrid
              columns={4}
              items={[
                {
                  label: isRtl ? "الفروع (النشط / الإجمالي)" : "Branches (Active / Total)",
                  value: <span dir="ltr" className="inline-block">{`${metrics.branchesActive} / ${metrics.branchesTotal}`}</span>,
                  valueClassName: "font-mono font-bold text-revix-dark",
                },
                {
                  label: isRtl ? "إجمالي السيارات" : "Total Fleet Vehicles",
                  value: String(metrics.vehiclesTotal),
                  valueClassName: "font-mono font-bold text-revix-primary",
                },
                {
                  label: isRtl ? "حالة الأسطول (متاح / مؤجر / صيانة)" : "Fleet (Avail / Rent / Maint)",
                  value: <span dir="ltr" className="inline-block">{`${metrics.vehiclesAvailable} / ${metrics.vehiclesOnRent} / ${metrics.vehiclesMaintenance}`}</span>,
                  valueClassName: "font-mono font-semibold text-revix-dark",
                },
                {
                  label: isRtl ? "العقود (ساري / مغلق / الإجمالي)" : "Contracts (Active / Closed / Total)",
                  value: <span dir="ltr" className="inline-block">{`${metrics.contractsActive} / ${metrics.contractsCompleted} / ${metrics.contractsTotal}`}</span>,
                  valueClassName: "font-mono font-bold text-revix-dark",
                },
                {
                  label: isRtl ? "الحجوزات" : "Reservations",
                  value: String(metrics.reservationsTotal),
                  valueClassName: "font-mono font-bold",
                },
                {
                  label: isRtl ? "العملاء / السائقون" : "Customers / Drivers",
                  value: <span dir="ltr" className="inline-block">{`${metrics.customersTotal} / ${metrics.driversTotal}`}</span>,
                  valueClassName: "font-mono font-bold",
                },
                {
                  label: isRtl ? "الموظفون (نشط / مدعو)" : "Team (Active / Invited)",
                  value: <span dir="ltr" className="inline-block">{`${metrics.membersActive} / ${metrics.membersInvited}`}</span>,
                  valueClassName: "font-mono font-bold",
                },
                {
                  label: isRtl ? "صالح حتى / نهاية التجربة" : "Paid Until / Trial Ends",
                  value: (
                    <span dir="ltr" className="inline-block">
                      {company.billingStatus === "paid"
                        ? fmtDate(company.paidUntil)
                        : fmtDate(company.trialEndsAt)}
                    </span>
                  ),
                  valueClassName: "font-mono font-bold text-emerald-700",
                },
              ]}
            />
          </SectionCard>

          <SectionCard title={isRtl ? "استهلاك موارد السيرفر الحقيقي (الشركة نفسها)" : "Real Server Resource Consumption (This Company)"}>
            <DetailTileGrid
              columns={4}
              items={[
                {
                  label: isRtl ? "إجمالي التخزين المستخدم" : "Total Storage Used",
                  value: <span dir="ltr" className="inline-block">{formatStorageBytes(metrics.storageTotalBytes)}</span>,
                  valueClassName: "font-mono text-base font-extrabold text-revix-primary",
                },
                {
                  label: isRtl ? "ملفات القرص / الصور المدمجة" : "Disk Files / Inline Data",
                  value: (
                    <span dir="ltr" className="inline-block">
                      {`${formatStorageBytes(metrics.storageDiskBytes)} / ${formatStorageBytes(metrics.storageInlineBytes)}`}
                    </span>
                  ),
                  valueClassName: "font-mono font-semibold text-revix-dark",
                },
                {
                  label: isRtl ? "طلبات Partner API الفعلية" : "Partner API Requests",
                  value: (
                    <span dir="ltr" className="inline-block">
                      {`${metrics.partnerApiRequestsTotal.toLocaleString()} (${metrics.partnerKeysActive}/${metrics.partnerKeysTotal} keys)`}
                    </span>
                  ),
                  valueClassName: "font-mono font-bold text-revix-dark",
                },
                {
                  label: isRtl ? "إجمالي السجلات في قاعدة البيانات" : "Total DB Records",
                  value: metrics.dbRecordCount.toLocaleString(),
                  valueClassName: "font-mono font-bold text-revix-dark",
                },
              ]}
            />
          </SectionCard>

          {treeMetrics && (
            <SectionCard
              title={
                isRtl
                  ? `إجمالي استهلاك الشجرة بالكامل (الشركة الأم + ${localCompanies.length} شركات محلية)`
                  : `Full Network Tree Rollup (Parent + ${localCompanies.length} Local Companies)`
              }
            >
              <DetailTileGrid
                columns={4}
                items={[
                  {
                    label: isRtl ? "إجمالي فروع الشجرة" : "Total Tree Branches",
                    value: `${treeMetrics.branchesActive} / ${treeMetrics.branchesTotal}`,
                    valueClassName: "font-mono font-bold text-revix-dark",
                  },
                  {
                    label: isRtl ? "إجمالي سيارات الشجرة" : "Total Tree Vehicles",
                    value: String(treeMetrics.vehiclesTotal),
                    valueClassName: "font-mono font-bold text-revix-primary",
                  },
                  {
                    label: isRtl ? "إجمالي عقود الشجرة" : "Total Tree Contracts",
                    value: String(treeMetrics.contractsTotal),
                    valueClassName: "font-mono font-bold text-revix-dark",
                  },
                  {
                    label: isRtl ? "إجمالي مستخدمي الشجرة" : "Total Tree Users",
                    value: String(treeMetrics.membersActive),
                    valueClassName: "font-mono font-bold text-revix-dark",
                  },
                  {
                    label: isRtl ? "إجمالي التخزين للشجرة" : "Total Tree Storage",
                    value: formatStorageBytes(treeMetrics.storageTotalBytes),
                    valueClassName: "font-mono text-base font-extrabold text-revix-primary",
                  },
                  {
                    label: isRtl ? "إجمالي طلبات API للشجرة" : "Total Tree API Requests",
                    value: treeMetrics.partnerApiRequestsTotal.toLocaleString(),
                    valueClassName: "font-mono font-bold text-revix-dark",
                  },
                  {
                    label: isRtl ? "إجمالي سجلات DB للشجرة" : "Total Tree DB Records",
                    value: treeMetrics.dbRecordCount.toLocaleString(),
                    valueClassName: "font-mono font-bold text-revix-dark",
                  },
                  {
                    label: isRtl ? "إجمالي العملاء بالشبكة" : "Total Tree Customers",
                    value: String(treeMetrics.customersTotal),
                    valueClassName: "font-mono font-bold text-revix-dark",
                  },
                ]}
              />
            </SectionCard>
          )}
        </div>
      )}

      {/* TAB 2: Local Companies under Parent */}
      {activeTab === "local" && (
        <SectionCard title={isRtl ? "الشركات المحلية التابعة للشركة الأم" : "Linked Local Partner Companies"}>
          <DataTable className="text-xs">
            <thead>
              <tr className="border-b border-revix-border bg-revix-surface/70 text-[11px] font-semibold text-revix-secondary">
                <th className="px-3.5 py-2.5 text-start">{isRtl ? "الشركة المحلية" : "Local Company"}</th>
                <th className="px-3 py-2.5 text-start">{isRtl ? "المالك" : "Owner"}</th>
                <th className="px-3 py-2.5 text-center">{isRtl ? "الفروع / السيارات / العقود" : "Branches / Fleet / Contracts"}</th>
                <th className="px-3 py-2.5 text-center">{isRtl ? "استهلاك الموارد" : "Resources (Storage · API · DB)"}</th>
                <th className="px-3 py-2.5 text-center">{isRtl ? "الحالة" : "Status"}</th>
                <th className="px-3.5 py-2.5 text-end">{isRtl ? "فتح الملف" : "Manage"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-revix-border/60">
              {localCompanies.length === 0 ? (
                <TableEmptyRow
                  colSpan={6}
                  title={isRtl ? "لا توجد شركات محلية مرتبطة" : "No local companies linked"}
                  description={
                    isRtl
                      ? "لم تقم هذه الشركة الأم بربط أي شركات محلية حتى الآن."
                      : "This parent company has no linked local partner companies yet."
                  }
                />
              ) : (
                localCompanies.map((lc) => {
                  const lcMeta = BILLING_STATUS_META[lc.billingStatus] ?? BILLING_STATUS_META.trial;
                  return (
                    <tr key={lc.id} className="hover:bg-revix-surface/40">
                      <td className="px-3.5 py-3">
                        <Link
                          href={`/platform-admin/companies/${lc.id}`}
                          className="font-bold text-revix-primary hover:underline"
                        >
                          {lc.name}
                        </Link>
                        <div className="text-[11px] text-revix-secondary">{lc.countryCode} · {lc.city || "—"}</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-semibold text-revix-dark">{lc.ownerName || "—"}</div>
                        <div className="font-mono text-[11px] text-revix-secondary" dir="ltr">
                          {lc.ownerEmail || lc.email}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-center font-mono text-[11px] font-semibold">
                        {lc.branchCount} {isRtl ? "فرع" : "Br"} · {lc.vehicleCount} {isRtl ? "سيارة" : "Veh"} · {lc.contractCount} {isRtl ? "عقد" : "Ctr"}
                      </td>
                      <td className="px-3 py-3 text-center font-mono text-[11px] text-revix-dark whitespace-nowrap">
                        {formatStorageBytes(lc.storageTotalBytes ?? lc.metrics?.storageTotalBytes ?? 0)} · {lc.partnerApiRequestsTotal} API · {lc.metrics?.dbRecordCount ?? 0} DB
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${lcMeta.cls}`}>
                          {isRtl ? lcMeta.ar : lcMeta.en}
                        </span>
                      </td>
                      <td className="px-3.5 py-3 text-end">
                        <Link
                          href={`/platform-admin/companies/${lc.id}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-revix-border bg-white px-3 text-[11px] font-bold text-revix-primary hover:bg-emerald-50/50"
                        >
                          <span>{isRtl ? "إدارة الشركة" : "Open"}</span>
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
      )}

      {/* TAB 3: Invoices & Payments */}
      {activeTab === "billing" && (
        <div className="space-y-5">
          <SectionCard
            title={isRtl ? "فواتير الشركة" : "Company Invoices"}
            rightSlot={
              <Button
                type="button"
                variant="primary"
                onClick={() => setIsInvOpen(true)}
                className="!min-h-0 h-8 px-3 text-xs"
              >
                {isRtl ? "+ فاتورة جديدة" : "+ Issue Invoice"}
              </Button>
            }
          >
            <DataTable className="text-xs">
              <thead>
                <tr className="border-b border-revix-border bg-revix-surface/70 text-[11px] font-semibold text-revix-secondary">
                  <th className="px-3 py-2.5 text-start">{isRtl ? "رقم الفاتورة" : "Invoice #"}</th>
                  <th className="px-3 py-2.5 text-start">{isRtl ? "المبلغ" : "Amount"}</th>
                  <th className="px-3 py-2.5 text-start">{isRtl ? "المدة" : "Period"}</th>
                  <th className="px-3 py-2.5 text-start">{isRtl ? "تاريخ الاستحقاق" : "Due Date"}</th>
                  <th className="px-3 py-2.5 text-center">{isRtl ? "الحالة" : "Status"}</th>
                  <th className="px-3 py-2.5 text-end">{isRtl ? "إجراء" : "Action"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-revix-border/60">
                {invoices.length === 0 ? (
                  <TableEmptyRow
                    colSpan={6}
                    title={isRtl ? "لا توجد فواتير لهذه الشركة" : "No invoices yet"}
                    description={
                      isRtl
                        ? "اضغط على إصدار فاتورة لإنشاء أول فاتورة للشركة."
                        : "Click Issue Invoice to create one."
                    }
                  />
                ) : (
                  invoices.map((inv) => {
                    const im = INVOICE_STATUS_META[inv.status];
                    return (
                      <tr key={inv.id} className="hover:bg-revix-surface/35">
                        <td className="px-3 py-2.5 font-mono font-bold text-revix-primary" dir="ltr">
                          {inv.invoiceNumber}
                        </td>
                        <td className="px-3 py-2.5 font-mono font-bold" dir="ltr">
                          {Number(inv.amount).toLocaleString()} {inv.currency}
                        </td>
                        <td className="px-3 py-2.5 font-mono">
                          {inv.periodMonths} {isRtl ? "شهر" : "mo"}
                        </td>
                        <td className="px-3 py-2.5 font-mono" dir="ltr">
                          {inv.dueDate}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${im.cls}`}>
                            {isRtl ? im.ar : im.en}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-end whitespace-nowrap">
                          {inv.status !== "paid" && inv.status !== "void" && (
                            <div className="inline-flex gap-1.5">
                              <Button
                                type="button"
                                variant="primary"
                                onClick={() => setPayingInvoice(inv)}
                                className="!min-h-0 h-7 px-2.5 py-0 text-[11px]"
                              >
                                {isRtl ? "تحصيل" : "Mark Paid"}
                              </Button>
                              <button
                                type="button"
                                onClick={() =>
                                  void updateInvoiceStatus({ invoiceId: inv.id, status: "void" })
                                }
                                className="h-7 cursor-pointer rounded border border-revix-border px-2 text-[11px] text-revix-secondary hover:text-revix-dark"
                              >
                                {isRtl ? "إلغاء" : "Void"}
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </DataTable>
          </SectionCard>

          <SectionCard title={isRtl ? "سجل المدفوعات المستلمة" : "Recorded Payments"}>
            <DataTable className="text-xs">
              <thead>
                <tr className="border-b border-revix-border bg-revix-surface/70 text-[11px] font-semibold text-revix-secondary">
                  <th className="px-3 py-2.5 text-start">{isRtl ? "التاريخ" : "Date"}</th>
                  <th className="px-3 py-2.5 text-start">{isRtl ? "المبلغ" : "Amount"}</th>
                  <th className="px-3 py-2.5 text-start">{isRtl ? "المدة" : "Period"}</th>
                  <th className="px-3 py-2.5 text-start">{isRtl ? "الطريقة" : "Method"}</th>
                  <th className="px-3 py-2.5 text-start">{isRtl ? "المرجع" : "Reference"}</th>
                  <th className="px-3 py-2.5 text-start">{isRtl ? "ملاحظات" : "Notes"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-revix-border/60">
                {payments.length === 0 ? (
                  <TableEmptyRow
                    colSpan={6}
                    title={isRtl ? "لا توجد مدفوعات مسجلة" : "No payments recorded"}
                    description={isRtl ? "لم تسجل أي دفعة لهذه الشركة بعد." : "No payments recorded yet."}
                  />
                ) : (
                  payments.map((p) => {
                    const pm = PAYMENT_METHOD_META[p.paymentMethod];
                    return (
                      <tr key={p.id} className="hover:bg-revix-surface/35">
                        <td className="px-3 py-2.5 font-mono" dir="ltr">{fmtDate(p.paidAt)}</td>
                        <td className="px-3 py-2.5 font-mono font-bold text-emerald-700" dir="ltr">
                          {Number(p.amount).toLocaleString()} {p.currency}
                        </td>
                        <td className="px-3 py-2.5 font-mono">{p.periodMonths} {isRtl ? "شهر" : "mo"}</td>
                        <td className="px-3 py-2.5">{pm ? (isRtl ? pm.ar : pm.en) : p.paymentMethod}</td>
                        <td className="px-3 py-2.5 font-mono" dir="ltr">{p.referenceNo || "—"}</td>
                        <td className="px-3 py-2.5 text-revix-secondary">{p.notes || "—"}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </DataTable>
          </SectionCard>
        </div>
      )}

      {/* TAB 4: Limits & Quotas */}
      {activeTab === "limits" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-2">
              <UsageBar
                label={isRtl ? "الفروع" : "Branches"}
                used={metrics.branchesTotal}
                limit={limits?.maxBranches ?? null}
                isRtl={isRtl}
              />
            </div>
            <div className="lg:col-span-2">
              <UsageBar
                label={isRtl ? "السيارات" : "Fleet Vehicles"}
                used={metrics.vehiclesTotal}
                limit={limits?.maxVehicles ?? null}
                isRtl={isRtl}
              />
            </div>
            <div className="lg:col-span-2">
              <UsageBar
                label={isRtl ? "المستخدمون النشطون" : "Active Users"}
                used={metrics.membersActive}
                limit={limits?.maxUsers ?? null}
                isRtl={isRtl}
              />
            </div>
            <div className="lg:col-span-3">
              <UsageBar
                label={isRtl ? "مساحة التخزين" : "Storage"}
                used={storageUsedMb}
                limit={limits?.maxStorageMb ?? null}
                unit="MB"
                isRtl={isRtl}
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <UsageBar
                label={isRtl ? "طلبات Partner API" : "Partner API Requests"}
                used={metrics.partnerApiRequestsTotal}
                limit={limits?.maxApiRequestsMonthly ?? null}
                isRtl={isRtl}
              />
            </div>
          </div>

          <SectionCard title={isRtl ? "تعديل / زيادة حدود الشركة (اتركه فارغاً ليبقى مفتوحاً)" : "Configure / Increase Limits (Leave blank for Unlimited)"}>
            <form onSubmit={handleSaveLimits} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <FormInput
                  type="number"
                  min={0}
                  label={isRtl ? "الحد الأقصى للفروع" : "Max Branches"}
                  value={maxBranches}
                  onChange={(e) => setMaxBranches(e.target.value)}
                  placeholder={isRtl ? "غير محدود" : "Unlimited"}
                  className="font-mono"
                />
                <FormInput
                  type="number"
                  min={0}
                  label={isRtl ? "الحد الأقصى للسيارات" : "Max Vehicles"}
                  value={maxVehicles}
                  onChange={(e) => setMaxVehicles(e.target.value)}
                  placeholder={isRtl ? "غير محدود" : "Unlimited"}
                  className="font-mono"
                />
                <FormInput
                  type="number"
                  min={0}
                  label={isRtl ? "الحد الأقصى للمستخدمين" : "Max Users"}
                  value={maxUsers}
                  onChange={(e) => setMaxUsers(e.target.value)}
                  placeholder={isRtl ? "غير محدود" : "Unlimited"}
                  className="font-mono"
                />
                <FormInput
                  type="number"
                  min={0}
                  label={isRtl ? "حد التخزين (MB)" : "Max Storage (MB)"}
                  value={maxStorageMb}
                  onChange={(e) => setMaxStorageMb(e.target.value)}
                  placeholder={isRtl ? "غير محدود" : "Unlimited"}
                  className="font-mono"
                />
                <FormInput
                  type="number"
                  min={0}
                  label={isRtl ? "حد طلبات API" : "Max API Requests"}
                  value={maxApiMonthly}
                  onChange={(e) => setMaxApiMonthly(e.target.value)}
                  placeholder={isRtl ? "غير محدود" : "Unlimited"}
                  className="font-mono"
                />
              </div>
              <FormInput
                label={isRtl ? "ملاحظات الحدود" : "Limits Notes"}
                value={limitsNotes}
                onChange={(e) => setLimitsNotes(e.target.value)}
                placeholder={isRtl ? "ملاحظات..." : "Optional notes..."}
              />
              <div className="flex justify-end pt-1">
                <Button type="submit" isLoading={isSavingLimits}>
                  {isRtl ? "حفظ الحدود" : "Save Limits"}
                </Button>
              </div>
            </form>
          </SectionCard>
        </div>
      )}

      {/* Record Payment Modal */}
      <StudioModal
        isOpen={isPayOpen}
        onClose={() => setIsPayOpen(false)}
        maxWidthClass="max-w-lg"
        title={`${isRtl ? "تسجيل دفعة — " : "Record Payment — "}${company.name}`}
      >
        <form onSubmit={handleSubmitPayment} className="space-y-4 text-xs" dir={isRtl ? "rtl" : "ltr"}>
          <div className="grid grid-cols-2 gap-3">
            <FormInput
              type="number"
              step="0.01"
              min={0.01}
              required
              label={isRtl ? "المبلغ *" : "Amount *"}
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              placeholder="0.00"
              className="!h-10 font-mono font-bold"
            />
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                {isRtl ? "العملة *" : "Currency *"}
              </label>
              <RevixSelect
                value={payCurrency}
                onChange={(e) => setPayCurrency(e.target.value)}
                options={[
                  { value: "KWD", label: "KWD (د.ك)" },
                  { value: "USD", label: "USD ($)" },
                  { value: "SAR", label: "SAR (ر.س)" },
                  { value: "EGP", label: "EGP (ج.م)" },
                ]}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                {isRtl ? "طريقة الدفع *" : "Method *"}
              </label>
              <RevixSelect
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as PlatformPaymentMethod)}
                options={[
                  { value: "bank_transfer", label: isRtl ? "تحويل بنكي" : "Bank Transfer" },
                  { value: "knet", label: isRtl ? "كي نت (K-Net)" : "K-Net" },
                  { value: "instapay", label: isRtl ? "إنستاباي" : "Instapay" },
                  { value: "payment_link", label: isRtl ? "رابط دفع" : "Payment Link" },
                  { value: "cash", label: isRtl ? "كاش" : "Cash" },
                ]}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                {isRtl ? "المدة المغطاة *" : "Period *"}
              </label>
              <RevixSelect
                value={String(payMonths)}
                onChange={(e) => setPayMonths(Number(e.target.value) || 1)}
                options={[
                  { value: "1", label: isRtl ? "شهر واحد" : "1 Month" },
                  { value: "3", label: isRtl ? "3 أشهر" : "3 Months" },
                  { value: "6", label: isRtl ? "6 أشهر" : "6 Months" },
                  { value: "12", label: isRtl ? "سنة كاملة" : "12 Months" },
                ]}
              />
            </div>
          </div>
          <FormInput
            label={isRtl ? "رقم المرجع" : "Reference #"}
            value={payRef}
            onChange={(e) => setPayRef(e.target.value)}
            className="!h-10 font-mono"
          />
          <FormInput
            label={isRtl ? "ملاحظات" : "Notes"}
            value={payNotes}
            onChange={(e) => setPayNotes(e.target.value)}
            className="!h-10"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setIsPayOpen(false)}>
              {isRtl ? "إلغاء" : "Cancel"}
            </Button>
            <Button type="submit" isLoading={isRecordingPayment}>
              {isRtl ? "حفظ وتفعيل" : "Save & Activate"}
            </Button>
          </div>
        </form>
      </StudioModal>

      {/* Issue Invoice Modal */}
      <StudioModal
        isOpen={isInvOpen}
        onClose={() => setIsInvOpen(false)}
        maxWidthClass="max-w-lg"
        title={`${isRtl ? "إصدار فاتورة — " : "Issue Invoice — "}${company.name}`}
      >
        <form onSubmit={handleSubmitInvoice} className="space-y-4 text-xs" dir={isRtl ? "rtl" : "ltr"}>
          <div className="grid grid-cols-2 gap-3">
            <FormInput
              type="number"
              step="0.01"
              min={0.01}
              required
              label={isRtl ? "المبلغ *" : "Amount *"}
              value={invAmount}
              onChange={(e) => setInvAmount(e.target.value)}
              placeholder="0.00"
              className="!h-10 font-mono font-bold"
            />
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                {isRtl ? "العملة *" : "Currency *"}
              </label>
              <RevixSelect
                value={invCurrency}
                onChange={(e) => setInvCurrency(e.target.value)}
                options={[
                  { value: "KWD", label: "KWD (د.ك)" },
                  { value: "USD", label: "USD ($)" },
                  { value: "SAR", label: "SAR (ر.س)" },
                  { value: "EGP", label: "EGP (ج.م)" },
                ]}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                {isRtl ? "المدة *" : "Period *"}
              </label>
              <RevixSelect
                value={String(invMonths)}
                onChange={(e) => setInvMonths(Number(e.target.value) || 1)}
                options={[
                  { value: "1", label: isRtl ? "شهر واحد" : "1 Month" },
                  { value: "3", label: isRtl ? "3 أشهر" : "3 Months" },
                  { value: "6", label: isRtl ? "6 أشهر" : "6 Months" },
                  { value: "12", label: isRtl ? "سنة كاملة" : "12 Months" },
                ]}
              />
            </div>
            <FormInput
              type="date"
              required
              label={isRtl ? "تاريخ الاستحقاق *" : "Due Date *"}
              value={invDueDate}
              onChange={(e) => setInvDueDate(e.target.value)}
              className="!h-10 font-mono"
            />
          </div>
          <FormInput
            label={isRtl ? "ملاحظات الفاتورة" : "Invoice Notes"}
            value={invNotes}
            onChange={(e) => setInvNotes(e.target.value)}
            className="!h-10"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setIsInvOpen(false)}>
              {isRtl ? "إلغاء" : "Cancel"}
            </Button>
            <Button type="submit" isLoading={isCreatingInvoice}>
              {isRtl ? "إصدار الفاتورة" : "Create Invoice"}
            </Button>
          </div>
        </form>
      </StudioModal>

      {/* Mark Invoice Paid Modal */}
      <StudioModal
        isOpen={Boolean(payingInvoice)}
        onClose={() => setPayingInvoice(null)}
        maxWidthClass="max-w-md"
        title={
          payingInvoice
            ? `${isRtl ? "تحصيل فاتورة " : "Pay Invoice "}${payingInvoice.invoiceNumber}`
            : ""
        }
      >
        {payingInvoice && (
          <form onSubmit={handleConfirmInvoicePay} className="space-y-4 text-xs" dir={isRtl ? "rtl" : "ltr"}>
            <div className="rounded-lg bg-revix-surface p-3 font-mono font-bold text-revix-dark" dir="ltr">
              {Number(payingInvoice.amount).toLocaleString()} {payingInvoice.currency} ({payingInvoice.periodMonths} mo)
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                {isRtl ? "طريقة الدفع *" : "Payment Method *"}
              </label>
              <RevixSelect
                value={invPayMethod}
                onChange={(e) => setInvPayMethod(e.target.value as PlatformPaymentMethod)}
                options={[
                  { value: "bank_transfer", label: isRtl ? "تحويل بنكي" : "Bank Transfer" },
                  { value: "knet", label: isRtl ? "كي نت (K-Net)" : "K-Net" },
                  { value: "instapay", label: isRtl ? "إنستاباي" : "Instapay" },
                  { value: "payment_link", label: isRtl ? "رابط دفع" : "Payment Link" },
                  { value: "cash", label: isRtl ? "كاش" : "Cash" },
                ]}
              />
            </div>
            <FormInput
              label={isRtl ? "رقم المرجع" : "Reference #"}
              value={invPayRef}
              onChange={(e) => setInvPayRef(e.target.value)}
              className="!h-10 font-mono"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setPayingInvoice(null)}>
                {isRtl ? "إلغاء" : "Cancel"}
              </Button>
              <Button type="submit" isLoading={isPayingInvoice}>
                {isRtl ? "تأكيد الدفع" : "Confirm Paid"}
              </Button>
            </div>
          </form>
        )}
      </StudioModal>
    </div>
  );
}
