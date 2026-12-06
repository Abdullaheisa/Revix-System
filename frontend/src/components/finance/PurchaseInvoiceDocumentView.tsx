"use client";

import { useState } from "react";
import NextImage from "next/image";
import {
  useGetPurchaseOrderQuery,
  useListVariantsQuery,
  useListVendorsQuery,
  useSendPurchaseInvoiceEmailMutation,
  type PurchaseInvoiceDto,
  type PurchaseInvoiceStatus,
  type PurchaseOrderDto,
} from "@/store/api/fleetApi";
import { getApiErrorMessage } from "@/lib/api/errors";
import { useGetWorkspaceContextQuery } from "@/store/api/workspaceApi";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { DetailTileCard, DetailTileGrid, StudioModal } from "@/components/shared/workspace";
import {
  BANK_CASH_ACCOUNTS,
  EXPENSE_ASSET_ACCOUNTS,
  formatAccountLabel,
  formatPaymentMethodLabel,
} from "@/lib/finance/accounts";
import {
  buildEnglishInvoiceMessage,
  fileToBase64,
  generatePurchaseInvoicePdfFile,
} from "@/lib/finance/invoicePdf";

interface PurchaseInvoiceDocumentViewProps {
  isRtl: boolean;
  invoice: PurchaseInvoiceDto;
  purchaseOrder?: PurchaseOrderDto | null;
  isIssuing?: boolean;
  onIssueInvoice?: () => void;
  onRecordPayment?: () => void;
}

const STATUS_META: Record<
  PurchaseInvoiceStatus,
  { ar: string; en: string; ribbonCls: string; pillCls: string }
