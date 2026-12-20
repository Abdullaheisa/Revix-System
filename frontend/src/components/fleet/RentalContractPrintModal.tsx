"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  useSignRentalContractMutation,
  type RentalContractDto,
} from "@/store/api/fleetApi";
import { useUpdateMySignatureMutation } from "@/store/api/authApi";
import {
  useGetWorkspaceContextQuery,
  type CompanyDto,
} from "@/store/api/workspaceApi";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { SignaturePadModal } from "@/components/shared/SignaturePadModal";
import { Alert } from "@/components/ui/Alert";
import { getApiErrorMessage } from "@/lib/api/errors";
import { printHtmlDocument } from "@/lib/print/printHtmlContainer";
import {
  DEFAULT_CONTRACT_TERMS_AR,
  DEFAULT_CONTRACT_TERMS_EN,
} from "@/lib/constants/contractTerms";

type ContractLang = "ar" | "en";

interface RentalContractPrintModalProps {
  contract: RentalContractDto | null;
  isRtl: boolean;
  onClose: () => void;
  onSigned?: (updated: RentalContractDto) => void;
  autoPrint?: boolean;
}

function splitClauses(
  raw: string | null | undefined,
  fallback: string,
): string[] {
  const source = raw?.trim() ? raw : fallback;
  return source
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function formatTime(isoDateOrTimestamp: string | undefined): string {
  if (!isoDateOrTimestamp) return "—";
  const d = new Date(isoDateOrTimestamp);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

function CompanyPrintHeader({
  company,
  contract,
  lang,
}: {
  company: CompanyDto | null;
  contract: RentalContractDto;
  lang: ContractLang;
}) {
  const isAr = lang === "ar";
  const localLogo = company?.logoUrl || contract.companyLogoUrl || null;
  const localName =
    company?.legalName ||
    company?.name ||
    contract.companyName ||
    (isAr ? "شركة تأجير سيارات" : "Revix Car Rental");
  const localAlt = company?.name || contract.companyName || "Revix Car Rental";
  const parentLogo = contract.parentCompanyLogoUrl || null;
  const parentName = contract.parentCompanyName || (isAr ? "الشركة الأم" : "Parent Company");
  const accent = company?.brandColor || "#14532D";

  return (
    <div
      className="flex items-center justify-between gap-4 border-b-2 pb-2.5"
      style={{ borderColor: accent }}
      dir={isAr ? "rtl" : "ltr"}
    >
      {/* Local / Operating Company Logo */}
      <div className="flex shrink-0 items-center gap-2.5">
        {localLogo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={localLogo}
            alt={localAlt}
            className="h-14 w-auto max-w-[140px] object-contain"
          />
        ) : (
          <div
            className="flex h-12 w-12 items-center justify-center rounded-lg text-lg font-black text-white"
            style={{ backgroundColor: accent }}
          >
            {localAlt.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>

      {/* Company Name & Contact Info */}
      <div
        className={`min-w-0 flex-1 leading-tight ${
          parentLogo ? "text-center" : "text-end"
        }`}
      >
        <div className="text-base font-extrabold text-slate-900">
          {localName}
        </div>
        {company?.name && company.name !== localName && (
          <div className="text-xs font-bold text-slate-700">{company.name}</div>
        )}
        <div
          className={`mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-slate-600 ${
            parentLogo ? "justify-center" : "justify-end"
          }`}
          dir="ltr"
        >
          {company?.phone && <span>Tel: {company.phone}</span>}
          {company?.email && <span>{company.email}</span>}
        </div>
      </div>

      {/* Parent Company Logo (only shown for local partner companies) */}
      {parentLogo && (
        <div className="flex shrink-0 flex-col items-center gap-0.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={parentLogo}
            alt={parentName}
            className="h-12 w-auto max-w-[130px] object-contain"
          />
          <span className="text-[8.5px] font-semibold text-slate-500">
            {parentName}
          </span>
        </div>
      )}
    </div>
  );
}

function CompanyPrintFooter({
  company,
  contract,
  lang,
}: {
  company: CompanyDto | null;
  contract: RentalContractDto;
  lang: ContractLang;
}) {
  const isAr = lang === "ar";
  const accent = company?.brandColor || "#14532D";
  const addressLine = [company?.address, company?.city, company?.postalCode]
    .filter(Boolean)
    .join(" — ");

  return (
    <div
      className="revix-print-footer mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t pt-1.5 text-[10px] text-slate-600"
      style={{ borderColor: accent }}
      dir={isAr ? "rtl" : "ltr"}
    >
      <div dir="ltr" className="font-mono font-semibold text-slate-800">
        {company?.phone ? `Tel: ${company.phone}` : ""}
        {company?.phone && company?.email ? "  |  " : ""}
        {company?.email || ""}
      </div>
      <div className="text-end">
        {addressLine || company?.name || contract.companyName || ""}
      </div>
    </div>
  );
}

function SignatureBox({
  label,
  lang,
  signatureDataUrl,
  subLabel,
  onClick,
}: {
  label: string;
  lang: ContractLang;
  signatureDataUrl?: string | null;
  subLabel?: string | null;
  onClick?: () => void;
}) {
  const isAr = lang === "ar";
  return (
    <div
      onClick={onClick}
      className={`brand-box flex min-h-[68px] flex-col justify-between rounded-lg border bg-white p-1.5 ${
        onClick ? "cursor-pointer transition-opacity hover:opacity-90" : ""
      }`}
    >
      <div className="border-b border-slate-200 pb-1 text-center text-[10px] font-bold text-slate-700">
        {label}
      </div>
      <div className="flex flex-1 items-center justify-center py-1">
        {signatureDataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={signatureDataUrl}
            alt={label}
            className="max-h-11 max-w-full object-contain"
          />
        ) : (
          <span className="text-[10px] text-slate-400">
            {onClick ? (isAr ? "اضغط للتوقيع" : "Click to sign") : ""}
          </span>
        )}
      </div>
      {subLabel && (
        <div className="truncate text-center text-[9px] font-medium text-slate-500">
          {subLabel}
        </div>
      )}
    </div>
  );
}

function ContractRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value?: string | number | null;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-dotted border-slate-300 py-[3px] text-[10px]">
      <span className="shrink-0 font-semibold text-slate-600">{label}</span>
      <span
        className={`truncate font-semibold text-slate-900 ${
          mono ? "font-mono" : ""
        }`}
        dir={mono ? "ltr" : undefined}
      >
        {value !== undefined &&
        value !== null &&
        String(value).trim() !== ""
          ? value
          : "—"}
      </span>
    </div>
  );
}

export function RentalContractPrintModal({
  contract,
  isRtl,
  onClose,
  onSigned,
  autoPrint = false,
}: RentalContractPrintModalProps) {
  const autoPrintedIdRef = useRef<string | null>(null);
  const { data: ctx } = useGetWorkspaceContextQuery();
  const [signContract, { isLoading: isSigning }] =
    useSignRentalContractMutation();
  const [updateMySignature, { isLoading: isSavingEmpSig }] =
    useUpdateMySignatureMutation();
  const [signTarget, setSignTarget] = useState<"employee" | "customer" | null>(
    null,
  );
  const [savedEmployeeSig, setSavedEmployeeSig] = useState<string | null>(null);
  const [savedCustomerSig, setSavedCustomerSig] = useState<string | null>(null);
  const [signError, setSignError] = useState<string | null>(null);
  const [selectedLang, setSelectedLang] = useState<ContractLang | null>(null);

  const company = ctx?.data?.company ?? null;
  const currentUser = ctx?.data?.user ?? null;

  const contractLang: ContractLang =
    selectedLang ?? company?.contractLanguage ?? (isRtl ? "ar" : "en");
  const isAr = contractLang === "ar";
  const dir = isAr ? "rtl" : "ltr";

  const terms = useMemo(
    () =>
      isAr
        ? splitClauses(company?.contractTermsAr, DEFAULT_CONTRACT_TERMS_AR)
        : splitClauses(company?.contractTermsEn, DEFAULT_CONTRACT_TERMS_EN),
    [isAr, company?.contractTermsAr, company?.contractTermsEn],
  );

  const canCurrentUserSignAsEmployee =
    !contract?.createdByUserId || contract.createdByUserId === currentUser?.id;
  const lessorSignatureUrl =
    savedEmployeeSig ||
    contract?.createdByUserSignatureDataUrl ||
    (canCurrentUserSignAsEmployee ? currentUser?.signatureDataUrl : null) ||
    null;

  const lesseeSignatureUrl =
    savedCustomerSig || contract?.customerSignatureDataUrl || null;
  const canPromptEmployeeSign =
    !lessorSignatureUrl && canCurrentUserSignAsEmployee;

  useEffect(() => {
    if (!autoPrint || !contract) {
      autoPrintedIdRef.current = null;
      return;
    }
    if (autoPrintedIdRef.current === contract.id) return;
    autoPrintedIdRef.current = contract.id;

    const timer = setTimeout(() => {
      if (canPromptEmployeeSign) {
        setSignTarget("employee");
        return;
      }
      triggerIframePrint();
      setTimeout(() => onClose(), 500);
    }, 100);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPrint, contract?.id]);

  if (!contract) return null;

  const currency = contract.currencyCode || company?.baseCurrency || "EGP";
  const accent = company?.brandColor || "#14532D";
  const contractTime = formatTime(contract.createdAt);
  const companyDisplayName =
    company?.legalName ||
    company?.name ||
    contract.companyName ||
    (isAr ? "الشركة المؤجرة" : "Lessor");

  const dailyKmLabel =
    contract.vehicleDailyKmLimit && contract.vehicleDailyKmLimit > 0
      ? String(contract.vehicleDailyKmLimit)
      : isAr
        ? "غير محدود"
        : "Unlimited";
  const extraKmLabel =
    contract.vehicleExtraKmRate && contract.vehicleExtraKmRate > 0
      ? `${contract.vehicleExtraKmRate} ${currency}`
      : "—";

  const hasSponsor = Boolean(
    contract.sponsorName ||
      contract.sponsorNationalId ||
      contract.sponsorPhone,
  );
  const hasSecondDriver = Boolean(
    contract.secondDriverName ||
      contract.secondDriverLicenseNo ||
      contract.secondDriverNationalId,
  );

  async function handleSaveSignature(dataUrl: string) {
    if (!contract) return;
    setSignError(null);
    try {
      if (signTarget === "employee") {
        await updateMySignature({ signatureDataUrl: dataUrl }).unwrap();
        setSavedEmployeeSig(dataUrl);
        setSignTarget(null);
        if (autoPrint) {
          setTimeout(() => {
            triggerIframePrint();
            setTimeout(() => onClose(), 400);
          }, 80);
        }
        return;
      }
      const res = await signContract({
        id: contract.id,
        signatureDataUrl: dataUrl,
      }).unwrap();
      setSavedCustomerSig(dataUrl);
      setSignTarget(null);
      onSigned?.(res.data);
    } catch (err) {
      setSignError(
        getApiErrorMessage(err) ||
          (isRtl ? "تعذر حفظ التوقيع." : "Failed to save signature."),
      );
    }
  }

  function triggerIframePrint() {
    const container = document.getElementById("revix-printable-contract");
    if (!container) return;

    const contractLabel = isAr ? "عقد إيجار" : "Rental Contract";
    const safeNumber = (contract?.contractNumber || "Contract")
      .replace(/[\\/:*?"<>|]+/g, "-")
      .trim();
    const safeCustomer = (contract?.customerName || "")
      .replace(/[\\/:*?"<>|]+/g, "-")
      .trim();
    const pdfTitle = [contractLabel, safeNumber, safeCustomer]
      .filter(Boolean)
      .join(" - ");

    printHtmlDocument({
      bodyHtml: `<div class="revix-print-root" dir="${dir}">${container.innerHTML}</div>`,
      title: pdfTitle,
      extraCss: `
        .revix-print-root {
          --brand: ${accent};
          --brand-soft: color-mix(in srgb, ${accent} 10%, white);
          --brand-border: color-mix(in srgb, ${accent} 35%, white);
          padding: 0 !important;
          margin: 0 !important;
          direction: ${dir};
        }
        .revix-print-page {
          box-sizing: border-box !important;
          display: flex !important;
          flex-direction: column !important;
          height: 296mm !important;
          max-height: 296mm !important;
          overflow: hidden !important;
          break-after: page;
          page-break-after: always;
          break-inside: avoid;
          page-break-inside: avoid;
          border: none !important;
          box-shadow: none !important;
          margin: 0 auto !important;
          padding: 4.5mm 8mm !important;
          max-width: 100% !important;
          width: 100% !important;
        }
        .revix-print-footer {
          margin-top: auto !important;
        }
        .revix-print-page:last-child {
          break-after: auto;
          page-break-after: auto;
        }
        .revix-clause-item, .revix-sig-row {
          break-inside: avoid;
          page-break-inside: avoid;
        }
        .no-print { display: none !important; }
      `,
    });
  }

  function handlePrintContract() {
    if (canPromptEmployeeSign) {
      setSignError(
        isRtl
          ? "يجب إضافة توقيع الموظف المسئول أولاً قبل الطباعة."
          : "Employee signature is required before printing.",
      );
      setSignTarget("employee");
      return;
    }
    triggerIframePrint();
  }

  return (
    <div
      className={
        autoPrint
          ? "pointer-events-none fixed -left-[99999px] top-0 opacity-0"
          : "fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]"
      }
      dir={isRtl ? "rtl" : "ltr"}
    >
      <style>{`
        .revix-print-root {
          --brand: ${accent};
          --brand-soft: color-mix(in srgb, ${accent} 10%, white);
          --brand-border: color-mix(in srgb, ${accent} 35%, white);
        }
        .brand-box { border-color: var(--brand-border) !important; }
        .brand-head { background-color: var(--brand-soft) !important; border-color: var(--brand-border) !important; }
        .brand-text { color: var(--brand) !important; }
        .brand-bg { background-color: var(--brand) !important; }
      `}</style>

      <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-revix-border bg-slate-100 shadow-2xl print:max-h-none print:rounded-none print:border-0 print:bg-white print:shadow-none">
        {/* Toolbar */}
        <div
          className="no-print flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-revix-border bg-white px-5 py-3"
          dir={isRtl ? "rtl" : "ltr"}
        >
          <div className="flex items-center gap-2.5">
            <span className="rounded-md bg-revix-primary px-2.5 py-1 font-mono text-xs font-bold text-white">
              {contract.contractNumber}
            </span>
            <h3 className="text-sm font-bold text-revix-dark">
              {isRtl
                ? "معاينة وطباعة عقد الإيجار (٣ صفحات)"
                : "Rental Contract Preview & Print (3 Pages)"}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Contract Language Switcher */}
            <div
              className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px]"
              role="group"
              aria-label={isRtl ? "لغة العقد" : "Contract language"}
            >
              <button
                type="button"
                onClick={() => setSelectedLang("ar")}
                className={`cursor-pointer rounded-md px-2.5 py-1 font-bold transition-colors ${
                  contractLang === "ar"
                    ? "bg-white text-revix-primary shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                عربي
              </button>
              <button
                type="button"
                onClick={() => setSelectedLang("en")}
                className={`cursor-pointer rounded-md px-2.5 py-1 font-bold transition-colors ${
                  contractLang === "en"
                    ? "bg-white text-revix-primary shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                English
              </button>
            </div>

            {canPromptEmployeeSign && (
              <button
                type="button"
                onClick={() => setSignTarget("employee")}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-50 px-3 text-xs font-bold text-rose-800 hover:bg-rose-100"
              >
                <RevixIcon name="check" size={13} />
                <span>
                  {isRtl ? "توقيع الموظف (مطلوب)" : "Employee Sign (Required)"}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={handlePrintContract}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-revix-primary px-3.5 text-xs font-semibold text-white hover:bg-revix-primary-hover"
            >
              <RevixIcon name="file-text" size={13} />
              <span>{isRtl ? "طباعة العقد" : "Print Contract"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg p-1.5 text-revix-secondary hover:bg-slate-100"
              aria-label={isRtl ? "إغلاق" : "Close"}
            >
              <RevixIcon name="x" size={16} />
            </button>
          </div>
        </div>

        {/* Printable 3-Page Sheets */}
        <div
          id="revix-printable-contract"
          dir={dir}
          className="revix-print-root min-h-0 flex-1 space-y-6 overflow-y-auto p-5"
        >
          {signError && (
            <div className="no-print" dir={isRtl ? "rtl" : "ltr"}>
              <Alert variant="error" message={signError} />
            </div>
          )}

          {/* ================= PAGE 1: CAR RENTAL CONTRACT ================= */}
          <div className="revix-print-page mx-auto w-full max-w-[820px] space-y-2.5 rounded-xl border border-slate-300 bg-white p-5 text-slate-900 shadow-sm">
            <CompanyPrintHeader
              company={company}
              contract={contract}
              lang={contractLang}
            />

            {/* Top Strip: Title + 5 Date/Rate Boxes */}
            <div className="grid grid-cols-12 items-stretch gap-2">
              <div className="brand-head brand-box col-span-4 flex flex-col items-center justify-center rounded-lg border-2 px-2 py-2 text-center">
                <div className="text-sm font-extrabold text-slate-900">
                  {isAr ? "عقد تأجير سيارة" : "Car Rental Contract"}
                </div>
                <div className="brand-text mt-1 font-mono text-xs font-bold">
                  {contract.contractNumber}
                </div>
              </div>
              <div className="col-span-8 grid grid-cols-5 gap-1.5">
                {[
                  {
                    label: isAr ? "تاريخ العقد" : "Contract Date",
                    val: contract.startDate,
                  },
                  {
                    label: isAr ? "وقت العقد" : "Time",
                    val: contractTime,
                  },
                  {
                    label: isAr ? "عدد الأيام" : "Days",
                    val: contract.totalDays,
                  },
                  {
                    label: isAr ? "إيجار اليوم" : "Daily Rate",
                    val: `${Number(contract.dailyRate || 0).toLocaleString()} ${currency}`,
                  },
                  {
                    label: isAr ? "تاريخ الانتهاء" : "End Date",
                    val: contract.endDate,
                  },
                ].map((box) => (
                  <div
                    key={box.label}
                    className="brand-box flex flex-col justify-between rounded-lg border bg-white p-1.5 text-center"
                  >
                    <div className="text-[9.5px] leading-tight font-bold text-slate-700">
                      {box.label}
                    </div>
                    <div
                      className="mt-1 font-mono text-[10.5px] font-bold text-slate-900"
                      dir="ltr"
                    >
                      {box.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Main 2 Columns */}
            <div className="grid grid-cols-12 gap-3">
              {/* Primary Column: Lessee Details, Car Details, Declaration */}
              <div className="col-span-7 space-y-2">
                <div className="brand-box overflow-hidden rounded-lg border">
                  <div className="brand-head border-b px-3 py-1 text-[10.5px] font-bold text-slate-800">
                    {isAr ? "بيانات المستأجر" : "Lessee Details"}
                  </div>
                  <div className="space-y-0.5 px-3 py-1.5">
                    <ContractRow
                      label={isAr ? "كود العميل" : "Customer ID"}
                      value={contract.customerCode}
                      mono
                    />
                    <ContractRow
                      label={isAr ? "اسم المستأجر" : "Lessee Name"}
                      value={contract.customerName}
                    />
                    <ContractRow
                      label={isAr ? "الجنسية" : "Nationality"}
                      value={contract.customerNationality}
                    />
                    <ContractRow
                      label={isAr ? "رقم الرخصة" : "License No."}
                      value={contract.customerDriverLicenseNo}
                      mono
                    />
                    <ContractRow
                      label={isAr ? "انتهاء الرخصة" : "License Expiry"}
                      value={contract.customerLicenseExpiry}
                      mono
                    />
                    <ContractRow
                      label={isAr ? "الرقم المدني / الهوية" : "ID / Passport No."}
                      value={contract.customerNationalId}
                      mono
                    />
                    <ContractRow
                      label={isAr ? "انتهاء الهوية" : "ID Expiry"}
                      value={contract.customerNationalIdExpiry}
                      mono
                    />
                    <ContractRow
                      label={isAr ? "عنوان السكن" : "Home Address"}
                      value={contract.customerAddress}
                    />
                    <ContractRow
                      label={isAr ? "رقم الهاتف" : "Phone"}
                      value={contract.customerPhone}
                      mono
                    />
                    <ContractRow
                      label={isAr ? "عنوان العمل" : "Work Address"}
                      value={contract.customerWorkAddress}
                    />
                    <ContractRow
                      label={isAr ? "هاتف بديل" : "Secondary Phone"}
                      value={contract.customerSecondaryPhone}
                      mono
                    />
                  </div>
                </div>

                <div className="brand-box overflow-hidden rounded-lg border">
                  <div className="brand-head border-b px-3 py-1 text-[10.5px] font-bold text-slate-800">
                    {isAr ? "بيانات السيارة" : "Vehicle Details"}
                  </div>
                  <div className="space-y-0.5 px-3 py-1.5">
                    <ContractRow
                      label={isAr ? "رقم الأصل" : "Asset ID"}
                      value={contract.vehicleAssetCode}
                      mono
                    />
                    <ContractRow
                      label={isAr ? "رقم اللوحة" : "Plate Number"}
                      value={contract.vehiclePlate}
                      mono
                    />
                    <ContractRow
                      label={isAr ? "الماركة" : "Make"}
                      value={contract.vehicleMake}
                    />
                    <ContractRow
                      label={isAr ? "الموديل" : "Model"}
                      value={
                        contract.vehicleModel
                          ? `${contract.vehicleModel}${contract.vehicleModelYear ? ` ${contract.vehicleModelYear}` : ""}`
                          : contract.vehicleName
                      }
                    />
                    <ContractRow
                      label={isAr ? "الفئة" : "Category"}
                      value={contract.vehicleCategory}
                    />
                    <ContractRow
                      label={isAr ? "اللون" : "Color"}
                      value={contract.vehicleColor}
                    />
                    <ContractRow
                      label={isAr ? "شركة التأمين" : "Insured With"}
                      value={contract.vehicleInsuranceCompany}
                    />
                    <ContractRow
                      label={isAr ? "نهاية التأمين" : "Insurance Expiry"}
                      value={contract.vehicleInsuranceExpiry}
                      mono
                    />
                    <ContractRow
                      label={isAr ? "عداد السيارة عند التسليم" : "Odometer Out"}
                      value={`${Number(contract.pickupOdometer || 0).toLocaleString()} ${isAr ? "كم" : "km"}`}
                      mono
                    />
                  </div>
                </div>

                <div className="brand-head brand-box space-y-1.5 rounded-lg border p-2.5 text-[10px] leading-relaxed">
                  {isAr ? (
                    <div className="font-semibold text-slate-800">
                      أقر أنا الموقع أدناه (المستأجر) بأنني استأجرت السيارة
                      المبين بياناتها أعلاه وقمت بمعاينتها معاينة وافية نافية
                      للجهالة وهي بحالة سليمة من السادة /{" "}
                      <span className="font-bold">{companyDisplayName}</span>{" "}
                      (المؤجر) وأتعهد بالمحافظة عليها وإعادتها إلى المؤجر
                      بحالتها سليمة حال انتهاء الفترة الزمنية المتفق عليها
                      بالعقد وألتزم بالشروط المتفق عليها.
                    </div>
                  ) : (
                    <div className="font-medium text-slate-800">
                      I, the undersigned (Lessee), acknowledge renting the
                      vehicle described above from{" "}
                      <span className="font-bold">{companyDisplayName}</span>{" "}
                      (Lessor) in good inspected condition and undertake to keep
                      it safe, return it upon expiry of the agreed rental
                      period, and abide by all terms and conditions of this
                      agreement.
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-300/70 pt-1.5 text-[9.5px] font-semibold text-slate-800">
                    <span>
                      {isAr ? "الحد اليومي:" : "Daily KM:"}{" "}
                      <span className="font-mono font-bold">
                        {dailyKmLabel}
                      </span>{" "}
                      | {isAr ? "كم إضافي:" : "Extra KM:"}{" "}
                      <span className="font-mono font-bold">
                        {extraKmLabel}
                      </span>
                    </span>
                    <span>
                      {isAr ? "الإجمالي:" : "Total:"}{" "}
                      <span className="font-mono font-bold">
                        {Number(contract.totalAmount || 0).toLocaleString()}{" "}
                        {currency}
                      </span>{" "}
                      | {isAr ? "التأمين:" : "Deposit:"}{" "}
                      <span className="font-mono font-bold">
                        {Number(contract.depositAmount || 0).toLocaleString()}{" "}
                        {currency}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Secondary Column: Renewals, Second Driver, Sponsor, Return */}
              <div className="col-span-5 space-y-2.5">
                <div className="brand-box overflow-hidden rounded-lg border">
                  <div className="brand-head border-b px-2.5 py-1 text-[10.5px] font-bold text-slate-800">
                    {isAr ? "تجديد العقد" : "Contract Renewals"}
                  </div>
                  <div className="brand-box grid grid-cols-2 divide-x border-b text-[10px] font-semibold text-slate-700 rtl:divide-x-reverse">
                    <div className="px-2 py-1 text-center">
                      {isAr ? "من تاريخ" : "From Date"}
                    </div>
                    <div className="px-2 py-1 text-center">
                      {isAr ? "إلى تاريخ" : "To Date"}
                    </div>
                  </div>
                  <div className="grid h-20 grid-cols-2 divide-x divide-slate-200 rtl:divide-x-reverse">
                    <div />
                    <div />
                  </div>
                </div>

                {hasSecondDriver && (
                  <div className="brand-box overflow-hidden rounded-lg border">
                    <div className="brand-head border-b px-2.5 py-1 text-[10.5px] font-bold text-slate-800">
                      {isAr ? "بيانات السائق الثاني" : "Second Driver Details"}
                    </div>
                    <div className="space-y-1 px-2.5 py-1.5">
                      <ContractRow
                        label={isAr ? "اسم السائق" : "Driver Name"}
                        value={contract.secondDriverName}
                      />
                      <ContractRow
                        label={isAr ? "رقم الرخصة" : "License No."}
                        value={contract.secondDriverLicenseNo}
                        mono
                      />
                      <ContractRow
                        label={isAr ? "انتهاء الرخصة" : "License Expiry"}
                        value={contract.secondDriverLicenseExpiry}
                        mono
                      />
                      <ContractRow
                        label={isAr ? "رقم الهوية" : "ID No."}
                        value={contract.secondDriverNationalId}
                        mono
                      />
                      <ContractRow
                        label={isAr ? "انتهاء الهوية" : "ID Expiry"}
                        value={contract.secondDriverNationalIdExpiry}
                        mono
                      />
                    </div>
                  </div>
                )}

                {hasSponsor && (
                  <div className="brand-box overflow-hidden rounded-lg border">
                    <div className="brand-head border-b px-2.5 py-1 text-[10.5px] font-bold text-slate-800">
                      {isAr ? "بيانات الكفيل" : "Sponsor Details"}
                    </div>
                    <div className="space-y-1 px-2.5 py-1.5">
                      <ContractRow
                        label={isAr ? "رقم الهوية" : "ID No."}
                        value={contract.sponsorNationalId}
                        mono
                      />
                      <ContractRow
                        label={isAr ? "الاسم" : "Name"}
                        value={contract.sponsorName}
                      />
                      <ContractRow
                        label={isAr ? "الهاتف" : "Phone"}
                        value={contract.sponsorPhone}
                        mono
                      />
                    </div>
                  </div>
                )}

                <div className="brand-box overflow-hidden rounded-lg border">
                  <div className="brand-head border-b px-2.5 py-1 text-[10.5px] font-bold text-slate-800">
                    {isAr ? "إعادة السيارة للمؤجر" : "Vehicle Return"}
                  </div>
                  <div className="space-y-1 px-2.5 py-1.5 text-[10px]">
                    <ContractRow
                      label={isAr ? "العداد" : "Odometer In"}
                      value={
                        contract.returnOdometer != null
                          ? `${Number(contract.returnOdometer).toLocaleString()} ${isAr ? "كم" : "km"}`
                          : ""
                      }
                      mono
                    />
                    <ContractRow
                      label={isAr ? "التاريخ / الوقت" : "Date / Time"}
                      value={
                        contract.returnedAt
                          ? new Date(contract.returnedAt).toLocaleString(
                              "en-GB",
                              {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            )
                          : ""
                      }
                      mono
                    />
                    <ContractRow
                      label={isAr ? "الموظف المستلم" : "Received By"}
                      value={
                        contract.status === "completed"
                          ? contract.receivedByUserName ||
                            contract.createdByUserName ||
                            ""
                          : ""
                      }
                    />
                    <div className="flex items-center justify-between pt-1.5 text-[10px] font-bold text-slate-700">
                      <span>
                        {isAr ? "توقيع المستأجر" : "Lessee's Signature"}
                      </span>
                      {contract.status === "completed" && lesseeSignatureUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={lesseeSignatureUrl}
                          alt={isAr ? "توقيع المستأجر" : "Lessee Return Signature"}
                          className="max-h-7 max-w-[110px] object-contain"
                        />
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Signatures */}
            <div
              className={`grid gap-3 pt-1 ${
                hasSponsor ? "grid-cols-3" : "grid-cols-2"
              }`}
            >
              <SignatureBox
                label={isAr ? "توقيع المؤجر" : "Lessor's Signature"}
                lang={contractLang}
                signatureDataUrl={lessorSignatureUrl}
                subLabel={contract.createdByUserName}
                onClick={
                  canPromptEmployeeSign
                    ? () => setSignTarget("employee")
                    : undefined
                }
              />
              {hasSponsor && (
                <SignatureBox
                  label={isAr ? "توقيع الكفيل" : "Sponsor's Signature"}
                  lang={contractLang}
                  subLabel={contract.sponsorName}
                />
              )}
              <SignatureBox
                label={isAr ? "توقيع المستأجر" : "Lessee's Signature"}
                lang={contractLang}
                signatureDataUrl={lesseeSignatureUrl}
                subLabel={contract.customerName}
              />
            </div>

            <CompanyPrintFooter
              company={company}
              contract={contract}
              lang={contractLang}
            />
          </div>

          {/* ================= PAGE 2: TERMS & CONDITIONS ================= */}
          <div className="revix-print-page mx-auto w-full max-w-[820px] space-y-2.5 rounded-xl border border-slate-300 bg-white p-5 text-slate-900 shadow-sm">
            <CompanyPrintHeader
              company={company}
              contract={contract}
              lang={contractLang}
            />

            <div className="grid grid-cols-12 items-center gap-3">
              <div className="col-span-5 grid grid-cols-3 gap-1.5">
                {[
                  {
                    label: isAr ? "رقم العقد" : "Contract No.",
                    val: contract.contractNumber,
                  },
                  {
                    label: isAr ? "تاريخ العقد" : "Start Date",
                    val: contract.startDate,
                  },
                  {
                    label: isAr ? "تاريخ الانتهاء" : "End Date",
                    val: contract.endDate,
                  },
                ].map((box) => (
                  <div
                    key={box.label}
                    className="brand-box rounded-lg border p-1.5 text-center"
                  >
                    <div className="text-[8.5px] font-bold text-slate-700">
                      {box.label}
                    </div>
                    <div
                      className="mt-0.5 font-mono text-[9.5px] font-bold text-slate-900"
                      dir="ltr"
                    >
                      {box.val}
                    </div>
                  </div>
                ))}
              </div>
              <div className="col-span-7 text-[10px] leading-snug font-semibold text-slate-800">
                {isAr ? (
                  <>
                    <div>أقر أنا الموقع أدناه (المستأجر)</div>
                    <div>
                      بأنني استأجرت السيارة التي تحمل اللوحة رقم:{" "}
                      <span className="font-mono font-bold underline" dir="ltr">
                        {contract.vehiclePlate || "—"}
                      </span>{" "}
                      وبعد اطلاعي على مضمون شروط العقد تم التوقيع عليه، وللمؤجر
                      اتخاذ كافة الإجراءات القانونية في حال مخالفتي لأي من
                      الشروط المذكورة أدناه:
                    </div>
                  </>
                ) : (
                  <>
                    <div>I, the undersigned (Lessee), acknowledge</div>
                    <div>
                      that I have rented the vehicle bearing plate number:{" "}
                      <span className="font-mono font-bold underline" dir="ltr">
                        {contract.vehiclePlate || "—"}
                      </span>{" "}
                      and after reviewing and accepting the contract terms
                      below, I have signed this agreement. The Lessor reserves
                      the right to take all legal actions in case of any breach.
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Single-Language Full-Width Terms */}
            <div className="brand-box space-y-1.5 rounded-lg border p-3.5 text-[9.5px] leading-[1.5] text-slate-800">
              {terms.map((clause, idx) => (
                <div key={idx} className="revix-clause-item flex gap-1.5">
                  <span className="brand-text shrink-0 font-mono font-bold">
                    {isAr ? `${idx + 1} -` : `${idx + 1}.`}
                  </span>
                  <span>{clause}</span>
                </div>
              ))}
            </div>

            <div
              className={`revix-sig-row grid gap-3 pt-1 ${
                hasSponsor ? "grid-cols-3" : "grid-cols-2"
              }`}
            >
              <SignatureBox
                label={isAr ? "توقيع المؤجر" : "Lessor's Signature"}
                lang={contractLang}
                signatureDataUrl={lessorSignatureUrl}
                subLabel={contract.createdByUserName}
                onClick={
                  canPromptEmployeeSign
                    ? () => setSignTarget("employee")
                    : undefined
                }
              />
              {hasSponsor && (
                <SignatureBox
                  label={isAr ? "توقيع الكفيل" : "Sponsor's Signature"}
                  lang={contractLang}
                  subLabel={contract.sponsorName}
                />
              )}
              <SignatureBox
                label={isAr ? "توقيع المستأجر" : "Lessee's Signature"}
                lang={contractLang}
                signatureDataUrl={lesseeSignatureUrl}
                subLabel={contract.customerName}
              />
            </div>

            <CompanyPrintFooter
              company={company}
              contract={contract}
              lang={contractLang}
            />
          </div>

          {/* ================= PAGE 3: VEHICLE HANDOVER & INSPECTION ================= */}
          <div className="revix-print-page mx-auto w-full max-w-[820px] space-y-3 rounded-xl border border-slate-300 bg-white p-6 text-slate-900 shadow-sm">
            <CompanyPrintHeader
              company={company}
              contract={contract}
              lang={contractLang}
            />

            <div className="text-center text-base font-extrabold text-slate-800">
              {isAr
                ? "نموذج استلام وتسليم السيارة"
                : "Vehicle Handover & Inspection Form"}
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="brand-box rounded-lg border px-3 py-1.5 font-mono text-xs font-bold">
                {isAr ? "رقم العقد:" : "No.:"} {contract.contractNumber}
              </div>
              <div className="brand-box rounded-lg border px-3 py-1.5 font-mono text-xs font-bold">
                {isAr ? "التاريخ:" : "Date:"} {contract.startDate}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="brand-box overflow-hidden rounded-lg border">
                <div className="brand-head border-b px-3 py-1 text-center text-xs font-bold text-slate-800">
                  {isAr ? "بيانات السيارة" : "Vehicle Details"}
                </div>
                <div className="space-y-0.5 px-3 py-1.5">
                  <ContractRow
                    label={isAr ? "نوع المركبة" : "Car Make"}
                    value={contract.vehicleMake}
                  />
                  <ContractRow
                    label={isAr ? "موديل المركبة" : "Model Year"}
                    value={
                      contract.vehicleModelYear ?? contract.vehicleModel
                    }
                  />
                  <ContractRow
                    label={isAr ? "رقم اللوحة" : "Plate No."}
                    value={contract.vehiclePlate}
                    mono
                  />
                  <ContractRow
                    label={isAr ? "لون المركبة" : "Color"}
                    value={contract.vehicleColor}
                  />
                </div>
              </div>

              <div className="brand-box overflow-hidden rounded-lg border">
                <div className="brand-head border-b px-3 py-1 text-center text-xs font-bold text-slate-800">
                  {isAr ? "بيانات العميل" : "Customer Details"}
                </div>
                <div className="space-y-0.5 px-3 py-1.5">
                  <ContractRow
                    label={isAr ? "الاسم" : "Name"}
                    value={contract.customerName}
                  />
                  <ContractRow
                    label={isAr ? "رقم العقد" : "Contract No."}
                    value={contract.contractNumber}
                    mono
                  />
                  <ContractRow
                    label={isAr ? "تاريخ الخروج" : "Date Out"}
                    value={contract.startDate}
                    mono
                  />
                  <ContractRow
                    label={isAr ? "وقت الخروج" : "Time Out"}
                    value={contractTime}
                    mono
                  />
                </div>
              </div>
            </div>

            {/* Check List & Car Diagram */}
            <div className="brand-box overflow-hidden rounded-lg border">
              <div
                className="px-3 py-1.5 text-center text-xs font-bold text-white"
                style={{ backgroundColor: accent }}
              >
                {isAr ? "قائمة التحقق ومخطط الفحص" : "Inspection Check List"}
              </div>
              <div className="grid grid-cols-12 items-center gap-3 p-3">
                <div className="col-span-4 space-y-3 text-xs">
                  {/* Fuel Gauge SVG */}
                  <div className="flex flex-col items-center">
                    <svg viewBox="0 0 120 75" className="h-16 w-28">
                      <path
                        d="M 20 55 A 40 40 0 0 1 100 55"
                        fill="none"
                        stroke={accent}
                        strokeWidth="3"
                      />
                      <line
                        x1="20"
                        y1="55"
                        x2="27"
                        y2="55"
                        stroke={accent}
                        strokeWidth="2"
                      />
                      <line
                        x1="60"
                        y1="15"
                        x2="60"
                        y2="23"
                        stroke={accent}
                        strokeWidth="2"
                      />
                      <line
                        x1="100"
                        y1="55"
                        x2="93"
                        y2="55"
                        stroke={accent}
                        strokeWidth="2"
                      />
                      <text
                        x="12"
                        y="70"
                        fontSize="11"
                        fontWeight="bold"
                        fill="#1e293b"
                      >
                        E
                      </text>
                      <text
                        x="97"
                        y="70"
                        fontSize="11"
                        fontWeight="bold"
                        fill="#1e293b"
                      >
                        F
                      </text>
                      <rect
                        x="52"
                        y="42"
                        width="16"
                        height="22"
                        rx="2"
                        fill="none"
                        stroke={accent}
                        strokeWidth="2"
                      />
                    </svg>
                    <div className="text-[11px] font-bold text-slate-700">
                      {isAr ? "مؤشر الوقود" : "Fuel Level"}
                    </div>
                  </div>
                  <div className="space-y-1.5 border-t border-slate-200 pt-2 text-[10.5px]">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-700">
                        {isAr ? "عداد التسليم" : "KM Out"}
                      </span>
                      <span className="font-mono font-bold text-slate-900">
                        {Number(contract.pickupOdometer || 0).toLocaleString()}{" "}
                        {isAr ? "كم" : "km"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-700">
                        {isAr ? "عداد الاستلام" : "KM In"}
                      </span>
                      <span className="font-mono font-bold text-slate-900">
                        {contract.returnOdometer != null
                          ? `${Number(contract.returnOdometer).toLocaleString()} ${isAr ? "كم" : "km"}`
                          : "—"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Car Inspection Diagram */}
                <div className="col-span-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/car-inspection-blueprint.jpg"
                    alt={
                      isAr
                        ? "مخطط فحص السيارة"
                        : "Vehicle Inspection Diagram"
                    }
                    className="h-44 w-full max-w-[420px] object-contain"
                  />
                </div>
              </div>
            </div>

            {/* Vehicle Data Notes */}
            <div className="brand-box overflow-hidden rounded-lg border">
              <div
                className="px-3 py-1.5 text-center text-xs font-bold text-white"
                style={{ backgroundColor: accent }}
              >
                {isAr ? "إقرار وتعليمات الاستخدام" : "Usage Terms & Notes"}
              </div>
              <div className="space-y-1 p-3 text-[10px] leading-relaxed text-slate-800">
                {isAr ? (
                  <>
                    <div>
                      1 - يتحمل الطرف الثاني (المستأجر) تكلفة الصيانة الناشئة
                      عن سوء الاستخدام والإهمال المتعمد وتكلفة قطع الغيار، وأي
                      تخلف عن موعد الصيانة المقررة.
                    </div>
                    <div>
                      2 - عدد الكيلومترات المسموح بها يومياً ({dailyKmLabel}) كم.
                    </div>
                    <div>
                      3 - مبلغ التأمين المسترد (الديبوزت):{" "}
                      {Number(contract.depositAmount || 0).toLocaleString()}{" "}
                      {currency}.
                    </div>
                    <div>
                      4 - يلتزم المستأجر بسداد مبلغ ({extraKmLabel}) عن كل
                      كيلومتر زيادة عن المسموح به من استهلاكه اليومي.
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      1. The Lessee bears the cost of maintenance, spare parts,
                      and damages resulting from misuse, negligence, or missed
                      scheduled service dates.
                    </div>
                    <div>
                      2. Allowed daily mileage limit: ({dailyKmLabel}) km.
                    </div>
                    <div>
                      3. Refundable security deposit:{" "}
                      {Number(contract.depositAmount || 0).toLocaleString()}{" "}
                      {currency}.
                    </div>
                    <div>
                      4. Extra mileage charge: ({extraKmLabel}) per km exceeding
                      the allowed daily limit.
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Notes + Signatures */}
            <div className="space-y-2 pt-1">
              <div className="rounded-lg border border-slate-300 px-3 py-2 text-[10.5px]">
                <span className="font-bold text-slate-700">
                  {isAr ? "الملاحظات: " : "Notes: "}
                </span>
                <span className="text-slate-900">
                  {contract.notes || "—"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <SignatureBox
                  label={
                    isAr
                      ? "توقيع الموظف (التسليم)"
                      : "Employee Signature (Delivery)"
                  }
                  lang={contractLang}
                  signatureDataUrl={lessorSignatureUrl}
                  subLabel={contract.createdByUserName}
                  onClick={
                    canPromptEmployeeSign
                      ? () => setSignTarget("employee")
                      : undefined
                  }
                />
                <SignatureBox
                  label={
                    isAr
                      ? "توقيع العميل (الاستلام)"
                      : "Customer Signature (Delivery)"
                  }
                  lang={contractLang}
                  signatureDataUrl={lesseeSignatureUrl}
                  subLabel={contract.customerName}
                />
                <SignatureBox
                  label={
                    isAr
                      ? "توقيع الموظف (الإرجاع)"
                      : "Employee Signature (Return)"
                  }
                  lang={contractLang}
                  signatureDataUrl={
                    contract.status === "completed"
                      ? contract.receivedByUserSignatureDataUrl
                      : null
                  }
                  subLabel={
                    contract.status === "completed"
                      ? contract.receivedByUserName
                      : null
                  }
                />
                <SignatureBox
                  label={
                    isAr
                      ? "توقيع العميل (الإرجاع)"
                      : "Customer Signature (Return)"
                  }
                  lang={contractLang}
                />
              </div>
            </div>

            <CompanyPrintFooter
              company={company}
              contract={contract}
              lang={contractLang}
            />
          </div>
        </div>
      </div>

      <SignaturePadModal
        isOpen={Boolean(signTarget)}
        isRtl={isRtl}
        title={
          signTarget === "employee"
            ? isRtl
              ? "توقيع الموظف المسئول (يُحفظ لحسابك)"
              : "Employee Signature (Saved to Your Account)"
            : isRtl
              ? "توقيع العميل (يُحفظ لملف العميل)"
              : "Customer Signature (Saved to Profile)"
        }
        description={
          signTarget === "employee"
            ? isRtl
              ? "سيتم حفظ هذا التوقيع على حسابك الشخصي فقط ليظهر تلقائياً كتوقيع المؤجر/الموظف المسئول في العقود."
              : "This signature will be saved to your personal employee account and printed automatically as Lessor's Signature."
            : isRtl
              ? "سيتم حفظ هذا التوقيع في ملف العميل لاستخدامه تلقائياً في العقود القادمة دون طلبه مرة أخرى."
              : "This signature will be saved to the customer's profile and reused automatically in future contracts."
        }
        isSaving={isSigning || isSavingEmpSig}
        onClose={() => setSignTarget(null)}
        onSave={handleSaveSignature}
      />
    </div>
  );
}
