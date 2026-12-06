"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  useConvertPurchaseOrderToInvoiceMutation,
  useCreatePurchaseInvoiceMutation,
  useListPurchaseOrdersQuery,
  useListVendorsQuery,
  type InvoiceDiscountType,
  type PaymentTermsType,
  type PurchaseInvoiceDto,
  type PurchaseOrderDto,
} from "@/store/api/fleetApi";
import { useGetWorkspaceContextQuery } from "@/store/api/workspaceApi";
import { PaymentTermsSelector } from "@/components/fleet/PaymentTermsSelector";
import { formatVendorPaymentTerms } from "@/lib/fleet/paymentTerms";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { RevixSelect } from "@/components/ui/RevixSelect";
import { RevixDatePicker } from "@/components/ui/RevixDatePicker";
import { Alert } from "@/components/ui/Alert";
import { getApiErrorMessage } from "@/lib/api/errors";
import {
  ADJUSTMENT_ACCOUNTS,
  EXPENSE_ASSET_ACCOUNTS,
} from "@/lib/finance/accounts";
import { PaymentMethodFields } from "./PaymentMethodFields";

interface PurchaseInvoiceEditorPageProps {
  isRtl: boolean;
  purchaseOrder?: PurchaseOrderDto | null;
  onBack: () => void;
  onSuccess?: (invoice: PurchaseInvoiceDto) => void;
}

