"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "@/i18n/navigation";
import {
  useIssuePurchaseInvoiceMutation,
  useListPurchaseInvoicesQuery,
  useRecordPurchaseInvoicePaymentMutation,
  type PurchaseInvoiceDto,
  type PurchaseInvoiceStatus,
} from "@/store/api/fleetApi";
import { purchaseOrderHref } from "@/lib/workspace/resourceRoutes";
import { DetailTileGrid, StudioModal } from "@/components/shared/workspace";
import { RevixPagination } from "@/components/ui/RevixPagination";
import { DataTable } from "@/components/ui/DataTable";
import { TableEmptyRow } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormField";
import { RevixSelect } from "@/components/ui/RevixSelect";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { Alert } from "@/components/ui/Alert";
import { getApiErrorMessage } from "@/lib/api/errors";
import {
  ADJUSTMENT_ACCOUNTS,
  BANK_CASH_ACCOUNTS,
  EXPENSE_ASSET_ACCOUNTS,
  PAYABLE_ACCOUNTS,
  formatAccountLabel,
  formatPaymentMethodLabel,
} from "@/lib/finance/accounts";
import { PurchaseInvoiceEditorPage } from "./PurchaseInvoiceEditorPage";
import { PurchaseInvoiceDocumentView } from "./PurchaseInvoiceDocumentView";
import { PaymentMethodFields } from "./PaymentMethodFields";

interface FinanceInvoicesPanelProps {
  isRtl: boolean;
}

const INV_STATUS_META: Record<
  PurchaseInvoiceStatus,
  { ar: string; en: string; cls: string }