> = {
  draft: {
    ar: "مسودة",
    en: "Draft",
    ribbonCls: "bg-slate-600 text-white",
    pillCls: "border-slate-200 bg-slate-100 text-slate-700",
  },
  pending_approval: {
    ar: "بانتظار الاعتماد",
    en: "Pending",
    ribbonCls: "bg-amber-600 text-white",
    pillCls: "border-amber-200 bg-amber-50 text-amber-800",
  },
  unpaid: {
    ar: "غير مدفوعة",
    en: "Unpaid",
    ribbonCls: "bg-rose-600 text-white",
    pillCls: "border-rose-200 bg-rose-50 text-rose-800",
  },
  partially_paid: {
    ar: "مدفوعة جزئياً",
    en: "Partial",
    ribbonCls: "bg-sky-600 text-white",
    pillCls: "border-sky-200 bg-sky-50 text-sky-800",
  },
  paid: {
    ar: "مدفوعة",
    en: "Paid",
    ribbonCls: "bg-emerald-600 text-white",
    pillCls: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  cancelled: {
    ar: "ملغاة",
    en: "Cancelled",
    ribbonCls: "bg-slate-500 text-white",
    pillCls: "border-slate-200 bg-slate-100 text-slate-500",
  },
};

export function PurchaseInvoiceDocumentView({
  isRtl,
  invoice,
  purchaseOrder,
  isIssuing = false,
  onIssueInvoice,
  onRecordPayment,
}: PurchaseInvoiceDocumentViewProps) {
  const { data: wsCtx } = useGetWorkspaceContextQuery();
  const { data: fetchedPo } = useGetPurchaseOrderQuery(invoice.purchaseOrderId || "", {
    skip: Boolean(purchaseOrder) || !invoice.purchaseOrderId,
  });
  const { data: variantsData } = useListVariantsQuery();
  const { data: vendorsData } = useListVendorsQuery();

  const po = purchaseOrder ?? fetchedPo?.data ?? null;
  const variants = variantsData?.data ?? [];
  const vendors = vendorsData?.data ?? [];
  const vendor = vendors.find((v) => v.id === invoice.vendorId);
  const company = wsCtx?.data?.company;
  const companyName = po?.companyName || company?.name || "Revix Fleet";

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailRecipients, setEmailRecipients] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState("");
  const [emailNote, setEmailNote] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [sendInvoiceEmail, { isLoading: isSendingEmail }] =
    useSendPurchaseInvoiceEmailMutation();
  const [paymentsOpen, setPaymentsOpen] = useState(false);
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const [printMenuOpen, setPrintMenuOpen] = useState(false);
  const [actionToast, setActionToast] = useState<string | null>(null);

  const meta = STATUS_META[invoice.status] ?? STATUS_META.pending_approval;
  const subtotal = Number(invoice.subtotalAmount ?? invoice.totalAmount ?? 0);
  const discountAmt = Number(invoice.discountAmount || 0);
  const taxAmt = Number(invoice.taxAmount || 0);
  const adjustmentAmt = Number(invoice.adjustmentAmount || 0);
  const total = Number(invoice.totalAmount || 0);
  const paid = Number(invoice.paidAmount || 0);
  const remaining = Number(invoice.remainingAmount || 0);
  const payments = invoice.payments ?? [];

  function notify(msg: string) {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 3500);
  }

  function createPdf(): File {
    return generatePurchaseInvoicePdfFile({
      invoice,
      purchaseOrder: po,
      variants,
      companyName,
      vendorContact: vendor?.contactPerson || invoice.vendorName || null,
    });
  }

  function downloadPdfFile(file: File) {
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function handleDownloadPdf() {
    const file = createPdf();
    downloadPdfFile(file);
    setShareMenuOpen(false);
    notify(isRtl ? `تم تحميل ملف الفاتورة (${file.name})` : `Downloaded ${file.name}`);
  }

  async function handleNativeShare() {
    const file = createPdf();
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    const text = buildEnglishInvoiceMessage(invoice, companyName, shareUrl);
    setShareMenuOpen(false);
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        const canShareFile =
          typeof navigator.canShare === "function" &&
          navigator.canShare({ files: [file] });
        await navigator.share({
          title: `Invoice ${invoice.invoiceNumber}`,
          text,
          url: shareUrl,
          ...(canShareFile ? { files: [file] } : {}),
        });
        if (!canShareFile) downloadPdfFile(file);
        return;
      } catch {
        // Fallback below
      }
    }
    downloadPdfFile(file);
    try {
      await navigator.clipboard.writeText(shareUrl || text);
    } catch {
      // ignore
    }
    notify(
      isRtl
        ? "تم تحميل الفاتورة PDF ونسخ الرابط للمشاركة."
        : "PDF downloaded and link copied.",
    );
  }

  function handleShareWhatsApp() {
    const file = createPdf();
    downloadPdfFile(file);
    const text = buildEnglishInvoiceMessage(invoice, companyName);
    const phone = (vendor?.phone || "").replace(/[^\d]/g, "");
    const baseUrl = phone ? `https://wa.me/${phone}` : "https://wa.me/";
    window.open(`${baseUrl}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    setShareMenuOpen(false);
    notify(
      isRtl
        ? `تم فتح واتساب بالرسالة الإنجليزية وتحميل نسخة PDF (${file.name}) لإرفاقها.`
        : `WhatsApp opened with English text & PDF (${file.name}) downloaded to attach.`,
    );
  }

  async function handleShareFacebook() {
    const file = createPdf();
    downloadPdfFile(file);
    const text = buildEnglishInvoiceMessage(invoice, companyName);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
    setShareMenuOpen(false);
    notify(
      isRtl
        ? `تم فتح فيسبوك، نسخ الرسالة الإنجليزية، وتحميل نسخة PDF (${file.name}).`
        : `Facebook opened, English text copied, and PDF (${file.name}) downloaded.`,
    );
  }

  async function handleCopyEnglishMessage() {
    const text = buildEnglishInvoiceMessage(invoice, companyName);
    try {
      await navigator.clipboard.writeText(text);
      notify(isRtl ? "تم نسخ الرسالة الإنجليزية ✓" : "English message copied ✓");
    } catch {
      // ignore
    }
    setShareMenuOpen(false);
  }

  function handleOpenEmailModal() {
    setEmailRecipients(vendor?.email ? [vendor.email] : []);
    setEmailInput("");
    setEmailNote("");
    setEmailError(null);
    setIsEmailModalOpen(true);
  }

  function addEmailRecipient(raw?: string) {
    const val = (raw ?? emailInput).trim().replace(/,$/, "");
    if (!val) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setEmailError(
        isRtl ? `البريد الإلكتروني غير صحيح: ${val}` : `Invalid email address: ${val}`,
      );
      return;
    }
    setEmailError(null);
    setEmailRecipients((prev) => (prev.includes(val) ? prev : [...prev, val]));
    setEmailInput("");
  }

  async function handleSubmitEmail(e: React.FormEvent) {
    e.preventDefault();
    setEmailError(null);
    const pendingVal = emailInput.trim().replace(/,$/, "");
    let finalRecipients = [...emailRecipients];
    if (pendingVal) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pendingVal)) {
        setEmailError(
          isRtl ? `البريد الإلكتروني غير صحيح: ${pendingVal}` : `Invalid email address: ${pendingVal}`,
        );
        return;
      }
      if (!finalRecipients.includes(pendingVal)) {
        finalRecipients.push(pendingVal);
      }
    }
    if (finalRecipients.length === 0) {
      setEmailError(
        isRtl ? "يرجى إضافة بريد إلكتروني واحد على الأقل." : "Add at least one recipient email.",
      );
      return;
    }
    try {
      const file = createPdf();
      const pdfBase64 = await fileToBase64(file);
      const invoiceUrl = typeof window !== "undefined" ? window.location.href : "";
      await sendInvoiceEmail({
        invoiceId: invoice.id,
        toEmails: finalRecipients,
        customMessage: emailNote.trim() || null,
        pdfBase64,
        pdfFilename: file.name,
        invoiceUrl,
        locale: isRtl ? "ar" : "en",
      }).unwrap();
      setIsEmailModalOpen(false);
      notify(
        isRtl
          ? `تم إرسال الفاتورة (${file.name}) إلى ${finalRecipients.join("، ")} بنجاح ✓`
          : `Invoice (${file.name}) emailed to ${finalRecipients.join(", ")} ✓`,
      );
    } catch (err) {
      setEmailError(
        getApiErrorMessage(err) ||
          (isRtl ? "تعذر إرسال البريد الإلكتروني." : "Failed to send email."),
      );
    }
  }

  const formattedIssueDate = (() => {
    try {
      return new Date(invoice.issueDate).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return invoice.issueDate;
    }
  })();

  const formattedDueDate = (() => {
    if (!invoice.dueDate) return "—";
    try {
      return new Date(invoice.dueDate).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return invoice.dueDate;
    }
  })();

  const formalPaperSheet = (
    <div
      dir="ltr"
      className="relative overflow-hidden rounded-xl border border-revix-border bg-white p-7 sm:p-9 text-black shadow-xs print:border-0 print:shadow-none print:p-2"
    >
      {/* Corner Status Ribbon */}
      <div
        className={`pointer-events-none absolute top-4 -right-10 rotate-45 w-36 py-1 text-center text-[11px] font-bold shadow-xs ${meta.ribbonCls}`}
      >
        {meta.en}
      </div>

      {/* Company Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-gray-800 pb-4 mb-4 pr-24">
        <div>
          <div className="text-lg font-bold text-gray-900">{companyName}</div>
          {invoice.branchName && (
            <div className="text-xs text-gray-600">{invoice.branchName}</div>
          )}
          {invoice.expenseAccountCode && (
            <div className="mt-1 text-[11px] text-gray-500">
              {formatAccountLabel(invoice.expenseAccountCode, EXPENSE_ASSET_ACCOUNTS, false)}
            </div>
          )}
        </div>
        <div className="text-right">
          <div className="text-xl font-bold tracking-wide text-gray-900">PURCHASE INVOICE</div>
          <div className="font-mono text-sm font-bold text-gray-800">
            # {invoice.invoiceNumber}
          </div>
        </div>
      </div>

      {/* Date, Due Date, Ref & Balance Due Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-semibold mb-4">
        <div className="flex flex-wrap gap-5">
          <div>
            Date : <span className="font-normal font-mono">{formattedIssueDate}</span>
          </div>
          <div>
            Due Date : <span className="font-normal font-mono">{formattedDueDate}</span>
          </div>
          {invoice.vendorInvoiceRef && (
            <div>
              Vendor Ref : <span className="font-mono font-bold">{invoice.vendorInvoiceRef}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-4">
          {invoice.poNumber && (
            <div>
              PO Ref : <span className="font-mono font-bold">{invoice.poNumber}</span>
            </div>
          )}
          <div>
            Balance Due :{" "}
            <span
              className={`font-mono font-extrabold ${
                remaining > 0 ? "text-amber-700" : "text-emerald-700"
              }`}
            >
              {remaining.toLocaleString()} {invoice.currency}
            </span>
          </div>
        </div>
      </div>

      {/* Vendor Attention Box */}
      <div className="rounded-lg border border-gray-200 bg-gray-50/80 px-4 py-3 text-xs mb-5 space-y-1">
        <div>
          <span className="text-gray-600">To (Vendor) : </span>
          <span className="font-bold text-gray-900">{invoice.vendorName || "—"}</span>
        </div>
        {vendor?.contactPerson && (
          <div>
            <span className="text-gray-600">Attention By : </span>
            <span className="font-semibold text-gray-900">{vendor.contactPerson}</span>
          </div>
        )}
        {invoice.paymentTermsSummary && (
          <div>
            <span className="text-gray-600">Payment Terms : </span>
            <span className="font-medium text-gray-800">{invoice.paymentTermsSummary}</span>
          </div>
        )}
      </div>

      {/* Centered Subject */}
      <div className="text-center mb-5">
        <h2 className="inline-block border-b-2 border-black pb-0.5 text-sm font-bold tracking-wide">
          Subject: {invoice.subject || "Variants Purchase Invoice"}
        </h2>
      </div>

      <p className="text-xs text-gray-800 leading-relaxed mb-4">
        We at <span className="font-semibold">{companyName}</span> would like to thank you for your support.
        <br />
        Kindly find below our Purchase Invoice details.
      </p>

      {/* Variants Table */}
      <div className="overflow-x-auto mb-5">
        <table className="w-full border-collapse border border-gray-400 text-xs">
          <thead>
            <tr className="bg-gray-800 text-white">
              <th className="border border-gray-400 px-2.5 py-2 text-center">ASSET ID</th>
              <th className="border border-gray-400 px-2.5 py-2 text-left">VARIANT</th>
              <th className="border border-gray-400 px-2.5 py-2 text-left">CHASSIS #</th>
              <th className="border border-gray-400 px-2.5 py-2 text-center">YEAR</th>
              <th className="border border-gray-400 px-2.5 py-2 text-center">EX COLOR</th>
              <th className="border border-gray-400 px-2.5 py-2 text-center">QTY</th>
              <th className="border border-gray-400 px-2.5 py-2 text-right">AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {po?.items && po.items.length > 0 ? (
              po.items.map((item, idx) => {
                const v = variants.find((vr) => vr.id === item.variantId);
                const lineTotal = Number(item.quantity || 0) * Number(item.unitPrice || 0);
                return (
                  <tr key={item.id}>
                    <td className="border border-gray-300 px-2.5 py-2 text-center font-mono font-bold">
                      {item.assetCode || idx + 1}
                    </td>
                    <td className="border border-gray-300 px-2.5 py-2 font-semibold">
                      {v ? `${v.make} ${v.model} ${v.trim}` : item.variantId}
                    </td>
                    <td className="border border-gray-300 px-2.5 py-2 font-mono">
                      {item.vin || "—"}
                    </td>
                    <td className="border border-gray-300 px-2.5 py-2 text-center font-mono">
                      {v?.modelYear || "—"}
                    </td>
                    <td className="border border-gray-300 px-2.5 py-2 text-center">
                      {item.color || "—"}
                    </td>
                    <td className="border border-gray-300 px-2.5 py-2 text-center font-mono">
                      {item.quantity}
                    </td>
                    <td className="border border-gray-300 px-2.5 py-2 text-right font-mono font-semibold">
                      {lineTotal.toLocaleString()} {invoice.currency}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td className="border border-gray-300 px-2.5 py-2 text-center font-mono font-bold">1</td>
                <td className="border border-gray-300 px-2.5 py-2 font-semibold">
                  {invoice.subject || "Vendor Invoice"}
                </td>
                <td className="border border-gray-300 px-2.5 py-2 font-mono">—</td>
                <td className="border border-gray-300 px-2.5 py-2 text-center font-mono">—</td>
                <td className="border border-gray-300 px-2.5 py-2 text-center">—</td>
                <td className="border border-gray-300 px-2.5 py-2 text-center font-mono">1</td>
                <td className="border border-gray-300 px-2.5 py-2 text-right font-mono font-semibold">
                  {subtotal.toLocaleString()} {invoice.currency}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Totals Summary */}
      <div className="flex justify-end mb-6">
        <div className="w-full max-w-xs space-y-1.5 text-xs">
          <div className="flex justify-between text-gray-600">
            <span>Sub Total</span>
            <span className="font-mono text-gray-900">
              {subtotal.toLocaleString()} {invoice.currency}
            </span>
          </div>
          {discountAmt > 0 && (
            <div className="flex justify-between text-gray-600">
              <span>Discount</span>
              <span className="font-mono text-rose-700">
                {discountAmt.toLocaleString()} {invoice.currency}
              </span>
            </div>
          )}
          {taxAmt > 0 && (
            <div className="flex justify-between text-gray-600">
              <span>VAT ({invoice.taxRate || 0}%)</span>
              <span className="font-mono text-gray-900">
                {taxAmt.toLocaleString()} {invoice.currency}
              </span>
            </div>
          )}
          {adjustmentAmt !== 0 && (
            <div className="flex justify-between text-gray-600">
              <span>{invoice.adjustmentLabel || "Adjustment"}</span>
              <span className="font-mono text-gray-900">
                {adjustmentAmt.toLocaleString()} {invoice.currency}
              </span>
            </div>
          )}
          <div className="flex justify-between border-t border-gray-300 pt-1.5 font-bold text-gray-900">
            <span>Total Amount</span>
            <span className="font-mono">
              {total.toLocaleString()} {invoice.currency}
            </span>
          </div>
          {paid > 0 && (
            <div className="flex justify-between text-rose-700">
              <span>Payment Made</span>
              <span className="font-mono font-semibold">
                {paid.toLocaleString()} {invoice.currency}
              </span>
            </div>
          )}
          <div className="flex justify-between rounded bg-gray-100 px-2.5 py-1.5 font-extrabold text-gray-900">
            <span>Balance Due</span>
            <span className="font-mono">
              {remaining.toLocaleString()} {invoice.currency}
            </span>
          </div>
        </div>
      </div>

      {/* Terms & Conditions */}
      <div className="mb-6 text-xs space-y-3">
        <div>
          <div className="font-bold underline mb-1.5">Terms &amp; Conditions:</div>
          <div className="space-y-1 text-gray-800">
            {(invoice.termsAndConditions || invoice.notes || "")
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean)
              .map((line, i) => (
                <div key={i}>
                  {/^\d+[-.)]/.test(line) ? line : `${i + 1}- ${line}`}
                </div>
              ))}
            {!invoice.termsAndConditions && !invoice.notes && (
              <>
                <div>1- Payment: As per agreed invoice terms.</div>
                <div>2- Delivery: Vehicles must match the specified chassis numbers and colors.</div>
              </>
            )}
          </div>
        </div>
        {invoice.termsAndConditions && invoice.notes && (
          <div>
            <div className="font-bold underline mb-1">Notes:</div>
            <p className="whitespace-pre-wrap text-gray-800">{invoice.notes}</p>
          </div>
        )}
      </div>

      <p className="text-xs text-gray-800 mb-6">
        Thank you and looking forward to doing more business with your company in the future.
        <br />
        <span className="font-semibold">Best Regards,</span>
      </p>

      {/* Electronic Signature Block */}
      <div className="flex items-end justify-end pt-1">
        <div className="w-60 text-center">
          {po?.signatureDataUrl ? (
            <div className="space-y-1">
              <NextImage
                unoptimized
                width={320}
                height={120}
                src={po.signatureDataUrl}
                alt="Authorized Signature"
                className="mx-auto h-14 w-auto object-contain"
              />
              <div className="border-t border-gray-400 pt-1 text-xs font-bold text-gray-900">
                {po.signedByName || "Authorized Signatory"}
              </div>
              {po.signedAt && (
                <div className="text-[10px] text-gray-500">
                  Signed · {new Date(po.signedAt).toLocaleString()}
                </div>
              )}
            </div>
          ) : (
            <div className="border-t border-gray-400 pt-2 text-xs text-gray-600">
              Authorized Signature
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-3.5" dir={isRtl ? "rtl" : "ltr"}>
      {/* Clean Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-revix-border bg-white px-3 py-2 shadow-xs print:hidden">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-revix-border bg-revix-surface/60 px-3 text-xs font-bold text-revix-dark hover:bg-revix-surface"
          >
            <RevixIcon name="file-text" size={13} className="text-revix-primary" />
            <span>{isRtl ? "معاينة الفاتورة" : "Preview Invoice"}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsDetailsOpen(true)}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-revix-border bg-white px-3 text-xs font-bold text-revix-dark hover:bg-revix-surface"
          >
            <RevixIcon name="file-text" size={13} />
            <span>{isRtl ? "تفاصيل الفاتورة" : "Invoice Details"}</span>
          </button>

          <span className="mx-1 h-4 w-px bg-revix-border" />

          <button
            type="button"
            onClick={handleOpenEmailModal}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-revix-dark hover:bg-revix-surface hover:text-revix-primary"
          >
            <RevixIcon name="mail" size={14} />
            <span>{isRtl ? "إرسال بريد" : "Email"}</span>
          </button>

          {/* Share Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShareMenuOpen((v) => !v)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-revix-dark hover:bg-revix-surface hover:text-revix-primary"
            >
              <RevixIcon name="arrow-up-right" size={14} />
              <span>{isRtl ? "مشاركة" : "Share"}</span>
              <RevixIcon name="chevron-down" size={12} />
            </button>

            {shareMenuOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setShareMenuOpen(false)} />
                <div
                  className={`absolute top-full z-30 mt-1.5 w-64 rounded-xl border border-revix-border bg-white p-1.5 shadow-lg text-xs ${
                    isRtl ? "right-0" : "left-0"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => void handleNativeShare()}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-start font-semibold text-revix-dark hover:bg-revix-surface"
                  >
                    <RevixIcon name="arrow-up-right" size={14} className="text-revix-primary" />
                    <span>
                      {isRtl
                        ? "مشاركة عبر تطبيقات الجهاز (PDF)"
                        : "Share via Device Apps (PDF)"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-start font-semibold text-emerald-700 hover:bg-emerald-50"
                  >
                    <RevixIcon name="phone" size={14} />
                    <span>{isRtl ? "إرسال عبر واتساب (WhatsApp)" : "Send via WhatsApp"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleShareFacebook()}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-start font-semibold text-sky-700 hover:bg-sky-50"
                  >
                    <RevixIcon name="globe-2" size={14} />
                    <span>{isRtl ? "مشاركة عبر فيسبوك (Facebook)" : "Share via Facebook"}</span>
                  </button>
                  <div className="my-1 border-t border-revix-border/70" />
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-start font-medium text-revix-dark hover:bg-revix-surface"
                  >
                    <RevixIcon name="file-text" size={14} />
                    <span>{isRtl ? "تحميل نسخة PDF" : "Download PDF Copy"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyEnglishMessage()}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-start font-medium text-revix-secondary hover:bg-revix-surface hover:text-revix-dark"
                  >
                    <RevixIcon name="file-text" size={14} />
                    <span>{isRtl ? "نسخ النص الإنجليزي" : "Copy English Message"}</span>
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Combined Print / PDF Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setPrintMenuOpen((v) => !v);
                setShareMenuOpen(false);
              }}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-revix-dark hover:bg-revix-surface hover:text-revix-primary"
            >
              <RevixIcon name="file-text" size={14} />
              <span>{isRtl ? "طباعة / PDF" : "Print / PDF"}</span>
              <RevixIcon name="chevron-down" size={12} />
            </button>

            {printMenuOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setPrintMenuOpen(false)} />
                <div
                  className={`absolute top-full z-30 mt-1.5 w-44 rounded-xl border border-revix-border bg-white p-1.5 shadow-lg text-xs ${
                    isRtl ? "right-0" : "left-0"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setPrintMenuOpen(false);
                      handleDownloadPdf();
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-start font-semibold text-revix-dark hover:bg-revix-surface"
                  >
                    <RevixIcon name="file-text" size={14} className="text-revix-primary" />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPrintMenuOpen(false);
                      window.print();
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-start font-semibold text-revix-dark hover:bg-revix-surface"
                  >
                    <RevixIcon name="file-text" size={14} className="text-revix-secondary" />
                    <span>{isRtl ? "طباعة" : "Print"}</span>
                  </button>
                </div>
              </>
            )}
          </div>

          {invoice.attachmentDataUrl && (
            <a
              href={invoice.attachmentDataUrl}
              download={invoice.attachmentName || `${invoice.invoiceNumber}-attachment`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-revix-primary hover:bg-revix-surface"
            >
              <RevixIcon name="file-text" size={14} />
              <span>{invoice.attachmentName || (isRtl ? "المرفق" : "Attachment")}</span>
            </a>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {invoice.status === "draft" && onIssueInvoice && (
            <button
              type="button"
              disabled={isIssuing}
              onClick={onIssueInvoice}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-revix-primary px-3.5 text-xs font-bold text-white hover:bg-revix-primary-hover disabled:opacity-50"
            >
              <RevixIcon name="check-circle-2" size={13} />
              <span>{isRtl ? "إصدار للمالية" : "Issue Invoice"}</span>
            </button>
          )}
          {remaining > 0 &&
            invoice.status !== "draft" &&
            invoice.status !== "cancelled" &&
            onRecordPayment && (
              <button
                type="button"
                onClick={onRecordPayment}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 text-xs font-bold text-white hover:bg-emerald-800"
              >
                <RevixIcon name="wallet" size={13} />
                <span>{isRtl ? "سداد دفعة" : "Record Payment"}</span>
              </button>
            )}
        </div>
      </div>

      {actionToast && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 print:hidden">
          {actionToast}
        </div>
      )}

      {/* Original 4-Tile Financial Summary */}
      <div className="print:hidden">
        <DetailTileGrid
          columns={4}
          items={[
            {
              label: isRtl ? "إجمالي الفاتورة" : "Invoice Total",
              value: (
                <span dir="ltr" className="font-mono font-bold">
                  {total.toLocaleString()} {invoice.currency}
                </span>
              ),
            },
            {
              label: isRtl ? "المدفوع" : "Paid Amount",
              value: (
                <span dir="ltr" className="font-mono font-bold text-emerald-700">
                  {paid.toLocaleString()} {invoice.currency}
                </span>
              ),
            },
            {
              label: isRtl ? "المتبقي المستحق" : "Balance Due",
              value: (
                <span
                  dir="ltr"
                  className={`font-mono font-bold ${
                    remaining > 0 ? "text-amber-700" : "text-emerald-700"
                  }`}
                >
                  {remaining.toLocaleString()} {invoice.currency}
                </span>
              ),
            },
            {
              label: isRtl ? "الحالة" : "Status",
              value: (
                <span
                  className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.pillCls}`}
                >
                  {isRtl ? meta.ar : meta.en}
                </span>
              ),
            },
          ]}
        />
      </div>

      {/* Collapsible Recorded Payments Accordion */}
      <div className="overflow-hidden rounded-xl border border-revix-border bg-white shadow-xs print:hidden">
        <button
          type="button"
          onClick={() => setPaymentsOpen((v) => !v)}
          className="flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-xs font-bold text-revix-dark hover:bg-revix-surface/40"
        >
          <div className="flex items-center gap-2">
            <span>{isRtl ? "المدفوعات المسجلة" : "Payments Recorded"}</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-100 px-1.5 font-mono text-[11px] font-bold text-sky-800">
              {payments.length}
            </span>
          </div>
          <RevixIcon
            name={paymentsOpen ? "chevron-up" : "chevron-down"}
            size={14}
            className="text-revix-secondary"
          />
        </button>

        {paymentsOpen && (
          <div className="border-t border-revix-border overflow-x-auto">
            {payments.length === 0 ? (
              <div className="px-4 py-4 text-center text-xs text-revix-secondary">
                {isRtl ? "لم يتم تسجيل أي دفعات بعد." : "No payments recorded yet."}
              </div>
            ) : (
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-revix-border bg-revix-surface/50 text-[11px] font-semibold text-revix-secondary">
                    <th className="px-4 py-2 text-start">{isRtl ? "التاريخ" : "Date"}</th>
                    <th className="px-3 py-2 text-start">{isRtl ? "الدفعة" : "#"}</th>
                    <th className="px-3 py-2 text-start">{isRtl ? "طريقة الدفع" : "Method"}</th>
                    <th className="px-3 py-2 text-start">{isRtl ? "الحساب" : "Account"}</th>
                    <th className="px-3 py-2 text-start">{isRtl ? "المرجع" : "Ref"}</th>
                    <th className="px-4 py-2 text-end">{isRtl ? "المبلغ" : "Amount"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-revix-border/60">
                  {payments.map((p, idx) => (
                    <tr key={p.id} className="hover:bg-revix-surface/30">
                      <td className="px-4 py-2 font-mono text-revix-secondary" dir="ltr">
                        {p.paidAt}
                      </td>
                      <td className="px-3 py-2 font-mono font-semibold text-revix-primary" dir="ltr">
                        #{payments.length - idx}
                      </td>
                      <td className="px-3 py-2 font-medium text-revix-dark">
                        {formatPaymentMethodLabel(p.paymentMethod, isRtl)}
                      </td>
                      <td className="px-3 py-2 text-revix-secondary">
                        {p.bankAccountCode
                          ? formatAccountLabel(p.bankAccountCode, BANK_CASH_ACCOUNTS, isRtl)
                          : "—"}
                      </td>
                      <td className="px-3 py-2 font-mono text-revix-secondary" dir="ltr">
                        {p.referenceNo || "—"}
                      </td>
                      <td className="px-4 py-2 text-end font-mono font-bold text-emerald-700" dir="ltr">
                        {Number(p.amount).toLocaleString()} {p.currency}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Print-only formal sheet */}
      <div className="hidden print:block">{formalPaperSheet}</div>

      {/* Invoice Details Popup (Original Tile Cards Design) */}
      <StudioModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        maxWidthClass="max-w-5xl"
        title={`${isRtl ? "تفاصيل الفاتورة — " : "Invoice Details — "}${invoice.invoiceNumber}`}
      >
        <div className="grid gap-4 md:grid-cols-2" dir={isRtl ? "rtl" : "ltr"}>
          <DetailTileCard
            title={isRtl ? "بيانات الفاتورة" : "Invoice Details"}
            items={[
              {
                label: isRtl ? "رقم الفاتورة" : "Invoice #",
                value: <span dir="ltr" className="font-mono font-bold">{invoice.invoiceNumber}</span>,
              },
              {
                label: isRtl ? "مرجع فاتورة المورد" : "Vendor Ref #",
                value: <span dir="ltr" className="font-mono">{invoice.vendorInvoiceRef || "—"}</span>,
              },
              {
                label: isRtl ? "المورد" : "Vendor",
                value: invoice.vendorName || "—",
              },
              ...(invoice.subject
                ? [{ label: isRtl ? "الموضوع" : "Subject", value: invoice.subject }]
                : []),
              {
                label: isRtl ? "تاريخ الإصدار" : "Issue Date",
                value: <span dir="ltr" className="font-mono">{invoice.issueDate}</span>,
              },
              {
                label: isRtl ? "تاريخ الاستحقاق" : "Due Date",
                value: <span dir="ltr" className="font-mono">{invoice.dueDate || "—"}</span>,
              },
              ...(invoice.expenseAccountCode
                ? [{
                    label: isRtl ? "الحساب المحاسبي" : "Account",
                    value: formatAccountLabel(invoice.expenseAccountCode, EXPENSE_ASSET_ACCOUNTS, isRtl),
                  }]
                : []),
            ]}
          />

          <DetailTileCard
            title={isRtl ? "التفصيل المالي والشروط" : "Breakdown & Terms"}
            items={[
              {
                label: isRtl ? "المجموع الفرعي" : "Sub Total",
                value: <span dir="ltr" className="font-mono">{subtotal.toLocaleString()} {invoice.currency}</span>,
              },
              ...(discountAmt > 0
                ? [{
                    label: isRtl ? "الخصم" : "Discount",
                    value: <span dir="ltr" className="font-mono text-rose-700">{discountAmt.toLocaleString()} {invoice.currency}</span>,
                  }]
                : []),
              ...(taxAmt > 0
                ? [{
                    label: `${isRtl ? "الضريبة" : "VAT"} (${invoice.taxRate || 0}%)`,
                    value: <span dir="ltr" className="font-mono">{taxAmt.toLocaleString()} {invoice.currency}</span>,
                  }]
                : []),
              ...(adjustmentAmt !== 0
                ? [{
                    label: invoice.adjustmentLabel || (isRtl ? "التسوية" : "Adjustment"),
                    value: <span dir="ltr" className="font-mono">{adjustmentAmt.toLocaleString()} {invoice.currency}</span>,
                  }]
                : []),
              {
                label: isRtl ? "الإجمالي النهائي" : "Total",
                value: <span dir="ltr" className="font-mono font-bold">{total.toLocaleString()} {invoice.currency}</span>,
              },
              ...(invoice.paymentTermsSummary
                ? [{ label: isRtl ? "شروط الدفع" : "Payment Terms", value: invoice.paymentTermsSummary }]
                : []),
              ...(invoice.notes
                ? [{ label: isRtl ? "ملاحظات" : "Notes", value: invoice.notes }]
                : []),
              ...(invoice.termsAndConditions
                ? [{ label: isRtl ? "الشروط والأحكام" : "Terms & Conditions", value: invoice.termsAndConditions }]
                : []),
            ]}
          />
        </div>
      </StudioModal>

      {/* Send Email Modal (Multi-recipient + Live Email Preview) */}
      <StudioModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        maxWidthClass="max-w-4xl"
        title={`${isRtl ? "إرسال الفاتورة بالبريد — " : "Email Invoice — "}${invoice.invoiceNumber}`}
      >
        <form onSubmit={(e) => void handleSubmitEmail(e)} className="space-y-4 text-xs" dir={isRtl ? "rtl" : "ltr"}>
          {emailError && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
              {emailError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
            {/* Left: Recipients & Note */}
            <div className="space-y-4 lg:col-span-6">
              <div>
                <label className="block text-[11px] font-semibold text-revix-dark mb-1">
                  {isRtl ? "المستلمون (يمكن إضافة أكثر من بريد) *" : "Recipients (multiple allowed) *"}
                </label>

                {emailRecipients.length > 0 && (
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {emailRecipients.map((em) => (
                      <span
                        key={em}
                        dir="ltr"
                        className="inline-flex items-center gap-1.5 rounded-full border border-revix-primary/30 bg-revix-primary/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-revix-primary"
                      >
                        <span>{em}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setEmailRecipients((prev) => prev.filter((x) => x !== em))
                          }
                          aria-label={`Remove ${em}`}
                          className="cursor-pointer text-revix-primary/70 hover:text-rose-600"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex gap-1.5">
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        addEmailRecipient();
                      }
                    }}
                    placeholder="name@company.com"
                    dir="ltr"
                    className="h-9 flex-1 rounded-lg border border-revix-border px-3 font-mono text-xs focus:border-revix-primary focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => addEmailRecipient()}
                    className="h-9 cursor-pointer rounded-lg border border-revix-border bg-revix-surface/60 px-3 text-xs font-semibold text-revix-dark hover:bg-revix-surface"
                  >
                    {isRtl ? "+ إضافة" : "+ Add"}
                  </button>
                </div>
                <p className="mt-1 text-[10.5px] text-revix-secondary">
                  {isRtl
                    ? "اكتب البريد واضغط Enter أو (+ إضافة) لإضافة مستلم آخر."
                    : "Type an email and press Enter or (+ Add) to add multiple recipients."}
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-revix-dark mb-1">
                  {isRtl ? "ملاحظة إضافية (اختياري)" : "Additional Note (Optional)"}
                </label>
                <textarea
                  rows={3}
                  value={emailNote}
                  onChange={(e) => setEmailNote(e.target.value)}
                  placeholder={isRtl ? "رسالة قصيرة مع الفاتورة..." : "Short note with the invoice..."}
                  className="w-full rounded-lg border border-revix-border p-2.5 text-xs focus:border-revix-primary focus:outline-hidden"
                />
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-emerald-900">
                <RevixIcon name="file-text" size={14} className="text-emerald-700 shrink-0" />
                <span className="font-semibold">
                  {isRtl
                    ? `سيتم إرفاق ملف الفاتورة (${invoice.invoiceNumber}.pdf) تلقائياً.`
                    : `${invoice.invoiceNumber}.pdf will be attached automatically.`}
                </span>
              </div>
            </div>

            {/* Right: Live Email Preview */}
            <div className="lg:col-span-6 rounded-xl border border-revix-border bg-revix-surface/40 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-revix-secondary">
                <span>{isRtl ? "معاينة شكل البريد الإلكتروني" : "Live Email Preview"}</span>
                <span className="font-mono text-[10px]">PDF Attached</span>
              </div>

              <div className="overflow-hidden rounded-xl border border-revix-border bg-white shadow-xs">
                <div className="border-b border-revix-border bg-gray-50 px-3.5 py-2 text-[11px] space-y-0.5">
                  <div className="truncate">
                    <span className="text-revix-secondary">{isRtl ? "الموضوع: " : "Subject: "}</span>
                    <span className="font-bold text-revix-dark">
                      {isRtl
                        ? `فاتورة رقم ${invoice.invoiceNumber} — ${companyName}`
                        : `Purchase Invoice #${invoice.invoiceNumber} — ${companyName}`}
                    </span>
                  </div>
                  <div className="truncate">
                    <span className="text-revix-secondary">{isRtl ? "إلى: " : "To: "}</span>
                    <span dir="ltr" className="font-mono text-revix-dark">
                      {emailRecipients.length > 0
                        ? emailRecipients.join(", ")
                        : emailInput.trim() || "—"}
                    </span>
                  </div>
                </div>

                {/* Branded Email Body Preview */}
                <div className="p-4 space-y-3 text-xs">
                  <div className="rounded-lg bg-emerald-800 px-3.5 py-2.5 text-white">
                    <div className="text-[10px] opacity-80"><bdi>{companyName}</bdi></div>
                    <div className="font-bold text-sm">
                      {isRtl
                        ? `فاتورة #${invoice.invoiceNumber}`
                        : `Invoice #${invoice.invoiceNumber}`}
                    </div>
                  </div>

                  <p className="font-semibold text-revix-dark">
                    {isRtl ? (
                      <>السادة / <bdi>{invoice.vendorName || "المورد"}</bdi></>
                    ) : (
                      <>Dear <bdi>{invoice.vendorName || "Partner"}</bdi>,</>
                    )}
                  </p>

                  <p className="text-revix-secondary leading-relaxed">
                    {isRtl ? (
                      <>
                        مرفق طيه نسخة PDF من الفاتورة رقم{" "}
                        <strong className="text-revix-dark" dir="ltr">{invoice.invoiceNumber}</strong>{" "}
                        الصادرة من <strong className="text-revix-dark"><bdi>{companyName}</bdi></strong>.
                      </>
                    ) : (
                      <>
                        Please find attached the PDF copy of Invoice{" "}
                        <strong className="text-revix-dark" dir="ltr">#{invoice.invoiceNumber}</strong>{" "}
                        from <strong className="text-revix-dark"><bdi>{companyName}</bdi></strong>.
                      </>
                    )}
                  </p>

                  <div className="rounded-lg border border-revix-border bg-revix-surface/40 px-3 py-2 text-[11px] space-y-1">
                    <div className="flex justify-between">
                      <span className="text-revix-secondary">{isRtl ? "الإجمالي:" : "Total Amount:"}</span>
                      <strong dir="ltr" className="font-mono text-revix-dark">
                        {total.toLocaleString()} {invoice.currency}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-revix-secondary">{isRtl ? "المتبقي المستحق:" : "Balance Due:"}</span>
                      <strong dir="ltr" className="font-mono text-amber-700">
                        {remaining.toLocaleString()} {invoice.currency}
                      </strong>
                    </div>
                    {invoice.dueDate && (
                      <div className="flex justify-between">
                        <span className="text-revix-secondary">{isRtl ? "تاريخ الاستحقاق:" : "Due Date:"}</span>
                        <strong dir="ltr" className="font-mono text-revix-dark">
                          {invoice.dueDate}
                        </strong>
                      </div>
                    )}
                  </div>

                  {emailNote.trim() && (
                    <div className="rounded-lg border-s-2 border-revix-primary bg-revix-surface/30 px-3 py-2 text-[11px] text-revix-dark whitespace-pre-wrap">
                      {emailNote.trim()}
                    </div>
                  )}

                  <div className="pt-1 flex items-center justify-between gap-2 border-t border-revix-border/60">
                    <span className="text-[10.5px] text-revix-secondary">
                      {isRtl ? "المرفق:" : "Attachment:"}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-revix-border bg-gray-50 px-2 py-1 font-mono text-[10px] text-revix-dark">
                      📎 {invoice.invoiceNumber}.pdf
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-revix-border pt-3">
            <button
              type="button"
              onClick={() => setIsEmailModalOpen(false)}
              className="cursor-pointer rounded-lg border border-revix-border bg-white px-4 py-2 text-xs font-semibold text-revix-secondary hover:bg-revix-surface"
            >
              {isRtl ? "إلغاء" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={isSendingEmail}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-revix-primary px-5 py-2 text-xs font-bold text-white hover:bg-revix-primary-hover disabled:opacity-50"
            >
              {isSendingEmail && <RevixIcon name="refresh-cw" size={13} className="animate-spin" />}
              <span>{isRtl ? "إرسال الآن" : "Send Now"}</span>
            </button>
          </div>
        </form>
      </StudioModal>

      {/* Preview Popup Modal */}
      <StudioModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        maxWidthClass="max-w-5xl"
        title={`${isRtl ? "معاينة الفاتورة — " : "Invoice Preview — "}${invoice.invoiceNumber}`}
      >
        <div className="space-y-3">
          <div className="flex justify-end gap-2 print:hidden">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-revix-border bg-white px-3 text-xs font-semibold text-revix-dark hover:bg-revix-surface"
            >
              <RevixIcon name="file-text" size={13} />
              <span>{isRtl ? "تحميل PDF" : "Download PDF"}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-revix-primary px-3.5 text-xs font-bold text-white hover:bg-revix-primary-hover"
            >
              <RevixIcon name="file-text" size={13} />
              <span>{isRtl ? "طباعة" : "Print"}</span>
            </button>
          </div>
          {formalPaperSheet}
        </div>
      </StudioModal>
    </div>
  );
}
