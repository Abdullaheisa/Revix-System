"use client";

import { Link } from "@/i18n/navigation";
import { StudioModal } from "@/components/shared/workspace";
import { Button } from "@/components/ui/Button";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { buildBrandPalette } from "@/lib/theme/brandPalette";
import { resolveAssetUrl } from "@/store/api/baseApi";
import type { ReservationDto } from "@/store/api/fleetApi";
import { useGetWorkspaceContextQuery } from "@/store/api/workspaceApi";
import { rentalContractNewHref } from "@/lib/workspace/resourceRoutes";

interface SelectedExtraMeta {
  id?: string;
  nameAr?: string;
  nameEn?: string;
  pricingType?: string;
  unitPrice?: number;
  quantity?: number;
  lineTotal?: number;
}

type ReceiptCopyType = "company" | "local_partner" | "customer";

function formatDate(raw?: string | null): string {
  if (!raw) return "—";
  return String(raw).slice(0, 10);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtMoney(currency: string, amount: number): string {
  return `${currency} ${Number(amount || 0).toFixed(3)}`;
}

export function ReservationDetailModal({
  reservation,
  isRtl,
  onClose,
}: {
  reservation: ReservationDto | null;
  isRtl: boolean;
  onClose: () => void;
}) {
  const { data: wsData } = useGetWorkspaceContextQuery();
  const company = wsData?.data?.company ?? null;

  if (!reservation) return null;

  const r = reservation;
  const meta = (r.externalMetadata ?? {}) as Record<string, unknown>;
  const isViewerLocalPartner = company?.operatingMode === "local_partner";
  const isLocalPartnerBooking = Boolean(meta.isLocalPartnerBooking || r.isPartnerReservation);

  const currency = r.currencyCode || company?.baseCurrency || "SAR";
  const selectedExtras = Array.isArray(meta.selectedExtras)
    ? (meta.selectedExtras as SelectedExtraMeta[])
    : [];
  const specs = (meta.vehicleSpecs ?? {}) as Record<string, unknown>;
  const vehicleImageUrl =
    typeof meta.vehicleImageUrl === "string" && meta.vehicleImageUrl
      ? resolveAssetUrl(meta.vehicleImageUrl)
      : "";

  const customerEmail = typeof meta.customerEmail === "string" ? meta.customerEmail : null;
  const customerCountry = typeof meta.countryOfResidence === "string" ? meta.countryOfResidence : null;
  const flightNumber = typeof meta.flightNumber === "string" ? meta.flightNumber : null;
  const driverAge = meta.driverAge !== undefined ? String(meta.driverAge) : null;

  const baseDailyRate =
    typeof meta.baseDailyRate === "number" ? meta.baseDailyRate : Number(r.dailyRate || 0);
  const baseVehicleTotal =
    typeof meta.baseVehicleTotal === "number"
      ? meta.baseVehicleTotal
      : Number(baseDailyRate * Number(r.totalDays || 1));
  const profitMarginAmount =
    typeof meta.profitMarginAmount === "number" ? meta.profitMarginAmount : 0;
  const profitMarginValue =
    typeof meta.profitMarginValue === "number" ? meta.profitMarginValue : 0;
  const paidExtrasTotal =
    typeof meta.paidExtrasTotal === "number" ? meta.paidExtrasTotal : 0;
  const vehicleOnlyTotal =
    typeof meta.vehicleOnlyTotal === "number"
      ? meta.vehicleOnlyTotal
      : Math.max(0, Number(r.estimatedTotal || 0) - paidExtrasTotal);
  const retailGrandTotal = Number((vehicleOnlyTotal + paidExtrasTotal).toFixed(3));
  const supplierNetTotal = Number(baseVehicleTotal.toFixed(3));

  const mainCompanyName =
    typeof meta.mainCompanyName === "string" ? meta.mainCompanyName : (company?.name || "Revix");
  const supplierCompanyName =
    typeof meta.supplierCompanyName === "string" ? meta.supplierCompanyName : (r.companyName || company?.name || "—");
  const supplierEmail =
    typeof meta.supplierEmail === "string" ? meta.supplierEmail : (company?.email || "—");
  const supplierPhone =
    typeof meta.supplierPhone === "string" ? meta.supplierPhone : (company?.phone || "—");
  const supplierAddress =
    typeof meta.supplierAddress === "string" ? meta.supplierAddress : (company?.address || "—");
  const fuelPolicy = typeof meta.fuelPolicy === "string" ? meta.fuelPolicy : "Same to Same";
  const mileagePolicy = typeof meta.mileagePolicy === "string" ? meta.mileagePolicy : "Unlimited";
  const pickupPolicy = typeof meta.deliveryPolicy === "string" ? meta.deliveryPolicy : "Meet & Greet";
  const pickupLocationName =
    typeof meta.pickupLocationName === "string" ? meta.pickupLocationName : (r.branchName || "—");
  const returnLocationName =
    typeof meta.returnLocationName === "string" ? meta.returnLocationName : (r.returnBranchName || pickupLocationName);
  const isWebsiteSource = r.source === "website";
  const sourceLabel = isWebsiteSource
    ? `${isRtl ? "موقع إلكتروني" : "Website"}${meta.storefrontSiteSlug ? ` (/${meta.storefrontSiteSlug})` : ""}`
    : r.partnerName || r.source.toUpperCase();

  const palette = buildBrandPalette(company?.brandColor);
  const logoSrc = company?.logoUrl ? resolveAssetUrl(company.logoUrl) : "";

  function handlePrintInvoice(copyType: ReceiptCopyType) {
    const dir = isRtl ? "rtl" : "ltr";
    const isPartnerCopy = copyType === "local_partner";
    const isCompanyCopy = copyType === "company";
    const headerTotal = isPartnerCopy ? supplierNetTotal : retailGrandTotal;
    const copyLabel = isPartnerCopy
      ? (isRtl ? "نسخة الشركة المحلية (صافي المورّد)" : "Local Supplier Copy (Net)")
      : isCompanyCopy
        ? (isRtl ? "نسخة الشركة الأم (تفصيل كامل)" : "Main Company Copy (Full)")
        : (isRtl ? "نسخة العميل" : "Customer Copy");

    const logoHtml = logoSrc
      ? `<img src="${escapeHtml(logoSrc)}" alt="${escapeHtml(company?.name || "")}" style="max-height:46px;max-width:170px;object-fit:contain;" />`
      : `<div style="font-size:20px;font-weight:900;color:${palette.base};letter-spacing:-0.02em;">${escapeHtml(company?.name || "Revix")}</div>`;

    const imgHtml = vehicleImageUrl
      ? `<img src="${escapeHtml(vehicleImageUrl)}" alt="${escapeHtml(r.variantTitle || "")}" style="max-width:100%;max-height:170px;object-fit:contain;" />`
      : `<div style="font-size:12px;color:#6b7280;text-align:center;">${escapeHtml(r.variantTitle || "Vehicle")}</div>`;

    const extrasRows =
      !isPartnerCopy && selectedExtras.length > 0
        ? selectedExtras
            .map(
              (ex) => `
                <tr>
                  <td>${escapeHtml(isRtl ? (ex.nameAr || ex.nameEn || "") : (ex.nameEn || ex.nameAr || ""))} × ${Number(ex.quantity || 1)}</td>
                  <td style="text-align:end;font-weight:600">${escapeHtml(fmtMoney(currency, Number(ex.lineTotal ?? 0)))}</td>
                </tr>`,
            )
            .join("")
        : "";

    const pricingRowsHtml = isPartnerCopy
      ? `
        <tr><td>${isRtl ? "تكلفة إيجار السيارة (صافي المورّد)" : "Rental supplier cost"}</td><td style="text-align:end;font-weight:600">${escapeHtml(fmtMoney(currency, supplierNetTotal))}</td></tr>
        <tr class="grand-row"><td>${isRtl ? "صافي مستحق الشركة المحلية" : "Supplier net total"}</td><td style="text-align:end;font-weight:900;color:${palette.base};font-size:16px;">${escapeHtml(fmtMoney(currency, supplierNetTotal))}</td></tr>
      `
      : isCompanyCopy
        ? `
          <tr><td>${isRtl ? "تكلفة المورّد الأساسية" : "Rental supplier cost"}</td><td style="text-align:end;font-weight:600">${escapeHtml(fmtMoney(currency, supplierNetTotal))}</td></tr>
          <tr><td>${isRtl ? `هامش ربح الشركة الأم (${profitMarginValue}%)` : `Platform / Main markup (${profitMarginValue}%)`}</td><td style="text-align:end;font-weight:600;color:${palette.base};">${escapeHtml(fmtMoney(currency, profitMarginAmount))}</td></tr>
          <tr><td>${isRtl ? "إجمالي الإضافات" : "Extras total"}</td><td style="text-align:end;font-weight:600">${escapeHtml(fmtMoney(currency, paidExtrasTotal))}</td></tr>
          ${extrasRows}
          <tr><td>${isRtl ? "صافي مستحق المورّد" : "Supplier net total"}</td><td style="text-align:end;font-weight:600">${escapeHtml(fmtMoney(currency, supplierNetTotal))}</td></tr>
          <tr class="grand-row"><td>${isRtl ? "الإجمالي النهائي للعميل" : "Grand total"}</td><td style="text-align:end;font-weight:900;color:${palette.base};font-size:16px;">${escapeHtml(fmtMoney(currency, retailGrandTotal))}</td></tr>
        `
        : `
          <tr><td>${isRtl ? "إيجار السيارة" : "Vehicle rental"} (${r.totalDays} ${isRtl ? "أيام" : "days"})</td><td style="text-align:end;font-weight:600">${escapeHtml(fmtMoney(currency, vehicleOnlyTotal))}</td></tr>
          ${extrasRows}
          <tr class="grand-row"><td>${isRtl ? "الإجمالي النهائي" : "Grand total"}</td><td style="text-align:end;font-weight:900;color:${palette.base};font-size:16px;">${escapeHtml(fmtMoney(currency, retailGrandTotal))}</td></tr>
        `;

    const html = `<!DOCTYPE html>
<html dir="${dir}" lang="${isRtl ? "ar" : "en"}">
<head>
  <meta charset="utf-8" />
  <title>Booking Invoice — ${escapeHtml(r.reservationNumber)}</title>
  <style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; font-family: system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif; }
    body { margin: 0; color: #111827; background: #fff; font-size: 12px; }
    .page { max-width: 780px; margin: 0 auto; min-height: 262mm; display: flex; flex-direction: column; justify-content: space-between; }
    .page-break { page-break-before: always; margin-top: 16px; }
    .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
    .header h1 { margin: 0; font-size: 24px; font-weight: 900; color: #111827; }
    .banner { display: flex; justify-content: space-between; align-items: center; background: ${palette.base}; color: #fff; border-radius: 10px; padding: 14px 20px; margin-bottom: 16px; }
    .banner .lbl { font-size: 10px; opacity: 0.88; text-transform: uppercase; letter-spacing: .04em; }
    .banner .val { font-size: 20px; font-weight: 900; margin-top: 2px; }
    .banner .div { width: 1px; height: 34px; background: rgba(255,255,255,0.28); margin: 0 20px; }
    .two-col { display: grid; grid-template-columns: 36% 1fr; gap: 14px; margin-bottom: 14px; }
    .half-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 14px; }
    .img-box { background: ${palette.soft}; border: 1px solid ${palette.border}; border-radius: 10px; display: flex; align-items: center; justify-content: center; padding: 16px; min-height: 220px; }
    .card { border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden; margin-bottom: 14px; }
    .card-hd { background: ${palette.tint}; color: ${palette.darker}; font-weight: 800; font-size: 12.5px; padding: 9px 14px; border-bottom: 1px solid ${palette.border}; display: flex; justify-content: space-between; align-items: center; }
    .card-bd { padding: 12px 14px; }
    .spec-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px; font-size: 11.5px; }
    .spec-item span { display: block; font-size: 10.5px; font-weight: 700; color: #374151; }
    .spec-item strong { font-weight: 500; color: #111827; }
    table { width: 100%; border-collapse: collapse; }
    td { padding: 7px 6px; border-bottom: 1px solid #f1f5f9; font-size: 11.5px; vertical-align: top; }
    tr:last-child td { border-bottom: none; }
    td.k { color: #374151; font-weight: 700; width: 42%; }
    tr.grand-row td { background: ${palette.tint}; border-top: 2px solid ${palette.border}; padding: 10px 8px; }
    .source-pill { display: inline-block; padding: 2px 8px; border-radius: 999px; background: ${palette.tint}; color: ${palette.base}; border: 1px solid ${palette.border}; font-weight: 700; font-size: 10.5px; }
    .footer { border-top: 1px solid #e5e7eb; padding-top: 8px; margin-top: 12px; display: flex; justify-content: space-between; font-size: 10px; color: #6b7280; }
    @media print { .page-break { margin-top: 0; } }
  </style>
</head>
<body>
  <!-- PAGE 1 -->
  <div class="page">
    <div>
      <div class="header">
        <div>${logoHtml}</div>
        <div style="text-align:end">
          <h1>${isRtl ? "فاتورة حجز" : "Booking Invoice"}</h1>
          <div style="font-size:11px;font-weight:700;color:${palette.base};margin-top:2px;">${escapeHtml(copyLabel)}</div>
        </div>
      </div>

      <div class="banner">
        <div>
          <div class="lbl">${isRtl ? "رقم الحجز" : "BOOKING REFERENCE"}</div>
          <div class="val">${escapeHtml(r.reservationNumber)}</div>
        </div>
        <div class="div"></div>
        <div style="text-align:end">
          <div class="lbl">${isPartnerCopy ? (isRtl ? "صافي المورّد" : "Supplier net total") : (isRtl ? "الإجمالي النهائي" : "Grand total")}</div>
          <div class="val">${escapeHtml(fmtMoney(currency, headerTotal))}</div>
        </div>
      </div>

      <div class="two-col">
        <div class="img-box">${imgHtml}</div>
        <div class="card" style="margin-bottom:0">
          <div class="card-hd">${isRtl ? "بيانات السيارة" : "Vehicle"}</div>
          <div class="card-bd">
            <div class="spec-grid">
              <div class="spec-item"><span>${isRtl ? "السيارة" : "Vehicle"}</span><strong>${escapeHtml(r.variantTitle || "—")}</strong></div>
              <div class="spec-item"><span>${isRtl ? "الفئة" : "Category"}</span><strong>${escapeHtml(String(meta.vehicleCategory || r.variantCategory || "—"))}</strong></div>
              <div class="spec-item"><span>${isRtl ? "المورّد" : "Supplier"}</span><strong>${escapeHtml(supplierCompanyName)}</strong></div>
              <div class="spec-item"><span>${isRtl ? "المقاعد" : "Seats"}</span><strong>${escapeHtml(String(specs.seats ?? "—"))}</strong></div>
              <div class="spec-item"><span>${isRtl ? "الأبواب" : "Doors"}</span><strong>${escapeHtml(String(specs.doors ?? 4))}</strong></div>
              <div class="spec-item"><span>${isRtl ? "الحقائب" : "Bags"}</span><strong>${escapeHtml(String(specs.bags ?? specs.suitcases ?? "—"))}</strong></div>
              <div class="spec-item"><span>${isRtl ? "ناقل الحركة" : "Transmission"}</span><strong>${escapeHtml(String(specs.transmission ?? "—"))}</strong></div>
              <div class="spec-item"><span>${isRtl ? "الوقود" : "Fuel type"}</span><strong>${escapeHtml(String(specs.fuel ?? "—"))}</strong></div>
              <div class="spec-item"><span>${isRtl ? "التكييف" : "Air conditioning"}</span><strong>${isRtl ? "نعم" : "Yes"}</strong></div>
              <div class="spec-item"><span>${isRtl ? "سياسة الوقود" : "Fuel policy"}</span><strong>${escapeHtml(fuelPolicy)}</strong></div>
              <div class="spec-item"><span>${isRtl ? "الكيلومترات" : "Included mileage"}</span><strong>${escapeHtml(mileagePolicy)}</strong></div>
              <div class="spec-item"><span>${isRtl ? "سياسة الاستلام" : "Pick-up policy"}</span><strong>${escapeHtml(pickupPolicy)}</strong></div>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-hd">${isRtl ? "جدول الإيجار" : "Rental schedule"}</div>
        <div class="card-bd">
          <table>
            <tr><td class="k">${isRtl ? "موقع الاستلام" : "Pick-up"}</td><td>${escapeHtml(pickupLocationName)}</td></tr>
            <tr><td class="k">${isRtl ? "تاريخ ووقت الاستلام" : "Pick-up date and time"}</td><td dir="ltr">${escapeHtml(formatDate(r.pickupDate))} ${escapeHtml(r.pickupTime || "10:00")}</td></tr>
            <tr><td class="k">${isRtl ? "موقع الإرجاع" : "Drop-off"}</td><td>${escapeHtml(returnLocationName)}</td></tr>
            <tr><td class="k">${isRtl ? "تاريخ ووقت الإرجاع" : "Drop-off date and time"}</td><td dir="ltr">${escapeHtml(formatDate(r.returnDate))} ${escapeHtml(r.returnTime || "10:00")}</td></tr>
            <tr><td class="k">${isRtl ? "عدد الأيام" : "Rental days"}</td><td>${Number(r.totalDays)}</td></tr>
            <tr><td class="k">${isRtl ? "الفرع" : "Branch"}</td><td>${escapeHtml(r.branchName || "—")}</td></tr>
            <tr><td class="k">${isRtl ? "هاتف الفرع" : "Branch phone"}</td><td dir="ltr">${escapeHtml(supplierPhone)}</td></tr>
            <tr><td class="k">${isRtl ? "بريد الفرع" : "Branch email"}</td><td dir="ltr">${escapeHtml(supplierEmail)}</td></tr>
          </table>
        </div>
      </div>
    </div>

    <div class="footer">
      <span>${escapeHtml(mainCompanyName)} ${company?.email ? `· ${escapeHtml(company.email)}` : ""}</span>
      <span>${isRtl ? "صفحة 1 من 2" : "Page 1 of 2"}</span>
    </div>
  </div>

  <!-- PAGE 2 -->
  <div class="page page-break">
    <div>
      <div class="header">
        <div>${logoHtml}</div>
        <div style="text-align:end">
          <div style="font-size:18px;font-weight:900;">${isRtl ? "فاتورة حجز" : "Booking Invoice"}</div>
          <div style="font-size:12px;font-weight:700;color:${palette.base};">${escapeHtml(r.reservationNumber)}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-hd">${isRtl ? "بيانات السائق" : "Driver"}</div>
        <div class="card-bd">
          <table>
            <tr><td class="k">${isRtl ? "الاسم الكامل" : "Full name"}</td><td>${escapeHtml(r.customerName || "—")}</td></tr>
            ${customerEmail ? `<tr><td class="k">${isRtl ? "البريد الإلكتروني" : "Email"}</td><td dir="ltr">${escapeHtml(customerEmail)}</td></tr>` : ""}
            <tr><td class="k">${isRtl ? "رقم الهاتف" : "Phone"}</td><td dir="ltr">${escapeHtml(r.customerPhone || "—")}</td></tr>
            ${driverAge ? `<tr><td class="k">${isRtl ? "العمر" : "Age"}</td><td>${escapeHtml(driverAge)}</td></tr>` : ""}
            ${customerCountry ? `<tr><td class="k">${isRtl ? "بلد الإقامة" : "Country of residence"}</td><td>${escapeHtml(customerCountry)}</td></tr>` : ""}
            ${flightNumber ? `<tr><td class="k">${isRtl ? "رقم الرحلة" : "Flight number"}</td><td>${escapeHtml(flightNumber)}</td></tr>` : ""}
          </table>
        </div>
      </div>

      <div class="half-grid">
        <div class="card" style="margin-bottom:0">
          <div class="card-hd">${isRtl ? "بيانات الحجز" : "Reservation"}</div>
          <div class="card-bd">
            <table>
              <tr><td class="k">${isRtl ? "المرجع" : "Reference"}</td><td>${escapeHtml(r.reservationNumber)}</td></tr>
              <tr><td class="k">${isRtl ? "الحالة" : "Status"}</td><td>${escapeHtml(r.status.toUpperCase())}</td></tr>
              <tr><td class="k">${isRtl ? "تاريخ الحجز" : "Booked on"}</td><td dir="ltr">${escapeHtml(String(r.createdAt || "").slice(0, 16).replace("T", " "))}</td></tr>
              <tr><td class="k">${isRtl ? "المصدر" : "Source"}</td><td><span class="source-pill">${escapeHtml(sourceLabel)}</span></td></tr>
              ${r.externalBookingRef ? `<tr><td class="k">${isRtl ? "المرجع الخارجي" : "External ref"}</td><td>${escapeHtml(r.externalBookingRef)}</td></tr>` : ""}
            </table>
          </div>
        </div>

        <div class="card" style="margin-bottom:0">
          <div class="card-hd">${isRtl ? "بيانات المورّد" : "Supplier contact"}</div>
          <div class="card-bd">
            <table>
              <tr><td class="k">${isRtl ? "الشركة" : "Company"}</td><td>${escapeHtml(supplierCompanyName)}</td></tr>
              <tr><td class="k">${isRtl ? "البريد" : "Email"}</td><td dir="ltr">${escapeHtml(supplierEmail)}</td></tr>
              <tr><td class="k">${isRtl ? "الهاتف" : "Phone"}</td><td dir="ltr">${escapeHtml(supplierPhone)}</td></tr>
              <tr><td class="k">${isRtl ? "العنوان" : "Address"}</td><td>${escapeHtml(supplierAddress)}</td></tr>
            </table>
          </div>
        </div>
      </div>

      ${r.notes ? `
      <div class="card">
        <div class="card-hd">${isRtl ? "ملاحظات الحجز" : "Booking notes"}</div>
        <div class="card-bd" style="color:#374151;">${escapeHtml(r.notes)}</div>
      </div>` : ""}

      <div class="card">
        <div class="card-hd">${isRtl ? "التسعير" : "Pricing"}</div>
        <div class="card-bd">
          <table>${pricingRowsHtml}</table>
        </div>
      </div>
    </div>

    <div class="footer">
      <span>${escapeHtml(mainCompanyName)} ${company?.email ? `· ${escapeHtml(company.email)}` : ""}</span>
      <span>${isRtl ? "صفحة 2 من 2" : "Page 2 of 2"}</span>
    </div>
  </div>
  <script>window.onload = () => window.print();</script>
</body>
</html>`;

    const w = window.open("", "_blank", "width=880,height=980");
    if (!w) return;
    w.document.open();
    w.document.write(html);
    w.document.close();
  }

  return (
    <StudioModal
      isOpen={Boolean(reservation)}
      onClose={onClose}
      title={isRtl ? `فاتورة وتفاصيل الحجز ${r.reservationNumber}` : `Booking Invoice ${r.reservationNumber}`}
      subtitle={sourceLabel}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4 text-xs" dir={isRtl ? "rtl" : "ltr"}>
        {/* Branded Reference Banner */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-3.5 text-white"
          style={{ backgroundColor: palette.base }}
        >
          <div>
            <div className="text-[10px] uppercase tracking-wider opacity-85">
              {isRtl ? "رقم الحجز" : "BOOKING REFERENCE"}
            </div>
            <div className="text-lg font-black tracking-tight">{r.reservationNumber}</div>
          </div>
          <div className="flex items-center gap-3">
            {isWebsiteSource && (
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10.5px] font-bold">
                {isRtl ? "حجز من الموقع" : "Website Booking"}
              </span>
            )}
            <div className="text-end">
              <div className="text-[10px] uppercase tracking-wider opacity-85">
                {isViewerLocalPartner ? (isRtl ? "صافي المورّد" : "Net Payout") : (isRtl ? "الإجمالي النهائي" : "Grand Total")}
              </div>
              <div className="text-lg font-black" dir="ltr">
                {fmtMoney(currency, isViewerLocalPartner ? supplierNetTotal : retailGrandTotal)}
              </div>
            </div>
          </div>
        </div>

        {/* Vehicle & Rental Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[180px_1fr]">
          <div
            className="flex items-center justify-center rounded-xl border p-3 min-h-[120px]"
            style={{ backgroundColor: palette.soft, borderColor: palette.border }}
          >
            {vehicleImageUrl ? (
              <img src={vehicleImageUrl} alt={r.variantTitle || "Vehicle"} className="max-h-28 w-full object-contain" />
            ) : (
              <RevixIcon name="car-front" size={40} className="text-revix-primary/40" />
            )}
          </div>
          <div className="rounded-xl border border-revix-border overflow-hidden">
            <div className="px-3.5 py-2 font-bold text-revix-primary" style={{ backgroundColor: palette.tint }}>
              {isRtl ? "بيانات السيارة" : "Vehicle"}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 p-3.5">
              <div><span className="text-revix-secondary block text-[10.5px]">{isRtl ? "السيارة" : "Vehicle"}</span><strong className="text-revix-dark">{r.variantTitle || "—"}</strong></div>
              <div><span className="text-revix-secondary block text-[10.5px]">{isRtl ? "المورّد" : "Supplier"}</span><strong className="text-revix-dark">{supplierCompanyName}</strong></div>
              <div><span className="text-revix-secondary block text-[10.5px]">{isRtl ? "الفرع" : "Branch"}</span><strong className="text-revix-dark">{r.branchName || "—"}</strong></div>
              <div><span className="text-revix-secondary block text-[10.5px]">{isRtl ? "المدة" : "Duration"}</span><strong className="text-revix-dark">{r.totalDays} {isRtl ? "أيام" : "days"}</strong></div>
              <div><span className="text-revix-secondary block text-[10.5px]">{isRtl ? "الاستلام" : "Pick-up"}</span><strong className="text-revix-dark" dir="ltr">{formatDate(r.pickupDate)} {r.pickupTime || "10:00"}</strong></div>
              <div><span className="text-revix-secondary block text-[10.5px]">{isRtl ? "الإرجاع" : "Drop-off"}</span><strong className="text-revix-dark" dir="ltr">{formatDate(r.returnDate)} {r.returnTime || "10:00"}</strong></div>
            </div>
          </div>
        </div>

        {/* Driver & Source Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-revix-border overflow-hidden">
            <div className="px-3.5 py-2 font-bold text-revix-primary" style={{ backgroundColor: palette.tint }}>
              {isRtl ? "بيانات السائق" : "Driver"}
            </div>
            <div className="space-y-1.5 p-3.5">
              <div className="flex justify-between gap-2"><span className="text-revix-secondary">{isRtl ? "الاسم" : "Name"}</span><strong className="text-revix-dark">{r.customerName || "—"}</strong></div>
              <div className="flex justify-between gap-2"><span className="text-revix-secondary">{isRtl ? "الهاتف" : "Phone"}</span><strong className="text-revix-dark" dir="ltr">{r.customerPhone || "—"}</strong></div>
              {customerEmail && <div className="flex justify-between gap-2"><span className="text-revix-secondary">{isRtl ? "البريد" : "Email"}</span><strong className="text-revix-dark truncate" dir="ltr">{customerEmail}</strong></div>}
              {customerCountry && <div className="flex justify-between gap-2"><span className="text-revix-secondary">{isRtl ? "الدولة" : "Country"}</span><strong className="text-revix-dark">{customerCountry}</strong></div>}
              {flightNumber && <div className="flex justify-between gap-2"><span className="text-revix-secondary">{isRtl ? "رقم الرحلة" : "Flight"}</span><strong className="text-revix-dark">{flightNumber}</strong></div>}
            </div>
          </div>

          <div className="rounded-xl border border-revix-border overflow-hidden">
            <div className="px-3.5 py-2 font-bold text-revix-primary" style={{ backgroundColor: palette.tint }}>
              {isRtl ? "مصدر الحجز والتواصل" : "Source & Contact"}
            </div>
            <div className="space-y-1.5 p-3.5">
              <div className="flex justify-between gap-2"><span className="text-revix-secondary">{isRtl ? "المصدر" : "Source"}</span><strong className="text-revix-primary">{sourceLabel}</strong></div>
              {r.externalBookingRef && <div className="flex justify-between gap-2"><span className="text-revix-secondary">{isRtl ? "المرجع الخارجي" : "External Ref"}</span><strong className="font-mono text-revix-dark">{r.externalBookingRef}</strong></div>}
              <div className="flex justify-between gap-2"><span className="text-revix-secondary">{isRtl ? "الشركة الأم" : "Main Company"}</span><strong className="text-revix-dark">{mainCompanyName}</strong></div>
              <div className="flex justify-between gap-2"><span className="text-revix-secondary">{isRtl ? "المورّد" : "Supplier"}</span><strong className="text-revix-dark">{supplierCompanyName}</strong></div>
            </div>
          </div>
        </div>

        {/* Pricing (strictly scoped!) */}
        <div className="rounded-xl border border-revix-border overflow-hidden">
          <div className="px-3.5 py-2 font-bold text-revix-primary" style={{ backgroundColor: palette.tint }}>
            {isRtl ? "التسعير" : "Pricing"}
          </div>
          <div className="space-y-1.5 p-3.5">
            {isViewerLocalPartner ? (
              <div className="flex justify-between text-sm font-extrabold" style={{ color: palette.base }}>
                <span>{isRtl ? "صافي مستحق الشركة المحلية (بدون هامش الشركة الأم)" : "Supplier net total (parent markup excluded)"}</span>
                <span dir="ltr">{fmtMoney(currency, supplierNetTotal)}</span>
              </div>
            ) : (
              <>
                <div className="flex justify-between"><span className="text-revix-secondary">{isRtl ? "تكلفة المورّد الأساسية" : "Rental supplier cost"}</span><span className="font-semibold" dir="ltr">{fmtMoney(currency, supplierNetTotal)}</span></div>
                {profitMarginAmount > 0 && (
                  <div className="flex justify-between font-semibold text-revix-primary">
                    <span>{isRtl ? `هامش ربح الشركة الأم (${profitMarginValue}%)` : `Main company markup (${profitMarginValue}%)`}</span>
                    <span dir="ltr">+{fmtMoney(currency, profitMarginAmount)}</span>
                  </div>
                )}
                {selectedExtras.map((ex, i) => (
                  <div key={`${ex.id || i}`} className="flex justify-between">
                    <span className="text-revix-secondary">+ {isRtl ? (ex.nameAr || ex.nameEn) : (ex.nameEn || ex.nameAr)} × {ex.quantity || 1}</span>
                    <span className="font-semibold" dir="ltr">{fmtMoney(currency, Number(ex.lineTotal ?? 0))}</span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-revix-border pt-2 text-sm font-extrabold" style={{ color: palette.base }}>
                  <span>{isRtl ? "الإجمالي النهائي" : "Grand total"}</span>
                  <span dir="ltr">{fmtMoney(currency, retailGrandTotal)}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-revix-border pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {isViewerLocalPartner ? (
              <Button type="button" variant="secondary" onClick={() => handlePrintInvoice("local_partner")}>
                <span className="inline-flex items-center gap-1.5">
                  <RevixIcon name="file-text" size={14} />
                  {isRtl ? "طباعة إيصال الشركة المحلية" : "Print Supplier Invoice"}
                </span>
              </Button>
            ) : (
              <>
                <Button type="button" variant="secondary" onClick={() => handlePrintInvoice("customer")}>
                  <span className="inline-flex items-center gap-1.5">
                    <RevixIcon name="file-text" size={14} />
                    {isRtl ? "فاتورة العميل" : "Customer Invoice"}
                  </span>
                </Button>
                <Button type="button" variant="secondary" onClick={() => handlePrintInvoice("company")}>
                  <span className="inline-flex items-center gap-1.5">
                    <RevixIcon name="file-text" size={14} />
                    {isRtl ? "فاتورة الشركة الأم" : "Company Invoice"}
                  </span>
                </Button>
                {isLocalPartnerBooking && (
                  <Button type="button" variant="secondary" onClick={() => handlePrintInvoice("local_partner")}>
                    <span className="inline-flex items-center gap-1.5">
                      <RevixIcon name="file-text" size={14} />
                      {isRtl ? "نسخة الشركة المحلية" : "Supplier Copy"}
                    </span>
                  </Button>
                )}
              </>
            )}
          </div>
          {(r.status === "confirmed" || r.status === "pending") && (
            <Link
              href={rentalContractNewHref({ reservationId: r.id })}
              onClick={onClose}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-revix-primary px-4 text-xs font-bold text-white hover:bg-revix-primary-hover"
            >
              {isRtl ? "تحويل لعقد" : "Convert to Contract"}
            </Link>
          )}
        </div>
      </div>
    </StudioModal>
  );
}
