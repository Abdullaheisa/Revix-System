import { jsPDF } from "jspdf";
import type {
  PurchaseInvoiceDto,
  PurchaseOrderDto,
  VehicleVariantDto,
} from "@/store/api/fleetApi";

export function buildEnglishInvoiceMessage(
  invoice: PurchaseInvoiceDto,
  _companyName?: string | null,
  shareUrl?: string,
): string {
  const link =
    shareUrl || (typeof window !== "undefined" ? window.location.href : "");
  const total = Number(invoice.totalAmount || 0).toLocaleString();
  const remaining = Number(invoice.remainingAmount || 0).toLocaleString();
  return [
    `Purchase Invoice #${invoice.invoiceNumber} (${total} ${invoice.currency} | Balance Due: ${remaining} ${invoice.currency})`,
    link,
  ]
    .filter(Boolean)
    .join("\n");
}

function safeAscii(val: string | null | undefined, fallback = "-"): string {
  if (!val) return fallback;
  const cleaned = val.replace(/[^\x20-\x7E]/g, "").trim();
  return cleaned || fallback;
}

export async function fileToBase64(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function generatePurchaseInvoicePdfFile(params: {
  invoice: PurchaseInvoiceDto;
  purchaseOrder?: PurchaseOrderDto | null;
  variants: VehicleVariantDto[];
  companyName?: string | null;
  vendorContact?: string | null;
}): File {
  const { invoice, purchaseOrder, variants, companyName, vendorContact } = params;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  let y = 18;

  // Header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(safeAscii(companyName, "Revix Fleet"), 14, y);

  doc.setFontSize(18);
  doc.text("PURCHASE INVOICE", pageW - 14, y, { align: "right" });
  y += 6;

  doc.setDrawColor(30, 41, 59);
  doc.setLineWidth(0.5);
  doc.line(14, y, pageW - 14, y);
  y += 7;

  // Meta row
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(`Invoice #: ${invoice.invoiceNumber}`, 14, y);
  doc.text(`Issue Date: ${invoice.issueDate}`, pageW - 14, y, { align: "right" });
  y += 5;

  if (invoice.poNumber) {
    doc.text(`P.O. #: ${invoice.poNumber}`, 14, y);
  }
  doc.text(`Due Date: ${invoice.dueDate || "-"}`, pageW - 14, y, { align: "right" });
  y += 5;

  if (invoice.vendorInvoiceRef) {
    doc.text(`Vendor Ref #: ${safeAscii(invoice.vendorInvoiceRef)}`, 14, y);
  }
  doc.text(
    `Status: ${invoice.status.replace(/_/g, " ").toUpperCase()}`,
    pageW - 14,
    y,
    { align: "right" },
  );
  y += 7;

  // Vendor Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y, pageW - 28, 16, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text(`To (Vendor): ${safeAscii(invoice.vendorName, "Vendor")}`, 18, y + 6);
  doc.setFont("helvetica", "normal");
  doc.text(`Attention By: ${safeAscii(vendorContact, "-")}`, 18, y + 12);
  y += 23;

  // Subject
  if (invoice.subject) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(`Subject: ${safeAscii(invoice.subject)}`, pageW / 2, y, { align: "center" });
    y += 8;
  }

  // Table Header
  const cols = [14, 32, 82, 114, 130, 152, 168, pageW - 14];
  doc.setFillColor(30, 41, 59);
  doc.rect(14, y, pageW - 28, 8, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("ASSET ID", cols[0] + 2, y + 5.5);
  doc.text("VARIANT", cols[1] + 2, y + 5.5);
  doc.text("CHASSIS #", cols[2] + 2, y + 5.5);
  doc.text("YEAR", cols[3] + 2, y + 5.5);
  doc.text("COLOR", cols[4] + 2, y + 5.5);
  doc.text("QTY", cols[5] + 2, y + 5.5);
  doc.text("AMOUNT", cols[7] - 2, y + 5.5, { align: "right" });
  y += 8;

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "normal");
  const items = purchaseOrder?.items ?? [];
  if (items.length > 0) {
    items.forEach((item, idx) => {
      const v = variants.find((vr) => vr.id === item.variantId);
      const name = v ? `${v.make} ${v.model} ${v.trim}` : item.variantId;
      const lineTotal = Number(item.quantity || 0) * Number(item.unitPrice || 0);
      doc.setDrawColor(226, 232, 240);
      doc.rect(14, y, pageW - 28, 7.5);
      doc.text(safeAscii(item.assetCode, String(idx + 1)), cols[0] + 2, y + 5);
      doc.text(safeAscii(name).slice(0, 26), cols[1] + 2, y + 5);
      doc.text(safeAscii(item.vin, "-").slice(0, 17), cols[2] + 2, y + 5);
      doc.text(v?.modelYear ? String(v.modelYear) : "-", cols[3] + 2, y + 5);
      doc.text(safeAscii(item.color, "-").slice(0, 10), cols[4] + 2, y + 5);
      doc.text(String(item.quantity), cols[5] + 2, y + 5);
      doc.text(
        `${lineTotal.toLocaleString()} ${invoice.currency}`,
        cols[7] - 2,
        y + 5,
        { align: "right" },
      );
      y += 7.5;
    });
  } else {
    doc.setDrawColor(226, 232, 240);
    doc.rect(14, y, pageW - 28, 7.5);
    doc.text("1", cols[0] + 2, y + 5);
    doc.text(safeAscii(invoice.subject, "Vendor Invoice").slice(0, 28), cols[1] + 2, y + 5);
    doc.text("-", cols[2] + 2, y + 5);
    doc.text("-", cols[3] + 2, y + 5);
    doc.text("-", cols[4] + 2, y + 5);
    doc.text("1", cols[5] + 2, y + 5);
    doc.text(
      `${Number(invoice.subtotalAmount ?? invoice.totalAmount).toLocaleString()} ${invoice.currency}`,
      cols[7] - 2,
      y + 5,
      { align: "right" },
    );
    y += 7.5;
  }

  y += 6;

  // Totals Block
  const sumX = 128;
  const valX = pageW - 14;
  const sub = Number(invoice.subtotalAmount ?? invoice.totalAmount ?? 0);
  const disc = Number(invoice.discountAmount || 0);
  const tax = Number(invoice.taxAmount || 0);
  const adj = Number(invoice.adjustmentAmount || 0);
  const total = Number(invoice.totalAmount || 0);
  const paid = Number(invoice.paidAmount || 0);
  const rem = Number(invoice.remainingAmount || 0);

  doc.setFontSize(9);
  doc.text("Sub Total:", sumX, y);
  doc.text(`${sub.toLocaleString()} ${invoice.currency}`, valX, y, { align: "right" });
  y += 5;

  if (disc > 0) {
    doc.text("Discount:", sumX, y);
    doc.text(`${disc.toLocaleString()} ${invoice.currency}`, valX, y, { align: "right" });
    y += 5;
  }
  if (tax > 0) {
    doc.text(`VAT (${invoice.taxRate || 0}%):`, sumX, y);
    doc.text(`${tax.toLocaleString()} ${invoice.currency}`, valX, y, { align: "right" });
    y += 5;
  }
  if (adj !== 0) {
    doc.text(`${safeAscii(invoice.adjustmentLabel, "Adjustment")}:`, sumX, y);
    doc.text(
      `${adj.toLocaleString()} ${invoice.currency}`,
      valX,
      y,
      { align: "right" },
    );
    y += 5;
  }

  doc.setFont("helvetica", "bold");
  doc.text("Total Amount:", sumX, y);
  doc.text(`${total.toLocaleString()} ${invoice.currency}`, valX, y, { align: "right" });
  y += 5;

  if (paid > 0) {
    doc.setFont("helvetica", "normal");
    doc.text("Payment Made:", sumX, y);
    doc.text(`${paid.toLocaleString()} ${invoice.currency}`, valX, y, { align: "right" });
    y += 5;
  }

  doc.setFont("helvetica", "bold");
  doc.text("Balance Due:", sumX, y);
  doc.text(`${rem.toLocaleString()} ${invoice.currency}`, valX, y, { align: "right" });
  y += 10;

  // Terms & Notes
  if (invoice.termsAndConditions || invoice.notes) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("Terms & Conditions / Notes:", 14, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    const combined = [invoice.termsAndConditions, invoice.notes].filter(Boolean).join("\n");
    const lines = doc.splitTextToSize(safeAscii(combined, "-"), pageW - 28);
    doc.text(lines.slice(0, 6), 14, y);
    y += Math.min(lines.length, 6) * 4.5 + 6;
  }

  // Electronic Signature
  if (purchaseOrder?.signatureDataUrl) {
    try {
      doc.addImage(purchaseOrder.signatureDataUrl, "PNG", pageW - 68, y, 48, 18);
      y += 20;
    } catch {
      y += 4;
    }
    doc.setDrawColor(100, 116, 139);
    doc.line(pageW - 72, y, pageW - 14, y);
    y += 4;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text(safeAscii(purchaseOrder.signedByName, "Authorized Signatory"), pageW - 43, y, {
      align: "center",
    });
  }

  const blob = doc.output("blob");
  return new File([blob], `${invoice.invoiceNumber}.pdf`, { type: "application/pdf" });
}
