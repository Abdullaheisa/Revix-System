"use client";

import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormField";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { RevixSelect } from "@/components/ui/RevixSelect";
import {
  StudioModal,
  MASTER_LABEL_CLASS,
} from "@/components/shared/workspace";
import {
  useCreateContractVoucherMutation,
  useListContractVouchersQuery,
  type ContractVoucherDto,
  type ContractVoucherType,
  type RentalContractDto,
  type VoucherPaymentMethod,
} from "@/store/api/fleetApi";
import { useGetWorkspaceContextQuery } from "@/store/api/workspaceApi";
import { getApiErrorMessage } from "@/lib/api/errors";
import { printHtmlElementInIframe } from "@/lib/print/printHtmlContainer";
import {
  PAYMENT_METHOD_LABELS,
  VOUCHER_TYPE_META,
  VoucherPrintSheet,
  type VoucherSheetData,
} from "./VoucherPrintSheet";

interface ContractVoucherModalProps {
  contract: RentalContractDto | null;
  initialVoucherType: ContractVoucherType;
  isRtl: boolean;
  onClose: () => void;
}

function getDefaultAmount(
  contract: RentalContractDto,
  type: ContractVoucherType,
): number {
  if (type === "refund") {
    return Number(contract.depositAmount || contract.totalAmount || 0);
  }
  if (type === "receipt") {
    const remaining = Math.max(
      0,
      Number(contract.totalAmount || 0) - Number(contract.paidAmount || 0),
    );
    return remaining > 0 ? remaining : Number(contract.totalAmount || 0);
  }
  return Number(contract.totalAmount || 0);
}

function getDefaultDescription(
  contract: RentalContractDto,
  type: ContractVoucherType,
  isRtl: boolean,
): string {
  const car = [contract.vehicleName, contract.vehiclePlate].filter(Boolean).join(" — ");
  if (type === "refund") {
    return isRtl
      ? `رد مبلغ التأمين / مرتجع لعقد الإيجار ${contract.contractNumber} (${car})`
      : `Security deposit / refund for contract ${contract.contractNumber} (${car})`;
  }
  if (type === "payment") {
    return isRtl
      ? `سند صرف / دفع متعلق بعقد الإيجار ${contract.contractNumber} (${car})`
      : `Payment related to rental contract ${contract.contractNumber} (${car})`;
  }
  return isRtl
    ? `دفعة إيجار سيارة ${car} — عقد رقم ${contract.contractNumber}`
    : `Car rental payment ${car} — Contract ${contract.contractNumber}`;
}

type PaymentPurposeKey =
  | "rental_payment"
  | "deposit"
  | "traffic_fines"
  | "repairs"
  | "late_fees"
  | "car_wash"
  | "extra_km"
  | "fuel_charges"
  | "other";

const PAYMENT_PURPOSE_OPTIONS: ReadonlyArray<{
  value: PaymentPurposeKey;
  receiptEn: string;
  receiptAr: string;
  refundEn: string;
  refundAr: string;
}> = [
  {
    value: "rental_payment",
    receiptEn: "Rental Payment",
    receiptAr: "دفعة من إيجار العقد",
    refundEn: "Rental Refund",
    refundAr: "مرتجع من إيجار العقد",
  },
  {
    value: "deposit",
    receiptEn: "Security Deposit",
    receiptAr: "تأمين مسترد (ديبوزت)",
    refundEn: "Deposit Refund",
    refundAr: "رد تأمين (ديبوزت)",
  },
  {
    value: "traffic_fines",
    receiptEn: "Traffic Fines",
    receiptAr: "مخالفات مرورية",
    refundEn: "Traffic Fines Refund",
    refundAr: "مرتجع مخالفات مرورية",
  },
  {
    value: "repairs",
    receiptEn: "Repairs & Damage",
    receiptAr: "إصلاحات وأضرار",
    refundEn: "Repairs Refund",
    refundAr: "مرتجع إصلاحات وأضرار",
  },
  {
    value: "late_fees",
    receiptEn: "Late Return Fees",
    receiptAr: "غرامات تأخير",
    refundEn: "Late Fees Refund",
    refundAr: "مرتجع غرامات تأخير",
  },
  {
    value: "car_wash",
    receiptEn: "Car Wash Fees",
    receiptAr: "رسوم غسيل سيارة",
    refundEn: "Car Wash Refund",
    refundAr: "مرتجع رسوم غسيل سيارة",
  },
  {
    value: "extra_km",
    receiptEn: "Extra KM Charges",
    receiptAr: "رسوم كيلومتر إضافي",
    refundEn: "Extra KM Refund",
    refundAr: "مرتجع رسوم كيلومتر إضافي",
  },
  {
    value: "fuel_charges",
    receiptEn: "Fuel Charges",
    receiptAr: "رسوم وقود",
    refundEn: "Fuel Charges Refund",
    refundAr: "مرتجع رسوم وقود",
  },
  {
    value: "other",
    receiptEn: "Other Charges",
    receiptAr: "رسوم أخرى",
    refundEn: "Other Refund",
    refundAr: "مرتجع أخرى",
  },
];

