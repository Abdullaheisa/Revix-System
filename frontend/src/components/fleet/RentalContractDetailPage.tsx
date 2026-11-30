"use client";

import { useState, type ReactNode } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import {
  useCancelRentalContractMutation,
  useGetRentalContractDetailsQuery,
  useListContractExtensionsQuery,
  type ContractAuditLogDto,
  type ContractVoucherDto,
  type ContractVoucherType,
  type RentalContractDto,
} from "@/store/api/fleetApi";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { SmartBackButton } from "@/components/ui/SmartBackButton";
import { SectionCard } from "@/components/ui/SectionCard";
import { DataTable } from "@/components/ui/DataTable";
import { TableEmptyRow } from "@/components/ui/EmptyState";
import {
  DetailTileGrid,
  StudioModal,
} from "@/components/shared/workspace";
import { ResourceFeedback } from "@/components/shared/ResourceFeedback";
import {
  customerHref,
  rentalContractHref,
  vehicleHref,
} from "@/lib/workspace/resourceRoutes";
import { navigateBackOrFallback } from "@/lib/workspace/useSmartBack";
import { formatCompanyDateTime } from "@/lib/date/companyDate";
import { CompleteContractModal } from "./CompleteContractModal";
import { ExtendContractForm, ExtendContractModal } from "./ExtendContractModal";
import { RentalContractPrintModal } from "./RentalContractPrintModal";
import {
  ContractVoucherModal,
  DirectVoucherPrinter,
} from "./vouchers/ContractVoucherModal";
import { ActivityTimeline } from "./ActivityTimeline";
import {
  PAYMENT_METHOD_LABELS,
  VOUCHER_TYPE_META,
} from "./vouchers/VoucherPrintSheet";

interface RentalContractDetailPageProps {
  contractId: string;
  isRtl: boolean;
}

const STATUS_BADGE: Record<
  string,
  { ar: string; en: string; cls: string }