export function PurchaseInvoiceEditorPage({
  isRtl,
  purchaseOrder,
  onBack,
  onSuccess,
}: PurchaseInvoiceEditorPageProps) {
  const { data: wsCtx } = useGetWorkspaceContextQuery();
  const { data: vendorsData } = useListVendorsQuery(undefined, {
    skip: Boolean(purchaseOrder),
  });
  const { data: posData } = useListPurchaseOrdersQuery(undefined, {
    skip: Boolean(purchaseOrder),
  });

  const [createPurchaseInvoice, { isLoading: isCreating }] =
    useCreatePurchaseInvoiceMutation();
  const [convertPoToInvoice, { isLoading: isConverting }] =
    useConvertPurchaseOrderToInvoiceMutation();

  const isSubmitting = isCreating || isConverting;

  const vendors = useMemo(() => vendorsData?.data ?? [], [vendorsData?.data]);
  const eligiblePos = useMemo(
    () =>
      (posData?.data ?? []).filter(
        (p) =>
          !p.invoice &&
          p.status !== "draft" &&
          p.status !== "pending_approval" &&
          p.status !== "cancelled",
      ),
    [posData?.data],
  );

  // Source mode when opened from Finance -> Invoices directly
  const [sourceMode, setSourceMode] = useState<"direct" | "po">(
    purchaseOrder ? "po" : "direct",
  );
  const [selectedPoId, setSelectedPoId] = useState<string>(purchaseOrder?.id || "");
  const activePo = useMemo(
    () => purchaseOrder ?? (eligiblePos.find((p) => p.id === selectedPoId) || null),
    [purchaseOrder, eligiblePos, selectedPoId],
  );

  const defaultCurrency = wsCtx?.data?.company?.baseCurrency || "EGP";
  const [vendorId, setVendorId] = useState<string>(purchaseOrder?.vendorId || "");
  const [currencyOverride, setCurrencyOverride] = useState<string | null>(
    purchaseOrder?.currency || null,
  );
  const currency = currencyOverride ?? defaultCurrency;
  const setCurrency = (val: string) => setCurrencyOverride(val);
  const [manualSubtotal, setManualSubtotal] = useState<string>(
    purchaseOrder ? String(purchaseOrder.totalAmount || 0) : "",
  );

  const [subject, setSubject] = useState("");
  const [vendorInvoiceRef, setVendorInvoiceRef] = useState("");
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });

  // Accounting / Chart of Accounts
  const [expenseAccountCode, setExpenseAccountCode] = useState("1510");
  const payableAccountCode = "2110";
  const [adjustmentAccountCode, setAdjustmentAccountCode] = useState("5290");

  // Discount / Tax / Adjustment
  const [discountType, setDiscountType] = useState<InvoiceDiscountType>("fixed");
  const [discountValue, setDiscountValue] = useState("0");
  const [taxRate, setTaxRate] = useState("0");
  const [adjustmentAmount, setAdjustmentAmount] = useState("0");
  const [adjustmentLabel, setAdjustmentLabel] = useState("");

  // Payment Terms & Immediate Payment
  const [paymentTermsType, setPaymentTermsType] = useState<PaymentTermsType>("net_terms");
  const [paymentTermsDays, setPaymentTermsDays] = useState(30);
  const [paymentTermsConfig, setPaymentTermsConfig] = useState<string | null>("Net 30");
  const [paymentScheduleSummary, setPaymentScheduleSummary] = useState("");
  const [upfrontPaid, setUpfrontPaid] = useState<number>(
    Number(purchaseOrder?.upfrontPaid || 0),
  );
  const [installmentsCount, setInstallmentsCount] = useState<number>(
    Number(purchaseOrder?.installmentsCount || 1),
  );
  const [markAsPaid, setMarkAsPaid] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("bank_transfer");
  const [bankAccountCode, setBankAccountCode] = useState("1110");
  const [paymentRef, setPaymentRef] = useState("");

  // Notes, Terms, Attachment
  const [notes, setNotes] = useState("");
  const [termsAndConditions, setTermsAndConditions] = useState("");
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const [attachmentDataUrl, setAttachmentDataUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [attemptedIssue, setAttemptedIssue] = useState(false);

  const effectiveSubtotal = activePo
    ? Number(activePo.totalAmount || 0)
    : Math.max(0, Number(manualSubtotal || 0));
  const effectiveCurrency = activePo ? activePo.currency : currency;
  const effectiveVendorId = activePo ? activePo.vendorId : vendorId;

  const discVal = Math.max(0, Number(discountValue || 0));
  const discAmt =
    discountType === "percent"
      ? (effectiveSubtotal * Math.min(100, discVal)) / 100
      : Math.min(effectiveSubtotal, discVal);
  const taxableBase = Math.max(0, effectiveSubtotal - discAmt);
  const tRate = Math.max(0, Math.min(100, Number(taxRate || 0)));
  const tAmt = (taxableBase * tRate) / 100;
  const adjAmt = Number(adjustmentAmount || 0);
  const grandTotal = Math.max(0, Number((taxableBase + tAmt + adjAmt).toFixed(2)));
  const effectivePaidNow = markAsPaid
    ? grandTotal
    : Math.min(grandTotal, Math.max(0, Number(upfrontPaid || 0)));
  const effectiveRemainingDue = Math.max(
    0,
    Number((grandTotal - effectivePaidNow).toFixed(2)),
  );

  function applyPoDefaults(po: PurchaseOrderDto) {
    setCurrency(po.currency);
    setVendorId(po.vendorId);
    setManualSubtotal(String(po.totalAmount || 0));
    setUpfrontPaid(Number(po.upfrontPaid || 0));
    setInstallmentsCount(Number(po.installmentsCount || 1));
    const matchedV = vendors.find((v) => v.id === po.vendorId);
    if (matchedV) {
      const days = matchedV.paymentTermsDays ?? 30;
      const d = new Date(issueDate);
      d.setDate(d.getDate() + days);
      setDueDate(d.toISOString().slice(0, 10));
      const terms = formatVendorPaymentTerms(matchedV, isRtl);
      setPaymentTermsType(terms.type);
      setPaymentTermsDays(days);
      setPaymentTermsConfig(matchedV.paymentTermsConfig || null);
    }
  }

  async function handleSave(saveAsDraft: boolean) {
    setErrorMsg(null);
    if (!saveAsDraft) {
      setAttemptedIssue(true);
    }
    if (!activePo && sourceMode === "po") {
      setErrorMsg(
        isRtl ? "يرجى اختيار طلب الشراء المعتمد أولاً." : "Please select an approved Purchase Order.",
      );
      return;
    }
    if (!activePo && !effectiveVendorId) {
      setErrorMsg(isRtl ? "يرجى اختيار المورد أولاً." : "Please select a vendor first.");
      return;
    }
    if (!activePo && effectiveSubtotal <= 0) {
      setErrorMsg(
        isRtl ? "يرجى إدخال قيمة المجموع الفرعي للفاتورة." : "Please enter a valid invoice subtotal.",
      );
      return;
    }
    if (!saveAsDraft) {
      if (!subject.trim()) {
        setErrorMsg(isRtl ? "يرجى كتابة موضوع الفاتورة." : "Invoice subject is required.");
        return;
      }
      if (!vendorInvoiceRef.trim()) {
        setErrorMsg(
          isRtl ? "يرجى إدخال رقم فاتورة المورد." : "Vendor invoice reference # is required.",
        );
        return;
      }
      if (!issueDate || !dueDate) {
        setErrorMsg(
          isRtl
            ? "يرجى تحديد تاريخ الفاتورة وتاريخ الاستحقاق."
            : "Issue date and due date are required.",
        );
        return;
      }
      if (!expenseAccountCode) {
        setErrorMsg(
          isRtl ? "يرجى اختيار الحساب المحاسبي." : "Please select an accounting category.",
        );
        return;
      }
    }

    const commonPayload = {
      vendorInvoiceRef: vendorInvoiceRef.trim() || null,
      subject: subject.trim() || null,
      issueDate: issueDate || undefined,
      dueDate: dueDate || null,
      discountType,
      discountValue: discVal,
      taxRate: tRate,
      adjustmentAmount: adjAmt,
      adjustmentLabel: adjustmentLabel.trim() || null,
      upfrontPaid: markAsPaid ? grandTotal : Number(upfrontPaid || 0),
      installmentsCount: Number(installmentsCount || 1),
      paymentTermsSummary: paymentScheduleSummary || null,
      notes: notes.trim() || null,
      termsAndConditions: termsAndConditions.trim() || null,
      attachmentName,
      attachmentDataUrl,
      payableAccountCode: payableAccountCode || null,
      expenseAccountCode: expenseAccountCode || null,
      adjustmentAccountCode: adjAmt !== 0 ? adjustmentAccountCode || null : null,
      saveAsDraft,
      markAsPaid: !saveAsDraft && markAsPaid,
      paymentMethod,
      bankAccountCode: bankAccountCode || null,
      paymentReferenceNo: paymentRef.trim() || null,
    };

    try {
      const res = activePo
        ? await convertPoToInvoice({ poId: activePo.id, ...commonPayload }).unwrap()
        : await createPurchaseInvoice({
            vendorId: effectiveVendorId,
            currency: effectiveCurrency,
            subtotalAmount: effectiveSubtotal,
            ...commonPayload,
          }).unwrap();
      if (res.data) onSuccess?.(res.data);
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err) ||
          (isRtl ? "تعذر حفظ الفاتورة." : "Failed to save invoice."),
      );
    }
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    void handleSave(false);
  }

  return (
    <form onSubmit={handleFormSubmit} className="w-full space-y-4 pb-8" dir={isRtl ? "rtl" : "ltr"}>
      {/* Top Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-revix-border bg-white px-5 py-3.5 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-revix-border bg-white px-3 text-xs font-semibold text-revix-dark hover:bg-revix-surface"
          >
            <RevixIcon name={isRtl ? "arrow-right" : "arrow-left"} size={14} />
            <span>{isRtl ? "رجوع" : "Back"}</span>
          </button>
          <div>
            <h1 className="text-base font-bold text-revix-dark sm:text-lg">
              {purchaseOrder
                ? `${isRtl ? "تحويل طلب الشراء إلى فاتورة — " : "Convert PO to Invoice — "}${purchaseOrder.poNumber}`
                : isRtl
                  ? "إنشاء فاتورة مشتريات جديدة"
                  : "New Purchase Invoice"}
            </h1>
            <p className="text-[11px] text-revix-secondary">
              {purchaseOrder
                ? `${purchaseOrder.vendorName || ""} · ${isRtl ? "ترحيل مباشر لقسم المالية" : "Direct sync to Finance"}`
                : isRtl
                  ? "أنشئ فاتورة مورد مباشرة أو اربطها بطلب شراء معتمد، مع الضرائب والخصومات والربط المحاسبي."
                  : "Create a direct vendor invoice or link an approved Purchase Order with tax, discount, and GL accounts."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => void handleSave(true)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-revix-border bg-revix-surface px-4 text-xs font-bold text-revix-dark hover:bg-revix-border/50 disabled:opacity-50"
          >
            <span>{isRtl ? "حفظ كمسودة" : "Save as Draft"}</span>
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-revix-primary px-5 text-xs font-bold text-white shadow-xs hover:bg-revix-primary-hover disabled:opacity-50"
          >
            {isSubmitting && <RevixIcon name="refresh-cw" size={14} className="animate-spin" />}
            <span>{isRtl ? "إصدار وترحيل للمالية" : "Issue & Post to Finance"}</span>
          </button>
        </div>
      </div>

      {errorMsg && <Alert variant="error" message={errorMsg} />}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Main Form Column */}
        <div className="space-y-4 lg:col-span-8">
          {/* Source & Basic Details Section */}
          <div className="rounded-xl border border-revix-border bg-white p-5 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-revix-border/80 pb-3">
              <div className="flex items-center gap-2">
                <RevixIcon name="file-text" size={16} className="text-revix-primary" />
                <h2 className="text-xs font-bold text-revix-dark">
                  {isRtl ? "بيانات الفاتورة الأساسية" : "Basic Invoice Details"}
                </h2>
              </div>
              {!purchaseOrder && (
                <div className="inline-flex rounded-lg border border-revix-border bg-revix-surface/50 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setSourceMode("direct");
                      setSelectedPoId("");
                    }}
                    className={`cursor-pointer rounded-md px-3 py-1 font-semibold transition-colors ${
                      sourceMode === "direct"
                        ? "bg-white text-revix-primary shadow-xs"
                        : "text-revix-secondary hover:text-revix-dark"
                    }`}
                  >
                    {isRtl ? "فاتورة مورد مباشرة" : "Direct Vendor Invoice"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSourceMode("po")}
                    className={`cursor-pointer rounded-md px-3 py-1 font-semibold transition-colors ${
                      sourceMode === "po"
                        ? "bg-white text-revix-primary shadow-xs"
                        : "text-revix-secondary hover:text-revix-dark"
                    }`}
                  >
                    {isRtl ? "ربط بطلب شراء معتمد" : "Link Approved PO"}
                  </button>
                </div>
              )}
            </div>

            {!purchaseOrder && sourceMode === "po" ? (
              <div>
                <label className="block text-xs font-semibold text-revix-dark mb-1">
                  {isRtl ? "طلب الشراء المعتمد" : "Approved Purchase Order"}{" "}
                  <span className="text-rose-600">*</span>
                </label>
                <RevixSelect
                  size="sm"
                  isRtl={isRtl}
                  value={selectedPoId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedPoId(id);
                    const found = eligiblePos.find((p) => p.id === id);
                    if (found) applyPoDefaults(found);
                  }}
                  buttonClassName="h-10 rounded-lg text-xs"
                  options={[
                    {
                      value: "",
                      label:
                        eligiblePos.length > 0
                          ? isRtl
                            ? "— اختر طلب شراء —"
                            : "— Select Purchase Order —"
                          : isRtl
                            ? "لا توجد طلبات شراء معتمدة بدون فاتورة"
                            : "No un-invoiced approved POs available",
                    },
                    ...eligiblePos.map((p) => ({
                      value: p.id,
                      label: `${p.poNumber} — ${p.vendorName || ""} (${Number(p.totalAmount).toLocaleString()} ${p.currency})`,
                    })),
                  ]}
                />
              </div>
            ) : !purchaseOrder ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 items-end">
                <div>
                  <label className="block text-xs font-semibold text-revix-dark mb-1">
                    {isRtl ? "المورد" : "Vendor"} <span className="text-rose-600">*</span>
                  </label>
                  <RevixSelect
                    size="sm"
                    isRtl={isRtl}
                    value={vendorId}
                    onChange={(e) => setVendorId(e.target.value)}
                    buttonClassName="h-10 rounded-lg text-xs"
                    options={[
                      { value: "", label: isRtl ? "— اختر المورد —" : "— Select Vendor —" },
                      ...vendors.map((v) => ({ value: v.id, label: v.name })),
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-revix-dark mb-1">
                    {isRtl ? "المبلغ الفرعي" : "Subtotal Amount"}{" "}
                    <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="number"
                    min={0.01}
                    step="0.01"
                    value={manualSubtotal}
                    onChange={(e) => setManualSubtotal(e.target.value)}
                    placeholder="0.00"
                    dir="ltr"
                    className={`h-10 w-full rounded-lg border px-3 font-mono text-xs text-revix-dark focus:border-revix-primary focus:outline-hidden ${
                      attemptedIssue && effectiveSubtotal <= 0
                        ? "border-rose-400 bg-rose-50/40"
                        : "border-revix-border bg-white"
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-revix-dark mb-1">
                    {isRtl ? "العملة" : "Currency"}
                  </label>
                  <RevixSelect
                    size="sm"
                    isRtl={isRtl}
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    buttonClassName="h-10 rounded-lg text-xs"
                    options={[
                      { value: "EGP", label: "EGP" },
                      { value: "SAR", label: "SAR" },
                      { value: "AED", label: "AED" },
                      { value: "KWD", label: "KWD" },
                      { value: "USD", label: "USD" },
                    ]}
                  />
                </div>
              </div>
            ) : null}

            <div>
              <label className="block text-xs font-semibold text-revix-dark mb-1">
                {isRtl ? "موضوع الفاتورة" : "Invoice Subject"}{" "}
                <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={
                  isRtl
                    ? "مثال: فاتورة شراء مركبات أو مصاريف توريد..."
                    : "e.g. Fleet vehicles invoice or vendor billing..."
                }
                className={`h-10 w-full rounded-lg border px-3 text-xs text-revix-dark focus:border-revix-primary focus:outline-hidden ${
                  attemptedIssue && !subject.trim()
                    ? "border-rose-400 bg-rose-50/40"
                    : "border-revix-border bg-white"
                }`}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 items-end">
              <div>
                <label className="block text-xs font-semibold text-revix-dark mb-1">
                  {isRtl ? "رقم فاتورة المورد" : "Vendor Invoice Ref #"}{" "}
                  <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={vendorInvoiceRef}
                  onChange={(e) => setVendorInvoiceRef(e.target.value)}
                  placeholder="INV-2026-001"
                  dir="ltr"
                  className={`h-10 w-full rounded-lg border px-3 font-mono text-xs text-revix-dark focus:border-revix-primary focus:outline-hidden ${
                    attemptedIssue && !vendorInvoiceRef.trim()
                      ? "border-rose-400 bg-rose-50/40"
                      : "border-revix-border bg-white"
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-revix-dark mb-1">
                  {isRtl ? "تاريخ الفاتورة" : "Issue Date"}{" "}
                  <span className="text-rose-600">*</span>
                </label>
                <RevixDatePicker
                  size="sm"
                  isRtl={isRtl}
                  value={issueDate}
                  onChange={(val) => setIssueDate(val)}
                  buttonClassName="h-10 rounded-lg text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-revix-dark mb-1">
                  {isRtl ? "تاريخ الاستحقاق" : "Due Date"}{" "}
                  <span className="text-rose-600">*</span>
                </label>
                <RevixDatePicker
                  size="sm"
                  isRtl={isRtl}
                  value={dueDate}
                  onChange={(val) => setDueDate(val)}
                  buttonClassName="h-10 rounded-lg text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* Chart of Accounts Linkage */}
          <div className="rounded-xl border border-revix-border bg-white p-5 space-y-3 shadow-xs">
            <div className="flex items-center gap-2 border-b border-revix-border/80 pb-2.5">
              <RevixIcon name="wallet" size={16} className="text-revix-primary" />
              <h2 className="text-xs font-bold text-revix-dark">
                {isRtl ? "الربط المحاسبي (شجرة الحسابات)" : "Accounting Classification"}
              </h2>
            </div>
            <div>
              <label className="block text-xs font-semibold text-revix-dark mb-1">
                {isRtl ? "الحساب المحاسبي (الأصل / المصروف)" : "Account (Asset / Expense)"}{" "}
                <span className="text-rose-600">*</span>
              </label>
              <RevixSelect
                size="sm"
                isRtl={isRtl}
                value={expenseAccountCode}
                onChange={(e) => setExpenseAccountCode(e.target.value)}
                buttonClassName="h-9 rounded-lg text-xs"
                options={EXPENSE_ASSET_ACCOUNTS.map((a) => ({
                  value: a.code,
                  label: isRtl ? a.ar : a.en,
                }))}
              />
            </div>
          </div>

          {/* Payment Terms & Immediate Payment */}
          <div className="rounded-xl border border-revix-border bg-white p-5 space-y-3.5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-revix-border/80 pb-2.5">
              <div className="flex items-center gap-2">
                <RevixIcon name="check-circle-2" size={16} className="text-revix-primary" />
                <h2 className="text-xs font-bold text-revix-dark">
                  {isRtl ? "السداد وشروط الدفع" : "Payment & Terms"}
                </h2>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-revix-primary">
                <input
                  type="checkbox"
                  checked={markAsPaid}
                  onChange={(e) => setMarkAsPaid(e.target.checked)}
                  className="h-4 w-4 rounded border-revix-border accent-revix-primary"
                />
                <span>
                  {isRtl
                    ? "تم سداد الفاتورة بالكامل الآن"
                    : "Paid in full now"}
                </span>
              </label>
            </div>

            {!markAsPaid && (
              <PaymentTermsSelector
                compact
                key={activePo?.id || "direct"}
                valueType={paymentTermsType}
                valueDays={paymentTermsDays}
                valueConfig={paymentTermsConfig}
                totalAmount={grandTotal}
                currency={effectiveCurrency}
                upfrontPaid={upfrontPaid}
                installmentsCount={installmentsCount}
                isRtl={isRtl}
                onChange={(payload) => {
                  setPaymentTermsType(payload.type);
                  setPaymentTermsDays(payload.days);
                  setPaymentTermsConfig(payload.config || null);
                  if (typeof payload.upfrontPaid === "number") setUpfrontPaid(payload.upfrontPaid);
                  if (typeof payload.installmentsCount === "number")
                    setInstallmentsCount(payload.installmentsCount);
                  if (payload.scheduleSummary) setPaymentScheduleSummary(payload.scheduleSummary);
                }}
              />
            )}

            {effectivePaidNow > 0 && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-900">
                    {isRtl
                      ? `تفاصيل سداد المبلغ المدفوع الآن (${effectivePaidNow.toLocaleString()} ${effectiveCurrency})`
                      : `Payment Details for Amount Paid Now (${effectivePaidNow.toLocaleString()} ${effectiveCurrency})`}
                  </span>
                </div>
                <PaymentMethodFields
                  isRtl={isRtl}
                  layout="row"
                  size="sm"
                  paymentMethod={paymentMethod}
                  onPaymentMethodChange={setPaymentMethod}
                  accountCode={bankAccountCode}
                  onAccountCodeChange={setBankAccountCode}
                  referenceNo={paymentRef}
                  onReferenceNoChange={setPaymentRef}
                />
              </div>
            )}
          </div>

          {/* Notes, Terms & Attachment */}
          <div className="rounded-xl border border-revix-border bg-white p-4 space-y-4 shadow-xs">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-semibold text-revix-secondary mb-1">
                  {isRtl ? "ملاحظات الفاتورة" : "Notes"}
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-revix-border p-2.5 text-xs focus:border-revix-primary focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-revix-secondary mb-1">
                  {isRtl ? "الشروط والأحكام" : "Terms & Conditions"}
                </label>
                <textarea
                  rows={3}
                  value={termsAndConditions}
                  onChange={(e) => setTermsAndConditions(e.target.value)}
                  className="w-full rounded-lg border border-revix-border p-2.5 text-xs focus:border-revix-primary focus:outline-hidden"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-revix-border bg-revix-surface/30 px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <RevixIcon name="file-text" size={15} className="text-revix-primary" />
                <span className="text-xs font-semibold text-revix-dark">
                  {attachmentName
                    ? attachmentName
                    : isRtl
                      ? "إرفاق صورة أو PDF لفاتورة المورد (اختياري)"
                      : "Attach vendor invoice PDF/image (optional)"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {attachmentName && (
                  <button
                    type="button"
                    onClick={() => {
                      setAttachmentName(null);
                      setAttachmentDataUrl(null);
                    }}
                    className="cursor-pointer text-[11px] font-semibold text-red-600 hover:underline"
                  >
                    {isRtl ? "إزالة" : "Remove"}
                  </button>
                )}
                <label className="cursor-pointer rounded-lg border border-revix-border bg-white px-3 py-1.5 text-xs font-semibold text-revix-dark hover:bg-revix-surface">
                  <span>{isRtl ? "اختيار ملف" : "Choose File"}</span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.size > 5 * 1024 * 1024) {
                        setErrorMsg(
                          isRtl ? "الحد الأقصى لحجم المرفق 5 ميجابايت." : "Max attachment size is 5MB.",
                        );
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () => {
                        setAttachmentName(file.name);
                        setAttachmentDataUrl(String(reader.result || ""));
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sticky Summary Column */}
        <div className="space-y-4 lg:col-span-4 lg:sticky lg:top-4">
          <div className="rounded-xl border border-revix-border bg-white p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center justify-between border-b border-revix-border/80 pb-2.5">
              <h2 className="text-xs font-bold text-revix-dark">
                {isRtl ? "ملخص الفاتورة والضريبة" : "Invoice Summary & Tax"}
              </h2>
              <span className="font-mono text-[11px] font-semibold text-revix-secondary">
                {effectiveCurrency}
              </span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-revix-secondary mb-1">
                {isRtl ? "الخصم" : "Discount"}
              </label>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  dir="ltr"
                  className="h-9 flex-1 rounded-lg border border-revix-border px-3 font-mono text-xs focus:border-revix-primary focus:outline-hidden"
                />
                <div className="w-24 shrink-0">
                  <RevixSelect
                    size="sm"
                    isRtl={isRtl}
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as InvoiceDiscountType)}
                    buttonClassName="h-9 rounded-lg text-xs font-semibold"
                    options={[
                      { value: "fixed", label: effectiveCurrency },
                      { value: "percent", label: "%" },
                    ]}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-revix-secondary mb-1">
                {isRtl ? "ضريبة القيمة المضافة (VAT %)" : "Tax Rate (VAT %)"}
              </label>
              <input
                type="number"
                min={0}
                max={100}
                step="0.01"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                placeholder="0 / 14 / 15"
                dir="ltr"
                className="h-9 w-full rounded-lg border border-revix-border px-3 font-mono text-xs focus:border-revix-primary focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-revix-secondary mb-1">
                  {isRtl ? "تسوية (+/-)" : "Adjustment (+/-)"}
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={adjustmentAmount}
                  onChange={(e) => setAdjustmentAmount(e.target.value)}
                  dir="ltr"
                  className="h-9 w-full rounded-lg border border-revix-border px-3 font-mono text-xs focus:border-revix-primary focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-revix-secondary mb-1">
                  {isRtl ? "وصف التسوية" : "Adjustment Label"}
                </label>
                <input
                  type="text"
                  value={adjustmentLabel}
                  onChange={(e) => setAdjustmentLabel(e.target.value)}
                  placeholder={isRtl ? "رسوم نقل/ترخيص" : "Freight / Fees"}
                  className="h-9 w-full rounded-lg border border-revix-border px-3 text-xs focus:border-revix-primary focus:outline-hidden"
                />
              </div>
            </div>

            {adjAmt !== 0 && (
              <div>
                <label className="block text-[11px] font-semibold text-revix-secondary mb-1">
                  {isRtl ? "حساب التسوية" : "Adjustment Account"}
                </label>
                <RevixSelect
                  size="sm"
                  isRtl={isRtl}
                  value={adjustmentAccountCode}
                  onChange={(e) => setAdjustmentAccountCode(e.target.value)}
                  buttonClassName="h-9 rounded-lg text-xs"
                  options={ADJUSTMENT_ACCOUNTS.map((a) => ({
                    value: a.code,
                    label: isRtl ? a.ar : a.en,
                  }))}
                />
              </div>
            )}

            <div className="mt-3 space-y-2 rounded-xl border border-revix-border bg-revix-surface/50 p-3.5 text-xs">
              <div className="flex justify-between text-revix-secondary">
                <span>{isRtl ? "المجموع الفرعي:" : "Subtotal:"}</span>
                <span className="font-mono font-semibold text-revix-dark" dir="ltr">
                  {effectiveSubtotal.toLocaleString()} {effectiveCurrency}
                </span>
              </div>
              <div className="flex justify-between text-revix-secondary">
                <span>{isRtl ? "الخصم:" : "Discount:"}</span>
                <span className="font-mono text-rose-700" dir="ltr">
                  {discAmt.toLocaleString()} {effectiveCurrency}
                </span>
              </div>
              <div className="flex justify-between text-revix-secondary">
                <span>{isRtl ? `الضريبة (${tRate}%):` : `Tax (${tRate}%):`}</span>
                <span className="font-mono text-revix-dark" dir="ltr">
                  {tAmt.toLocaleString()} {effectiveCurrency}
                </span>
              </div>
              <div className="flex justify-between text-revix-secondary">
                <span>{adjustmentLabel.trim() || (isRtl ? "التسوية:" : "Adjustment:")}</span>
                <span className="font-mono text-revix-dark" dir="ltr">
                  {adjAmt.toLocaleString()} {effectiveCurrency}
                </span>
              </div>
              <div className="border-t border-revix-border pt-2.5 flex items-center justify-between">
                <span className="text-sm font-bold text-revix-dark">
                  {isRtl ? "الإجمالي النهائي:" : "Grand Total:"}
                </span>
                <span className="font-mono text-base font-extrabold text-emerald-700" dir="ltr">
                  {grandTotal.toLocaleString()} {effectiveCurrency}
                </span>
              </div>
              {effectivePaidNow > 0 && (
                <>
                  <div className="flex justify-between text-emerald-700">
                    <span>{isRtl ? "المقدم / المدفوع الآن:" : "Upfront / Paid Now:"}</span>
                    <span className="font-mono font-semibold" dir="ltr">
                      {effectivePaidNow.toLocaleString()} {effectiveCurrency}
                    </span>
                  </div>
                  <div className="border-t border-revix-border/70 pt-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-revix-dark">
                      {isRtl ? "المتبقي المستحق:" : "Balance Due:"}
                    </span>
                    <span
                      className={`font-mono text-sm font-extrabold ${
                        effectiveRemainingDue > 0 ? "text-amber-700" : "text-emerald-700"
                      }`}
                      dir="ltr"
                    >
                      {effectiveRemainingDue.toLocaleString()} {effectiveCurrency}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
