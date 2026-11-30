"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Link } from "@/i18n/navigation";
import {
  useCreatePlatformInvoiceMutation,
  useListPlatformCompaniesQuery,
  useListPlatformInvoicesQuery,
  useListPlatformPaymentsQuery,
  useMarkPlatformInvoicePaidMutation,
  useUpdatePlatformInvoiceStatusMutation,
  type PlatformInvoiceDto,
  type PlatformInvoiceStatus,
  type PlatformPaymentMethod,
} from "@/store/api/platformAdminApi";
import { DetailTileGrid, StudioModal } from "@/components/shared/workspace";
import { SectionCard } from "@/components/ui/SectionCard";
import { DataTable } from "@/components/ui/DataTable";
import { TableEmptyRow } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormField";
import { RevixSelect } from "@/components/ui/RevixSelect";
import { Alert } from "@/components/ui/Alert";
import { getApiErrorMessage } from "@/lib/api/errors";
import {
  INVOICE_STATUS_META,
  PAYMENT_METHOD_META,
  fmtDate,
} from "./platformAdminMeta";

interface PlatformInvoicesViewProps {
  isRtl: boolean;
}

export function PlatformInvoicesView({ isRtl }: PlatformInvoicesViewProps) {
  const { data: invoicesRes, isLoading: isLoadingInvoices } = useListPlatformInvoicesQuery();
  const { data: paymentsRes, isLoading: isLoadingPayments } = useListPlatformPaymentsQuery();
  const { data: companiesRes } = useListPlatformCompaniesQuery();

  const [createInvoice, { isLoading: isCreating }] = useCreatePlatformInvoiceMutation();
  const [markPaid, { isLoading: isPaying }] = useMarkPlatformInvoicePaidMutation();
  const [updateStatus] = useUpdatePlatformInvoiceStatusMutation();

  const invoices = useMemo(() => invoicesRes?.data ?? [], [invoicesRes?.data]);
  const payments = useMemo(() => paymentsRes?.data ?? [], [paymentsRes?.data]);
  const companies = useMemo(() => companiesRes?.data ?? [], [companiesRes?.data]);

  const [activeTab, setActiveTab] = useState<"invoices" | "payments">("invoices");
  const [statusFilter, setStatusFilter] = useState<"all" | PlatformInvoiceStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Create Invoice Modal
  const [isNewOpen, setIsNewOpen] = useState(false);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("KWD");
  const [periodMonths, setPeriodMonths] = useState(1);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  });
  const [notes, setNotes] = useState("");

  // Mark Paid Modal
  const [payingInvoice, setPayingInvoice] = useState<PlatformInvoiceDto | null>(null);
  const [payMethod, setPayMethod] = useState<PlatformPaymentMethod>("bank_transfer");
  const [payRef, setPayRef] = useState("");

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== "all" && inv.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        (inv.companyName || "").toLowerCase().includes(q)
      );
    });
  }, [invoices, statusFilter, searchQuery]);

  const stats = useMemo(() => {
    const pending = invoices.filter((i) => i.status === "pending").length;
    const overdue = invoices.filter((i) => i.status === "overdue").length;
    const paid = invoices.filter((i) => i.status === "paid").length;
    const collectedByCurr: Record<string, number> = {};
    for (const p of payments) {
      const c = p.currency.toUpperCase();
      collectedByCurr[c] = (collectedByCurr[c] ?? 0) + p.amount;
    }
    const collectedLabel =
      Object.entries(collectedByCurr)
        .map(([c, v]) => `${Number(v).toLocaleString()} ${c}`)
        .join(" · ") || "0";
    return { total: invoices.length, pending, overdue, paid, collectedLabel };
  }, [invoices, payments]);

  async function handleCreateInvoice(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);
    const amt = Number(amount);
    if (!selectedCompanyId || !Number.isFinite(amt) || amt <= 0) {
      setErrorMsg(isRtl ? "اختر الشركة وأدخل مبلغاً صحيحاً." : "Select company and enter a valid amount.");
      return;
    }
    try {
      await createInvoice({
        companyId: selectedCompanyId,
        amount: amt,
        currency,
        periodMonths,
        dueDate,
        notes: notes.trim() || null,
      }).unwrap();
      setIsNewOpen(false);
      setAmount("");
      setNotes("");
      setFeedback(isRtl ? "تم إصدار الفاتورة بنجاح." : "Invoice issued.");
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err) || (isRtl ? "تعذر إصدار الفاتورة." : "Failed."));
    }
  }

  async function handleMarkPaid(e: FormEvent) {
    e.preventDefault();
    if (!payingInvoice) return;
    setErrorMsg(null);
    try {
      await markPaid({
        invoiceId: payingInvoice.id,
        paymentMethod: payMethod,
        referenceNo: payRef.trim() || null,
      }).unwrap();
      setPayingInvoice(null);
      setPayRef("");
      setFeedback(isRtl ? "تم تحصيل الفاتورة وتفعيل الشركة." : "Invoice paid.");
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err) || (isRtl ? "تعذر التحصيل." : "Failed."));
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-revix-dark sm:text-xl">
            {isRtl ? "الفواتير والمدفوعات" : "Invoices & Payments"}
          </h1>
          <p className="text-xs text-revix-secondary">
            {isRtl
              ? "إصدار فواتير للشركات الأم والمحلية، متابعة المستحقات، وتسجيل التحصيل."
              : "Issue invoices, track pending/overdue dues, and record payments across all companies."}
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          onClick={() => {
            setSelectedCompanyId(companies[0]?.id || "");
            setIsNewOpen(true);
          }}
          className="!min-h-0 h-9 px-3.5 text-xs"
        >
          {isRtl ? "+ إصدار فاتورة جديدة" : "+ Issue Invoice"}
        </Button>
      </div>

      {feedback && <Alert variant="success" message={feedback} />}
      {errorMsg && <Alert variant="error" message={errorMsg} />}

      <DetailTileGrid
        columns={4}
        items={[
          { label: isRtl ? "إجمالي الفواتير" : "Total Invoices", value: String(stats.total), valueClassName: "font-mono text-lg font-bold" },
          { label: isRtl ? "بانتظار الدفع / متأخرة" : "Pending / Overdue", value: `${stats.pending} / ${stats.overdue}`, valueClassName: "font-mono text-lg font-bold text-amber-600" },
          { label: isRtl ? "فواتير مدفوعة" : "Paid Invoices", value: String(stats.paid), valueClassName: "font-mono text-lg font-bold text-emerald-700" },
          { label: isRtl ? "إجمالي المحصّل" : "Total Collected", value: stats.collectedLabel, valueClassName: "font-mono text-base font-extrabold text-revix-primary" },
        ]}
      />

      <nav className="flex gap-1 border-b border-revix-border">
        {[
          { id: "invoices" as const, label: isRtl ? "الفواتير" : "Invoices" },
          { id: "payments" as const, label: isRtl ? "سجل الدفعات" : "Payments Ledger" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`cursor-pointer border-b-2 px-4 py-2.5 text-xs transition-colors ${
              activeTab === t.id
                ? "border-revix-primary font-bold text-revix-primary"
                : "border-transparent font-medium text-revix-secondary hover:text-revix-dark"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {activeTab === "invoices" && (
        <SectionCard
          title={isRtl ? "سجل الفواتير" : "Invoices"}
          rightSlot={
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isRtl ? "بحث برقم الفاتورة أو الشركة..." : "Search invoice or company..."}
                className="h-9 w-52 rounded-lg border border-revix-border bg-white px-3 text-xs outline-none focus:border-revix-primary"
              />
              <div className="flex flex-wrap gap-1">
                {(["all", "pending", "paid", "overdue", "void"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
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
                        ? INVOICE_STATUS_META[st].ar
                        : INVOICE_STATUS_META[st].en}
                  </button>
                ))}
              </div>
            </div>
          }
        >
          <DataTable className="text-xs">
            <thead>
              <tr className="border-b border-revix-border bg-revix-surface/70 text-[11px] font-semibold text-revix-secondary">
                <th className="px-3 py-2.5 text-start">{isRtl ? "رقم الفاتورة" : "Invoice #"}</th>
                <th className="px-3 py-2.5 text-start">{isRtl ? "الشركة" : "Company"}</th>
                <th className="px-3 py-2.5 text-start">{isRtl ? "المبلغ" : "Amount"}</th>
                <th className="px-3 py-2.5 text-start">{isRtl ? "المدة" : "Period"}</th>
                <th className="px-3 py-2.5 text-start">{isRtl ? "الاستحقاق" : "Due Date"}</th>
                <th className="px-3 py-2.5 text-center">{isRtl ? "الحالة" : "Status"}</th>
                <th className="px-3 py-2.5 text-end">{isRtl ? "إجراءات" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-revix-border/60">
              {isLoadingInvoices ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-xs text-revix-secondary">
                    {isRtl ? "جاري التحميل..." : "Loading..."}
                  </td>
                </tr>
              ) : filteredInvoices.length === 0 ? (
                <TableEmptyRow
                  colSpan={7}
                  title={isRtl ? "لا توجد فواتير" : "No invoices"}
                  description={isRtl ? "يمكنك إصدار فاتورة جديدة من الزر بالأعلى." : "Issue a new invoice above."}
                />
              ) : (
                filteredInvoices.map((inv) => {
                  const im = INVOICE_STATUS_META[inv.status];
                  return (
                    <tr key={inv.id} className="hover:bg-revix-surface/35">
                      <td className="px-3 py-2.5 font-mono font-bold text-revix-primary" dir="ltr">
                        {inv.invoiceNumber}
                      </td>
                      <td className="px-3 py-2.5">
                        <Link
                          href={`/platform-admin/companies/${inv.companyId}`}
                          className="font-bold text-revix-dark hover:text-revix-primary hover:underline"
                        >
                          {inv.companyName || inv.companyId}
                        </Link>
                      </td>
                      <td className="px-3 py-2.5 font-mono font-bold" dir="ltr">
                        {Number(inv.amount).toLocaleString()} {inv.currency}
                      </td>
                      <td className="px-3 py-2.5 font-mono">{inv.periodMonths} {isRtl ? "شهر" : "mo"}</td>
                      <td className="px-3 py-2.5 font-mono" dir="ltr">{inv.dueDate}</td>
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
                            {inv.status === "pending" && (
                              <button
                                type="button"
                                onClick={() =>
                                  void updateStatus({ invoiceId: inv.id, status: "overdue" })
                                }
                                className="h-7 cursor-pointer rounded border border-rose-200 bg-rose-50 px-2 text-[11px] text-rose-700"
                              >
                                {isRtl ? "متأخرة" : "Overdue"}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                void updateStatus({ invoiceId: inv.id, status: "void" })
                              }
                              className="h-7 cursor-pointer rounded border border-revix-border px-2 text-[11px] text-revix-secondary"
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
      )}

      {activeTab === "payments" && (
        <SectionCard title={isRtl ? "سجل المدفوعات المستلمة" : "Recorded Payments"}>
          <DataTable className="text-xs">
            <thead>
              <tr className="border-b border-revix-border bg-revix-surface/70 text-[11px] font-semibold text-revix-secondary">
                <th className="px-3 py-2.5 text-start">{isRtl ? "التاريخ" : "Date"}</th>
                <th className="px-3 py-2.5 text-start">{isRtl ? "الشركة" : "Company"}</th>
                <th className="px-3 py-2.5 text-start">{isRtl ? "المبلغ" : "Amount"}</th>
                <th className="px-3 py-2.5 text-start">{isRtl ? "المدة" : "Period"}</th>
                <th className="px-3 py-2.5 text-start">{isRtl ? "الطريقة" : "Method"}</th>
                <th className="px-3 py-2.5 text-start">{isRtl ? "المرجع" : "Reference"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-revix-border/60">
              {isLoadingPayments ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-xs text-revix-secondary">
                    {isRtl ? "جاري التحميل..." : "Loading..."}
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <TableEmptyRow
                  colSpan={6}
                  title={isRtl ? "لا توجد مدفوعات" : "No payments"}
                  description={isRtl ? "ستظهر هنا كل الدفعات المحصّلة." : "Recorded payments appear here."}
                />
              ) : (
                payments.map((p) => {
                  const pm = PAYMENT_METHOD_META[p.paymentMethod];
                  return (
                    <tr key={p.id} className="hover:bg-revix-surface/35">
                      <td className="px-3 py-2.5 font-mono" dir="ltr">{fmtDate(p.paidAt)}</td>
                      <td className="px-3 py-2.5 font-bold">
                        <Link
                          href={`/platform-admin/companies/${p.companyId}`}
                          className="text-revix-primary hover:underline"
                        >
                          {p.companyName || p.companyId}
                        </Link>
                      </td>
                      <td className="px-3 py-2.5 font-mono font-bold text-emerald-700" dir="ltr">
                        {Number(p.amount).toLocaleString()} {p.currency}
                      </td>
                      <td className="px-3 py-2.5 font-mono">{p.periodMonths} {isRtl ? "شهر" : "mo"}</td>
                      <td className="px-3 py-2.5">{pm ? (isRtl ? pm.ar : pm.en) : p.paymentMethod}</td>
                      <td className="px-3 py-2.5 font-mono" dir="ltr">{p.referenceNo || "—"}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </DataTable>
        </SectionCard>
      )}

      {/* New Invoice Modal */}
      <StudioModal
        isOpen={isNewOpen}
        onClose={() => setIsNewOpen(false)}
        maxWidthClass="max-w-lg"
        title={isRtl ? "إصدار فاتورة جديدة" : "Issue New Invoice"}
      >
        <form onSubmit={handleCreateInvoice} className="space-y-4 text-xs" dir={isRtl ? "rtl" : "ltr"}>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
              {isRtl ? "الشركة *" : "Company *"}
            </label>
            <RevixSelect
              searchable
              value={selectedCompanyId}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
              options={companies.map((c) => ({
                value: c.id,
                label: `${c.name} (${c.operatingMode === "local_partner" ? (isRtl ? "محلية" : "Local") : isRtl ? "رئيسية/مستقلة" : "Main"})`,
              }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormInput
              type="number"
              step="0.01"
              min={0.01}
              required
              label={isRtl ? "المبلغ *" : "Amount *"}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="!h-10 font-mono font-bold"
            />
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                {isRtl ? "العملة *" : "Currency *"}
              </label>
              <RevixSelect
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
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
                value={String(periodMonths)}
                onChange={(e) => setPeriodMonths(Number(e.target.value) || 1)}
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
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="!h-10 font-mono"
            />
          </div>
          <FormInput
            label={isRtl ? "ملاحظات" : "Notes"}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="!h-10"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setIsNewOpen(false)}>
              {isRtl ? "إلغاء" : "Cancel"}
            </Button>
            <Button type="submit" isLoading={isCreating}>
              {isRtl ? "إصدار الفاتورة" : "Create Invoice"}
            </Button>
          </div>
        </form>
      </StudioModal>

      {/* Mark Paid Modal */}
      <StudioModal
        isOpen={Boolean(payingInvoice)}
        onClose={() => setPayingInvoice(null)}
        maxWidthClass="max-w-md"
        title={
          payingInvoice
            ? `${isRtl ? "تحصيل " : "Pay "}${payingInvoice.invoiceNumber}`
            : ""
        }
      >
        {payingInvoice && (
          <form onSubmit={handleMarkPaid} className="space-y-4 text-xs" dir={isRtl ? "rtl" : "ltr"}>
            <div className="rounded-lg bg-revix-surface p-3 font-mono font-bold" dir="ltr">
              {Number(payingInvoice.amount).toLocaleString()} {payingInvoice.currency}
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                {isRtl ? "طريقة الدفع *" : "Payment Method *"}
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
            <FormInput
              label={isRtl ? "رقم المرجع" : "Reference #"}
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
              className="!h-10 font-mono"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setPayingInvoice(null)}>
                {isRtl ? "إلغاء" : "Cancel"}
              </Button>
              <Button type="submit" isLoading={isPaying}>
                {isRtl ? "تأكيد الدفع" : "Confirm Paid"}
              </Button>
            </div>
          </form>
        )}
      </StudioModal>
    </div>
  );
}