export function ContractVoucherModal({
  contract,
  initialVoucherType,
  isRtl,
  onClose,
}: ContractVoucherModalProps) {
  const { data: ctx } = useGetWorkspaceContextQuery();
  const company = ctx?.data?.company ?? null;
  const currentUser = ctx?.data?.user ?? null;

  const [amount, setAmount] = useState<number>(0);
  const [paymentPurpose, setPaymentPurpose] = useState<PaymentPurposeKey>("rental_payment");
  const [paymentMethod, setPaymentMethod] = useState<VoucherPaymentMethod>("cash");
  const [paymentDate, setPaymentDate] = useState<string>(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [referenceNo, setReferenceNo] = useState("");
  const [bankName, setBankName] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeSavedVoucher, setActiveSavedVoucher] =
    useState<ContractVoucherDto | null>(null);

  const { data: vouchersRes, isLoading: isLoadingHistory } =
    useListContractVouchersQuery(contract?.id ?? "", { skip: !contract });
  const [createVoucher, { isLoading: isSaving }] =
    useCreateContractVoucherMutation();

  useEffect(() => {
    if (!contract) return;
    setAmount(0);
    setPaymentPurpose(initialVoucherType === "refund" ? "deposit" : "rental_payment");
    setPaymentMethod("cash");
    setPaymentDate(new Date().toISOString().slice(0, 10));
    setReferenceNo("");
    setBankName("");
    setNotes("");
    setErrorMsg(null);
    setActiveSavedVoucher(null);
  }, [contract, initialVoucherType]);

  if (!contract) return null;

  const voucherType = initialVoucherType;
  const currency = contract.currencyCode || company?.baseCurrency || "EGP";
  const vouchers = vouchersRes?.data ?? [];
  const meta = VOUCHER_TYPE_META[voucherType];
  const selectedPurpose =
    PAYMENT_PURPOSE_OPTIONS.find((opt) => opt.value === paymentPurpose) ??
    PAYMENT_PURPOSE_OPTIONS[0];
  const purposeLabel =
    voucherType === "refund"
      ? isRtl
        ? selectedPurpose.refundAr
        : selectedPurpose.refundEn
      : isRtl
        ? selectedPurpose.receiptAr
        : selectedPurpose.receiptEn;
  const dynamicDescription = notes.trim()
    ? `${purposeLabel} — ${notes.trim()}`
    : purposeLabel;

  const previewSheet: VoucherSheetData = activeSavedVoucher
    ? {
        voucherNumber: activeSavedVoucher.voucherNumber,
        voucherType: activeSavedVoucher.voucherType,
        amount: activeSavedVoucher.amount,
        currencyCode: activeSavedVoucher.currencyCode,
        paymentMethod: activeSavedVoucher.paymentMethod,
        paymentDate: activeSavedVoucher.paymentDate,
        customerName:
          activeSavedVoucher.customerName || contract.customerName || "—",
        contractNumber:
          activeSavedVoucher.contractNumber || contract.contractNumber,
        referenceNo: activeSavedVoucher.referenceNo,
        bankName: activeSavedVoucher.bankName,
        description: activeSavedVoucher.description,
        employeeName:
          activeSavedVoucher.createdByUserName || currentUser?.fullName,
        employeeSignatureDataUrl:
          activeSavedVoucher.createdByUserSignatureDataUrl ||
          currentUser?.signatureDataUrl,
      }
    : {
        voucherNumber:
          voucherType === "receipt"
            ? "REC-NEW"
            : voucherType === "payment"
              ? "PAY-NEW"
              : "REF-NEW",
        voucherType,
        amount,
        currencyCode: currency,
        paymentMethod,
        paymentDate,
        customerName: contract.customerName || "—",
        contractNumber: contract.contractNumber,
        referenceNo,
        bankName,
        description: dynamicDescription,
        employeeName: currentUser?.fullName || contract.createdByUserName,
        employeeSignatureDataUrl: currentUser?.signatureDataUrl || null,
      };

  function printCurrentVoucher(sheetData: VoucherSheetData) {
    const typeLabel = VOUCHER_TYPE_META[sheetData.voucherType].ar;
    const safeCustomer = (sheetData.customerName || "")
      .replace(/[\\/:*?"<>|]+/g, "-")
      .trim();
    const pdfTitle = [typeLabel, sheetData.voucherNumber, safeCustomer]
      .filter(Boolean)
      .join(" - ");

    setTimeout(() => {
      printHtmlElementInIframe({
        elementId: "revix-printable-voucher",
        title: pdfTitle,
        pageCss: "html, body { padding: 12mm; }",
      });
    }, 80);
  }

  async function handleSaveAndPrint() {
    if (!contract || activeSavedVoucher) return;
    setErrorMsg(null);

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      setErrorMsg(
        isRtl
          ? "يجب إدخال مبلغ أكبر من صفر."
          : "Please enter an amount greater than zero.",
      );
      return;
    }

    try {
      const res = await createVoucher({
        contractId: contract.id,
        voucherType,
        amount: Number(amount),
        paymentMethod,
        paymentDate,
        referenceNo: referenceNo.trim() || null,
        bankName: bankName.trim() || null,
        description: dynamicDescription,
      }).unwrap();

      setActiveSavedVoucher(res.data);
      printCurrentVoucher({
        voucherNumber: res.data.voucherNumber,
        voucherType: res.data.voucherType,
        amount: res.data.amount,
        currencyCode: res.data.currencyCode,
        paymentMethod: res.data.paymentMethod,
        paymentDate: res.data.paymentDate,
        customerName: res.data.customerName || contract.customerName || "—",
        contractNumber: res.data.contractNumber || contract.contractNumber,
        referenceNo: res.data.referenceNo,
        bankName: res.data.bankName,
        description: res.data.description,
        employeeName: res.data.createdByUserName || currentUser?.fullName,
        employeeSignatureDataUrl:
          res.data.createdByUserSignatureDataUrl ||
          currentUser?.signatureDataUrl,
      });
      setTimeout(() => {
        onClose();
      }, 600);
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err) ||
          (isRtl ? "تعذر حفظ السند." : "Failed to save voucher."),
      );
    }
  }

  return (
    <StudioModal
      isOpen={Boolean(contract)}
      onClose={onClose}
      maxWidthClass="max-w-lg"
      title={
        isRtl
          ? `${meta.ar} — عقد ${contract.contractNumber}`
          : `${meta.en.replace(/\s*VOUCHER/i, "")} — ${contract.contractNumber}`
      }
    >
      <div className="space-y-5" dir={isRtl ? "rtl" : "ltr"}>
        {errorMsg && (
          <Alert
            variant="error"
            message={errorMsg}
            onClose={() => setErrorMsg(null)}
          />
        )}

        {/* Manual Payment Entry Fields (One per line) */}
        <div className="rounded-xl border border-revix-border bg-white p-4 space-y-4">
          <div className="space-y-3.5">
            <div>
              <label className={MASTER_LABEL_CLASS}>
                {isRtl ? "نوع / غرض الدفعة *" : "Payment Title / Purpose *"}
              </label>
              <RevixSelect
                size="sm"
                isRtl={isRtl}
                disabled={Boolean(activeSavedVoucher)}
                value={paymentPurpose}
                onChange={(e) =>
                  setPaymentPurpose(e.target.value as PaymentPurposeKey)
                }
                buttonClassName="h-10 rounded-lg text-xs"
                options={PAYMENT_PURPOSE_OPTIONS.map((opt) => ({
                  value: opt.value,
                  label:
                    voucherType === "refund"
                      ? isRtl
                        ? opt.refundAr
                        : opt.refundEn
                      : isRtl
                        ? opt.receiptAr
                        : opt.receiptEn,
                }))}
              />
            </div>

            <FormInput
              type="number"
              min={0.01}
              step="0.01"
              disabled={Boolean(activeSavedVoucher)}
              label={isRtl ? `المبلغ (${currency}) *` : `Amount (${currency}) *`}
              value={amount || ""}
              placeholder={isRtl ? "أدخل المبلغ..." : "Enter amount..."}
              onChange={(e) => setAmount(Number(e.target.value) || 0)}
              className="font-mono font-bold"
            />

            <div>
              <label className={MASTER_LABEL_CLASS}>
                {isRtl ? "طريقة الدفع *" : "Payment Method *"}
              </label>
              <RevixSelect
                size="sm"
                isRtl={isRtl}
                disabled={Boolean(activeSavedVoucher)}
                value={paymentMethod}
                onChange={(e) => {
                  const next = e.target.value as VoucherPaymentMethod;
                  setPaymentMethod(next);
                  if (next === "cash") {
                    setReferenceNo("");
                    setBankName("");
                  } else if (next === "link") {
                    setBankName("");
                  }
                }}
                buttonClassName="h-10 rounded-lg text-xs"
                options={[
                  { value: "cash", label: isRtl ? "كاش" : "Cash" },
                  { value: "knet", label: isRtl ? "كي نت (K-Net)" : "K-Net" },
                  { value: "link", label: isRtl ? "رابط دفع" : "Payment Link" },
                  { value: "bank_transfer", label: isRtl ? "تحويل بنكي" : "Bank Transfer" },
                  { value: "cheque", label: isRtl ? "شيك" : "Cheque" },
                ]}
              />
            </div>

            {paymentMethod !== "cash" && (
              <FormInput
                disabled={Boolean(activeSavedVoucher)}
                label={
                  paymentMethod === "knet"
                    ? isRtl
                      ? "رقم التفويض / المرجع (K-Net Auth / Ref)"
                      : "Auth / Track Ref No."
                    : paymentMethod === "link"
                      ? isRtl
                        ? "رقم المعاملة / المرجع (Transaction ID)"
                        : "Transaction / Link Ref No."
                      : paymentMethod === "bank_transfer"
                        ? isRtl
                          ? "رقم الحوالة البنكية"
                          : "Transfer Ref No."
                        : isRtl
                          ? "رقم الشيك"
                          : "Cheque No."
                }
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                placeholder={
                  paymentMethod === "cheque"
                    ? isRtl
                      ? "أدخل رقم الشيك..."
                      : "Enter cheque number..."
                    : isRtl
                      ? "أدخل الرقم المرجعي..."
                      : "Enter reference number..."
                }
                className="font-mono"
              />
            )}

            {(paymentMethod === "knet" ||
              paymentMethod === "bank_transfer" ||
              paymentMethod === "cheque") && (
              <FormInput
                disabled={Boolean(activeSavedVoucher)}
                label={
                  paymentMethod === "knet"
                    ? isRtl
                      ? "البنك / جهاز الدفع (اختياري)"
                      : "Bank / POS Terminal (Optional)"
                    : paymentMethod === "bank_transfer"
                      ? isRtl
                        ? "اسم البنك"
                        : "Bank Name"
                      : isRtl
                        ? "البنك المسحوب عليه"
                        : "Issuing Bank"
                }
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder={isRtl ? "اسم البنك..." : "Bank name..."}
              />
            )}

            <FormInput
              disabled={Boolean(activeSavedVoucher)}
              label={isRtl ? "ملاحظات (اختياري)" : "Notes (Optional)"}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isRtl ? "أضف ملاحظة..." : "Add a note..."}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
            <Button type="button" variant="secondary" onClick={onClose}>
              {isRtl ? "إغلاق" : "Close"}
            </Button>

            {activeSavedVoucher ? (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setActiveSavedVoucher(null);
                    setReferenceNo("");
                    setBankName("");
                  }}
                >
                  {isRtl ? "جديد" : "New"}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => printCurrentVoucher(previewSheet)}
                >
                  <RevixIcon name="file-text" size={14} />
                  <span>{isRtl ? "طباعة" : "Print"}</span>
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="primary"
                isLoading={isSaving}
                onClick={handleSaveAndPrint}
              >
                <RevixIcon name="file-text" size={14} />
                <span>
                  {isRtl ? "حفظ وطباعة" : "Save & Print"}
                </span>
              </Button>
            )}
          </div>
        </div>

        {/* Hidden Printable Sheet (direct print via iframe without preview) */}
        <div className="pointer-events-none fixed -left-[99999px] top-0 opacity-0">
          <VoucherPrintSheet company={company} voucher={previewSheet} />
        </div>
      </div>
    </StudioModal>
  );
}