> = {
  draft: {
    ar: "مسودة",
    en: "Draft",
    cls: "border-slate-200 bg-slate-100 text-slate-700",
  },
  pending_approval: {
    ar: "بانتظار الاعتماد",
    en: "Pending Approval",
    cls: "border-amber-200 bg-amber-50 text-amber-800",
  },
  unpaid: {
    ar: "غير مدفوعة",
    en: "Unpaid",
    cls: "border-rose-200 bg-rose-50 text-rose-800",
  },
  partially_paid: {
    ar: "مدفوعة جزئياً",
    en: "Partially Paid",
    cls: "border-sky-200 bg-sky-50 text-sky-800",
  },
  paid: {
    ar: "مدفوعة",
    en: "Paid",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  cancelled: {
    ar: "ملغاة",
    en: "Cancelled",
    cls: "border-slate-200 bg-slate-100 text-slate-500",
  },
};

export function FinanceInvoicesPanel({ isRtl }: FinanceInvoicesPanelProps) {
  const router = useRouter();
  const { data, isLoading, isFetching, refetch } = useListPurchaseInvoicesQuery();
  const [recordPayment, { isLoading: isRecording }] =
    useRecordPurchaseInvoicePaymentMutation();
  const [issueInvoice, { isLoading: isIssuing }] =
    useIssuePurchaseInvoiceMutation();

  const invoices = useMemo(() => data?.data ?? [], [data?.data]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | PurchaseInvoiceStatus>("all");
  const [vendorFilter, setVendorFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const pageSize = 15;
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Detail Modal State
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [openActionMenuId, setOpenActionMenuId] = useState<string | null>(null);
  const [isCreatingInvoice, setIsCreatingInvoice] = useState(false);
  const selectedInvoice = useMemo(
    () => invoices.find((i) => i.id === selectedInvoiceId) ?? null,
    [invoices, selectedInvoiceId],
  );

  // Payment Modal State
  const [payingInvoice, setPayingInvoice] = useState<PurchaseInvoiceDto | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("bank_transfer");
  const [payBankAccount, setPayBankAccount] = useState("1110");
  const [payRef, setPayRef] = useState("");
  const [payNotes, setPayNotes] = useState("");

  const vendorOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const inv of invoices) {
      if (inv.vendorId && inv.vendorName) map.set(inv.vendorId, inv.vendorName);
    }
    return Array.from(map.entries()).map(([id, name]) => ({ value: id, label: name }));
  }, [invoices]);

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== "all" && inv.status !== statusFilter) return false;
      if (vendorFilter !== "all" && inv.vendorId !== vendorFilter) return false;
      if (!q) return true;
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        (inv.subject || "").toLowerCase().includes(q) ||
        (inv.poNumber || "").toLowerCase().includes(q) ||
        (inv.vendorName || "").toLowerCase().includes(q) ||
        (inv.vendorInvoiceRef || "").toLowerCase().includes(q)
      );
    });
  }, [invoices, search, statusFilter, vendorFilter]);

  const pagedInvoices = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  const totals = useMemo(() => {
    const byCurr: Record<string, { total: number; paid: number; remaining: number }> = {};
    let draftCount = 0;
    for (const inv of invoices) {
      if (inv.status === "cancelled") continue;
      if (inv.status === "draft") {
        draftCount += 1;
        continue;
      }
      const c = inv.currency || "EGP";
      const cur = byCurr[c] ?? { total: 0, paid: 0, remaining: 0 };
      cur.total += Number(inv.totalAmount || 0);
      cur.paid += Number(inv.paidAmount || 0);
      cur.remaining += Number(inv.remainingAmount || 0);
      byCurr[c] = cur;
    }
    const fmt = (sel: (x: { total: number; paid: number; remaining: number }) => number) =>
      Object.entries(byCurr)
        .map(([c, v]) => `${Number(sel(v)).toLocaleString()} ${c}`)
        .join(" · ") || "0";
    return {
      totalCount: invoices.length,
      draftCount,
      totalValue: fmt((v) => v.total),
      totalPaid: fmt((v) => v.paid),
      totalRemaining: fmt((v) => v.remaining),
    };
  }, [invoices]);

  async function handleIssueInvoice(inv: PurchaseInvoiceDto) {
    setErrorMsg(null);
    setFeedback(null);
    try {
      await issueInvoice(inv.id).unwrap();
      setFeedback(
        isRtl
          ? `تم إصدار الفاتورة ${inv.invoiceNumber} وترحيلها للمالية.`
          : `Invoice ${inv.invoiceNumber} issued to Finance.`,
      );
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err) ||
          (isRtl ? "تعذر إصدار الفاتورة." : "Failed to issue invoice."),
      );
    }
  }

  async function handleSubmitPayment(e: FormEvent) {
    e.preventDefault();
    if (!payingInvoice) return;
    setErrorMsg(null);
    setFeedback(null);
    const amt = Number(payAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setErrorMsg(isRtl ? "أدخل مبلغاً صحيحاً." : "Enter a valid amount.");
      return;
    }
    try {
      await recordPayment({
        invoiceId: payingInvoice.id,
        amount: amt,
        paymentMethod: payMethod,
        bankAccountCode: payBankAccount || null,
        referenceNo: payRef.trim() || null,
        notes: payNotes.trim() || null,
      }).unwrap();
      setFeedback(
        isRtl
          ? `تم تسجيل دفعة على الفاتورة ${payingInvoice.invoiceNumber}.`
          : `Payment recorded for ${payingInvoice.invoiceNumber}.`,
      );
      setPayingInvoice(null);
      setPayAmount("");
      setPayRef("");
      setPayNotes("");
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err) ||
          (isRtl ? "تعذر تسجيل الدفعة." : "Failed to record payment."),
      );
    }
  }

  if (isCreatingInvoice) {
    return (
      <PurchaseInvoiceEditorPage
        isRtl={isRtl}
        onBack={() => setIsCreatingInvoice(false)}
        onSuccess={(inv) => {
          setIsCreatingInvoice(false);
          setSelectedInvoiceId(inv.id);
          setFeedback(
            isRtl
              ? `تم إنشاء الفاتورة ${inv.invoiceNumber} بنجاح.`
              : `Invoice ${inv.invoiceNumber} created successfully.`,
          );
        }}
      />
    );
  }

  if (selectedInvoice) {
    const stMeta = INV_STATUS_META[selectedInvoice.status] ?? INV_STATUS_META.pending_approval;
    return (
      <div className="space-y-5" dir={isRtl ? "rtl" : "ltr"}>
        {/* Standalone Invoice Detail Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-revix-border bg-white px-4 py-3.5 shadow-xs print:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSelectedInvoiceId(null)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-revix-border bg-white px-3 text-xs font-semibold text-revix-dark hover:bg-revix-surface"
            >
              <RevixIcon name={isRtl ? "arrow-right" : "arrow-left"} size={14} />
              <span>{isRtl ? "رجوع للفواتير" : "Back to Invoices"}</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-mono text-base font-bold text-revix-dark sm:text-lg" dir="ltr">
                  {selectedInvoice.invoiceNumber}
                </h1>
                <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${stMeta.cls}`}>
                  {isRtl ? stMeta.ar : stMeta.en}
                </span>
              </div>
              <p className="text-[11px] text-revix-secondary">
                {selectedInvoice.subject || selectedInvoice.vendorName || ""}
                {selectedInvoice.poNumber ? ` · ${selectedInvoice.poNumber}` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedInvoice.purchaseOrderId && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => router.push(purchaseOrderHref(selectedInvoice.purchaseOrderId!))}
                className="!min-h-0 h-9 px-3 text-xs"
              >
                <span>{isRtl ? "فتح أمر الشراء" : "Open PO"}</span>
                <RevixIcon name="arrow-up-right" size={13} />
              </Button>
            )}
            {selectedInvoice.status === "draft" && (
              <Button
                type="button"
                isLoading={isIssuing}
                onClick={() => void handleIssueInvoice(selectedInvoice)}
                className="!min-h-0 h-9 px-4 text-xs"
              >
                {isRtl ? "إصدار للمالية" : "Issue Invoice"}
              </Button>
            )}
            {selectedInvoice.remainingAmount > 0 &&
              selectedInvoice.status !== "draft" &&
              selectedInvoice.status !== "cancelled" && (
                <Button
                  type="button"
                  onClick={() => {
                    setPayingInvoice(selectedInvoice);
                    setPayAmount(String(selectedInvoice.remainingAmount));
                    setPayMethod("bank_transfer");
                    setPayBankAccount("1110");
                    setPayRef("");
                    setPayNotes("");
                  }}
                  className="!min-h-0 h-9 px-4 text-xs"
                >
                  {isRtl ? "سداد دفعة" : "Record Payment"}
                </Button>
              )}
          </div>
        </div>

        {feedback && <Alert variant="success" message={feedback} />}
        {errorMsg && <Alert variant="error" message={errorMsg} />}

        <PurchaseInvoiceDocumentView
          isRtl={isRtl}
          invoice={selectedInvoice}
          isIssuing={isIssuing}
          onIssueInvoice={() => void handleIssueInvoice(selectedInvoice)}
          onRecordPayment={() => {
            setPayingInvoice(selectedInvoice);
            setPayAmount(String(selectedInvoice.remainingAmount));
            setPayMethod("bank_transfer");
            setPayBankAccount("1110");
            setPayRef("");
            setPayNotes("");
          }}
        />

        {/* Record Payment Modal */}
        <StudioModal
          isOpen={Boolean(payingInvoice)}
          onClose={() => setPayingInvoice(null)}
          maxWidthClass="max-w-md"
          title={
            payingInvoice
              ? `${isRtl ? "سداد فاتورة — " : "Pay Invoice — "}${payingInvoice.invoiceNumber}`
              : ""
          }
        >
          {payingInvoice && (
            <form onSubmit={handleSubmitPayment} className="space-y-4 text-xs" dir={isRtl ? "rtl" : "ltr"}>
              <div className="rounded-lg border border-revix-border bg-revix-surface/50 p-3 space-y-1">
                <div className="flex justify-between">
                  <span className="text-revix-secondary">{isRtl ? "المورد:" : "Vendor:"}</span>
                  <span className="font-bold text-revix-dark">{payingInvoice.vendorName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-revix-secondary">{isRtl ? "المتبقي:" : "Remaining:"}</span>
                  <span className="font-mono font-bold text-amber-700" dir="ltr">
                    {Number(payingInvoice.remainingAmount).toLocaleString()} {payingInvoice.currency}
                  </span>
                </div>
              </div>

              <FormInput
                type="number"
                step="0.01"
                min={0.01}
                max={payingInvoice.remainingAmount}
                required
                label={`${isRtl ? "المبلغ المدفوع *" : "Payment Amount *"} (${payingInvoice.currency})`}
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className="font-mono font-bold"
              />

              <PaymentMethodFields
                isRtl={isRtl}
                layout="stack"
                size="md"
                paymentMethod={payMethod}
                onPaymentMethodChange={setPayMethod}
                accountCode={payBankAccount}
                onAccountCodeChange={setPayBankAccount}
                referenceNo={payRef}
                onReferenceNoChange={setPayRef}
              />

              <FormInput
                label={isRtl ? "ملاحظات" : "Notes"}
                value={payNotes}
                onChange={(e) => setPayNotes(e.target.value)}
              />

              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" variant="secondary" onClick={() => setPayingInvoice(null)}>
                  {isRtl ? "إلغاء" : "Cancel"}
                </Button>
                <Button type="submit" isLoading={isRecording}>
                  {isRtl ? "تأكيد السداد" : "Confirm Payment"}
                </Button>
              </div>
            </form>
          )}
        </StudioModal>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-hidden" dir={isRtl ? "rtl" : "ltr"}>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-bold text-revix-dark">
          {isRtl ? "الفواتير" : "Invoices"}
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => void refetch()}
            className="!min-h-0 h-8 px-3 text-xs"
          >
            <RevixIcon
              name="refresh-cw"
              size={13}
              className={isFetching ? "animate-spin" : ""}
            />
            <span>{isRtl ? "تحديث" : "Refresh"}</span>
          </Button>
          <Button
            type="button"
            onClick={() => setIsCreatingInvoice(true)}
            className="!min-h-0 h-8 px-3.5 text-xs"
          >
            <RevixIcon name="plus" size={13} />
            <span>{isRtl ? "فاتورة جديدة" : "New Invoice"}</span>
          </Button>
        </div>
      </div>

      {feedback && <Alert variant="success" message={feedback} />}
      {errorMsg && <Alert variant="error" message={errorMsg} />}

      <div className="shrink-0">
        <DetailTileGrid
          columns={4}
          items={[
            {
              label: isRtl ? "إجمالي الفواتير" : "Total Invoices",
              value: (
                <div className="flex items-baseline gap-2">
                  <span>{totals.totalCount}</span>
                  {totals.draftCount > 0 && (
                    <span className="text-[11px] font-medium text-revix-secondary">
                      ({totals.draftCount} {isRtl ? "مسودة" : "draft"})
                    </span>
                  )}
                </div>
              ),
              valueClassName: "font-mono text-base font-bold text-revix-dark",
            },
            {
              label: isRtl ? "إجمالي قيمة الفواتير" : "Total Billed",
              value: <span dir="ltr" className="inline-block">{totals.totalValue}</span>,
              valueClassName: "font-mono font-bold text-revix-dark",
            },
            {
              label: isRtl ? "إجمالي المسدّد" : "Total Paid",
              value: <span dir="ltr" className="inline-block">{totals.totalPaid}</span>,
              valueClassName: "font-mono font-bold text-emerald-700",
            },
            {
              label: isRtl ? "المستحق المتبقي" : "Balance Payable",
              value: <span dir="ltr" className="inline-block">{totals.totalRemaining}</span>,
              valueClassName: "font-mono font-bold text-amber-700",
            },
          ]}
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-revix-border bg-white shadow-xs">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-revix-border px-3.5 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={
                isRtl
                  ? "بحث برقم الفاتورة، الموضوع، المرجع، الجهة..."
                  : "Search invoice #, subject, ref, party..."
              }
              className="h-8 w-56 rounded-lg border border-revix-border bg-revix-surface/40 px-2.5 text-xs text-revix-dark outline-none focus:border-revix-primary focus:bg-white"
            />
            {vendorOptions.length > 0 && (
              <div className="w-40">
                <RevixSelect
                  size="sm"
                  isRtl={isRtl}
                  value={vendorFilter}
                  onChange={(e) => {
                    setVendorFilter(e.target.value);
                    setPage(1);
                  }}
                  buttonClassName="h-8 rounded-lg text-xs"
                  options={[
                    { value: "all", label: isRtl ? "كل الجهات / الموردين" : "All Parties / Vendors" },
                    ...vendorOptions,
                  ]}
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1">
            {(
              [
                "all",
                "draft",
                "pending_approval",
                "unpaid",
                "partially_paid",
                "paid",
                "cancelled",
              ] as const
            ).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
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
                    ? INV_STATUS_META[st].ar
                    : INV_STATUS_META[st].en}
              </button>
            ))}
          </div>
        </div>

        <DataTable fitAvailableHeight className="text-xs">
          <thead>
            <tr className="border-b border-revix-border bg-revix-surface/90 text-[11px] font-semibold text-revix-secondary">
              <th className="px-3.5 py-2.5 text-start">{isRtl ? "الفاتورة" : "Invoice #"}</th>
              <th className="px-3 py-2.5 text-start">{isRtl ? "المرجع" : "Reference"}</th>
              <th className="px-3 py-2.5 text-start">{isRtl ? "الجهة" : "Party"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "الاستحقاق" : "Due Date"}</th>
              <th className="px-3 py-2.5 text-end">{isRtl ? "الإجمالي" : "Total"}</th>
              <th className="px-3 py-2.5 text-end">{isRtl ? "المدفوع" : "Paid"}</th>
              <th className="px-3 py-2.5 text-end">{isRtl ? "المتبقي" : "Remaining"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "الحالة" : "Status"}</th>
              <th className="px-3.5 py-2.5 text-end">{isRtl ? "إجراءات" : "Actions"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-revix-border/60">
            {isLoading ? (
              <tr>
                <td colSpan={9} className="py-10 text-center text-xs text-revix-secondary">
                  {isRtl ? "جاري تحميل الفواتير..." : "Loading invoices..."}
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <TableEmptyRow
                colSpan={9}
                title={isRtl ? "لا توجد فواتير" : "No invoices"}
                description={
                  isRtl
                    ? "أنشئ فاتورة جديدة مباشرة أو حوّل أي أمر شراء معتمد إلى فاتورة."
                    : "Create a new invoice directly or convert an approved purchase order."
                }
              />
            ) : (
              pagedInvoices.map((inv) => {
                const stMeta = INV_STATUS_META[inv.status] ?? INV_STATUS_META.pending_approval;
                const isOverdue =
                  Boolean(inv.dueDate) &&
                  inv.dueDate! < todayIso &&
                  inv.remainingAmount > 0 &&
                  inv.status !== "draft" &&
                  inv.status !== "cancelled";

                return (
                  <tr key={inv.id} className="hover:bg-revix-surface/35">
                    <td className="px-3.5 py-2.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedInvoiceId(inv.id)}
                        title={[inv.subject, inv.vendorInvoiceRef ? `Ref: ${inv.vendorInvoiceRef}` : ""].filter(Boolean).join(" · ") || undefined}
                        className="cursor-pointer inline-flex items-center gap-1.5 text-start group"
                      >
                        <span className="font-mono font-bold text-revix-dark group-hover:text-revix-primary" dir="ltr">
                          {inv.invoiceNumber}
                        </span>
                        {inv.attachmentDataUrl && (
                          <RevixIcon name="file-text" size={12} className="text-revix-primary shrink-0" />
                        )}
                      </button>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {inv.purchaseOrderId ? (
                        <button
                          type="button"
                          onClick={() => router.push(purchaseOrderHref(inv.purchaseOrderId!))}
                          className="cursor-pointer font-mono font-semibold text-revix-primary hover:underline"
                          dir="ltr"
                        >
                          {inv.poNumber || "PO"}
                        </button>
                      ) : (
                        <span className="text-revix-secondary">{isRtl ? "مباشرة" : "Direct"}</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className="font-semibold text-revix-dark">{inv.vendorName || "—"}</span>
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono" dir="ltr">
                      <span className={isOverdue ? "font-bold text-rose-600" : "text-revix-secondary"}>
                        {inv.dueDate || "—"}
                      </span>
                      {isOverdue && (
                        <div className="text-[10px] font-semibold text-rose-600">
                          {isRtl ? "متأخرة" : "Overdue"}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-end" dir="ltr">
                      <div className="font-mono font-bold text-revix-dark">
                        {Number(inv.totalAmount).toLocaleString()} {inv.currency}
                      </div>
                      {(Number(inv.taxAmount || 0) > 0 || Number(inv.discountAmount || 0) > 0) && (
                        <div className="font-mono text-[10px] text-revix-secondary">
                          {Number(inv.taxAmount || 0) > 0 ? `VAT ${inv.taxRate}%` : ""}
                          {Number(inv.taxAmount || 0) > 0 && Number(inv.discountAmount || 0) > 0 ? " · " : ""}
                          {Number(inv.discountAmount || 0) > 0 ? `-${Number(inv.discountAmount).toLocaleString()}` : ""}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-end font-mono font-semibold text-emerald-700" dir="ltr">
                      {Number(inv.paidAmount).toLocaleString()} {inv.currency}
                    </td>
                    <td className="px-3 py-2.5 text-end font-mono font-bold text-amber-700" dir="ltr">
                      {Number(inv.remainingAmount).toLocaleString()} {inv.currency}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${stMeta.cls}`}
                      >
                        {isRtl ? stMeta.ar : stMeta.en}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-end whitespace-nowrap">
                      <div className="relative inline-block">
                        <button
                          type="button"
                          aria-label={isRtl ? "إجراءات" : "Actions"}
                          onClick={() =>
                            setOpenActionMenuId((prev) => (prev === inv.id ? null : inv.id))
                          }
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-revix-border bg-white text-revix-secondary hover:bg-revix-surface hover:text-revix-dark"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <circle cx="5" cy="12" r="2" />
                            <circle cx="12" cy="12" r="2" />
                            <circle cx="19" cy="12" r="2" />
                          </svg>
                        </button>

                        {openActionMenuId === inv.id && (
                          <>
                            <div
                              className="fixed inset-0 z-20"
                              onClick={() => setOpenActionMenuId(null)}
                            />
                            <div
                              className={`absolute top-full z-30 mt-1 w-44 rounded-xl border border-revix-border bg-white p-1.5 shadow-lg text-xs ${
                                isRtl ? "left-0" : "right-0"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionMenuId(null);
                                  setSelectedInvoiceId(inv.id);
                                }}
                                className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-start font-semibold text-revix-dark hover:bg-revix-surface"
                              >
                                <RevixIcon name="file-text" size={13} />
                                <span>{isRtl ? "عرض التفاصيل" : "View Details"}</span>
                              </button>

                              {inv.status === "draft" && (
                                <button
                                  type="button"
                                  disabled={isIssuing}
                                  onClick={() => {
                                    setOpenActionMenuId(null);
                                    void handleIssueInvoice(inv);
                                  }}
                                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-start font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                                >
                                  <RevixIcon name="check-circle-2" size={13} />
                                  <span>{isRtl ? "إصدار للمالية" : "Issue Invoice"}</span>
                                </button>
                              )}

                              {inv.remainingAmount > 0 &&
                                inv.status !== "draft" &&
                                inv.status !== "cancelled" && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenActionMenuId(null);
                                      setPayingInvoice(inv);
                                      setPayAmount(String(inv.remainingAmount));
                                      setPayMethod("bank_transfer");
                                      setPayBankAccount("1110");
                                      setPayRef("");
                                      setPayNotes("");
                                    }}
                                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-start font-semibold text-revix-primary hover:bg-revix-surface"
                                  >
                                    <RevixIcon name="wallet" size={13} />
                                    <span>{isRtl ? "سداد دفعة" : "Record Payment"}</span>
                                  </button>
                                )}

                              {inv.purchaseOrderId && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenActionMenuId(null);
                                    router.push(purchaseOrderHref(inv.purchaseOrderId!));
                                  }}
                                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-start font-medium text-revix-secondary hover:bg-revix-surface hover:text-revix-dark"
                                >
                                  <RevixIcon name="arrow-up-right" size={13} />
                                  <span>{isRtl ? "فتح أمر الشراء" : "Open PO"}</span>
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </DataTable>
        <div className="shrink-0 border-t border-revix-border">
          <RevixPagination
            compact
            currentPage={page}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* Record Payment Modal */}
      <StudioModal
        isOpen={Boolean(payingInvoice)}
        onClose={() => setPayingInvoice(null)}
        maxWidthClass="max-w-md"
        title={
          payingInvoice
            ? `${isRtl ? "سداد فاتورة — " : "Pay Invoice — "}${payingInvoice.invoiceNumber}`
            : ""
        }
      >
        {payingInvoice && (
          <form onSubmit={handleSubmitPayment} className="space-y-4 text-xs" dir={isRtl ? "rtl" : "ltr"}>
            <div className="rounded-lg border border-revix-border bg-revix-surface/50 p-3 space-y-1">
              <div className="flex justify-between">
                <span className="text-revix-secondary">{isRtl ? "المورد:" : "Vendor:"}</span>
                <span className="font-bold text-revix-dark">{payingInvoice.vendorName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-revix-secondary">{isRtl ? "المتبقي:" : "Remaining:"}</span>
                <span className="font-mono font-bold text-amber-700" dir="ltr">
                  {Number(payingInvoice.remainingAmount).toLocaleString()} {payingInvoice.currency}
                </span>
              </div>
            </div>

            <FormInput
              type="number"
              step="0.01"
              min={0.01}
              max={payingInvoice.remainingAmount}
              required
              label={`${isRtl ? "المبلغ المدفوع *" : "Payment Amount *"} (${payingInvoice.currency})`}
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              className="font-mono font-bold"
            />

            <PaymentMethodFields
              isRtl={isRtl}
              layout="stack"
              size="md"
              paymentMethod={payMethod}
              onPaymentMethodChange={setPayMethod}
              accountCode={payBankAccount}
              onAccountCodeChange={setPayBankAccount}
              referenceNo={payRef}
              onReferenceNoChange={setPayRef}
            />

            <FormInput
              label={isRtl ? "ملاحظات" : "Notes"}
              value={payNotes}
              onChange={(e) => setPayNotes(e.target.value)}
            />

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="secondary" onClick={() => setPayingInvoice(null)}>
                {isRtl ? "إلغاء" : "Cancel"}
              </Button>
              <Button type="submit" isLoading={isRecording}>
                {isRtl ? "تأكيد السداد" : "Confirm Payment"}
              </Button>
            </div>
          </form>
        )}
      </StudioModal>
    </div>
  );
}