> = {
  active: {
    ar: "مفتوح",
    en: "Open",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  completed: {
    ar: "مغلق",
    en: "Closed",
    cls: "border-blue-200 bg-blue-50 text-blue-700",
  },
  draft: {
    ar: "مسودة",
    en: "Draft",
    cls: "border-slate-200 bg-slate-50 text-slate-700",
  },
  cancelled: {
    ar: "ملغي",
    en: "Cancelled",
    cls: "border-red-200 bg-red-50 text-red-700",
  },
};

function getActionMeta(action: string, isRtl: boolean) {
  switch (action) {
    case "fleet.rental_contract_created":
      return {
        label: isRtl ? "إنشاء عقد الإيجار" : "Contract Created",
        cls: "bg-emerald-500",
      };
    case "fleet.rental_contract_signed":
      return {
        label: isRtl ? "توقيع العقد" : "Contract Signed",
        cls: "bg-indigo-500",
      };
    case "fleet.rental_contract_completed":
      return {
        label: isRtl ? "استلام السيارة وإغلاق العقد" : "Vehicle Returned & Contract Closed",
        cls: "bg-blue-600",
      };
    case "fleet.rental_contract_cancelled":
      return {
        label: isRtl ? "إلغاء العقد" : "Contract Cancelled",
        cls: "bg-rose-600",
      };
    case "fleet.contract_voucher_receipt":
      return {
        label: isRtl ? "إصدار سند قبض" : "Receipt Voucher Issued",
        cls: "bg-emerald-600",
      };
    case "fleet.contract_voucher_payment":
      return {
        label: isRtl ? "إصدار سند دفع" : "Payment Voucher Issued",
        cls: "bg-amber-500",
      };
    case "fleet.contract_voucher_refund":
      return {
        label: isRtl ? "إصدار سند مرتجع" : "Refund Voucher Issued",
        cls: "bg-rose-500",
      };
    default:
      return {
        label: action,
        cls: "bg-slate-400",
      };
  }
}

function formatAuditMetadata(log: ContractAuditLogDto, isRtl: boolean): string {
  const m = log.metadata ?? {};
  const parts: string[] = [];
  if (m.voucherNumber) parts.push(`${m.voucherNumber}`);
  if (m.amount != null) {
    parts.push(`${isRtl ? "المبلغ:" : "Amount:"} ${Number(m.amount).toLocaleString()}`);
  }
  if (m.paymentMethod) {
    const pm =
      PAYMENT_METHOD_LABELS[
        String(m.paymentMethod) as keyof typeof PAYMENT_METHOD_LABELS
      ];
    parts.push(pm ? (isRtl ? pm.ar : pm.en) : String(m.paymentMethod));
  }
  if (m.returnOdometer != null) {
    parts.push(
      `${isRtl ? "عداد العودة:" : "Return ODO:"} ${Number(m.returnOdometer).toLocaleString()} km`,
    );
  }
  return parts.join(" • ");
}

function InfoRow({
  label,
  value,
  ltr = false,
}: {
  label: string;
  value: ReactNode;
  ltr?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 text-xs">
      <span className="shrink-0 text-slate-500">{label}</span>
      <span
        dir={ltr ? "ltr" : undefined}
        className="text-end font-semibold text-slate-900"
      >
        {value}
      </span>
    </div>
  );
}

export function RentalContractDetailPage({
  contractId,
  isRtl,
}: RentalContractDetailPageProps) {
  const router = useRouter();
  const { data, isLoading, isFetching, error, refetch } =
    useGetRentalContractDetailsQuery(contractId);
  const { data: extData } = useListContractExtensionsQuery(contractId);
  const extensions = extData?.data ?? [];

  const [cancelContract, { isLoading: isCancelling }] =
    useCancelRentalContractMutation();

  const [printingContract, setPrintingContract] =
    useState<RentalContractDto | null>(null);
  const [completingContract, setCompletingContract] =
    useState<RentalContractDto | null>(null);
  const [extendingContract, setExtendingContract] =
    useState<RentalContractDto | null>(null);
  const [voucherModal, setVoucherModal] = useState<{
    contract: RentalContractDto;
    type: ContractVoucherType;
  } | null>(null);
  const [printingVoucher, setPrintingVoucher] =
    useState<ContractVoucherDto | null>(null);
  const [viewingVoucher, setViewingVoucher] =
    useState<ContractVoucherDto | null>(null);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "contract" | "customer" | "vehicle" | "finance" | "financials" | "extension" | "activity"
  >("contract");

  const handleBack = () =>
    navigateBackOrFallback(router, rentalContractHref());

  if (isLoading || !data?.data || error) {
    return (
      <ResourceFeedback
        isRtl={isRtl}
        isLoading={isLoading || isFetching}
        error={error}
        onRetry={() => {
          void refetch();
        }}
        onBack={handleBack}
        loadingTitle={
          isRtl ? "جارٍ تحميل تفاصيل العقد..." : "Loading contract details..."
        }
        backLabel={isRtl ? "العودة لعقود التأجير" : "Back to Contracts"}
      />
    );
  }

  const { contract, vouchers, auditLogs } = data.data;
  const st = STATUS_BADGE[contract.status] || STATUS_BADGE.active;
  const currency = contract.currencyCode || "EGP";
  const remaining = Math.max(
    0,
    Number(contract.totalAmount || 0) - Number(contract.paidAmount || 0),
  );
  const drivenKm =
    contract.returnOdometer != null
      ? Math.max(0, contract.returnOdometer - Number(contract.pickupOdometer || 0))
      : null;

  return (
    <div
      className="mx-auto flex h-full min-h-0 max-w-6xl flex-col gap-3.5 overflow-hidden"
      dir={isRtl ? "rtl" : "ltr"}
    >
      {/* Clean Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 shrink-0">
        <div className="flex min-w-0 items-center gap-3">
          <SmartBackButton
            isRtl={isRtl}
            onClick={handleBack}
            title={isRtl ? "رجوع" : "Back"}
            size={15}
          />

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-mono text-xl font-extrabold tracking-tight text-slate-900">
                {contract.contractNumber}
              </h1>
              <span
                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${st.cls}`}
              >
                {isRtl ? st.ar : st.en}
              </span>
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
              <span className="font-mono" dir="ltr">
                {contract.startDate} → {contract.endDate}
              </span>
              <span>•</span>
              <span>
                {contract.actualDays ?? contract.totalDays} {isRtl ? "أيام" : "day(s)"}
              </span>
              {contract.vehicleAssetCode && (
                <>
                  <span>•</span>
                  <span>
                    Asset ID:{" "}
                    <strong className="font-mono font-semibold text-slate-700" dir="ltr">
                      {contract.vehicleAssetCode}
                    </strong>
                  </span>
                </>
              )}
              {contract.createdByUserName && (
                <>
                  <span>•</span>
                  <span>
                    {isRtl ? "منشئ العقد:" : "Created by:"}{" "}
                    <strong className="font-semibold text-slate-700">
                      {contract.createdByUserName}
                    </strong>
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

      </div>

      {/* Page Tabs */}
      <nav
        className="flex gap-1 border-b border-slate-200 shrink-0 overflow-x-auto"
        aria-label={isRtl ? "تبويبات تفاصيل العقد" : "Contract detail tabs"}
      >
        {[
          {
            id: "contract" as const,
            label: isRtl ? "بيانات العقد" : "Contract Details",
          },
          {
            id: "customer" as const,
            label: isRtl ? "بيانات العميل" : "Customer Details",
          },
          {
            id: "vehicle" as const,
            label: isRtl ? "بيانات السيارة" : "Vehicle Details",
          },
          {
            id: "extension" as const,
            label: isRtl ? "التمديد" : "Extension",
          },
          {
            id: "financials" as const,
            label: isRtl ? "المدفوعات" : "Payments",
          },
          {
            id: "finance" as const,
            label: isRtl ? "المالية" : "Finance",
          },
          {
            id: "activity" as const,
            label: isRtl ? "الموظفون والسجل" : "Staff & Activity",
          },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-xs transition-colors ${
                isActive
                  ? "border-revix-primary font-bold text-revix-primary"
                  : "border-transparent font-medium text-slate-500 hover:text-slate-900"
              }`}
            >
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {activeTab === "contract" && (
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-0.5">
          <SectionCard
            title={isRtl ? "ملخص بيانات العقد" : "Contract Summary"}
            rightSlot={
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setPrintingContract(contract)}
                  className="!min-h-0 h-8 rounded-lg px-3 py-0 text-xs"
                >
                  <RevixIcon name="file-text" size={13} />
                  <span>{isRtl ? "طباعة / توقيع" : "Print / Sign"}</span>
                </Button>
                {contract.status === "active" && (
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => setCompletingContract(contract)}
                    className="!min-h-0 h-8 rounded-lg px-3 py-0 text-xs"
                  >
                    <span>{isRtl ? "استلام وإغلاق" : "Return & Close"}</span>
                  </Button>
                )}
                {contract.status !== "cancelled" && (
                  <button
                    type="button"
                    onClick={() => {
                      setCancelError(null);
                      setIsCancelOpen(true);
                    }}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <RevixIcon name="x" size={13} />
                    <span>{isRtl ? "إلغاء العقد" : "Cancel Contract"}</span>
                  </button>
                )}
              </div>
            }
          >
            <DetailTileGrid
              columns={3}
              items={[
                {
                  label: isRtl ? "رقم العقد" : "Contract #",
                  value: <span className="font-mono font-bold">{contract.contractNumber}</span>,
                },
                {
                  label: isRtl ? "الحالة" : "Status",
                  value: isRtl ? st.ar : st.en,
                },
                {
                  label: isRtl ? "الفرع" : "Branch",
                  value: contract.branchName || "—",
                },
                {
                  label: isRtl ? "تاريخ البداية" : "Start Date",
                  value: <span className="font-mono">{contract.startDate}</span>,
                },
                {
                  label: isRtl ? "تاريخ النهاية" : "End Date",
                  value: <span className="font-mono">{contract.endDate}</span>,
                },
                {
                  label: isRtl ? "المدة" : "Duration",
                  value: (
                    <span className="font-mono">
                      {contract.actualDays ?? contract.totalDays} {isRtl ? "أيام" : "day(s)"}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "حد الكيلومتر اليومي" : "Daily KM Limit",
                  value:
                    contract.vehicleDailyKmLimit != null &&
                    Number(contract.vehicleDailyKmLimit) > 0
                      ? `${Number(contract.vehicleDailyKmLimit).toLocaleString()} km`
                      : isRtl
                        ? "مفتوح"
                        : "Unlimited",
                },
                ...(contract.vehicleDailyKmLimit != null &&
                Number(contract.vehicleDailyKmLimit) > 0
                  ? [
                      {
                        label: isRtl ? "تكلفة الكيلومتر الزيادة" : "Extra KM Cost",
                        value: (
                          <span className="font-mono font-bold" dir="ltr">
                            {contract.vehicleExtraKmRate != null &&
                            Number(contract.vehicleExtraKmRate) > 0
                              ? `${Number(contract.vehicleExtraKmRate).toLocaleString()} ${currency} / km`
                              : "—"}
                          </span>
                        ),
                      },
                    ]
                  : []),
                {
                  label: isRtl ? "توقيع العميل" : "Customer Signature",
                  value: contract.signedAt
                    ? formatCompanyDateTime(contract.signedAt)
                    : isRtl
                      ? "غير موقع"
                      : "Unsigned",
                },
              ]}
            />
            {contract.notes && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-xs text-slate-700">
                <span className="font-bold text-slate-900">
                  {isRtl ? "ملاحظات العقد: " : "Notes: "}
                </span>
                {contract.notes}
              </div>
            )}
          </SectionCard>

          {(contract.status === "completed" || contract.returnContractImageUrl) && (
            <SectionCard title={isRtl ? "بيانات الاستلام والإغلاق" : "Return & Handover Summary"}>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <DetailTileGrid
                    columns={2}
                    items={[
                      {
                        label: isRtl ? "الموظف المستلم" : "Receiving Employee",
                        value:
                          contract.receivedByUserName || contract.createdByUserName || "—",
                      },
                      {
                        label: isRtl ? "تاريخ ووقت الإعادة" : "Returned At",
                        value: (
                          <span className="font-mono" dir="ltr">
                            {contract.returnedAt
                              ? formatCompanyDateTime(contract.returnedAt)
                              : "—"}
                          </span>
                        ),
                      },
                      {
                        label: isRtl ? "أيام الإيجار الفعلية" : "Actual Days",
                        value: (
                          <span className="font-mono">
                            {contract.actualDays ?? contract.totalDays} {isRtl ? "يوم" : "d"}
                          </span>
                        ),
                      },
                      {
                        label: isRtl ? "حالة السيارة عند العودة" : "Return Condition",
                        value: contract.returnCondition || "—",
                      },
                    ]}
                  />
                </div>
                {contract.returnContractImageUrl && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                    <div className="mb-2 text-[11px] font-bold text-slate-700">
                      {isRtl ? "صورة العقد بعد التسليم" : "Signed Return Contract"}
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={contract.returnContractImageUrl}
                      alt="Signed return contract"
                      className="mx-auto max-h-40 rounded-lg object-contain"
                    />
                  </div>
                )}
              </div>
            </SectionCard>
          )}
        </div>
      )}

      {activeTab === "customer" && (
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-0.5">
          <SectionCard
            title={isRtl ? "بيانات العميل" : "Customer Details"}
            rightSlot={
              <Link
                href={customerHref(contract.customerId)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-revix-primary hover:underline"
              >
                <span>{isRtl ? "فتح ملف العميل" : "Open Customer"}</span>
                <RevixIcon name="arrow-up-right" size={13} />
              </Link>
            }
          >
            <DetailTileGrid
              columns={3}
              items={[
                {
                  label: isRtl ? "كود العميل" : "Customer ID",
                  value: (
                    <span className="font-mono font-bold text-revix-primary" dir="ltr">
                      {contract.customerCode || "—"}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "الاسم الكامل" : "Full Name",
                  value: (
                    <Link
                      href={customerHref(contract.customerId)}
                      className="font-bold text-revix-primary hover:underline"
                    >
                      {contract.customerName || "—"}
                    </Link>
                  ),
                },
                {
                  label: isRtl ? "رقم الهاتف" : "Phone",
                  value: (
                    <span className="font-mono" dir="ltr">
                      {contract.customerPhone || "—"}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "هاتف إضافي" : "Secondary Phone",
                  value: (
                    <span className="font-mono" dir="ltr">
                      {contract.customerSecondaryPhone || "—"}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "الجنسية" : "Nationality",
                  value: contract.customerNationality || "—",
                },
                {
                  label: isRtl ? "الهوية / الرقم المدني" : "National ID",
                  value: (
                    <span className="font-mono" dir="ltr">
                      {contract.customerNationalId || "—"}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "تاريخ انتهاء الهوية" : "ID Expiry Date",
                  value: (
                    <span className="font-mono" dir="ltr">
                      {contract.customerNationalIdExpiry || "—"}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "رقم الرخصة" : "Driver License",
                  value: (
                    <span className="font-mono" dir="ltr">
                      {contract.customerDriverLicenseNo || "—"}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "تاريخ انتهاء الرخصة" : "Driver License Expiry",
                  value: (
                    <span className="font-mono" dir="ltr">
                      {contract.customerLicenseExpiry || "—"}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "عنوان السكن" : "Address",
                  value: contract.customerAddress || "—",
                },
                {
                  label: isRtl ? "عنوان العمل" : "Work Address",
                  value: contract.customerWorkAddress || "—",
                },
              ]}
            />
          </SectionCard>

          {(contract.secondDriverName ||
            contract.secondDriverLicenseNo ||
            contract.secondDriverNationalId) && (
            <SectionCard title={isRtl ? "بيانات السائق الإضافي" : "Second Driver Details"}>
              <DetailTileGrid
                columns={3}
                items={[
                  {
                    label: isRtl ? "السائق الثاني / الإضافي" : "Second / Additional Driver",
                    value: contract.secondDriverName || "—",
                  },
                  {
                    label: isRtl ? "رخصة السائق الثاني" : "Second Driver License",
                    value: (
                      <span className="font-mono" dir="ltr">
                        {contract.secondDriverLicenseNo || "—"}
                      </span>
                    ),
                  },
                  {
                    label: isRtl ? "انتهاء رخصة السائق الثاني" : "2nd Driver License Expiry",
                    value: (
                      <span className="font-mono" dir="ltr">
                        {contract.secondDriverLicenseExpiry || "—"}
                      </span>
                    ),
                  },
                  {
                    label: isRtl ? "هوية السائق الثاني" : "Second Driver ID",
                    value: (
                      <span className="font-mono" dir="ltr">
                        {contract.secondDriverNationalId || "—"}
                      </span>
                    ),
                  },
                  {
                    label: isRtl ? "انتهاء بطاقة السائق الثاني" : "2nd Driver ID Expiry",
                    value: (
                      <span className="font-mono" dir="ltr">
                        {contract.secondDriverNationalIdExpiry || "—"}
                      </span>
                    ),
                  },
                ]}
              />
            </SectionCard>
          )}

          {(contract.sponsorName ||
            contract.sponsorNationalId ||
            contract.sponsorPhone) && (
            <SectionCard title={isRtl ? "بيانات الكفيل / الضامن" : "Sponsor Details"}>
              <DetailTileGrid
                columns={3}
                items={[
                  {
                    label: isRtl ? "اسم الكفيل" : "Sponsor Name",
                    value: contract.sponsorName || "—",
                  },
                  {
                    label: isRtl ? "هوية الكفيل" : "Sponsor National ID",
                    value: (
                      <span className="font-mono" dir="ltr">
                        {contract.sponsorNationalId || "—"}
                      </span>
                    ),
                  },
                  {
                    label: isRtl ? "هاتف الكفيل" : "Sponsor Phone",
                    value: (
                      <span className="font-mono" dir="ltr">
                        {contract.sponsorPhone || "—"}
                      </span>
                    ),
                  },
                ]}
              />
            </SectionCard>
          )}
        </div>
      )}

      {activeTab === "vehicle" && (
        <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
          <SectionCard
            title={isRtl ? "بيانات السيارة" : "Vehicle Details"}
            rightSlot={
              <Link
                href={vehicleHref(contract.vehicleId)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-revix-primary hover:underline"
              >
                <span>{isRtl ? "فتح ملف السيارة" : "Open Vehicle"}</span>
                <RevixIcon name="arrow-up-right" size={13} />
              </Link>
            }
          >
            <DetailTileGrid
              columns={3}
              items={[
                {
                  label: "Asset ID",
                  value: (
                    <span className="font-mono font-bold text-revix-primary" dir="ltr">
                      {contract.vehicleAssetCode || "—"}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "السيارة" : "Vehicle",
                  value: (
                    <Link
                      href={vehicleHref(contract.vehicleId)}
                      className="font-bold text-revix-primary hover:underline"
                    >
                      {contract.vehicleName || "—"}
                    </Link>
                  ),
                },
                {
                  label: isRtl ? "فاريانت السيارة" : "Vehicle Variant",
                  value:
                    [contract.vehicleMake, contract.vehicleModel, contract.vehicleModelYear]
                      .filter(Boolean)
                      .join(" ") ||
                    contract.vehicleName ||
                    "—",
                },
                {
                  label: isRtl ? "رقم اللوحة" : "Plate Number",
                  value: (
                    <span className="font-mono" dir="ltr">
                      {contract.vehiclePlate || "—"}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "اللون" : "Color",
                  value: contract.vehicleColor || "—",
                },
                {
                  label: isRtl ? "الشكل (Body Style)" : "Body Style",
                  value: contract.vehicleCategory || "—",
                },
                {
                  label: "SIPP",
                  value: (
                    <span className="font-mono" dir="ltr">
                      {contract.vehicleSippCode || "—"}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "عداد الخروج" : "Pickup Odometer",
                  value: (
                    <span className="font-mono" dir="ltr">
                      {Number(contract.pickupOdometer || 0).toLocaleString()} km
                    </span>
                  ),
                },
                {
                  label: isRtl ? "عداد العودة / المسافة" : "Return Odometer",
                  value: (
                    <span className="font-mono" dir="ltr">
                      {contract.returnOdometer != null
                        ? `${Number(contract.returnOdometer).toLocaleString()} km (${drivenKm?.toLocaleString()} km)`
                        : "—"}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "شركة التأمين" : "Insurance",
                  value: contract.vehicleInsuranceCompany || "—",
                },
                {
                  label: isRtl ? "انتهاء التأمين" : "Insurance Expiry",
                  value: (
                    <span className="font-mono" dir="ltr">
                      {contract.vehicleInsuranceExpiry || "—"}
                    </span>
                  ),
                },
              ]}
            />
          </SectionCard>
        </div>
      )}

      {activeTab === "finance" && (
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-0.5">
          <SectionCard
            title={isRtl ? "الملخص المالي للعقد" : "Contract Financial Summary"}
          >
            <DetailTileGrid
              columns={3}
              items={[
                {
                  label: isRtl ? "إجمالي العقد" : "Total Amount",
                  value: (
                    <span className="font-mono font-extrabold" dir="ltr">
                      {Number(contract.totalAmount || 0).toLocaleString()} {currency}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "المدفوع" : "Paid Amount",
                  value: (
                    <span className="font-mono font-bold text-emerald-700" dir="ltr">
                      {Number(contract.paidAmount || 0).toLocaleString()} {currency}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "المتبقي" : "Remaining",
                  value: (
                    <span className="font-mono font-bold text-amber-600" dir="ltr">
                      {remaining.toLocaleString()} {currency}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "إيجار اليوم" : "Daily Rate",
                  value: (
                    <span className="font-mono font-bold" dir="ltr">
                      {Number(contract.dailyRate || 0).toLocaleString()} {currency}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "الديبوزت" : "Deposit",
                  value: (
                    <span className="font-mono font-bold" dir="ltr">
                      {Number(contract.depositAmount || 0).toLocaleString()} {currency}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "المجموع الفرعي" : "Subtotal",
                  value: `${Number(contract.subtotal || 0).toLocaleString()} ${currency}`,
                },
                {
                  label: isRtl ? "الخصم" : "Discount",
                  value: `${Number(contract.discount || 0).toLocaleString()} ${currency}`,
                },
                {
                  label: isRtl ? "رسوم التأمين" : "Insurance Fee",
                  value: `${Number(contract.insuranceFee || 0).toLocaleString()} ${currency}`,
                },
                {
                  label: isRtl ? "رسوم إضافية" : "Extra Charges",
                  value: `${Number(contract.extraCharges || 0).toLocaleString()} ${currency}`,
                },
              ]}
            />
          </SectionCard>
        </div>
      )}

      {activeTab === "financials" && (
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-0.5">

          <div className="overflow-hidden rounded-xl border border-revix-border bg-revix-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-revix-border bg-revix-surface/50 px-4 py-3">
              <h2 className="text-sm font-bold text-revix-dark">
                {isRtl
                  ? `المبالغ المدفوعة (${vouchers.length})`
                  : `Paid Amount (${vouchers.length})`}
              </h2>
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setVoucherModal({ contract, type: "receipt" })}
                  className="h-8 text-xs"
                >
                  {isRtl ? "+ سند قبض" : "+ Receipt"}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setVoucherModal({ contract, type: "refund" })}
                  className="h-8 text-xs"
                >
                  {isRtl ? "+ سند مرتجع" : "+ Refund"}
                </Button>
              </div>
            </div>

            <DataTable className="w-full text-start text-xs">
              <thead>
                <tr className="border-b border-revix-border bg-revix-surface/70 text-[11px] font-semibold text-revix-secondary">
                  <th className="px-3.5 py-2.5 text-start">
                    {isRtl ? "الرقم" : "Receipt #"}
                  </th>
                  <th className="px-3 py-2.5 text-start">
                    {isRtl ? "النوع" : "Type"}
                  </th>
                  <th className="px-3 py-2.5 text-start">
                    {isRtl ? "المبلغ" : "Amount"}
                  </th>
                  <th className="px-3 py-2.5 text-start">
                    {isRtl ? "طريقة الدفع" : "Method"}
                  </th>
                  <th className="px-3 py-2.5 text-start">
                    {isRtl ? "البيان" : "Purpose"}
                  </th>
                  <th className="px-3 py-2.5 text-start">
                    {isRtl ? "التاريخ" : "Date"}
                  </th>
                  <th className="px-3 py-2.5 text-start">
                    {isRtl ? "الموظف" : "Employee"}
                  </th>
                  <th className="px-3.5 py-2.5 text-end">
                    {isRtl ? "إجراء" : "Action"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-revix-border/60">
                {vouchers.length === 0 ? (
                  <TableEmptyRow
                    colSpan={8}
                    title={isRtl ? "لا توجد دفعات مسجلة" : "No payments recorded"}
                    description={
                      isRtl
                        ? "أضف سند قبض أو مرتجع لتسجيل الدفعات على هذا العقد."
                        : "Add a receipt or refund to record payments on this contract."
                    }
                  />
                ) : (
                  vouchers.map((v) => {
                    const vMeta = VOUCHER_TYPE_META[v.voucherType];
                    const pm = PAYMENT_METHOD_LABELS[v.paymentMethod];
                    const cleanTypeLabel = isRtl
                      ? vMeta.ar
                      : vMeta.en.replace(/\s*VOUCHER/i, "");
                    const methodExtra = [
                      v.referenceNo ? `${isRtl ? "مرجع:" : "Ref:"} ${v.referenceNo}` : "",
                      v.bankName || "",
                    ]
                      .filter(Boolean)
                      .join(" · ");
                    return (
                      <tr key={v.id} className="hover:bg-revix-surface/35">
                        <td className="px-3.5 py-2.5 font-medium text-revix-primary tabular-nums whitespace-nowrap" dir="ltr">
                          {v.voucherNumber.replace(/^RV-/i, "REC-").replace(/^RF-/i, "REF-")}
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap">
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${vMeta.badgeCls}`}
                          >
                            {cleanTypeLabel}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 font-medium text-revix-dark tabular-nums whitespace-nowrap" dir="ltr">
                          {v.amount.toLocaleString()} {v.currencyCode}
                        </td>
                        <td className="px-3 py-2.5 font-medium text-revix-dark">
                          {isRtl ? pm.ar : pm.en}
                        </td>
                        <td className="px-3 py-2.5 font-medium text-revix-secondary whitespace-nowrap">
                          {v.description ? v.description.split(" — ")[0] : "—"}
                        </td>
                        <td className="px-3 py-2.5 font-medium text-revix-secondary tabular-nums whitespace-nowrap" dir="ltr">
                          {v.paymentDate}
                        </td>
                        <td className="px-3 py-2.5 font-medium text-revix-dark whitespace-nowrap">
                          {v.createdByUserName || "—"}
                        </td>
                        <td className="px-3.5 py-2.5 text-end whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              type="button"
                              variant="secondary"
                              onClick={() => setViewingVoucher(v)}
                              className="!min-h-0 h-8 rounded-lg px-2.5 py-0 text-[11px]"
                            >
                              <span>{isRtl ? "التفاصيل" : "Details"}</span>
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              onClick={() => setPrintingVoucher(v)}
                              className="!min-h-0 h-8 rounded-lg px-3 py-0 text-[11px]"
                            >
                              <RevixIcon name="file-text" size={13} />
                              <span>{isRtl ? "طباعة" : "Print"}</span>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </DataTable>
          </div>
        </div>
      )}

      {activeTab === "extension" && (
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-0.5">
          <SectionCard title={isRtl ? "تمديد مدة العقد" : "Extend Rental Period"}>
            {contract.status === "active" ? (
              <ExtendContractForm
                key={`${contract.id}-${contract.endDate}`}
                contract={contract}
                isRtl={isRtl}
                inline
              />
            ) : (
              <p className="text-xs text-slate-500">
                {isRtl
                  ? "لا يمكن تمديد هذا العقد لأن حالته الحالية ليست مفتوحة."
                  : "This contract cannot be extended because it is no longer active."}
              </p>
            )}
          </SectionCard>

          <div className="overflow-hidden rounded-xl border border-revix-border bg-revix-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-revix-border bg-revix-surface/50 px-4 py-3">
              <h2 className="text-sm font-bold text-revix-dark">
                {isRtl
                  ? `سجل التمديدات (${extensions.length})`
                  : `Extension History (${extensions.length})`}
              </h2>
            </div>

            <DataTable className="w-full text-start text-xs">
              <thead>
                <tr className="border-b border-revix-border bg-revix-surface/70 text-[11px] font-semibold text-revix-secondary">
                  <th className="px-3.5 py-2.5 text-start">
                    {isRtl ? "رقم التمديد" : "Extension #"}
                  </th>
                  <th className="px-3 py-2.5 text-start">
                    {isRtl ? "بداية التمديد" : "Start Date"}
                  </th>
                  <th className="px-3 py-2.5 text-start">
                    {isRtl ? "المدة" : "Days"}
                  </th>
                  <th className="px-3 py-2.5 text-start">
                    {isRtl ? "نهاية التمديد" : "End Date"}
                  </th>
                  <th className="px-3 py-2.5 text-start">
                    {isRtl ? "القيمة" : "Cost"}
                  </th>
                  <th className="px-3 py-2.5 text-start">
                    {isRtl ? "العملة" : "Currency"}
                  </th>
                  <th className="px-3 py-2.5 text-start">
                    {isRtl ? "الموظف" : "Employee"}
                  </th>
                  <th className="px-3.5 py-2.5 text-start">
                    {isRtl ? "ملاحظات" : "Notes"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-revix-border/60">
                {extensions.length === 0 ? (
                  <TableEmptyRow
                    colSpan={8}
                    title={isRtl ? "لا توجد تمديدات مسجلة" : "No extensions recorded"}
                    description={
                      isRtl
                        ? "استخدم النموذج أعلاه لتمديد مدة العقد وتسجيله هنا."
                        : "Use the form above to extend the contract period."
                    }
                  />
                ) : (
                  extensions.map((ext) => (
                    <tr key={ext.id} className="hover:bg-revix-surface/35">
                      <td className="px-3.5 py-2.5 font-medium text-revix-primary tabular-nums whitespace-nowrap" dir="ltr">
                        EX-{String(ext.extensionNumber).padStart(2, "0")}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-revix-secondary tabular-nums whitespace-nowrap" dir="ltr">
                        {ext.startDate}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-revix-dark tabular-nums whitespace-nowrap">
                        {ext.addedDays} {isRtl ? "يوم" : ext.addedDays === 1 ? "day" : "days"}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-revix-dark tabular-nums whitespace-nowrap" dir="ltr">
                        {ext.endDate}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-emerald-700 tabular-nums whitespace-nowrap" dir="ltr">
                        {Number(ext.extensionCost || 0).toLocaleString()}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-revix-secondary whitespace-nowrap" dir="ltr">
                        {currency}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-revix-dark whitespace-nowrap">
                        {ext.createdByUserName || "—"}
                      </td>
                      <td className="px-3.5 py-2.5 font-medium text-revix-secondary">
                        {ext.notes || "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </DataTable>
          </div>
        </div>
      )}

      {activeTab === "activity" && (
        <ActivityTimeline
          entityType="rental_contract"
          entityId={contract.id}
          isRtl={isRtl}
          title={isRtl ? "سجل إجراءات العقد" : "Contract Activity Timeline"}
          participantsLabel={isRtl ? "مسؤولو العقد" : "Contract Participants"}
          participants={[
            { label: isRtl ? "أنشأ العقد" : "Created by", value: contract.createdByUserName },
            { label: isRtl ? "استلم السيارة" : "Received by", value: contract.receivedByUserName },
            { label: isRtl ? "ألغى العقد" : "Cancelled by", value: contract.cancelledByUserName },
          ]}
        />
      )}

      {/* Modals */}
      <RentalContractPrintModal
        contract={printingContract}
        isRtl={isRtl}
        onClose={() => setPrintingContract(null)}
        onSigned={(updated) => setPrintingContract(updated)}
      />

      <CompleteContractModal
        contract={completingContract}
        isRtl={isRtl}
        onClose={() => setCompletingContract(null)}
      />

      <ExtendContractModal
        contract={extendingContract}
        isRtl={isRtl}
        onClose={() => setExtendingContract(null)}
      />

      <ContractVoucherModal
        contract={voucherModal?.contract ?? null}
        initialVoucherType={voucherModal?.type ?? "receipt"}
        isRtl={isRtl}
        onClose={() => setVoucherModal(null)}
      />

      <DirectVoucherPrinter
        voucher={printingVoucher}
        contract={contract}
        isRtl={isRtl}
        onDone={() => setPrintingVoucher(null)}
      />

      <StudioModal
        isOpen={Boolean(viewingVoucher)}
        onClose={() => setViewingVoucher(null)}
        maxWidthClass="max-w-lg"
        title={
          viewingVoucher
            ? `${viewingVoucher.voucherNumber.replace(/^RV-/i, "REC-").replace(/^RF-/i, "REF-")} — ${
                isRtl ? "تفاصيل الدفعة" : "Payment Details"
              }`
            : ""
        }
      >
        {viewingVoucher && (
          <div className="space-y-4" dir={isRtl ? "rtl" : "ltr"}>
            <DetailTileGrid
              columns={2}
              items={[
                {
                  label: isRtl ? "الرقم" : "Receipt #",
                  value: (
                    <span className="font-mono font-bold text-revix-primary" dir="ltr">
                      {viewingVoucher.voucherNumber.replace(/^RV-/i, "REC-").replace(/^RF-/i, "REF-")}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "المبلغ" : "Amount",
                  value: (
                    <span className="font-mono font-extrabold" dir="ltr">
                      {viewingVoucher.amount.toLocaleString()} {viewingVoucher.currencyCode}
                    </span>
                  ),
                },
                {
                  label: isRtl ? "طريقة الدفع" : "Payment Method",
                  value: isRtl
                    ? PAYMENT_METHOD_LABELS[viewingVoucher.paymentMethod].ar
                    : PAYMENT_METHOD_LABELS[viewingVoucher.paymentMethod].en,
                },
                {
                  label: isRtl ? "التاريخ" : "Date",
                  value: (
                    <span className="font-mono" dir="ltr">
                      {viewingVoucher.paymentDate}
                    </span>
                  ),
                },
                ...(viewingVoucher.paymentMethod !== "cash"
                  ? [
                      {
                        label:
                          viewingVoucher.paymentMethod === "knet"
                            ? isRtl
                              ? "رقم التفويض / المرجع"
                              : "Auth / Track Ref No."
                            : viewingVoucher.paymentMethod === "link"
                              ? isRtl
                                ? "رقم المعاملة / المرجع"
                                : "Transaction / Link Ref No."
                              : viewingVoucher.paymentMethod === "bank_transfer"
                                ? isRtl
                                  ? "رقم الحوالة البنكية"
                                  : "Transfer Ref No."
                                : isRtl
                                  ? "رقم الشيك"
                                  : "Cheque No.",
                        value: (
                          <span className="font-mono" dir="ltr">
                            {viewingVoucher.referenceNo || "—"}
                          </span>
                        ),
                      },
                      ...(viewingVoucher.paymentMethod === "knet" ||
                      viewingVoucher.paymentMethod === "bank_transfer" ||
                      viewingVoucher.paymentMethod === "cheque"
                        ? [
                            {
                              label:
                                viewingVoucher.paymentMethod === "knet"
                                  ? isRtl
                                    ? "البنك / جهاز الدفع"
                                    : "Bank / POS Terminal"
                                  : viewingVoucher.paymentMethod === "bank_transfer"
                                    ? isRtl
                                      ? "اسم البنك"
                                      : "Bank Name"
                                    : isRtl
                                      ? "البنك المسحوب عليه"
                                      : "Issuing Bank",
                              value: viewingVoucher.bankName || "—",
                            },
                          ]
                        : []),
                    ]
                  : []),
                {
                  label: isRtl ? "البيان" : "Purpose",
                  value: viewingVoucher.description
                    ? viewingVoucher.description.split(" — ")[0]
                    : "—",
                },
                {
                  label: isRtl ? "الموظف" : "Employee",
                  value: viewingVoucher.createdByUserName || "—",
                },
              ]}
            />
            <div className="flex justify-end gap-2 border-t border-revix-border pt-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setViewingVoucher(null)}
              >
                {isRtl ? "إغلاق" : "Close"}
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => {
                  const target = viewingVoucher;
                  setViewingVoucher(null);
                  setPrintingVoucher(target);
                }}
              >
                <RevixIcon name="file-text" size={14} />
                <span>{isRtl ? "طباعة" : "Print"}</span>
              </Button>
            </div>
          </div>
        )}
      </StudioModal>

      {isCancelOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
          onClick={() => !isCancelling && setIsCancelOpen(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-rose-100 bg-rose-50/70 px-5 py-3.5">
              <h3 className="text-sm font-bold text-rose-800">
                {isRtl
                  ? `تأكيد إلغاء العقد ${contract.contractNumber}`
                  : `Confirm Cancellation (${contract.contractNumber})`}
              </h3>
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => setIsCancelOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-rose-500 hover:bg-rose-100"
              >
                <RevixIcon name="x" size={15} />
              </button>
            </div>
            <div className="space-y-3 p-5 text-xs">
              {cancelError && <Alert variant="error" message={cancelError} />}
              <p className="text-slate-700">
                {isRtl
                  ? "هل أنت متأكد من إلغاء هذا العقد؟ سيتم تسجيل اسمك في سجل العقد."
                  : "Are you sure you want to cancel this contract? Your name will be logged."}
              </p>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={isCancelling}
                  onClick={() => setIsCancelOpen(false)}
                >
                  {isRtl ? "تراجع" : "Keep"}
                </Button>
                <button
                  type="button"
                  disabled={isCancelling}
                  onClick={async () => {
                    setCancelError(null);
                    try {
                      await cancelContract(contract.id).unwrap();
                      setIsCancelOpen(false);
                    } catch {
                      setCancelError(
                        isRtl ? "تعذر إلغاء العقد." : "Failed to cancel contract.",
                      );
                    }
                  }}
                  className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl bg-rose-600 px-4 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
                >
                  {isCancelling
                    ? isRtl
                      ? "جاري الإلغاء..."
                      : "Cancelling..."
                    : isRtl
                      ? "تأكيد الإلغاء"
                      : "Confirm Cancel"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