export function DirectVoucherPrinter({
  voucher,
  contract,
  isRtl,
  onDone,
}: {
  voucher: ContractVoucherDto | null;
  contract: RentalContractDto;
  isRtl: boolean;
  onDone: () => void;
}) {
  const { data: ctx } = useGetWorkspaceContextQuery();
  const company = ctx?.data?.company ?? null;

  useEffect(() => {
    if (!voucher) return;
    const typeLabel = VOUCHER_TYPE_META[voucher.voucherType].ar;
    const safeCustomer = (voucher.customerName || contract.customerName || "")
      .replace(/[\\/:*?"<>|]+/g, "-")
      .trim();
    const pdfTitle = [typeLabel, voucher.voucherNumber, safeCustomer]
      .filter(Boolean)
      .join(" - ");

    const timer = setTimeout(() => {
      printHtmlElementInIframe({
        elementId: "revix-direct-printable-voucher",
        title: pdfTitle,
        pageCss: "html, body { padding: 12mm; }",
      });
      setTimeout(() => onDone(), 500);
    }, 80);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voucher?.id]);

  if (!voucher) return null;

  const sheetData: VoucherSheetData = {
    voucherNumber: voucher.voucherNumber,
    voucherType: voucher.voucherType,
    amount: voucher.amount,
    currencyCode: voucher.currencyCode,
    paymentMethod: voucher.paymentMethod,
    paymentDate: voucher.paymentDate,
    customerName: voucher.customerName || contract.customerName || "—",
    contractNumber: voucher.contractNumber || contract.contractNumber,
    referenceNo: voucher.referenceNo,
    bankName: voucher.bankName,
    description: voucher.description,
    employeeName: voucher.createdByUserName || contract.createdByUserName,
    employeeSignatureDataUrl:
      voucher.createdByUserSignatureDataUrl ||
      contract.createdByUserSignatureDataUrl,
  };

  return (
    <div className="pointer-events-none fixed -left-[99999px] top-0 opacity-0">
      <div id="revix-direct-printable-voucher">
        <VoucherPrintSheet voucher={sheetData} company={company} />
      </div>
    </div>
  );
}
