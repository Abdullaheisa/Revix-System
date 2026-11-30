"use client";

import { Link } from "@/i18n/navigation";
import {
  useGetPlatformUserDetailQuery,
  type PlatformPaymentMethod,
} from "@/store/api/platformAdminApi";
import { DetailTileGrid } from "@/components/shared/workspace";
import { SectionCard } from "@/components/ui/SectionCard";
import { DataTable } from "@/components/ui/DataTable";
import { TableEmptyRow } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { RevixIcon } from "@/components/ui/RevixIcons";
import {
  BILLING_STATUS_META,
  INVOICE_STATUS_META,
  MODE_LABELS,
  PAYMENT_METHOD_META,
  fmtDate,
} from "./platformAdminMeta";

interface PlatformUserDetailViewProps {
  userId: string;
  isRtl: boolean;
}

const ALL_PAYMENT_METHODS: PlatformPaymentMethod[] = [
  "bank_transfer",
  "knet",
  "instapay",
  "payment_link",
  "cash",
];

export function PlatformUserDetailView({
  userId,
  isRtl,
}: PlatformUserDetailViewProps) {
  const { data, isLoading, error, refetch } =
    useGetPlatformUserDetailQuery(userId);
  const detail = data?.data;

  if (isLoading) {
    return (
      <div className="rounded-xl border border-revix-border bg-white p-8 text-center text-xs text-revix-secondary">
        {isRtl ? "جاري تحميل بيانات المستخدم..." : "Loading user details..."}
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="rounded-xl border border-revix-border bg-white p-8 text-center space-y-3">
        <p className="text-sm font-bold text-revix-dark">
          {isRtl ? "تعذر تحميل بيانات المستخدم" : "Failed to load user details"}
        </p>
        <Link
          href="/platform-admin/users"
          className="inline-flex items-center gap-1.5 rounded-lg bg-revix-primary px-4 py-2 text-xs font-bold text-white"
        >
          <span>{isRtl ? "العودة لقائمة المستخدمين" : "Back to Users"}</span>
        </Link>
      </div>
    );
  }

  const { user, activeSessionsCount, companies, paymentMethodsSummary, payments, invoices } =
    detail;
  const summaryByMethod = new Map(
    paymentMethodsSummary.map((m) => [m.paymentMethod, m]),
  );

  return (
    <div className="space-y-5">
      {/* Breadcrumb & Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-revix-secondary">
          <Link href="/platform-admin/users" className="font-semibold text-revix-primary hover:underline">
            {isRtl ? "المستخدمون وطرق الدفع" : "Users & Payments"}
          </Link>
          <span>/</span>
          <span className="font-bold text-revix-dark">{user.fullName}</span>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={() => void refetch()}
          className="!min-h-0 h-9 px-3 text-xs"
        >
          <RevixIcon name="refresh-cw" size={14} />
          <span>{isRtl ? "تحديث" : "Refresh"}</span>
        </Button>
      </div>

      {/* User Identity Card */}
      <div className="rounded-xl border border-revix-border bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-extrabold text-revix-dark sm:text-xl">
                {user.fullName}
              </h1>
              <span
                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                  user.emailVerifiedAt
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-amber-200 bg-amber-50 text-amber-700"
                }`}
              >
                {user.emailVerifiedAt
                  ? isRtl
                    ? "بريد موثق"
                    : "Email Verified"
                  : isRtl
                    ? "بريد غير موثق"
                    : "Unverified Email"}
              </span>
              {user.isPlatformAdmin && (
                <span className="inline-flex rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {isRtl ? "مالك المنصة" : "Platform Owner"}
                </span>
              )}
            </div>
            <p className="mt-1 font-mono text-xs text-revix-secondary" dir="ltr">
              {user.email}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-lg border border-revix-border bg-revix-surface/60 px-3 py-1.5 font-semibold text-revix-dark">
              {isRtl ? "الجلسات النشطة:" : "Active Sessions:"}{" "}
              <strong className="font-mono text-revix-primary">{activeSessionsCount}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Account & Profile Data */}
      <SectionCard title={isRtl ? "بيانات المستخدم والحساب" : "User Account & Profile Data"}>
        <DetailTileGrid
          columns={4}
          items={[
            {
              label: isRtl ? "الاسم الكامل" : "Full Name",
              value: user.fullName,
              valueClassName: "font-bold text-revix-dark",
            },
            {
              label: isRtl ? "البريد الإلكتروني" : "Email Address",
              value: <span dir="ltr" className="inline-block">{user.email}</span>,
              valueClassName: "font-mono font-semibold text-revix-dark",
            },
            {
              label: isRtl ? "حالة الحساب" : "Account Status",
              value: user.status,
              valueClassName: "font-bold uppercase text-emerald-700",
            },
            {
              label: isRtl ? "التوقيع الإلكتروني" : "Digital Signature",
              value: user.hasSignature
                ? isRtl
                  ? "مُسجّل"
                  : "Configured"
                : isRtl
                  ? "غير مسجّل"
                  : "Not Set",
              valueClassName: "font-semibold text-revix-dark",
            },
            {
              label: isRtl ? "تاريخ التسجيل" : "Created At",
              value: <span dir="ltr" className="inline-block">{fmtDate(user.createdAt)}</span>,
              valueClassName: "font-mono font-semibold",
            },
            {
              label: isRtl ? "تاريخ توثيق البريد" : "Email Verified At",
              value: <span dir="ltr" className="inline-block">{fmtDate(user.emailVerifiedAt)}</span>,
              valueClassName: "font-mono font-semibold",
            },
            {
              label: isRtl ? "عدد الشركات المرتبطة" : "Linked Companies",
              value: String(companies.length),
              valueClassName: "font-mono font-bold text-revix-primary",
            },
            {
              label: isRtl ? "إجمالي المدفوعات / الفواتير" : "Payments / Invoices",
              value: <span dir="ltr" className="inline-block">{`${payments.length} / ${invoices.length}`}</span>,
              valueClassName: "font-mono font-bold text-revix-dark",
            },
          ]}
        />
      </SectionCard>

      {/* Payment Methods Breakdown */}
      <SectionCard title={isRtl ? "طرق الدفع المستخدمة" : "Payment Methods Overview"}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ALL_PAYMENT_METHODS.map((pmKey) => {
            const meta = PAYMENT_METHOD_META[pmKey];
            const stat = summaryByMethod.get(pmKey);
            const totalText = stat
              ? Object.entries(stat.totalByCurrency)
                  .map(([curr, amt]) => `${Number(amt).toLocaleString()} ${curr}`)
                  .join(" · ")
              : null;

            return (
              <div
                key={pmKey}
                className={`rounded-xl border p-3.5 space-y-1.5 ${
                  stat
                    ? "border-emerald-200 bg-emerald-50/60"
                    : "border-revix-border bg-white opacity-75"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-revix-dark">
                    {isRtl ? meta.ar : meta.en}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      stat
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {stat ? (isRtl ? "مستخدمة" : "Used") : isRtl ? "غير مستخدمة" : "Unused"}
                  </span>
                </div>
                <p className="font-mono text-sm font-extrabold text-revix-primary" dir="ltr">
                  {totalText || "0"}
                </p>
                <p className="text-[11px] text-revix-secondary">
                  {stat
                    ? isRtl
                      ? `${stat.paymentsCount} عملية · آخر دفع ${fmtDate(stat.lastPaidAt)}`
                      : `${stat.paymentsCount} txns · Last ${fmtDate(stat.lastPaidAt)}`
                    : isRtl
                      ? "لا توجد عمليات بهذه الطريقة"
                      : "No transactions yet"}
                </p>
              </div>
            );
          })}
        </div>
      </SectionCard>

      {/* Associated Companies */}
      <SectionCard title={isRtl ? "الشركات المرتبطة بالمستخدم" : "Associated Companies"}>
        <DataTable className="text-xs">
          <thead>
            <tr className="border-b border-revix-border bg-revix-surface/70 text-[11px] font-semibold text-revix-secondary">
              <th className="px-3.5 py-2.5 text-start">{isRtl ? "الشركة" : "Company"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "النوع" : "Type"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "الدور" : "Role"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "الفروع / السيارات" : "Branches / Vehicles"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "حالة الاشتراك" : "Billing Status"}</th>
              <th className="px-3.5 py-2.5 text-end">{isRtl ? "فتح الشركة" : "Open"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-revix-border/60">
            {companies.length === 0 ? (
              <TableEmptyRow
                colSpan={6}
                title={isRtl ? "لا توجد شركات مرتبطة" : "No linked companies"}
                description={isRtl ? "هذا المستخدم غير منضم لأي شركة." : "This user does not belong to any company."}
              />
            ) : (
              companies.map((c) => {
                const mode = MODE_LABELS[c.operatingMode];
                const bs = BILLING_STATUS_META[c.billingStatus];
                return (
                  <tr key={c.companyId} className="hover:bg-revix-surface/35">
                    <td className="px-3.5 py-2.5 font-bold text-revix-dark">
                      {c.companyName}
                    </td>
                    <td className="px-3 py-2.5 text-center text-revix-secondary">
                      {mode ? (isRtl ? mode.ar : mode.en) : c.operatingMode}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span className="rounded bg-revix-surface px-2 py-0.5 text-[11px] font-bold text-revix-dark">
                        {c.isOwner ? (isRtl ? "مالك الشركة" : "Owner") : c.roleName}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono font-semibold" dir="ltr">
                      {c.branchCount}B · {c.vehicleCount}V
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${bs.cls}`}>
                        {isRtl ? bs.ar : bs.en}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-end">
                      <Link
                        href={`/platform-admin/companies/${c.companyId}`}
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

      {/* Payments History */}
      <SectionCard title={isRtl ? "سجل المدفوعات الكامل" : "Complete Payments History"}>
        <DataTable className="text-xs">
          <thead>
            <tr className="border-b border-revix-border bg-revix-surface/70 text-[11px] font-semibold text-revix-secondary">
              <th className="px-3 py-2.5 text-start">{isRtl ? "التاريخ" : "Date"}</th>
              <th className="px-3 py-2.5 text-start">{isRtl ? "الشركة" : "Company"}</th>
              <th className="px-3 py-2.5 text-start">{isRtl ? "المبلغ" : "Amount"}</th>
              <th className="px-3 py-2.5 text-start">{isRtl ? "طريقة الدفع" : "Method"}</th>
              <th className="px-3 py-2.5 text-start">{isRtl ? "المرجع" : "Reference"}</th>
              <th className="px-3 py-2.5 text-start">{isRtl ? "ملاحظات" : "Notes"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-revix-border/60">
            {payments.length === 0 ? (
              <TableEmptyRow
                colSpan={6}
                title={isRtl ? "لا توجد مدفوعات" : "No payments"}
                description={isRtl ? "لم يسجل أي دفع لشركات هذا المستخدم بعد." : "No payments recorded for this user's companies."}
              />
            ) : (
              payments.map((p) => {
                const pm = PAYMENT_METHOD_META[p.paymentMethod];
                return (
                  <tr key={p.id} className="hover:bg-revix-surface/35">
                    <td className="px-3 py-2.5 font-mono" dir="ltr">{fmtDate(p.paidAt)}</td>
                    <td className="px-3 py-2.5 font-bold text-revix-dark">{p.companyName || "—"}</td>
                    <td className="px-3 py-2.5 font-mono font-bold text-emerald-700" dir="ltr">
                      {Number(p.amount).toLocaleString()} {p.currency}
                    </td>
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

      {/* Invoices History */}
      <SectionCard title={isRtl ? "فواتير المستخدم / شركاته" : "User & Company Invoices"}>
        <DataTable className="text-xs">
          <thead>
            <tr className="border-b border-revix-border bg-revix-surface/70 text-[11px] font-semibold text-revix-secondary">
              <th className="px-3 py-2.5 text-start">{isRtl ? "رقم الفاتورة" : "Invoice #"}</th>
              <th className="px-3 py-2.5 text-start">{isRtl ? "الشركة" : "Company"}</th>
              <th className="px-3 py-2.5 text-start">{isRtl ? "المبلغ" : "Amount"}</th>
              <th className="px-3 py-2.5 text-start">{isRtl ? "الاستحقاق" : "Due Date"}</th>
              <th className="px-3 py-2.5 text-start">{isRtl ? "الحالة" : "Status"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-revix-border/60">
            {invoices.length === 0 ? (
              <TableEmptyRow
                colSpan={5}
                title={isRtl ? "لا توجد فواتير" : "No invoices"}
                description={isRtl ? "لم تصدر فواتير لشركات هذا المستخدم بعد." : "No invoices issued yet."}
              />
            ) : (
              invoices.map((inv) => {
                const st = INVOICE_STATUS_META[inv.status];
                return (
                  <tr key={inv.id} className="hover:bg-revix-surface/35">
                    <td className="px-3 py-2.5 font-mono font-bold" dir="ltr">{inv.invoiceNumber}</td>
                    <td className="px-3 py-2.5 font-semibold text-revix-dark">{inv.companyName || "—"}</td>
                    <td className="px-3 py-2.5 font-mono font-bold" dir="ltr">
                      {Number(inv.amount).toLocaleString()} {inv.currency}
                    </td>
                    <td className="px-3 py-2.5 font-mono" dir="ltr">{fmtDate(inv.dueDate)}</td>
                    <td className="px-3 py-2.5">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${st.cls}`}>
                        {isRtl ? st.ar : st.en}
                      </span>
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
