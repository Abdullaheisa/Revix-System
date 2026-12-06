"use client";
import { DataTable } from "@/components/ui/DataTable";
import { TableEmptyRow } from "@/components/ui/EmptyState";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { parseFleetResourceRoute, purchaseOrderHref, vehicleHref } from "@/lib/workspace/resourceRoutes";
import { navigateBackOrFallback } from "@/lib/workspace/useSmartBack";
import { ResourceFeedback } from "@/components/shared/ResourceFeedback";
import { useGetPurchaseOrderQuery } from "@/store/api/fleetApi";
import NextImage from "next/image";

import { getApiErrorMessage } from "@/lib/api/errors";

import { useEffect, useMemo, useState } from "react";
import { ConvertPoVehiclePage } from "./ConvertPoVehiclePage";
import { PurchaseInvoiceEditorPage } from "@/components/finance/PurchaseInvoiceEditorPage";
import { PurchaseInvoiceDocumentView } from "@/components/finance/PurchaseInvoiceDocumentView";
import { PaymentMethodFields } from "@/components/finance/PaymentMethodFields";
import { ActivityTimeline } from "./ActivityTimeline";
import { SignaturePadModal } from "@/components/shared/SignaturePadModal";
import { formatCompanyDate, formatCompanyDateTime } from "@/lib/date/companyDate";
import { useAppDispatch } from "@/store/hooks";
import { navigateToWorkspacePage, setPendingFleetReceiveContext } from "@/store/slices/workspaceSlice";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { RevixSelect } from "@/components/ui/RevixSelect";
import { RevixDatePicker } from "@/components/ui/RevixDatePicker";
import { RevixPagination } from "@/components/ui/RevixPagination";
import { CitySelectField, CountrySelectField, DetailTileCard, RevixConfirmModal, StudioModal } from "@/components/shared/workspace";
import { getCitiesForCountry } from "@/lib/workspace/countryCatalog";
import { usePersistedPage } from "@/lib/workspace/usePersistedPage";
import {
  useConvertPurchaseOrderToInvoiceMutation,
  useCreatePurchaseOrderMutation,
  useCreateVendorMutation,
  useIssuePurchaseInvoiceMutation,
  useLazyListPurchaseOrdersQuery,
  useListPurchaseOrdersQuery,
  useListVariantsQuery,
  useListVehiclesQuery,
  useListVendorsQuery,
  useReceiveVehicleMutation,
  useRecordPurchaseInvoicePaymentMutation,
  useSignPurchaseOrderMutation,
  useUpdatePurchaseOrderStatusMutation,
  type CreatePurchaseOrderItemInput,
  type InvoiceDiscountType,
  type PaymentTermsType,
  type PurchaseOrderDto,
  type PurchaseOrderStatus,
  type VendorCategory,
  type VendorDto,
} from "@/store/api/fleetApi";
import {
  ADJUSTMENT_ACCOUNTS,
  BANK_CASH_ACCOUNTS,
  EXPENSE_ASSET_ACCOUNTS,
  PAYABLE_ACCOUNTS,
  PAYMENT_METHOD_OPTIONS,
  formatAccountLabel,
} from "@/lib/finance/accounts";
import { exportStyledExcel } from "@/lib/export/excelExport";
import { useGetWorkspaceContextQuery } from "@/store/api/workspaceApi";
import type { BranchDto } from "@/store/api/workspaceApi";
import { PaymentTermsSelector } from "./PaymentTermsSelector";
import { formatVendorPaymentTerms } from "@/lib/fleet/paymentTerms";

interface PurchaseOrdersPanelProps {
  isRtl: boolean;
  branches: BranchDto[];
  activeBranch: BranchDto | null;
}

const PO_STATUS_LABELS: Record<
  PurchaseOrderStatus,
  { en: string; ar: string; badgeClass: string }
> = {
  draft: {
    en: "Draft",
    ar: "مسودة",
    badgeClass: "bg-revix-surface text-revix-secondary border-revix-border",
  },
  pending_approval: {
    en: "Pending Approval",
    ar: "بانتظار الاعتماد",
    badgeClass: "bg-revix-warning-soft text-revix-warning border-revix-warning/30",
  },
  approved: {
    en: "Approved & Ordered",
    ar: "معتمد وقيد التوريد",
    badgeClass: "bg-revix-info-soft text-revix-info border-revix-info/30",
  },
  partially_received: {
    en: "Partially Received",
    ar: "مستلم جزئيًا",
    badgeClass: "bg-revix-primary/10 text-revix-primary border-revix-primary/30",
  },
  completed: {
    en: "Completed",
    ar: "مكتمل التوريد",
    badgeClass: "bg-revix-accent-soft text-revix-accent border-revix-accent/30",
  },
  cancelled: {
    en: "Cancelled",
    ar: "ملغي",
    badgeClass: "bg-revix-alert-soft text-revix-alert border-revix-alert/30",
  },
};

export function PurchaseOrdersPanel({ isRtl, branches, activeBranch }: PurchaseOrdersPanelProps) {
  const router = useRouter(); const pathname = usePathname(); const searchParams = useSearchParams();
  const resourceRoute = parseFleetResourceRoute(pathname);
  const detailId = resourceRoute?.id || searchParams.get("id");
  const isCreateModalOpen = resourceRoute?.action === "create" || searchParams.get("mode") === "create";
  const isConvertingVehicle = resourceRoute?.action === "receive";
  const { data: detailResponse, isLoading: isLoadingDetail, isFetching: isFetchingDetail, error: detailError, refetch: refetchDetail } = useGetPurchaseOrderQuery(detailId ?? "", { skip: !detailId });
  const selectedPoForDetails = detailId ? detailResponse?.data ?? null : null;
  const setIsConvertingVehicle = (receive: boolean) => { if (detailId) router.push(purchaseOrderHref(detailId, receive ? "receive" : undefined)); };
  const { data: wsContext } = useGetWorkspaceContextQuery();
  const membership = wsContext?.data.membership ?? null;
  const canApprovePo =
    !membership ||
    membership.roleCode === "owner" ||
    membership.roleCode === "ceo" ||
    membership.roleCode === "finance_manager" ||
    Boolean(membership.permissions.purchase_orders?.includes("approve")) ||
    Boolean(membership.permissions.finance?.includes("approve"));

  const selectedBranchId = activeBranch?.id || "all";
  const [page, setPage] = usePersistedPage("fleet/purchase-orders");
  const pageSize = 15;

  const [pendingDeletePo, setPendingDeletePo] = useState<PurchaseOrderDto | null>(null);

  const { data, isLoading, refetch, isFetching } = useListPurchaseOrdersQuery({
    page,
    pageSize,
  });
  const [triggerExportPos, { isFetching: isExportingPos }] = useLazyListPurchaseOrdersQuery();

  const dispatch = useAppDispatch();

  const { data: variantsData } = useListVariantsQuery();
  const { data: vendorsData } = useListVendorsQuery();
  const { data: vehiclesData } = useListVehiclesQuery();

  const [createPurchaseOrder, { isLoading: isCreating }] = useCreatePurchaseOrderMutation();
  const [createVendor, { isLoading: isCreatingVendor }] = useCreateVendorMutation();
  const [updateStatus, { isLoading: isUpdatingStatus }] = useUpdatePurchaseOrderStatusMutation();
  const [receiveVehicle, { isLoading: isReceiving }] = useReceiveVehicleMutation();
  const [recordInvoicePayment, { isLoading: isRecordingInvoicePay }] = useRecordPurchaseInvoicePaymentMutation();
  const [issuePurchaseInvoice, { isLoading: isIssuingInvoice }] = useIssuePurchaseInvoiceMutation();
  const [convertPoToInvoice, { isLoading: isConvertingToInvoice }] = useConvertPurchaseOrderToInvoiceMutation();
  const [signPurchaseOrder, { isLoading: isSigning }] = useSignPurchaseOrderMutation();
  const [unitPaging, setUnitPaging] = useState({ id: "", page: 1 });
  const [detailSection, setDetailSection] = useState<"vehicles" | "invoice" | "terms" | "activity">("vehicles");
  const [isSignModalOpen, setIsSignModalOpen] = useState(false);

  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const fieldError = (invalid: boolean, step: number) => checkedSteps.includes(step) && invalid ? <p role="alert" className="mt-1 border-t border-red-500 pt-1 text-xs text-red-600">{isRtl ? "أكمل هذا الحقل" : "Complete this field"}</p> : null;
  const [createStep, setCreateStep] = useState(1);


  const [receivingPo, setReceivingPo] = useState<PurchaseOrderDto | null>(null);

  // Form State for Create PO
  const [formBranchId, setFormBranchId] = useState(activeBranch?.id || branches[0]?.id || "");
  const [formVendorId, setFormVendorId] = useState("");
  const [formUpfrontPaid, setFormUpfrontPaid] = useState<number>(0);
  const [formInstallmentsCount, setFormInstallmentsCount] = useState<number>(1);
  const [formPaymentTermsType, setFormPaymentTermsType] = useState<PaymentTermsType>("net_terms");
  const [formPaymentTermsDays, setFormPaymentTermsDays] = useState<number>(30);
  const [formPaymentTermsConfig, setFormPaymentTermsConfig] = useState<string | null>("Net 30");
  const [formPaymentScheduleSummary, setFormPaymentScheduleSummary] = useState<string>("");
  const [formVendorInvoiceRef, setFormVendorInvoiceRef] = useState("");
  const [formInvoiceIssueDate, setFormInvoiceIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [formInvoiceDueDate, setFormInvoiceDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });
  const [isConvertInvoiceModalOpen, setIsConvertInvoiceModalOpen] = useState(false);
  const [convertInvoiceError, setConvertInvoiceError] = useState<string | null>(null);
  const [formInvSubject, setFormInvSubject] = useState("");
  const [formInvDiscountType, setFormInvDiscountType] = useState<InvoiceDiscountType>("fixed");
  const [formInvDiscountValue, setFormInvDiscountValue] = useState<string>("0");
  const [formInvTaxRate, setFormInvTaxRate] = useState<string>("0");
  const [formInvAdjustmentAmount, setFormInvAdjustmentAmount] = useState<string>("0");
  const [formInvAdjustmentLabel, setFormInvAdjustmentLabel] = useState("");
  const [formInvNotes, setFormInvNotes] = useState("");
  const [formInvTerms, setFormInvTerms] = useState("");
  const [formInvAttachmentName, setFormInvAttachmentName] = useState<string | null>(null);
  const [formInvAttachmentDataUrl, setFormInvAttachmentDataUrl] = useState<string | null>(null);
  const [formInvExpenseAccount, setFormInvExpenseAccount] = useState("1510");
  const [formInvPayableAccount, setFormInvPayableAccount] = useState("2110");
  const [formInvAdjustmentAccount, setFormInvAdjustmentAccount] = useState("5290");
  const [formInvMarkPaid, setFormInvMarkPaid] = useState(false);
  const [formInvPayMethod, setFormInvPayMethod] = useState("bank_transfer");
  const [formInvBankAccount, setFormInvBankAccount] = useState("1110");
  const [formInvPayRef, setFormInvPayRef] = useState("");
  const [formNotes, setFormNotes] = useState("");
  // Quick payment state on PO Invoice detail tab
  const [poPayAmount, setPoPayAmount] = useState("");
  const [poPayMethod, setPoPayMethod] = useState("bank_transfer");
  const [poPayBankAccount, setPoPayBankAccount] = useState("1110");
  const [poPayRef, setPoPayRef] = useState("");
  const [isPoPayModalOpen, setIsPoPayModalOpen] = useState(false);
  const [formItems, setFormItems] = useState<CreatePurchaseOrderItemInput[]>([
    { variantId: "", quantity: 1, unitPrice: 0, vin: "", color: "", notes: "" },
  ]);
  const [isChassisModalOpen, setIsChassisModalOpen] = useState(false);
  const [chassisByUnitKey, setChassisByUnitKey] = useState<Record<string, string>>({});
  const [draftChassisByUnitKey, setDraftChassisByUnitKey] = useState<Record<string, string>>({});
  const [createError, setCreateError] = useState<string | null>(null);

  // Inline Quick Add Vendor Modal State (inside Create PO)
  const [isAddVendorModalOpen, setIsAddVendorModalOpen] = useState(false);
  const [justCreatedVendor, setJustCreatedVendor] = useState<VendorDto | null>(null);
  const [newVendorName, setNewVendorName] = useState("");
  const [newVendorLegalName, setNewVendorLegalName] = useState("");
  const [newVendorCategory, setNewVendorCategory] = useState<VendorCategory>("dealership");
  const [newVendorContact, setNewVendorContact] = useState("");
  const [newVendorPhone, setNewVendorPhone] = useState("");
  const [newVendorEmail, setNewVendorEmail] = useState("");
  const [newVendorCountry, setNewVendorCountry] = useState(
    activeBranch?.countryCode || wsContext?.data?.company?.countryCode || "EG",
  );
  const [newVendorCity, setNewVendorCity] = useState(
    activeBranch?.city || wsContext?.data?.company?.city || "Cairo",
  );
  const [newVendorCr, setNewVendorCr] = useState("");
  const [newVendorTax, setNewVendorTax] = useState("");
  const [newVendorError, setNewVendorError] = useState<string | null>(null);

  // Form State for Receiving Vehicle
  const [recvItemId, setRecvItemId] = useState("");
  const [recvVin, setRecvVin] = useState("");
  const [recvPlate, setRecvPlate] = useState("");
  const [recvKeyNumber, setRecvKeyNumber] = useState("");
  const [recvColor, setRecvColor] = useState("White");
  const [recvMileage, setRecvMileage] = useState(15);
  const [recvNotes, setRecvNotes] = useState("");
  const [recvError, setRecvError] = useState<string | null>(null);

  const purchaseOrders = useMemo(() => data?.data ?? [], [data?.data]);
  const totalPurchaseOrders = data?.pagination?.totalItems ?? purchaseOrders.length;
  const variants = useMemo(() => variantsData?.data ?? [], [variantsData?.data]);

  const syncPoUrl = (opts: { id?: string | null; mode?: "create" | null }, push = false) => {
 const params = new URLSearchParams(searchParams.toString()); for (const key of ["id", "mode", "tab"]) params.delete(key);
 const path = purchaseOrderHref(opts.id, opts.mode === "create" ? "create" : undefined);
 const href = path + (params.size ? "?" + params : "");
 if (push) router.push(href); else router.replace(href);
};

  const openPoDetails = (po: PurchaseOrderDto) => {


    syncPoUrl({ id: po.id }, true);
  };

  const closePoDetails = () => {
    navigateBackOrFallback(router, purchaseOrderHref());
  };

  const closeCreatePo = () => {

    syncPoUrl({}, true);
  };



  const nextAssetBaseSeq = useMemo(() => {
    let maxSeq = 0;
    for (const v of vehiclesData?.data ?? []) {
      if (v.assetCode) {
        const m = /^(?:VEH-)?(\d+)$/.exec(v.assetCode);
        if (m) maxSeq = Math.max(maxSeq, Number(m[1]));
      }
    }
    for (const p of purchaseOrders) {
      for (const it of p.items ?? []) {
        if (it.assetCode) {
          const m = /^(?:VEH-)?(\d+)$/.exec(it.assetCode);
          if (m) maxSeq = Math.max(maxSeq, Number(m[1]));
        }
      }
    }
    return maxSeq;
  }, [vehiclesData?.data, purchaseOrders]);

  const expandedVehicleUnits = useMemo(() => {
    const units: Array<{
      key: string;
      previewAssetCode: string;
      rowIndex: number;
      unitIndex: number;
      variantId: string;
      variantLabel: string;
      color: string;
      unitPrice: number;
      notes?: string | null;
    }> = [];
    let seq = nextAssetBaseSeq;
    formItems.forEach((item, rowIndex) => {
      const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
      const v = variants.find((vr) => vr.id === item.variantId);
      const variantLabel = v ? [v.make, v.model, v.trim].filter(Boolean).join(" ") : "—";
      for (let u = 0; u < qty; u++) {
        seq += 1;
        units.push({
          key: `${rowIndex}-${u}`,
          previewAssetCode: String(seq).padStart(4, "0"),
          rowIndex,
          unitIndex: u,
          variantId: item.variantId,
          variantLabel,
          color: item.color || "",
          unitPrice: Number(item.unitPrice) || 0,
          notes: item.notes ?? null,
        });
      }
    });
    return units;
  }, [formItems, variants, nextAssetBaseSeq]);
  const vendors = useMemo(() => {
    const base = vendorsData?.data ?? [];
    if (justCreatedVendor && !base.some((v) => v.id === justCreatedVendor.id)) {
      return [justCreatedVendor, ...base];
    }
    return base;
  }, [vendorsData?.data, justCreatedVendor]);

  function openQuickAddVendorModal() {
    const defaultCountry =
      activeBranch?.countryCode || wsContext?.data?.company?.countryCode || "EG";
    const cities = getCitiesForCountry(defaultCountry);
    setNewVendorName("");
    setNewVendorLegalName("");
    setNewVendorCategory("dealership");
    setNewVendorContact("");
    setNewVendorPhone("");
    setNewVendorEmail("");
    setNewVendorCountry(defaultCountry);
    setNewVendorCity(activeBranch?.city || cities[0]?.value || "Cairo");
    setNewVendorCr("");
    setNewVendorTax("");
    setNewVendorError(null);
    setIsAddVendorModalOpen(true);
  }

  async function handleQuickCreateVendor(e: React.FormEvent) {
    e.preventDefault();
    setNewVendorError(null);
    if (!newVendorName.trim() || !newVendorContact.trim() || !newVendorPhone.trim()) {
      setNewVendorError(
        isRtl
          ? "برجاء إدخال اسم المورد، مسؤول التواصل، ورقم الهاتف."
          : "Please enter vendor name, contact person, and phone number.",
      );
      return;
    }

    try {
      const res = await createVendor({
        name: newVendorName.trim(),
        legalName: newVendorLegalName.trim() || null,
        category: newVendorCategory,
        contactPerson: newVendorContact.trim(),
        phone: newVendorPhone.trim(),
        email: newVendorEmail.trim() || null,
        countryCode: newVendorCountry.trim().toUpperCase(),
        city: newVendorCity.trim() || "Cairo",
        commercialRegister: newVendorCr.trim() || null,
        taxNumber: newVendorTax.trim() || null,
        paymentTermsDays: 30,
        paymentTermsType: "net_terms",
        paymentTermsConfig: "Net 30",
      }).unwrap();

      const createdV = res.data;
      if (createdV) {
        setJustCreatedVendor(createdV);
        setFormVendorId(createdV.id);
        const terms = formatVendorPaymentTerms(createdV, isRtl);
        setFormPaymentTermsType(terms.type);
        setFormPaymentTermsDays(createdV.paymentTermsDays ?? 30);
        setFormPaymentTermsConfig(createdV.paymentTermsConfig || null);
      }
      setIsAddVendorModalOpen(false);
    } catch (err: unknown) {
      setNewVendorError(
        getApiErrorMessage(err) ||
          (isRtl ? "تعذر إضافة المورد." : "Failed to create vendor."),
      );
    }
  }


  const formCalculatedTotal = useMemo(() => {
    return formItems.reduce(
      (sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0),
      0,
    );
  }, [formItems]);

  function handleOpenCreateModal() {
    setCreateStep(1);
    setCheckedSteps([]);
    const defaultVendor = vendors[0];
    setFormBranchId(activeBranch?.id || branches[0]?.id || "");
    setFormVendorId(defaultVendor?.id || "");
    setFormUpfrontPaid(0);
    setFormInstallmentsCount(1);
    if (defaultVendor) {
      const terms = formatVendorPaymentTerms(defaultVendor, isRtl);
      setFormPaymentTermsType(terms.type);
      setFormPaymentTermsDays(defaultVendor.paymentTermsDays ?? 30);
      setFormPaymentTermsConfig(defaultVendor.paymentTermsConfig || null);
    } else {
      setFormPaymentTermsType("net_terms");
      setFormPaymentTermsDays(30);
      setFormPaymentTermsConfig("Net 30");
    }
    setFormPaymentScheduleSummary("");
    setFormVendorInvoiceRef("");
    const due = new Date();
    due.setDate(due.getDate() + (defaultVendor?.paymentTermsDays ?? 30));
    setFormInvoiceDueDate(due.toISOString().slice(0, 10));
    setFormNotes("");
    const defaultVariantId = variants[0]?.id || "";
    setFormItems([
      { variantId: defaultVariantId, quantity: 1, unitPrice: 0, vin: "", color: "", notes: "" },
      { variantId: defaultVariantId, quantity: 1, unitPrice: 0, vin: "", color: "", notes: "" },
      { variantId: defaultVariantId, quantity: 1, unitPrice: 0, vin: "", color: "", notes: "" },
    ]);
    setCreateError(null);

    syncPoUrl({ mode: "create" }, true);
  }

  function handleAddLineItem() {
    setFormItems((prev) => [
      ...prev,
      {
        variantId: variants[0]?.id || "",
        quantity: 1,
        unitPrice: 0,
        notes: "",
      },
    ]);
  }

  function handleRemoveLineItem(index: number) {
    if (formItems.length <= 1) return;
    setFormItems((prev) => prev.filter((_, idx) => idx !== index));
  }

  function handleItemChange<K extends keyof CreatePurchaseOrderItemInput>(
    index: number,
    field: K,
    val: CreatePurchaseOrderItemInput[K],
  ) {
    setFormItems((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index]!, [field]: val };
      return copy;
    });
  }

  function handlePrintLpo(po: PurchaseOrderDto) {
    const printWin = window.open("", "_blank", "width=900,height=1000");
    if (!printWin) {
      window.print();
      return;
    }

    const tz = po.companyTimezone || activeBranch?.timezone || undefined;
    const orderDateStr = formatCompanyDate(po.orderDate, { timezone: tz, locale: "en-GB" });
    const companyTitle = po.companyName || "Company";
    const matchedVendor = vendors.find((v) => v.id === po.vendorId);
    const attentionPerson = matchedVendor?.contactPerson?.trim() || "";
    const companyHeaderHtml = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:2px solid #1f2937;padding-bottom:12px;margin-bottom:18px;">
        <div style="display:flex;align-items:center;">
          ${po.companyLogoUrl ? `<img src="${po.companyLogoUrl}" alt="${companyTitle}" style="height:30px;max-width:120px;width:auto;object-fit:contain;" />` : `<div style="font-size:14px;font-weight:700;color:#111;">${companyTitle}</div>`}
        </div>
        ${
          po.parentCompanyLogoUrl
            ? `<div style="display:flex;align-items:center;">
                <img src="${po.parentCompanyLogoUrl}" alt="${po.parentCompanyName || "Parent"}" style="height:28px;max-width:110px;width:auto;object-fit:contain;" />
              </div>`
            : ""
        }
      </div>
    `;

    const rowsHtml = (po.items ?? [])
      .map((item, idx) => {
        const v = variants.find((vr) => vr.id === item.variantId);
        const variation = v ? `${v.make} ${v.model} ${v.trim}` : item.variantId;
        const year = v?.modelYear || "—";
        return `
          <tr>
            <td style="text-align:center;font-family:monospace;font-weight:700;">${item.assetCode || idx + 1}</td>
            <td style="font-weight:600;">${variation}</td>
            <td style="font-family:monospace;">${item.vin || "—"}</td>
            <td style="text-align:center;font-family:monospace;">${year}</td>
            <td style="text-align:center;">${item.color || "—"}</td>
            <td style="text-align:center;font-family:monospace;">${item.quantity}</td>
            <td style="text-align:right;font-family:monospace;font-weight:600;">${Number(item.unitPrice).toLocaleString()} ${po.currency}</td>
          </tr>`;
      })
      .join("");

    const termsLines = (po.notes || "")
      .split("\n")
      .map((l) => l.trim())
      .filter(
        (l) =>
          Boolean(l) &&
          !l.startsWith("[Payment Terms & Schedule:") &&
          !l.startsWith("[شروط الدفع والجدولة:"),
      );
    const termsHtml =
      termsLines.length > 0
        ? termsLines
            .map((line, i) => `<div>${/^\d+[-.)]/.test(line) ? line : `${i + 1}- ${line}`}</div>`)
            .join("")
        : `<div>1- Payment: As per agreed purchase order terms.</div>
           <div>2- Delivery: Vehicles must match the specified chassis numbers and colors.</div>`;

    const [parsedSignerName, parsedSignerRole] = (po.signedByName || "").split("|");
    const sigHtml = po.signatureDataUrl
      ? `<div style="text-align:center;">
           <img src="${po.signatureDataUrl}" alt="Signature" style="height:52px;max-width:180px;object-fit:contain;display:block;margin:0 auto -4px auto;" />
           <div style="border-top:1px solid #374151;padding-top:6px;font-weight:700;font-size:11px;color:#111;">${parsedSignerName || "Authorized Signer"}</div>
           <div style="font-size:10px;color:#6b7280;margin-top:2px;">${parsedSignerRole || "Authorized Signature"}${po.signedAt ? ` • ${formatCompanyDateTime(po.signedAt, { timezone: tz, locale: "en-GB" })}` : ""}</div>
         </div>`
      : `<div style="text-align:center;margin-top:44px;">
           <div style="border-top:1px solid #374151;padding-top:6px;font-size:11px;font-weight:600;color:#4b5563;">Authorized Signature</div>
         </div>`;

    printWin.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>LPO - ${po.poNumber}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #111; margin: 36px; font-size: 12px; }
    .top-bar { display: flex; justify-content: space-between; font-weight: 600; margin-bottom: 24px; }
    .header-box { border-bottom: 1px solid #ccc; padding-bottom: 14px; margin-bottom: 18px; }
    .company-name { font-size: 16px; font-weight: 700; }
    .subject { text-align: center; margin: 18px 0; }
    .subject span { border-bottom: 2px solid #111; padding-bottom: 2px; font-size: 14px; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0 24px; }
    th, td { border: 1px solid #999; padding: 7px 8px; }
    th { background: #1f2937; color: #fff; font-size: 11px; }
    tfoot td { background: #f9fafb; font-weight: 700; }
    .terms { margin-bottom: 24px; line-height: 1.6; }
    .terms-title { font-weight: 700; text-decoration: underline; margin-bottom: 6px; }
    .sig-box { width: 240px; margin-top: 28px; }
    @page { size: auto; margin: 0; }
    @media print { body { margin: 0; padding: 16mm 14mm; } }
  </style>
</head>
<body>
  ${companyHeaderHtml}
  <div class="top-bar" style="margin-bottom:14px;">
    <div>Date : <span style="font-weight:400;">${orderDateStr}</span></div>
    <div>Ref : <span style="font-family:monospace;">${po.poNumber}</span></div>
  </div>
  <div style="margin-bottom:18px;padding:10px 12px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:6px;line-height:1.6;">
    <div><span style="color:#6b7280;font-weight:600;">To (Vendor) :</span> <strong style="color:#111;">${matchedVendor?.name || po.vendorName || "—"}</strong></div>
    ${attentionPerson ? `<div><span style="color:#6b7280;font-weight:600;">Attention By :</span> <span style="color:#111;">${attentionPerson}</span></div>` : ""}
  </div>
  <div class="subject"><span>Subject: Variants Purchase</span></div>
  <p style="line-height:1.6;">
    We at <strong>${companyTitle}</strong> would like to thank you for your support.<br/>
    Kindly find below our LPO.
  </p>
  <table>
    <thead>
      <tr>
        <th style="text-align:center;">ASSET ID</th>
        <th style="text-align:left;">VARIANT</th>
        <th style="text-align:left;">CHASSIS #</th>
        <th style="text-align:center;">YEAR</th>
        <th style="text-align:center;">EX COLOR</th>
        <th style="text-align:center;">QTY</th>
        <th style="text-align:right;">AMOUNT</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
    <tfoot>
      <tr>
        <td colspan="6" style="text-align:right;">Total Amount</td>
        <td style="text-align:right;font-family:monospace;font-size:13px;">${Number(po.totalAmount).toLocaleString()} ${po.currency}</td>
      </tr>
    </tfoot>
  </table>
  <div class="terms">
    <div class="terms-title">Terms &amp; Conditions:</div>
    ${termsHtml}
  </div>
  <p style="line-height:1.6;">
    Thank you and looking forward to doing more business with your company in the future.<br/>
    <strong>Best Regards,</strong>
  </p>
  <div style="display:flex;justify-content:flex-end;margin-top:24px;">
    <div style="width:220px;">${sigHtml}</div>
  </div>
  <script>
    window.onload = function() { window.print(); };
  </script>
</body>
</html>`);
    printWin.document.close();
  }

  async function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);

    if (!formBranchId || !formVendorId) {
      setCreateError(
        isRtl
          ? "برجاء اختيار الفرع والمورد."
          : "Please select both branch and vendor.",
      );
      return;
    }

    if (formItems.some((it) => !it.variantId || it.quantity <= 0 || it.unitPrice < 0)) {
      setCreateError(
        isRtl
          ? "برجاء التأكد من اختيار فئة السيارة والكمية وسعر الوحدة لكل بند."
          : "Please check all line items for valid variant, quantity, and unit price.",
      );
      return;
    }

    const missingColorCount = expandedVehicleUnits.filter(
      (u) => !u.color?.trim(),
    ).length;
    if (missingColorCount > 0) {
      setCreateError(
        isRtl
          ? `يجب تحديد اللون لجميع السيارات أولاً.`
          : `Please select a color for all line items.`,
      );
      return;
    }

    const computedTotal = expandedVehicleUnits.reduce(
      (sum, u) => sum + Number(u.unitPrice || 0),
      0,
    );
    if (Number(formUpfrontPaid || 0) > computedTotal) {
      setCreateError(
        isRtl
          ? "الدفعة المقدمة لا يمكن أن تتجاوز إجمالي أمر الشراء."
          : "Advance payment cannot exceed the purchase order total amount.",
      );
      return;
    }

    const missingChassisCount = expandedVehicleUnits.filter(
      (u) => !chassisByUnitKey[u.key]?.trim(),
    ).length;
    if (missingChassisCount > 0) {
      setCreateError(
        isRtl
          ? `يجب إدخال رقم الشاصي لجميع السيارات أولاً (متبقي ${missingChassisCount} سيارة بدون رقم شاصي).`
          : `Please enter a Chassis Number for all vehicles (${missingChassisCount} missing).`,
      );
      return;
    }

    if (!formNotes.trim()) {
      setCreateError(
        isRtl
          ? "برجاء كتابة الشروط والأحكام (Terms & Conditions) الخاصة بأمر الشراء."
          : "Please enter the Terms & Conditions for this purchase order.",
      );
      return;
    }

    const combinedNotes = [
      formNotes.trim(),
      formPaymentScheduleSummary
        ? `[${isRtl ? "شروط الدفع والجدولة" : "Payment Terms & Schedule"}: ${formPaymentScheduleSummary}]`
        : null,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const expandedItems = expandedVehicleUnits.map((unit) => ({
        variantId: unit.variantId,
        quantity: 1,
        unitPrice: unit.unitPrice,
        vin: chassisByUnitKey[unit.key]?.trim() || null,
        color: unit.color?.trim() || null,
        notes: unit.notes?.trim() || null,
      }));

      const created = await createPurchaseOrder({
        branchId: formBranchId,
        vendorId: formVendorId,
        totalAmount: formCalculatedTotal,
        upfrontPaid: Number(formUpfrontPaid) || 0,
        installmentsCount: Number(formInstallmentsCount) || 1,
        vendorInvoiceRef: formVendorInvoiceRef.trim() || null,
        invoiceDueDate: formInvoiceDueDate || null,
        paymentTermsSummary: formPaymentScheduleSummary || null,
        notes: combinedNotes || null,
        items: expandedItems,
      }).unwrap();

      const nextPo = created.data;

      setChassisByUnitKey({});

      if (nextPo?.id) syncPoUrl({ id: nextPo.id }, true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: unknown) {
      const status = err && typeof err === "object" && "status" in err ? err.status : undefined;
      const message = getApiErrorMessage(err);
      setCreateError(message || (
        typeof status === "string"
          ? (isRtl ? "تعذّر الاتصال بالخادم. تحقق من الاتصال وحاول مجددًا." : "Could not reach the server. Check your connection and try again.")
          : (isRtl ? "تعذّر حفظ الطلب. حاول مجددًا." : "Could not save the order. Please try again.")
      ));
    }
  }

  function handleOpenReceiveModal(po: PurchaseOrderDto, targetItemId?: string) {
    const targetItem = targetItemId
      ? po.items?.find((it) => it.id === targetItemId)
      : (po.items?.find((it) => it.receivedCount < it.quantity) || po.items?.[0]);

    if (targetItem) {
      dispatch(
        setPendingFleetReceiveContext({
          purchaseOrderId: po.id,
          itemId: targetItem.id,
          assetCode: targetItem.assetCode || undefined,
          variantId: targetItem.variantId,
          branchId: po.branchId ?? undefined,
          poNumber: po.poNumber,
          unitPrice: targetItem.unitPrice,
          vin: targetItem.vin || "",
          color: targetItem.color || "",
        }),
      );
      setIsConvertingVehicle(true);
    }
  }

  async function handleReceiveSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!receivingPo) return;
    setRecvError(null);

    if (!recvPlate.trim() || !recvKeyNumber.trim()) {
      setRecvError(
        isRtl
          ? "برجاء كتابة رقم اللوحة ورقم المفتاح."
          : "License Plate and Key Number are required.",
      );
      return;
    }

    try {
      await receiveVehicle({
        purchaseOrderId: receivingPo.id,
        itemId: recvItemId,
        branchId: receivingPo.branchId,
        vin: recvVin.trim().toUpperCase(),
        licensePlate: recvPlate.trim().toUpperCase(),
        keyNumber: recvKeyNumber.trim() || null,
        color: recvColor.trim() || "White",
        mileageOdometer: Number(recvMileage) || 0,
        notes: recvNotes.trim() || null,
      }).unwrap();

      setReceivingPo(null);
    } catch (err: unknown) {
      setRecvError(
        getApiErrorMessage(err) ||
          (isRtl
            ? "تعذر تسجيل استلام السيارة."
            : "Failed to receive vehicle asset."),
      );
    }
  }

  if (detailId && (!selectedPoForDetails || detailError)) {
    return <ResourceFeedback isRtl={isRtl} isLoading={isLoadingDetail || isFetchingDetail} error={detailError} onRetry={() => { void refetchDetail(); }} onBack={closePoDetails} />;
  }
  if (isConvertingVehicle) {
    const activePoForConvert =
      (selectedPoForDetails
        ? purchaseOrders.find((p) => p.id === selectedPoForDetails.id) ?? selectedPoForDetails
        : null);
    return (
      <ConvertPoVehiclePage
        lang={isRtl ? "ar" : "en"}
        purchaseOrder={activePoForConvert}
        onBack={() => setIsConvertingVehicle(false)}
        onSuccess={(vehicleId) => {
          if (vehicleId) {
            router.push(vehicleHref(vehicleId));
          } else {
            setIsConvertingVehicle(false);
          }
        }}
      />
    );
  }

  if (selectedPoForDetails) {
    const po = selectedPoForDetails;
    if (isConvertInvoiceModalOpen) {
      return (
        <PurchaseInvoiceEditorPage
          isRtl={isRtl}
          purchaseOrder={po}
          onBack={() => setIsConvertInvoiceModalOpen(false)}
          onSuccess={() => {
            setIsConvertInvoiceModalOpen(false);
            setDetailSection("invoice");
            void refetchDetail();
          }}
        />
      );
    }
    const unitCount = (po.items ?? []).reduce((sum, item) => sum + item.quantity, 0);
    const unitPage = Math.min(unitPaging.id === po.id ? unitPaging.page : 1, Math.max(1, Math.ceil(unitCount / pageSize)));
    const firstUnit = (unitPage - 1) * pageSize;
    let offset = 0;



    return (
      <>
        {/* Formal Printable LPO / Purchase Order Document */}
        <div
          className="hidden print:block bg-white p-8 text-black font-sans"
          dir={isRtl ? "rtl" : "ltr"}
        >
          {/* Top Bar: Date & Ref */}
          <div className="flex items-center justify-between text-xs font-semibold mb-6">
            <div>
              Date :{" "}
              <span className="font-normal">
                {new Date(po.orderDate).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
            <div>
              Ref : <span className="font-mono font-bold">{po.poNumber}</span>
            </div>
          </div>

          {/* Company & Parent Company Header */}
          <div className="flex items-center justify-between border-b border-gray-300 pb-4 mb-5">
            <div>
              <div className="text-base font-bold text-gray-900">
                {po.companyName || "Company"}
              </div>
              <div className="text-xs text-gray-600 mt-1">
                Attention By : <span className="font-semibold text-gray-900">{po.vendorName || "—"}</span>
              </div>
            </div>
          </div>

          {/* Subject */}
          <div className="text-center mb-5">
            <h1 className="inline-block border-b-2 border-black pb-0.5 text-sm font-bold tracking-wide">
              Subject: Variants Purchase
            </h1>
          </div>

          {/* Intro */}
          <p className="text-xs text-gray-800 leading-relaxed mb-4">
            We at <span className="font-semibold">{po.companyName || "our company"}</span> would like to thank you for your support.
            <br />
            Kindly find below our LPO.
          </p>

          {/* Variants Table matching LPO format */}
          <table className="w-full border-collapse border border-gray-400 text-xs mb-6">
            <thead>
              <tr className="bg-gray-800 text-white">
                <th className="border border-gray-400 px-2.5 py-2 text-center">ASSET ID</th>
                <th className="border border-gray-400 px-2.5 py-2 text-start">VARIANT</th>
                <th className="border border-gray-400 px-2.5 py-2 text-start">CHASSIS #</th>
                <th className="border border-gray-400 px-2.5 py-2 text-center">YEAR</th>
                <th className="border border-gray-400 px-2.5 py-2 text-center">EX COLOR</th>
                <th className="border border-gray-400 px-2.5 py-2 text-center">QTY</th>
                <th className="border border-gray-400 px-2.5 py-2 text-end">AMOUNT</th>
              </tr>
            </thead>
            <tbody>
              {(po.items ?? []).map((item, idx) => {
                const v = variants.find((vr) => vr.id === item.variantId);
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
                    <td className="border border-gray-300 px-2.5 py-2 text-end font-mono font-semibold">
                      {Number(item.unitPrice).toLocaleString()} {po.currency}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 font-bold">
                <td colSpan={6} className="border border-gray-300 px-2.5 py-2 text-end">
                  Total Amount
                </td>
                <td className="border border-gray-300 px-2.5 py-2 text-end font-mono text-sm">
                  {Number(po.totalAmount).toLocaleString()} {po.currency}
                </td>
              </tr>
            </tfoot>
          </table>

          {/* Terms & Conditions (Numbered 1-, 2-, 3-...) */}
          <div className="mb-6 text-xs">
            <div className="font-bold underline mb-2">Terms &amp; Conditions:</div>
            <div className="space-y-1 text-gray-800">
              {(po.notes || "")
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line, i) => (
                  <div key={i}>
                    {/^\d+[-.)]/.test(line) ? line : `${i + 1}- ${line}`}
                  </div>
                ))}
              {!po.notes && (
                <>
                  <div>1- Payment: As per agreed purchase order terms.</div>
                  <div>2- Delivery: Vehicles must match the specified chassis numbers and colors.</div>
                </>
              )}
            </div>
          </div>

          <p className="text-xs text-gray-800 mb-8">
            Thank you and looking forward to doing more business with your company in the future.
            <br />
            <span className="font-semibold">Best Regards,</span>
          </p>

          {/* Electronic Signature Block */}
          <div className="flex items-end justify-between pt-4">
            <div className="w-64">
              {po.signatureDataUrl ? (
                <div className="space-y-1">
                  <NextImage unoptimized width={640} height={480}
                    src={po.signatureDataUrl}
                    alt="Authorized Signature"
                    className="h-16 object-contain"
                  />
                  <div className="border-t border-gray-400 pt-1 text-[11px] font-semibold">
                    {po.signedByName || "Authorized Signer"}
                  </div>
                  {po.signedAt && (
                    <div className="text-[10px] text-gray-500">
                      Signed: {new Date(po.signedAt).toLocaleString()}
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

        <div className="mx-auto flex h-full min-h-0 max-w-6xl flex-col gap-3 overflow-hidden print:hidden">
        {/* Clean Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-1 shrink-0">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={closePoDetails}
              title={isRtl ? "العودة لأوامر الشراء" : "Back to purchase orders"}
              aria-label={isRtl ? "العودة لأوامر الشراء" : "Back to purchase orders"}
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-revix-border bg-white text-revix-secondary hover:bg-revix-surface focus-visible:outline-revix-primary"
            >
              <RevixIcon name={isRtl ? "arrow-right" : "arrow-left"} size={14} />

            </button>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-mono text-lg font-bold tracking-tight text-revix-dark">
                  {po.poNumber}
                </h1>
                {(() => {
                  const st = PO_STATUS_LABELS[po.status] || PO_STATUS_LABELS.draft;
                  return (
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${st.badgeClass}`}
                    >
                      {isRtl ? st.ar : st.en}
                    </span>
                  );
                })()}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-revix-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <RevixIcon name="calendar" size={12} className="text-revix-muted" />
                  <span>
                    {formatCompanyDate(po.orderDate, {
                      timezone: po.companyTimezone || activeBranch?.timezone,
                      locale: isRtl ? "ar-EG" : "en-GB",
                    })}
                  </span>
                </span>
                {po.vendorName && (
                  <span className="inline-flex items-center gap-1.5 font-medium text-revix-dark">
                    <RevixIcon name="building-2" size={12} className="text-revix-primary" />
                    <span>{po.vendorName}</span>
                  </span>
                )}
                {po.branchName && (
                  <span className="inline-flex items-center gap-1.5">
                    <RevixIcon name="map-pin" size={12} className="text-revix-muted" />
                    <span>{po.branchName}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="ms-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handlePrintLpo(po)}
              title={isRtl ? "تحميل PDF أو طباعة" : "Download PDF or print"}
              aria-label={isRtl ? "تحميل PDF أو طباعة" : "Download PDF or print"}
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-revix-border bg-white text-revix-secondary hover:bg-revix-surface focus-visible:outline-revix-primary"
            >
              <RevixIcon name="file-text" size={14} />

            </button>
            {po.signedAt || po.signatureDataUrl ? (
              <span className="inline-flex h-9 items-center gap-1.5 px-2 text-xs text-revix-primary">
                <RevixIcon name="check-circle-2" size={14} />
                {isRtl ? "تم التوقيع" : "Signed"}
              </span>
            ) : canApprovePo && (
              <button
                type="button"
                onClick={() => setIsSignModalOpen(true)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-revix-primary/30 bg-revix-primary/10 px-3 py-2 text-xs font-semibold text-revix-primary hover:bg-revix-primary/20 transition-colors"
              >
                <RevixIcon name="check-circle-2" size={14} />
                <span>{isRtl ? "توقيع الطلب" : "Sign PO"}</span>
              </button>
            )}
            {!po.invoice && po.status !== "cancelled" && (
              <button
                type="button"
                disabled={po.status === "draft" || po.status === "pending_approval"}
                title={
                  po.status === "draft" || po.status === "pending_approval"
                    ? isRtl
                      ? "يجب اعتماد طلب الشراء أولاً قبل تحويله إلى فاتورة"
                      : "Approve PO first before converting to invoice"
                    : undefined
                }
                onClick={() => {
                  const matchedV = vendors.find((v) => v.id === po.vendorId);
                  const days = matchedV?.paymentTermsDays ?? 30;
                  const today = new Date().toISOString().slice(0, 10);
                  const d = new Date();
                  d.setDate(d.getDate() + days);
                  setFormVendorInvoiceRef("");
                  setFormInvoiceIssueDate(today);
                  setFormInvoiceDueDate(d.toISOString().slice(0, 10));
                  setFormUpfrontPaid(Number(po.upfrontPaid || 0));
                  setFormInstallmentsCount(Number(po.installmentsCount || 1));
                  if (matchedV) {
                    const terms = formatVendorPaymentTerms(matchedV, isRtl);
                    setFormPaymentTermsType(terms.type);
                    setFormPaymentTermsDays(days);
                    setFormPaymentTermsConfig(matchedV.paymentTermsConfig || null);
                  }
                  setConvertInvoiceError(null);
                  setIsConvertInvoiceModalOpen(true);
                }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <RevixIcon name="wallet" size={14} />
                <span>{isRtl ? "تحويل إلى فاتورة" : "Convert to Invoice"}</span>
              </button>
            )}
            {(po.status === "draft" || po.status === "pending_approval") && canApprovePo && (
              <button
                type="button"
                disabled={isUpdatingStatus || (!po.signedAt && !po.signatureDataUrl)}
                title={
                  !po.signedAt && !po.signatureDataUrl
                    ? isRtl
                      ? "يجب توقيع الطلب أولاً قبل الاعتماد"
                      : "Sign PO before approving"
                    : undefined
                }
                onClick={() => updateStatus({ id: po.id, status: "approved" })}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-revix-primary px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-revix-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RevixIcon name="shield-check" size={14} />
                <span>{isRtl ? "اعتماد" : "Approve"}</span>
              </button>
            )}
            {po.status !== "cancelled" && po.status !== "completed" && (
              <button
                type="button"
                onClick={() => setPendingDeletePo(po)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <RevixIcon name="x" size={14} />
                <span>{isRtl ? "إلغاء الطلب" : "Cancel order"}</span>
              </button>
            )}
          </div>
        </div>

        {!po.signedAt && !po.signatureDataUrl && po.status !== "cancelled" && po.status !== "completed" && (
          <div className="shrink-0 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-800">
            {isRtl
              ? "تنبيه: يجب توقيع أمر الشراء إلكترونياً قبل الاعتماد أو استلام السيارات."
              : "Notice: This purchase order must be signed before approval or receiving vehicles."}
          </div>
        )}

        <nav aria-label={isRtl ? "أقسام الطلب" : "Order sections"} className="flex shrink-0 gap-1 overflow-x-auto border-b border-revix-border">
          {(["vehicles", "invoice", "terms", "activity"] as const).map((section, index) => (
            <button type="button" key={section} aria-current={detailSection === section ? "page" : undefined}
              onClick={() => setDetailSection(section)}
              className={`cursor-pointer shrink-0 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm transition-colors focus-visible:outline-revix-primary ${detailSection === section ? "border-revix-primary font-semibold text-revix-primary" : "border-transparent text-revix-secondary"}`}>
              {(isRtl ? ["الفارين", "الفاتورة", "المورد والشروط", "سجل الطلب"] : ["Variants", "Invoice", "Vendor & terms", "Activity"])[index]}
            </button>
          ))}
        </nav>
        {detailSection === "vehicles" && (
        <div className="flex min-h-0 flex-initial flex-col overflow-hidden rounded-xl border border-revix-border">
          <DataTable fitAvailableHeight className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-revix-border bg-revix-surface/50 text-[11px] font-semibold uppercase tracking-wide text-revix-secondary">
                <th className="px-4 py-3 text-start">#</th>
                <th className="px-3 py-3 text-start">
                  {isRtl ? "رقم الأصل (Asset ID)" : "Asset ID"}
                </th>
                <th className="px-4 py-3 text-start">
                  {isRtl ? "الفارين" : "Variant"}
                </th>
                <th className="px-4 py-3 text-start">
                  {isRtl ? "اللون" : "Color"}
                </th>
                <th className="px-4 py-3 text-start">
                  {isRtl ? "رقم الشاصي (VIN)" : "Chassis Number"}
                </th>
                <th className="px-4 py-3 text-start">
                  {isRtl ? "السعر" : "Unit Price"}
                </th>
                <th className="px-4 py-3 text-start">
                  {isRtl ? "الاستلام" : "Receipt status"}
                </th>
                <th className="w-32 px-3 py-3 text-center">
                  {isRtl ? "إجراء" : "Action"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-revix-border/70">
              {po.items?.flatMap((item, itemIdx) => {
                const matchedVariant = variantsData?.data?.find(
                  (v) => v.id === item.variantId,
                );
                const displayVariantName =
                  item.variantName ||
                  (matchedVariant
                    ? `${matchedVariant.make} ${matchedVariant.model} ${matchedVariant.modelYear}`
                    : item.variantId);
                const linkedVehicles = item.receivedVehicles || [];
                const start = Math.max(0, firstUnit - offset);
                const end = Math.min(item.quantity, firstUnit + pageSize - offset);
                offset += item.quantity;
                const slots = Array.from({ length: Math.max(0, end - start) }, (_, idx) => start + idx);

                return slots.map((slotIdx) => {
                  const matchedFleetAsset = (vehiclesData?.data ?? []).find(
                    (fv) =>
                      fv.purchaseOrderId === po.id &&
                      ((item.assetCode && fv.assetCode === item.assetCode) ||
                        (item.vin && fv.vin.toUpperCase() === item.vin.trim().toUpperCase())),
                  );
                  const receivedCar = linkedVehicles[slotIdx] ?? matchedFleetAsset;
                  const isConverted = Boolean(receivedCar) || slotIdx < Number(item.receivedCount || 0);
                  const displayAssetId = receivedCar?.assetCode || item.assetCode || "—";
                  const displayVin = receivedCar?.vin || item.vin || "—";
                  const displayColor = receivedCar?.color || item.color || "—";

                  return (
                    <tr
                      key={`${item.id}-${slotIdx}`}
                      className="transition-colors hover:bg-revix-surface/40"
                    >
                      <td className="px-4 py-3 font-mono font-semibold text-revix-secondary">
                        {itemIdx + 1}
                        {item.quantity > 1 ? `.${slotIdx + 1}` : ""}
                      </td>
                      <td className="px-3 py-3">
                        <span className="inline-flex rounded-md border border-revix-primary/25 bg-revix-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-revix-primary" dir="ltr">
                          {displayAssetId}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-revix-dark">
                        {displayVariantName}
                      </td>
                      <td className="px-4 py-3 text-revix-dark">{displayColor}</td>
                      <td className="px-4 py-3 font-mono text-revix-dark">
                        {displayVin}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-revix-dark">
                        {Number(item.unitPrice).toLocaleString()} {po.currency}
                      </td>
                      <td className="px-4 py-3 text-revix-secondary">
                        {isConverted
                          ? (isRtl ? "تم التحويل للأصول" : "Converted to Asset")
                          : (isRtl ? "قيد التوريد" : "Pending receipt")}
                      </td>
                      <td className="px-2 py-2 text-center">
                        {receivedCar?.id ? (
                          <button type="button"
                            onClick={() => router.push(vehicleHref(receivedCar.id))}
                            title={isRtl ? "فتح ملف الأصل" : "Open asset file"}
                            aria-label={(isRtl ? "فتح ملف الأصل " : "Open asset ") + displayAssetId}
                            className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2 font-medium text-revix-primary hover:bg-revix-surface hover:text-revix-primary">
                            <RevixIcon name="eye" size={14} />
                            {isRtl ? "ملف الأصل" : "Asset file"}
                          </button>
                        ) : !isConverted && po.status !== "cancelled" && po.status !== "draft" ? (
                          <button type="button"
                            disabled={!po.signedAt && !po.signatureDataUrl}
                            title={
                              !po.signedAt && !po.signatureDataUrl
                                ? isRtl
                                  ? "وقّع الطلب أولاً قبل الاستلام"
                                  : "Sign PO before receiving"
                                : undefined
                            }
                            onClick={() => handleOpenReceiveModal(po, item.id)}
                            aria-label={(isRtl ? "استلام وتحويل الأصل " : "Receive & convert ") + displayAssetId}
                            className="inline-flex h-8 cursor-pointer items-center rounded-md border border-revix-primary/30 px-2 font-semibold text-revix-primary hover:bg-revix-primary/10 disabled:cursor-not-allowed disabled:opacity-45">
                            {isRtl ? "استلام وتحويل" : "Receive"}
                          </button>
                        ) : "—"}
                      </td>
                    </tr>
                  );
                });
              })}
            </tbody>
          </DataTable>
          <RevixPagination compact currentPage={unitPage} totalItems={unitCount} pageSize={pageSize}
            onPageChange={page => setUnitPaging({ id: po.id, page })} lang={isRtl ? "ar" : "en"}
            itemLabel={isRtl ? "فارين" : "variants"} className="shrink-0" />
        </div>

        )}
        {detailSection === "invoice" && (() => {
          const inv = po.invoice;
          if (!inv) {
            const canConvertNow = po.status !== "draft" && po.status !== "pending_approval" && po.status !== "cancelled";
            return (
              <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="rounded-2xl border border-dashed border-revix-border bg-revix-surface/40 p-8 text-center space-y-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white border border-revix-border text-revix-primary">
                    <RevixIcon name="file-text" size={22} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-revix-dark">
                      {isRtl ? "لم يتم تحويل طلب الشراء إلى فاتورة بعد" : "Not Converted to Invoice Yet"}
                    </h3>
                    <p className="mx-auto max-w-md text-xs text-revix-secondary leading-relaxed">
                      {isRtl
                        ? "طلب الشراء حالياً في مرحلة أمر الشراء فقط ولم يسمّع في قسم المالية. عند استلام فاتورة المورد واعتماد الطلب اضغط على (تحويل إلى فاتورة) لترحيلها إلى المالية."
                        : "This order is still a Purchase Order and has not been posted to Finance. Once approved, click Convert to Invoice to issue the payable invoice in Finance."}
                    </p>
                  </div>
                  {po.status !== "cancelled" && (
                    <div>
                      <button
                        type="button"
                        disabled={!canConvertNow}
                        onClick={() => {
                          const matchedV = vendors.find((v) => v.id === po.vendorId);
                          const days = matchedV?.paymentTermsDays ?? 30;
                          const today = new Date().toISOString().slice(0, 10);
                          const d = new Date();
                          d.setDate(d.getDate() + days);
                          setFormVendorInvoiceRef("");
                          setFormInvoiceIssueDate(today);
                          setFormInvoiceDueDate(d.toISOString().slice(0, 10));
                          setFormUpfrontPaid(Number(po.upfrontPaid || 0));
                          setFormInstallmentsCount(Number(po.installmentsCount || 1));
                          if (matchedV) {
                            const terms = formatVendorPaymentTerms(matchedV, isRtl);
                            setFormPaymentTermsType(terms.type);
                            setFormPaymentTermsDays(days);
                            setFormPaymentTermsConfig(matchedV.paymentTermsConfig || null);
                          }
                          setConvertInvoiceError(null);
                          setIsConvertInvoiceModalOpen(true);
                        }}
                        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-revix-primary px-5 text-xs font-bold text-white shadow-xs hover:bg-revix-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <RevixIcon name="wallet" size={14} />
                        <span>{isRtl ? "تحويل إلى فاتورة (Convert to Invoice)" : "Convert to Invoice"}</span>
                      </button>
                      {!canConvertNow && (
                        <p className="mt-2 text-[11px] font-medium text-amber-700">
                          {isRtl
                            ? "ملاحظة: يجب توقيع واعتماد طلب الشراء أولاً قبل تحويله إلى فاتورة."
                            : "Note: Sign and approve the Purchase Order first before converting to an invoice."}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          }

          const totalVal = Number(inv.totalAmount);
          const paidVal = Number(inv.paidAmount);
          const remVal = Number(inv.remainingAmount);
          const invStatus = inv.status;
          return (
            <div className="min-h-0 flex-1 overflow-y-auto space-y-4">
              {inv && (
                <PurchaseInvoiceDocumentView
                  isRtl={isRtl}
                  invoice={inv}
                  purchaseOrder={po}
                  isIssuing={isIssuingInvoice}
                  onIssueInvoice={async () => {
                    await issuePurchaseInvoice(inv.id).unwrap();
                    void refetchDetail();
                  }}
                  onRecordPayment={() => {
                    setPoPayAmount(String(remVal));
                    setPoPayMethod("bank_transfer");
                    setPoPayBankAccount("1110");
                    setPoPayRef("");
                    setIsPoPayModalOpen(true);
                  }}
                />
              )}

              {inv && (
                <StudioModal
                  isOpen={isPoPayModalOpen}
                  onClose={() => setIsPoPayModalOpen(false)}
                  maxWidthClass="max-w-md"
                  title={`${isRtl ? "سداد دفعة — " : "Record Payment — "}${inv.invoiceNumber}`}
                >
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const amt = Number(poPayAmount);
                      if (!Number.isFinite(amt) || amt <= 0) return;
                      await recordInvoicePayment({
                        invoiceId: inv.id,
                        amount: amt,
                        paymentMethod: poPayMethod,
                        bankAccountCode: poPayBankAccount || null,
                        referenceNo: poPayRef.trim() || null,
                      }).unwrap();
                      setIsPoPayModalOpen(false);
                      setPoPayAmount("");
                      setPoPayRef("");
                      void refetchDetail();
                    }}
                    className="space-y-4 text-xs"
                    dir={isRtl ? "rtl" : "ltr"}
                  >
                    <div className="rounded-lg border border-revix-border bg-revix-surface/50 p-3 flex justify-between">
                      <span className="text-revix-secondary">{isRtl ? "المتبقي:" : "Remaining:"}</span>
                      <span className="font-mono font-bold text-amber-700" dir="ltr">
                        {remVal.toLocaleString()} {po.currency}
                      </span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-revix-secondary mb-1">
                        {isRtl ? "المبلغ المدفوع *" : "Payment Amount *"} ({po.currency})
                      </label>
                      <input
                        type="number"
                        min={0.01}
                        max={remVal}
                        step="0.01"
                        required
                        value={poPayAmount}
                        onChange={(e) => setPoPayAmount(e.target.value)}
                        className="h-9 w-full rounded-lg border border-revix-border px-3 font-mono text-xs font-bold focus:border-revix-primary focus:outline-hidden"
                      />
                    </div>

                    <PaymentMethodFields
                      isRtl={isRtl}
                      layout="stack"
                      size="md"
                      paymentMethod={poPayMethod}
                      onPaymentMethodChange={setPoPayMethod}
                      accountCode={poPayBankAccount}
                      onAccountCodeChange={setPoPayBankAccount}
                      referenceNo={poPayRef}
                      onReferenceNoChange={setPoPayRef}
                    />

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsPoPayModalOpen(false)}
                        className="cursor-pointer rounded-lg border border-revix-border bg-white px-4 py-2 text-xs font-semibold text-revix-secondary hover:bg-revix-surface"
                      >
                        {isRtl ? "إلغاء" : "Cancel"}
                      </button>
                      <button
                        type="submit"
                        disabled={isRecordingInvoicePay || !Number(poPayAmount)}
                        className="cursor-pointer rounded-lg bg-revix-primary px-5 py-2 text-xs font-bold text-white hover:bg-revix-primary-hover disabled:opacity-50"
                      >
                        {isRecordingInvoicePay
                          ? isRtl ? "جاري التسجيل..." : "Recording..."
                          : isRtl ? "تأكيد السداد" : "Confirm Payment"}
                      </button>
                    </div>
                  </form>
                </StudioModal>
              )}
            </div>
          );
        })()}
        {detailSection === "terms" && (() => {
          const allNotesLines = (po.notes || "")
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean);
          const scheduleMatch = allNotesLines.find((line) =>
            /^\[(Payment Terms & Schedule|شروط الدفع والجدولة):/.test(line),
          );
          const paymentScheduleText = scheduleMatch
            ? scheduleMatch
                .replace(/^\[(Payment Terms & Schedule|شروط الدفع والجدولة):\s*/, "")
                .replace(/\]$/, "")
            : null;
          const vendorTermsLines = allNotesLines.filter(
            (line) => !/^\[(Payment Terms & Schedule|شروط الدفع والجدولة):/.test(line),
          );
          const totalOrdered = po.items?.reduce((acc, it) => acc + it.quantity, 0) ?? 0;
          const totalReceived = po.items?.reduce((acc, it) => acc + it.receivedCount, 0) ?? 0;
          const statusInfo = PO_STATUS_LABELS[po.status] || PO_STATUS_LABELS.draft;

          return (
            <div className="min-h-0 flex-1 overflow-y-auto space-y-5">
              <div className="grid items-start gap-5 md:grid-cols-2">
                <DetailTileCard
                  title={isRtl ? "بيانات أمر الشراء" : "Order details"}
                  items={[
                    { label: isRtl ? "رقم الطلب" : "PO Number", value: po.poNumber },
                    {
                      label: isRtl ? "الحالة" : "Status",
                      value: isRtl ? statusInfo.ar : statusInfo.en,
                    },
                    { label: isRtl ? "المورد" : "Vendor", value: po.vendorName || "—" },
                    { label: isRtl ? "الفرع" : "Branch", value: po.branchName || "—" },
                    {
                      label: isRtl ? "تاريخ الطلب" : "Order date",
                      value: formatCompanyDate(po.orderDate, {
                        timezone: po.companyTimezone || activeBranch?.timezone,
                        locale: isRtl ? "ar-EG" : "en-GB",
                      }),
                    },
                    {
                      label: isRtl ? "تاريخ التسليم المتوقع" : "Expected delivery",
                      value: po.expectedDeliveryDate
                        ? formatCompanyDate(po.expectedDeliveryDate, {
                            timezone: po.companyTimezone || activeBranch?.timezone,
                            locale: isRtl ? "ar-EG" : "en-GB",
                          })
                        : "—",
                    },
                    {
                      label: isRtl ? "الفارين المستلمة" : "Variants received",
                      value: `${totalReceived} / ${totalOrdered}`,
                    },
                    {
                      label: isRtl ? "أنشأ الطلب" : "Created by",
                      value: po.createdByUserName || "—",
                    },
                    {
                      label: isRtl ? "اعتمد الطلب" : "Approved by",
                      value: po.approvedByUserName || "—",
                    },
                    {
                      label: isRtl ? "وقّع الطلب" : "Signed by",
                      value: po.signedByName?.split("|")[0] || "—",
                    },
                  ]}
                />

                <div className="space-y-5">
                  <DetailTileCard
                    title={isRtl ? "حساب الطلب" : "Payment summary"}
                    items={[
                      {
                        label: isRtl ? "المورد" : "Vendor",
                        value: po.vendorName || "—",
                      },
                      {
                        label: isRtl ? "قيمة الطلب" : "Order value",
                        value: `${Number(po.totalAmount).toLocaleString()} ${po.currency}`,
                      },
                      {
                        label: isRtl ? "المبلغ" : "Amount",
                        value: `${Number(po.upfrontPaid).toLocaleString()} ${po.currency}`,
                        valueClassName: "text-emerald-700",
                      },
                      {
                        label: isRtl ? "المتبقي" : "Balance due",
                        value: `${Number(po.remainingAmount).toLocaleString()} ${po.currency}`,
                        valueClassName: Number(po.remainingAmount) > 0 ? "text-amber-700" : "text-revix-dark",
                      },
                      ...(po.installmentsCount > 1
                        ? [{ label: isRtl ? "عدد الأقساط" : "Installments", value: po.installmentsCount }]
                        : []),
                      ...(paymentScheduleText
                        ? [{ label: isRtl ? "جدولة الدفع" : "Payment schedule", value: paymentScheduleText }]
                        : []),
                    ]}
                  />

                  <section className="overflow-hidden rounded-lg border border-revix-border">
                    <h3 className="border-b border-revix-border bg-revix-surface px-4 py-3 text-sm font-semibold">
                      {isRtl ? "شروط المورد" : "Vendor terms"}
                    </h3>
                    {vendorTermsLines.length === 0 ? (
                      <div className="px-4 py-4 text-xs text-revix-muted">
                        {isRtl ? "لا توجد شروط مسجلة للمورد." : "No vendor terms recorded."}
                      </div>
                    ) : (
                      <ol className="list-decimal space-y-2 py-3 ps-9 pe-4 text-sm">
                        {vendorTermsLines.map((line, index) => (
                          <li key={index} className="whitespace-pre-wrap break-words ps-1">
                            {line}
                          </li>
                        ))}
                      </ol>
                    )}
                  </section>

                  {po.signatureDataUrl && (
                    <section className="overflow-hidden rounded-lg border border-revix-border">
                      <h3 className="border-b border-revix-border bg-revix-surface px-4 py-3 text-sm font-semibold">
                        {isRtl ? "التوقيع الإلكتروني" : "Authorized signature"}
                      </h3>
                      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={po.signatureDataUrl}
                          alt="Authorized Signature"
                          className="h-14 object-contain"
                        />
                        <div className="text-xs text-revix-secondary">
                          <div className="font-semibold text-revix-dark">
                            {po.signedByName?.split("|")[0] || "—"}
                          </div>
                          {po.signedAt && (
                            <div className="font-mono text-[11px] text-revix-muted">
                              {new Date(po.signedAt).toLocaleString(isRtl ? "ar-EG" : "en-GB")}
                            </div>
                          )}
                        </div>
                      </div>
                    </section>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
        {detailSection === "activity" && (
          <section className="min-h-0 flex-1 overflow-y-auto">
            <ActivityTimeline
              entityType="purchase_order"
              entityId={po.id}
              isRtl={isRtl}
              participantsLabel={isRtl ? "مسؤولو الطلب" : "Order participants"}
              participants={[
                { label: isRtl ? "أنشأ الطلب" : "Created by", value: po.createdByUserName },
                { label: isRtl ? "اعتمد الطلب" : "Approved by", value: po.approvedByUserName },
                { label: isRtl ? "وقّع الطلب" : "Signed by", value: po.signedByName?.split("|")[0] },
              ]}
            />
          </section>
        )}

        <RevixConfirmModal
          isOpen={Boolean(pendingDeletePo)}
          isRtl={isRtl}
          title={isRtl ? "تأكيد حذف / إلغاء أمر الشراء" : "Confirm Delete / Cancel PO"}
          message={
            pendingDeletePo
              ? isRtl
                ? `هل أنت متأكد من إلغاء وحذف أمر الشراء "${pendingDeletePo.poNumber}"؟`
                : `Are you sure you want to cancel purchase order "${pendingDeletePo.poNumber}"?`
              : ""
          }
          confirmLabel={isRtl ? "تأكيد الحذف" : "Confirm Delete"}
          isLoading={isUpdatingStatus}
          onConfirm={async () => {
            if (!pendingDeletePo) return;
            await updateStatus({ id: pendingDeletePo.id, status: "cancelled" });
            setPendingDeletePo(null);

          }}
          onCancel={() => setPendingDeletePo(null)}
        />

        {/* Convert PO to Finance Invoice Modal */}
        <StudioModal
          isOpen={isConvertInvoiceModalOpen}
          onClose={() => setIsConvertInvoiceModalOpen(false)}
          maxWidthClass="max-w-3xl"
          title={`${isRtl ? "تحويل طلب الشراء إلى فاتورة مالية — " : "Convert PO to Finance Invoice — "}${po.poNumber}`}
        >
          {(() => {
            const sub = Number(po.totalAmount || 0);
            const discVal = Math.max(0, Number(formInvDiscountValue || 0));
            const discAmt =
              formInvDiscountType === "percent"
                ? (sub * Math.min(100, discVal)) / 100
                : Math.min(sub, discVal);
            const taxable = Math.max(0, sub - discAmt);
            const tRate = Math.max(0, Math.min(100, Number(formInvTaxRate || 0)));
            const tAmt = (taxable * tRate) / 100;
            const adjAmt = Number(formInvAdjustmentAmount || 0);
            const finalTotal = Math.max(0, Number((taxable + tAmt + adjAmt).toFixed(2)));

            const submitConversion = async (saveAsDraft: boolean) => {
              setConvertInvoiceError(null);
              try {
                await convertPoToInvoice({
                  poId: po.id,
                  vendorInvoiceRef: formVendorInvoiceRef.trim() || null,
                  subject: formInvSubject.trim() || null,
                  issueDate: formInvoiceIssueDate || undefined,
                  dueDate: formInvoiceDueDate || null,
                  discountType: formInvDiscountType,
                  discountValue: discVal,
                  taxRate: tRate,
                  adjustmentAmount: adjAmt,
                  adjustmentLabel: formInvAdjustmentLabel.trim() || null,
                  upfrontPaid: formInvMarkPaid ? finalTotal : Number(formUpfrontPaid || 0),
                  installmentsCount: Number(formInstallmentsCount || 1),
                  paymentTermsSummary: formPaymentScheduleSummary || null,
                  notes: formInvNotes.trim() || null,
                  termsAndConditions: formInvTerms.trim() || null,
                  attachmentName: formInvAttachmentName,
                  attachmentDataUrl: formInvAttachmentDataUrl,
                  payableAccountCode: formInvPayableAccount || null,
                  expenseAccountCode: formInvExpenseAccount || null,
                  adjustmentAccountCode: adjAmt !== 0 ? formInvAdjustmentAccount || null : null,
                  saveAsDraft,
                  markAsPaid: !saveAsDraft && formInvMarkPaid,
                  paymentMethod: formInvPayMethod,
                  bankAccountCode: formInvBankAccount || null,
                  paymentReferenceNo: formInvPayRef.trim() || null,
                }).unwrap();
                setIsConvertInvoiceModalOpen(false);
                setDetailSection("invoice");
                void refetchDetail();
              } catch (err) {
                setConvertInvoiceError(
                  getApiErrorMessage(err) ||
                    (isRtl ? "تعذر تحويل الطلب إلى فاتورة." : "Failed to convert PO to invoice."),
                );
              }
            };

            return (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitConversion(false);
                }}
                className="space-y-4 text-xs"
                dir={isRtl ? "rtl" : "ltr"}
              >
                {convertInvoiceError && (
                  <div role="alert" className="rounded-lg bg-revix-alert-soft p-3 text-xs text-revix-alert">
                    {convertInvoiceError}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-revix-dark mb-1">
                      {isRtl ? "موضوع الفاتورة (Subject)" : "Invoice Subject"}
                    </label>
                    <input
                      type="text"
                      value={formInvSubject}
                      onChange={(e) => setFormInvSubject(e.target.value)}
                      placeholder={
                        isRtl
                          ? `مثال: فاتورة شراء سيارات — ${po.vendorName || po.poNumber}`
                          : `e.g. Fleet purchase — ${po.vendorName || po.poNumber}`
                      }
                      className="h-9 w-full rounded-lg border border-revix-border bg-white px-3 text-xs text-revix-dark focus:border-revix-primary focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark mb-1">
                      {isRtl ? "رقم فاتورة المورد" : "Vendor Invoice Ref #"}
                    </label>
                    <input
                      type="text"
                      value={formVendorInvoiceRef}
                      onChange={(e) => setFormVendorInvoiceRef(e.target.value)}
                      placeholder="INV-2026-001"
                      dir="ltr"
                      className="h-9 w-full rounded-lg border border-revix-border bg-white px-3 font-mono text-xs text-revix-dark focus:border-revix-primary focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark mb-1">
                      {isRtl ? "تاريخ الفاتورة" : "Issue Date"}
                    </label>
                    <input
                      type="date"
                      required
                      value={formInvoiceIssueDate}
                      onChange={(e) => setFormInvoiceIssueDate(e.target.value)}
                      dir="ltr"
                      className="h-9 w-full rounded-lg border border-revix-border bg-white px-3 font-mono text-xs text-revix-dark focus:border-revix-primary focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark mb-1">
                      {isRtl ? "تاريخ الاستحقاق" : "Due Date"}
                    </label>
                    <input
                      type="date"
                      value={formInvoiceDueDate}
                      onChange={(e) => setFormInvoiceDueDate(e.target.value)}
                      dir="ltr"
                      className="h-9 w-full rounded-lg border border-revix-border bg-white px-3 font-mono text-xs text-revix-dark focus:border-revix-primary focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-revix-border bg-revix-surface/40 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-revix-dark">
                      {isRtl ? "الربط المحاسبي (شجرة الحسابات)" : "Chart of Accounts Linkage"}
                    </span>
                    <span className="text-[10.5px] text-revix-secondary">
                      {isRtl ? "جاهز للربط التلقائي مع القيود والبنوك" : "Ready for GL & Banking sync"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-revix-secondary mb-1">
                        {isRtl ? "حساب الأصول / المشتريات" : "Asset / Expense Account"}
                      </label>
                      <RevixSelect
                        size="sm"
                        isRtl={isRtl}
                        value={formInvExpenseAccount}
                        onChange={(e) => setFormInvExpenseAccount(e.target.value)}
                        buttonClassName="h-9 rounded-lg text-xs"
                        options={EXPENSE_ASSET_ACCOUNTS.map((a) => ({
                          value: a.code,
                          label: isRtl ? a.ar : a.en,
                        }))}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-revix-secondary mb-1">
                        {isRtl ? "حساب الموردين (الذمم الدائنة)" : "Accounts Payable"}
                      </label>
                      <RevixSelect
                        size="sm"
                        isRtl={isRtl}
                        value={formInvPayableAccount}
                        onChange={(e) => setFormInvPayableAccount(e.target.value)}
                        buttonClassName="h-9 rounded-lg text-xs"
                        options={PAYABLE_ACCOUNTS.map((a) => ({
                          value: a.code,
                          label: isRtl ? a.ar : a.en,
                        }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-revix-border bg-white p-3.5 md:grid-cols-2">
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-revix-secondary mb-1">
                        {isRtl ? "الخصم" : "Discount"}
                      </label>
                      <div className="flex gap-1.5">
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={formInvDiscountValue}
                          onChange={(e) => setFormInvDiscountValue(e.target.value)}
                          dir="ltr"
                          className="h-9 flex-1 rounded-lg border border-revix-border px-3 font-mono text-xs focus:border-revix-primary focus:outline-hidden"
                        />
                        <select
                          value={formInvDiscountType}
                          onChange={(e) => setFormInvDiscountType(e.target.value as InvoiceDiscountType)}
                          className="h-9 rounded-lg border border-revix-border bg-revix-surface/50 px-2.5 text-xs font-semibold text-revix-dark"
                        >
                          <option value="fixed">{po.currency}</option>
                          <option value="percent">%</option>
                        </select>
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
                        value={formInvTaxRate}
                        onChange={(e) => setFormInvTaxRate(e.target.value)}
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
                          value={formInvAdjustmentAmount}
                          onChange={(e) => setFormInvAdjustmentAmount(e.target.value)}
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
                          value={formInvAdjustmentLabel}
                          onChange={(e) => setFormInvAdjustmentLabel(e.target.value)}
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
                          value={formInvAdjustmentAccount}
                          onChange={(e) => setFormInvAdjustmentAccount(e.target.value)}
                          buttonClassName="h-9 rounded-lg text-xs"
                          options={ADJUSTMENT_ACCOUNTS.map((a) => ({
                            value: a.code,
                            label: isRtl ? a.ar : a.en,
                          }))}
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col justify-between rounded-xl border border-revix-border bg-revix-surface/50 p-3.5 space-y-2">
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between text-revix-secondary">
                        <span>{isRtl ? "المجموع الفرعي:" : "Subtotal:"}</span>
                        <span className="font-mono font-semibold text-revix-dark" dir="ltr">
                          {sub.toLocaleString()} {po.currency}
                        </span>
                      </div>
                      <div className="flex justify-between text-revix-secondary">
                        <span>{isRtl ? "الخصم:" : "Discount:"}</span>
                        <span className="font-mono text-rose-700" dir="ltr">
                          -{discAmt.toLocaleString()} {po.currency}
                        </span>
                      </div>
                      <div className="flex justify-between text-revix-secondary">
                        <span>{isRtl ? `الضريبة (${tRate}%):` : `Tax (${tRate}%):`}</span>
                        <span className="font-mono text-revix-dark" dir="ltr">
                          +{tAmt.toLocaleString()} {po.currency}
                        </span>
                      </div>
                      <div className="flex justify-between text-revix-secondary">
                        <span>{formInvAdjustmentLabel.trim() || (isRtl ? "التسوية:" : "Adjustment:")}</span>
                        <span className="font-mono text-revix-dark" dir="ltr">
                          {adjAmt >= 0 ? "+" : ""}{adjAmt.toLocaleString()} {po.currency}
                        </span>
                      </div>
                    </div>
                    <div className="border-t border-revix-border pt-2.5 flex items-center justify-between">
                      <span className="text-sm font-bold text-revix-dark">
                        {isRtl ? "الإجمالي النهائي:" : "Grand Total:"}
                      </span>
                      <span className="font-mono text-base font-extrabold text-emerald-700" dir="ltr">
                        {finalTotal.toLocaleString()} {po.currency}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-revix-border bg-white p-3.5 space-y-3">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-revix-dark">
                    <input
                      type="checkbox"
                      checked={formInvMarkPaid}
                      onChange={(e) => setFormInvMarkPaid(e.target.checked)}
                      className="h-4 w-4 rounded border-revix-border accent-revix-primary"
                    />
                    <span>
                      {isRtl
                        ? "تم سداد الفاتورة بالكامل الآن (تسجيل الدفعة فوراً)"
                        : "I have already paid this invoice in full"}
                    </span>
                  </label>

                  {formInvMarkPaid ? (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-1">
                      <div>
                        <label className="block text-[11px] font-semibold text-revix-secondary mb-1">
                          {isRtl ? "طريقة الدفع" : "Method"}
                        </label>
                        <RevixSelect
                          size="sm"
                          isRtl={isRtl}
                          value={formInvPayMethod}
                          onChange={(e) => setFormInvPayMethod(e.target.value)}
                          buttonClassName="h-9 rounded-lg text-xs"
                          options={[
                            { value: "bank_transfer", label: isRtl ? "تحويل بنكي" : "Bank Transfer" },
                            { value: "cash", label: isRtl ? "نقدي (كاش)" : "Cash" },
                            { value: "check", label: isRtl ? "شيك" : "Cheque" },
                            { value: "instapay", label: "InstaPay" },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-revix-secondary mb-1">
                          {isRtl ? "الحساب البنكي / الخزينة" : "Bank / Cash Account"}
                        </label>
                        <RevixSelect
                          size="sm"
                          isRtl={isRtl}
                          value={formInvBankAccount}
                          onChange={(e) => setFormInvBankAccount(e.target.value)}
                          buttonClassName="h-9 rounded-lg text-xs"
                          options={BANK_CASH_ACCOUNTS.map((a) => ({
                            value: a.code,
                            label: isRtl ? a.ar : a.en,
                          }))}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-revix-secondary mb-1">
                          {isRtl ? "رقم المرجع / الإيصال" : "Reference #"}
                        </label>
                        <input
                          type="text"
                          value={formInvPayRef}
                          onChange={(e) => setFormInvPayRef(e.target.value)}
                          dir="ltr"
                          className="h-9 w-full rounded-lg border border-revix-border px-3 font-mono text-xs focus:border-revix-primary focus:outline-hidden"
                        />
                      </div>
                    </div>
                  ) : (
                    <PaymentTermsSelector
                      compact
                      key={po.id}
                      valueType={formPaymentTermsType}
                      valueDays={formPaymentTermsDays}
                      valueConfig={formPaymentTermsConfig}
                      totalAmount={finalTotal}
                      currency={po.currency}
                      upfrontPaid={formUpfrontPaid}
                      installmentsCount={formInstallmentsCount}
                      isRtl={isRtl}
                      onChange={(payload) => {
                        setFormPaymentTermsType(payload.type);
                        setFormPaymentTermsDays(payload.days);
                        setFormPaymentTermsConfig(payload.config || null);
                        if (typeof payload.upfrontPaid === "number") {
                          setFormUpfrontPaid(payload.upfrontPaid);
                        }
                        if (typeof payload.installmentsCount === "number") {
                          setFormInstallmentsCount(payload.installmentsCount);
                        }
                        if (payload.scheduleSummary) {
                          setFormPaymentScheduleSummary(payload.scheduleSummary);
                        }
                      }}
                    />
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-revix-secondary mb-1">
                      {isRtl ? "ملاحظات الفاتورة" : "Notes"}
                    </label>
                    <textarea
                      rows={2}
                      value={formInvNotes}
                      onChange={(e) => setFormInvNotes(e.target.value)}
                      className="w-full rounded-lg border border-revix-border p-2.5 text-xs focus:border-revix-primary focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-revix-secondary mb-1">
                      {isRtl ? "الشروط والأحكام" : "Terms & Conditions"}
                    </label>
                    <textarea
                      rows={2}
                      value={formInvTerms}
                      onChange={(e) => setFormInvTerms(e.target.value)}
                      className="w-full rounded-lg border border-revix-border p-2.5 text-xs focus:border-revix-primary focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-revix-border bg-revix-surface/30 px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <RevixIcon name="file-text" size={15} className="text-revix-primary" />
                    <span className="text-xs font-semibold text-revix-dark">
                      {formInvAttachmentName
                        ? formInvAttachmentName
                        : isRtl
                          ? "إرفاق صورة أو PDF لفاتورة المورد (اختياري)"
                          : "Attach vendor invoice PDF/image (optional)"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {formInvAttachmentName && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormInvAttachmentName(null);
                          setFormInvAttachmentDataUrl(null);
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
                            setConvertInvoiceError(
                              isRtl ? "الحد الأقصى لحجم المرفق 5 ميجابايت." : "Max attachment size is 5MB.",
                            );
                            return;
                          }
                          const reader = new FileReader();
                          reader.onload = () => {
                            setFormInvAttachmentName(file.name);
                            setFormInvAttachmentDataUrl(String(reader.result || ""));
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsConvertInvoiceModalOpen(false)}
                    className="cursor-pointer rounded-lg border border-revix-border bg-white px-4 py-2 text-xs font-semibold text-revix-secondary hover:bg-revix-surface"
                  >
                    {isRtl ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    disabled={isConvertingToInvoice}
                    onClick={() => void submitConversion(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-revix-border bg-revix-surface px-4 py-2 text-xs font-bold text-revix-dark hover:bg-revix-border/50 disabled:opacity-50"
                  >
                    <span>{isRtl ? "حفظ كمسودة" : "Save as Draft"}</span>
                  </button>
                  <button
                    type="submit"
                    disabled={isConvertingToInvoice}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-revix-primary px-5 py-2 text-xs font-bold text-white hover:bg-revix-primary-hover disabled:opacity-50"
                  >
                    {isConvertingToInvoice && (
                      <RevixIcon name="refresh-cw" className="h-3.5 w-3.5 animate-spin" />
                    )}
                    <span>{isRtl ? "إصدار وترحيل للمالية" : "Issue & Post to Finance"}</span>
                  </button>
                </div>
              </form>
            );
          })()}
        </StudioModal>

        {/* Electronic Signature Modal */}
        <SignaturePadModal
          isOpen={isSignModalOpen && !po.signedAt && !po.signatureDataUrl}
          isRtl={isRtl}
          title={isRtl ? "التوقيع الإلكتروني لأمر الشراء" : "Electronic Signature"}
          description={
            isRtl
              ? "بعد الحفظ يصبح التوقيع نهائيًا."
              : "Your signature is final once saved."
          }
          isSaving={isSigning}
          onClose={() => setIsSignModalOpen(false)}
          onSave={async (dataUrl) => {
            const result = await signPurchaseOrder({
              id: po.id,
              signatureDataUrl: dataUrl,
            });
            if (result.error && !("status" in result.error && result.error.status === 409)) {
              window.alert(getApiErrorMessage(result.error) || (isRtl ? "تعذّر حفظ التوقيع" : "Could not save signature"));
              return;
            }
            setIsSignModalOpen(false);
            void refetchDetail();
          }}
        />
      </div>
      </>
    );
  }

  const handleExportPurchaseOrdersExcel = async () => {
    try {
      const res = await triggerExportPos({
        page: 1,
        pageSize: 1000,
      }).unwrap();
      const rows = res?.data ?? purchaseOrders;
      const companyName = wsContext?.data?.company?.name || "Revix";
      const dateStr = new Date().toISOString().slice(0, 10);
      await exportStyledExcel({
        fileName: `purchase-orders-${dateStr}.xlsx`,
        sheetName: isRtl ? "أوامر الشراء" : "Purchase Orders",
        title: isRtl ? `${companyName} — أوامر شراء السيارات` : `${companyName} — Purchase Orders`,
        subtitle: isRtl
          ? `تاريخ التصدير: ${dateStr}  |  إجمالي الأوامر: ${rows.length}`
          : `Exported on: ${dateStr}  |  Total orders: ${rows.length}`,
        isRtl,
        rows,
        columns: [
          {
            key: "index",
            header: "#",
            minWidth: 6,
            align: "center",
            value: (_p, idx) => idx + 1,
          },
          {
            key: "poNumber",
            header: isRtl ? "رقم الطلب" : "PO Number",
            minWidth: 18,
            isTextCode: true,
            value: (p) => p.poNumber,
          },
          {
            key: "orderDate",
            header: isRtl ? "التاريخ" : "Order Date",
            minWidth: 14,
            isTextCode: true,
            value: (p) => p.orderDate?.slice(0, 10) || "—",
          },
          {
            key: "vendorName",
            header: isRtl ? "المورد" : "Vendor",
            minWidth: 20,
            value: (p) => p.vendorName || "—",
          },
          {
            key: "createdBy",
            header: isRtl ? "أنشئ بواسطة" : "Created By",
            minWidth: 18,
            value: (p) => p.createdByUserName || "—",
          },
          {
            key: "units",
            header: isRtl ? "الفارين (مستلم/مطلوب)" : "Variants (Rec/Ord)",
            minWidth: 18,
            isTextCode: true,
            value: (p) => {
              const total = (p.items ?? []).reduce((s, it) => s + (Number(it.quantity) || 0), 0);
              const rec = (p.items ?? []).reduce((s, it) => s + (Number(it.receivedCount) || 0), 0);
              return `${rec} / ${total}`;
            },
          },
          {
            key: "totalAmount",
            header: isRtl ? "الإجمالي" : "Total",
            minWidth: 16,
            align: "center",
            value: (p) => Number(p.totalAmount) || 0,
          },
          {
            key: "upfrontPaid",
            header: isRtl ? "المبلغ" : "Amount",
            minWidth: 16,
            align: "center",
            value: (p) => Number(p.upfrontPaid) || 0,
          },
          {
            key: "remainingAmount",
            header: isRtl ? "المتبقي" : "Remaining",
            minWidth: 16,
            align: "center",
            value: (p) => Number(p.remainingAmount) || 0,
          },
          {
            key: "currency",
            header: isRtl ? "العملة" : "Currency",
            minWidth: 10,
            isTextCode: true,
            value: (p) => p.currency,
          },
          {
            key: "status",
            header: isRtl ? "الحالة" : "Status",
            minWidth: 16,
            align: "center",
            value: (p) => {
              const st = PO_STATUS_LABELS[p.status];
              return st ? (isRtl ? st.ar : st.en) : p.status;
            },
          },
        ],
      });
    } catch {
      // ignore export error
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-hidden" dir={isRtl ? "rtl" : "ltr"}>
      {!isCreateModalOpen && (
        <>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-revix-dark sm:text-2xl">
              {isRtl ? "أوامر الشراء" : "Purchase orders"}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportPurchaseOrdersExcel}
            disabled={isExportingPos || totalPurchaseOrders === 0}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-revix-border bg-revix-white px-3 text-xs font-semibold text-revix-dark shadow-xs transition hover:bg-revix-surface disabled:opacity-50"
          >
            <RevixIcon name="file-text" className="h-3.5 w-3.5 text-revix-primary" />
            <span>{isRtl ? "تصدير إكسل" : "Export Excel"}</span>
          </button>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            aria-label={isRtl ? "تحديث الأوامر" : "Refresh orders"}
            title={isRtl ? "تحديث" : "Refresh"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-revix-border bg-revix-white text-xs font-medium text-revix-dark shadow-xs transition hover:bg-revix-surface active:scale-95 disabled:opacity-50"
          >
            <RevixIcon
              name="refresh-cw"
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin text-revix-primary" : "text-revix-secondary"}`}
            />
          </button>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-revix-primary px-3.5 text-xs font-semibold text-revix-white shadow-xs transition hover:bg-revix-primary-hover active:scale-95"
          >
            <RevixIcon name="plus" className="h-4 w-4" />
            <span>{isRtl ? "إنشاء أمر شراء" : "New purchase order"}</span>
          </button>
        </div>
      </div>

      {/* Purchase orders table */}
      {isLoading ? (
        <div className="flex min-h-0 flex-1 items-center justify-center rounded-xl border border-revix-border bg-revix-white text-xs text-revix-secondary">
          <RevixIcon name="refresh-cw" className="mr-2 h-4 w-4 animate-spin text-revix-primary" />
          {isRtl ? "جاري التحميل..." : "Loading..."}
        </div>
      ) : (
        <>
          <div className="flex min-h-0 flex-initial flex-col overflow-hidden rounded-xl border border-revix-border bg-revix-white">
              <DataTable fitAvailableHeight initialWidths={[140, 180, 150, 125, 115, 145, 160, 165]} className="text-xs">
                <thead>
                  <tr className="border-b border-revix-border bg-revix-surface/70 text-revix-secondary font-semibold">
                    {[
                      isRtl ? "رقم الطلب" : "PO Number",
                      isRtl ? "المورد" : "Vendor",
                      isRtl ? "أنشئ بواسطة" : "Created By",
                      isRtl ? "التاريخ" : "Order Date",
                      isRtl ? "الفارين" : "Variants",
                      isRtl ? "الإجمالي" : "Total",
                      isRtl ? "الحالة" : "Status",
                      isRtl ? "إجراءات" : "Actions",
                    ].map((label, index) => (
                      <th
                        key={label}
                        scope="col"
                        className={`sticky top-0 z-10 select-none overflow-hidden whitespace-nowrap bg-revix-surface px-3 py-3 font-semibold ${index >= 6 ? "text-center" : isRtl ? "text-right" : "text-left"}`}
                      >
                        {label}
                      </th>
                    ))}

                  </tr>
                </thead>
                <tbody className="divide-y divide-revix-border/60">
                  {purchaseOrders.length === 0 ? (
                    <TableEmptyRow
                      colSpan={8}
                      title={isRtl ? "لا توجد أوامر شراء" : "No purchase orders"}
                    />
                  ) : purchaseOrders.map((po) => {
                    const statusConfig = PO_STATUS_LABELS[po.status] || PO_STATUS_LABELS.draft;
                    const totalQty = po.items?.reduce((acc, it) => acc + it.quantity, 0) || 0;
                    const totalRcv = po.items?.reduce((acc, it) => acc + it.receivedCount, 0) || 0;


                    return (
                      <tr
                        key={po.id}
                        onClick={() => openPoDetails(po)}
                        tabIndex={0}
                        onKeyDown={(event) => { if (event.key === "Enter") openPoDetails(po); }}
                        className="cursor-pointer transition-colors hover:bg-revix-surface/60 focus:bg-revix-surface/60 focus:outline-none"
                      >
                        <td className="py-2.5 px-3 font-mono font-bold text-revix-dark whitespace-nowrap">{po.poNumber}</td>
                        <td className="py-2.5 px-3 font-semibold text-revix-dark">{po.vendorName || "Vendor"}</td>
                        <td className="py-2.5 px-3 font-medium text-revix-dark whitespace-nowrap">{po.createdByUserName || "—"}</td>
                        <td className="py-2.5 px-3 font-mono text-revix-secondary whitespace-nowrap">{po.orderDate}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className="font-semibold text-revix-dark">{totalRcv}/{totalQty}</span>
                          <span className="ms-1 text-revix-secondary">{isRtl ? "فارين" : "variants"}</span>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-revix-dark whitespace-nowrap">
                          {Number(po.totalAmount).toLocaleString()} {po.currency}
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusConfig.badgeClass}`}>
                            {isRtl ? statusConfig.ar : statusConfig.en}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              aria-label={isRtl ? "تحميل أمر الشراء PDF" : "Download purchase order PDF"}
                              title={isRtl ? "تحميل PDF" : "Download PDF"}
                              onClick={() => handlePrintLpo(po)}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-revix-border bg-white text-revix-secondary hover:border-revix-primary/40 hover:text-revix-primary"
                            >
                              <RevixIcon name="file-text" size={14} />
                            </button>
                            {!po.invoice && po.status !== "cancelled" && (
              <button
                type="button"
                disabled={po.status === "draft" || po.status === "pending_approval"}
                title={
                  po.status === "draft" || po.status === "pending_approval"
                    ? isRtl
                      ? "يجب اعتماد طلب الشراء أولاً قبل تحويله إلى فاتورة"
                      : "Approve PO first before converting to invoice"
                    : undefined
                }
                onClick={() => {
                  const matchedV = vendors.find((v) => v.id === po.vendorId);
                  const days = matchedV?.paymentTermsDays ?? 30;
                  const today = new Date().toISOString().slice(0, 10);
                  const d = new Date();
                  d.setDate(d.getDate() + days);
                  setFormVendorInvoiceRef("");
                  setFormInvoiceIssueDate(today);
                  setFormInvoiceDueDate(d.toISOString().slice(0, 10));
                  setFormUpfrontPaid(Number(po.upfrontPaid || 0));
                  setFormInstallmentsCount(Number(po.installmentsCount || 1));
                  if (matchedV) {
                    const terms = formatVendorPaymentTerms(matchedV, isRtl);
                    setFormPaymentTermsType(terms.type);
                    setFormPaymentTermsDays(days);
                    setFormPaymentTermsConfig(matchedV.paymentTermsConfig || null);
                  }
                  setConvertInvoiceError(null);
                  setIsConvertInvoiceModalOpen(true);
                }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <RevixIcon name="wallet" size={14} />
                <span>{isRtl ? "تحويل إلى فاتورة" : "Convert to Invoice"}</span>
              </button>
            )}
            {(po.status === "draft" || po.status === "pending_approval") && canApprovePo && (
                              <button
                                type="button"
                                aria-label={isRtl ? "اعتماد أمر الشراء" : "Approve purchase order"}
                                title={
                                  !po.signedAt && !po.signatureDataUrl
                                    ? isRtl
                                      ? "يجب توقيع الطلب أولاً"
                                      : "Sign PO first"
                                    : isRtl
                                      ? "اعتماد"
                                      : "Approve"
                                }
                                disabled={isUpdatingStatus || (!po.signedAt && !po.signatureDataUrl)}
                                onClick={() => updateStatus({ id: po.id, status: "approved" })}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-revix-primary text-white hover:bg-revix-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <RevixIcon name="check" size={14} />
                              </button>
                            )}
                            {po.status !== "cancelled" && po.status !== "completed" && (
                              <button
                                type="button"
                                aria-label={isRtl ? "إلغاء أمر الشراء" : "Cancel purchase order"}
                                onClick={() => setPendingDeletePo(po)}
                                title={isRtl ? "إلغاء الطلب" : "Cancel order"}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-red-200 bg-white text-red-600 hover:bg-red-50"
                              >
                                <RevixIcon name="x" size={14} />
                              </button>
                            )}
                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </DataTable>
          </div>



        <RevixConfirmModal
            isOpen={Boolean(pendingDeletePo)}
            isRtl={isRtl}
            title={isRtl ? "تأكيد حذف / إلغاء أمر الشراء" : "Confirm Delete / Cancel PO"}
            message={
              pendingDeletePo
                ? isRtl
                  ? `هل أنت متأكد من إلغاء وحذف أمر الشراء "${pendingDeletePo.poNumber}"؟`
                  : `Are you sure you want to cancel purchase order "${pendingDeletePo.poNumber}"?`
                : ""
            }
            confirmLabel={isRtl ? "تأكيد الحذف" : "Confirm Delete"}
            isLoading={isUpdatingStatus}
            onConfirm={async () => {
              if (!pendingDeletePo) return;
              await updateStatus({ id: pendingDeletePo.id, status: "cancelled" });
              setPendingDeletePo(null);
            }}
            onCancel={() => setPendingDeletePo(null)}
          />


        {/* Pagination */}
        <div className="shrink-0 overflow-hidden rounded-lg border border-revix-border bg-revix-white empty:hidden">
          <RevixPagination compact
            currentPage={page}
            totalItems={totalPurchaseOrders}
            pageSize={pageSize}
            onPageChange={setPage}
            lang={isRtl ? "ar" : "en"}
            itemLabel={isRtl ? "أمر شراء" : "purchase orders"}
          />
        </div>
      </>
    )}

        </>
      )}

      {/* Create PO Full-Page 3-Step Workspace */}
      {isCreateModalOpen && (() => {
        const assignedChassisCount = expandedVehicleUnits.filter((u) =>
          chassisByUnitKey[u.key]?.trim(),
        ).length;
        const totalUnitsCount = expandedVehicleUnits.length;
        const selectedVendorObj = vendors.find((v) => v.id === formVendorId);
        const currencyCode = activeBranch?.currencyCode || "EGP";



        return (
          <form noValidate onSubmit={event => {
            setCheckedSteps([1, 2, 3]);
            const hasInvalidItem = formItems.some(item => !item.variantId || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 500 || !Number.isFinite(item.unitPrice) || item.unitPrice <= 0);
            if (!formVendorId || formNotes.split("\n").some(term => !term.trim()) || hasInvalidItem || assignedChassisCount !== totalUnitsCount) {
              event.preventDefault();
              return;
            }
            void handleCreateSubmit(event);
          }} className="flex h-full min-h-0 w-full flex-col gap-4 overflow-hidden">
            {/* Top Bar: Back + Title + Cancel + Issue PO */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-revix-border bg-white px-5 py-3.5 shadow-xs">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={closeCreatePo}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-revix-border bg-white px-3 text-xs font-semibold text-revix-dark hover:bg-revix-surface transition-colors"
                >
                  <RevixIcon name={isRtl ? "arrow-right" : "arrow-left"} size={14} />
                  <span>{isRtl ? "رجوع" : "Back"}</span>
                </button>
                <div>
                  <h2 className="text-base font-bold tracking-tight text-revix-dark sm:text-lg leading-tight">
                    {isRtl ? "إنشاء أمر شراء جديد" : "New Purchase Order"}
                  </h2>
                  <p className="text-[11px] text-revix-muted">
                    {isRtl ? "بيانات المورد والشروط والفارين وأرقام الشاصي" : "Vendor details, variants, and chassis assignment"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={closeCreatePo}
                  className="h-9 cursor-pointer rounded-lg border border-revix-border bg-white px-4 text-xs font-semibold text-revix-secondary hover:bg-revix-surface transition-colors"
                >
                  {isRtl ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-revix-primary px-5 text-xs font-bold text-white shadow-xs hover:bg-revix-primary-hover disabled:opacity-50"
                >
                  {isCreating && <RevixIcon name="refresh-cw" size={13} className="animate-spin" />}
                  <span>{isCreating ? (isRtl ? "جارٍ الحفظ…" : "Saving…") : (isRtl ? "إصدار أمر الشراء" : "Issue purchase order")}</span>
                </button>
              </div>
            </div>

            {createError && (
              <div role="alert" className="flex shrink-0 items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">
                <RevixIcon name="info" size={16} className="mt-0.5 shrink-0 text-red-600" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{isRtl ? "تعذّر إصدار أمر الشراء" : "Purchase order could not be issued"}</p>
                  <p className="mt-0.5 break-words text-xs leading-5">{createError}</p>
                </div>
                <button type="button" aria-label={isRtl ? "إغلاق التنبيه" : "Dismiss error"} onClick={() => setCreateError(null)}
                  className="cursor-pointer rounded p-1 hover:bg-red-100">
                  <RevixIcon name="x" size={14} />
                </button>
              </div>
            )}

            {/* Single-Page Content: Vendor & Terms -> Variants -> Chassis Numbers */}
            <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
              <div className="space-y-4 pb-6">
                {/* SECTION 1: Vendor & Terms */}
                <div className="grid items-stretch gap-4 lg:grid-cols-2">
                  <div className="flex flex-col gap-3 rounded-xl border border-revix-border bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-[11px] font-bold uppercase tracking-wide text-revix-secondary">
                        {isRtl ? "المورد *" : "Vendor *"}
                      </label>
                      <button
                        type="button"
                        onClick={openQuickAddVendorModal}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-revix-primary/10 px-2.5 py-1 text-[11px] font-semibold text-revix-primary transition-colors hover:bg-revix-primary/20"
                      >
                        <RevixIcon name="plus" size={12} />
                        <span>{isRtl ? "إضافة مورد جديد" : "Add New Vendor"}</span>
                      </button>
                    </div>
                    <div>
                      <RevixSelect
                        size="sm"
                        isRtl={isRtl}
                        value={formVendorId}
                        onChange={(e) => {
                          const vId = e.target.value;
                          setFormVendorId(vId);
                          const selectedV = vendors.find((v) => v.id === vId);
                          if (selectedV) {
                            const terms = formatVendorPaymentTerms(selectedV, isRtl);
                            setFormPaymentTermsType(terms.type);
                            setFormPaymentTermsDays(selectedV.paymentTermsDays ?? 30);
                            setFormPaymentTermsConfig(selectedV.paymentTermsConfig || null);
                          }
                        }}
                        placeholder={isRtl ? "اختر المورد..." : "Select vendor..."}
                        buttonClassName="h-9 rounded-lg text-xs"
                        options={vendors.map((v) => ({
                          value: v.id,
                          label: `${v.name} (${v.city})`,
                        }))}
                      />
                      {fieldError(!formVendorId, 1)}
                    </div>
                    {selectedVendorObj && (
                      <div className="rounded-lg border border-revix-border/80 bg-revix-surface/50 px-3.5 py-2.5 text-xs space-y-1">
                        <div className="font-bold text-revix-dark">{selectedVendorObj.name}</div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-revix-secondary">
                          <span>{isRtl ? "مسؤول التواصل:" : "Contact:"} {selectedVendorObj.contactPerson}</span>
                          <span className="font-mono" dir="ltr">{selectedVendorObj.phone}</span>
                          <span>{selectedVendorObj.city}, {selectedVendorObj.countryCode}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 rounded-xl border border-revix-border bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-[11px] font-bold uppercase tracking-wide text-revix-secondary">
                        {isRtl ? "شروط المورد *" : "Vendor terms *"}
                      </label>
                      <button
                        type="button"
                        onClick={() => setFormNotes(value => value + "\n")}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-revix-primary/10 px-2.5 py-1 text-[11px] font-semibold text-revix-primary transition-colors hover:bg-revix-primary/20"
                      >
                        <RevixIcon name="plus" size={12} />
                        <span>{isRtl ? "إضافة شرط" : "Add term"}</span>
                      </button>
                    </div>
                    <div className="max-h-44 space-y-2 overflow-y-auto overscroll-contain pr-0.5">
                      {formNotes.split("\n").map((term, index, terms) => (
                        <div key={index} className="flex items-start gap-2">
                          <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-md bg-revix-surface text-xs font-semibold tabular-nums text-revix-secondary">
                            {index + 1}.
                          </span>
                          <div className="min-w-0 flex-1">
                            <textarea
                              rows={1}
                              value={term}
                              aria-label={isRtl ? `الشرط ${index + 1}` : `Term ${index + 1}`}
                              placeholder={isRtl ? "اكتب الشرط" : "Enter term"}
                              onChange={event => {
                                const next = [...terms];
                                next[index] = event.target.value.replace(/\r?\n/g, " ");
                                setFormNotes(next.join("\n"));
                              }}
                              className={`min-h-9 w-full resize-none overflow-hidden rounded-lg border px-3 py-2 text-xs leading-5 focus:outline-none focus:ring-1 ${checkedSteps.includes(1) && !term.trim() ? "border-red-400 focus:ring-red-400" : "border-revix-border focus:border-revix-primary focus:ring-revix-primary"}`}
                              onInput={event => { event.currentTarget.style.height = "auto"; event.currentTarget.style.height = event.currentTarget.scrollHeight + "px"; }}
                            />
                            {fieldError(!term.trim(), 1)}
                          </div>
                          <button
                            type="button"
                            disabled={terms.length === 1}
                            aria-label={isRtl ? `حذف الشرط ${index + 1}` : `Remove term ${index + 1}`}
                            onClick={() => setFormNotes(terms.filter((_, row) => row !== index).join("\n"))}
                            className="mt-0.5 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-revix-secondary hover:bg-red-50 hover:text-red-600 disabled:cursor-default disabled:opacity-25"
                          >
                            <RevixIcon name="trash-2" size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* SECTION 2: Order Details & Variants */}
                <div className="rounded-xl border border-revix-border bg-revix-white shadow-xs">
                  <div className="flex items-center justify-between border-b border-revix-border/70 px-5 py-3">
                    <h3 className="text-sm font-bold text-revix-dark">
                      {isRtl ? "الفارين المطلوبة" : "Variants"}
                    </h3>
                    <button
                      type="button"
                      onClick={handleAddLineItem}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-revix-primary/10 px-3 py-1.5 text-xs font-semibold text-revix-primary hover:bg-revix-primary/20 transition-colors"
                    >
                      <RevixIcon name="plus" size={13} />
                      <span>{isRtl ? "إضافة فارين" : "Add Variant"}</span>
                    </button>
                  </div>

                  <div>
                    <DataTable className="w-full text-start text-xs">
                      <thead>
                        <tr className="border-b border-revix-border/70 bg-revix-surface/40 text-[10px] font-bold uppercase tracking-wide text-revix-muted">
                          <th className="px-4 py-2.5 text-start w-[36%]">{isRtl ? "الفارين" : "Variant"}</th>
                          <th className="px-3 py-2.5 text-start w-[12%]">{isRtl ? "الكمية" : "Qty"}</th>
                          <th className="px-3 py-2.5 text-start w-[20%]">{isRtl ? "السعر" : "Unit Price"}</th>
                          <th className="px-3 py-2.5 text-start w-[22%]">{isRtl ? "اللون" : "Color"}</th>
                          <th className="px-3 py-2.5 w-12" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-revix-border/60">
                        {formItems.map((item, idx) => (
                          <tr key={idx}>
                            <td className="px-4 py-2.5 align-top">
                              <RevixSelect
                                size="sm"
                                isRtl={isRtl}
                                value={item.variantId}
                                onChange={(e) => handleItemChange(idx, "variantId", e.target.value)}
                                placeholder={isRtl ? "اختر الفارين..." : "Select variant..."}
                                buttonClassName="h-9 rounded-lg text-xs"
                                options={variants.map((v) => ({
                                  value: v.id,
                                  label: [v.make, v.model, v.trim].filter(Boolean).join(" "),
                                }))}
                              />
                              {fieldError(!item.variantId, 2)}
                            </td>
                            <td className="px-3 py-2.5 align-top">
                              <input
                                type="number"
                                min={1}
                                max={500}
                                value={item.quantity}
                                onChange={(e) => handleItemChange(idx, "quantity", Number(e.target.value))}
                                className="h-9 w-full rounded-lg border border-revix-border bg-revix-white px-2.5 text-xs font-mono font-semibold text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden"
                              />
                              {fieldError(!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 500, 2)}
                            </td>
                            <td className="px-3 py-2.5 align-top">
                              <input
                                type="number"
                                min={0}
                                value={item.unitPrice}
                                onChange={(e) => handleItemChange(idx, "unitPrice", Number(e.target.value))}
                                className="h-9 w-full rounded-lg border border-revix-border bg-revix-white px-2.5 text-xs font-mono font-semibold text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden"
                              />
                              {fieldError(!Number.isFinite(item.unitPrice) || item.unitPrice <= 0, 2)}
                            </td>
                            <td className="px-3 py-2.5 align-top">
                              <RevixSelect
                                size="sm"
                                isRtl={isRtl}
                                value={item.color ?? ""}
                                onChange={(e) => handleItemChange(idx, "color", e.target.value)}
                                placeholder={isRtl ? "اللون..." : "Color..."}
                                buttonClassName="h-9 rounded-lg text-xs"
                                options={[
                                  { value: "White", label: isRtl ? "أبيض" : "White" },
                                  { value: "Black", label: isRtl ? "أسود" : "Black" },
                                  { value: "Silver", label: isRtl ? "فضي" : "Silver" },
                                  { value: "Gray", label: isRtl ? "رمادي" : "Gray" },
                                  { value: "Blue", label: isRtl ? "أزرق" : "Blue" },
                                  { value: "Red", label: isRtl ? "أحمر" : "Red" },
                                  { value: "Green", label: isRtl ? "أخضر" : "Green" },
                                  { value: "Gold", label: isRtl ? "ذهبي" : "Gold" },
                                  { value: "Brown", label: isRtl ? "بني" : "Brown" },
                                  { value: "Beige", label: isRtl ? "بيج" : "Beige" },
                                ]}
                              />
                            </td>
                            <td className="px-3 py-2.5 text-end align-top">
                              <button
                                type="button"
                                disabled={formItems.length <= 1}
                                onClick={() => handleRemoveLineItem(idx)}
                                className="mt-0.5 rounded-lg p-1.5 text-revix-muted hover:bg-revix-alert-soft hover:text-revix-alert disabled:opacity-30 transition-colors"
                              >
                                <RevixIcon name="trash-2" className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </DataTable>
                  </div>

                  <div className="flex items-center justify-between rounded-b-xl border-t border-revix-border/70 bg-revix-surface/30 px-5 py-3 text-xs font-bold text-revix-dark">
                    <span>
                      {isRtl
                        ? `إجمالي الوحدات: ${totalUnitsCount}`
                        : `Total Units: ${totalUnitsCount}`}
                    </span>
                    <span className="font-mono text-sm text-revix-primary tabular-nums">
                      {formCalculatedTotal.toLocaleString()} {currencyCode}
                    </span>
                  </div>
                </div>

                {/* SECTION 3: Chassis Numbers */}
                {expandedVehicleUnits.length > 0 && (
                  <div className="rounded-xl border border-revix-border bg-revix-white shadow-xs">
                    <div className="flex items-center justify-between border-b border-revix-border/70 px-5 py-3">
                      <h3 className="text-sm font-bold text-revix-dark">
                        {isRtl ? "معرّف الأصل (Asset ID) وأرقام الشاصي للفارين *" : "Assigned Asset IDs & Chassis Numbers *"}
                      </h3>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-mono font-bold ${
                          assignedChassisCount === totalUnitsCount
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-revix-primary/10 text-revix-primary"
                        }`}
                      >
                        {assignedChassisCount} / {totalUnitsCount}
                      </span>
                    </div>

                    <div>
                      <DataTable className="w-full text-start text-xs">
                        <thead>
                          <tr className="border-b border-revix-border/70 bg-revix-surface/40 text-[10px] font-bold uppercase tracking-wide text-revix-muted">
                            <th className="px-4 py-2.5 text-start w-12">#</th>
                            <th className="px-3 py-2.5 text-start w-28">{isRtl ? "رقم الأصل (Asset ID)" : "Asset ID"}</th>
                            <th className="px-3 py-2.5 text-start">{isRtl ? "الفارين" : "Variant"}</th>
                            <th className="px-3 py-2.5 text-start w-28">{isRtl ? "اللون" : "Color"}</th>
                            <th className="px-3 py-2.5 text-start w-28">{isRtl ? "السعر" : "Price"}</th>
                            <th className="px-4 py-2.5 text-start w-96">
                              {isRtl ? "رقم الشاصي *" : "Chassis Number *"}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-revix-border/60">
                          {expandedVehicleUnits.map((unit, i) => (
                            <tr key={unit.key}>
                              <td className="px-4 py-2.5 font-mono font-semibold text-revix-secondary">
                                {i + 1}
                              </td>
                              <td className="px-3 py-2.5">
                                <span className="inline-flex rounded-md border border-revix-primary/25 bg-revix-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-revix-primary" dir="ltr">
                                  {unit.previewAssetCode}
                                </span>
                              </td>
                              <td className="px-3 py-2.5 font-semibold text-revix-dark">
                                {unit.variantLabel}
                              </td>
                              <td className="px-3 py-2.5 font-semibold text-revix-dark">
                                {unit.color || "—"}
                              </td>
                              <td className="px-3 py-2.5 font-mono font-semibold text-revix-dark tabular-nums">
                                {unit.unitPrice.toLocaleString()}
                              </td>
                              <td className="px-4 py-2.5">
                                <input
                                  type="text"
                                  value={chassisByUnitKey[unit.key] ?? ""}
                                  onChange={(e) =>
                                    setChassisByUnitKey((prev) => ({
                                      ...prev,
                                      [unit.key]: e.target.value.toUpperCase(),
                                    }))
                                  }
                                  placeholder="e.g. 1HGCR2F83HA001234"
                                  className="h-9 w-full rounded-lg border border-revix-border bg-revix-white px-3 text-xs font-mono uppercase text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden"
                                />
                                {fieldError(!chassisByUnitKey[unit.key]?.trim(), 3)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </DataTable>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </form>
        );
      })()}

      {/* Receive & Convert Vehicle Modal */}
      {receivingPo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-revix-border bg-white shadow-dialog animate-in zoom-in-95 duration-150">
            {/* Fixed Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-revix-border px-6 py-4">
              <div>
                <h2 className="text-base font-bold text-revix-dark">
                  {isRtl ? "استلام وتحويل سيارة إلى أصول الأسطول" : "Receive & Convert Car to Fleet Asset"}
                </h2>
                <p className="mt-0.5 text-xs text-revix-secondary font-mono">
                  {isRtl ? "أمر الشراء:" : "PO:"} {receivingPo.poNumber} • {receivingPo.branchName || "Branch"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReceivingPo(null)}
                className="rounded-lg p-1.5 text-revix-secondary hover:bg-revix-surface hover:text-revix-dark transition-colors"
              >
                <RevixIcon name="close" className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleReceiveSubmit} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                {recvError && (
                  <div className="rounded-lg bg-revix-alert-soft p-3 text-xs text-revix-alert">
                    {recvError}
                  </div>
                )}

                {/* Selected Car Highlight Card */}
                {(() => {
                  const currentItem = receivingPo.items?.find((it) => it.id === recvItemId);
                  const currentVariant = variants.find((v) => v.id === currentItem?.variantId);
                  return (
                    <div className="rounded-xl border border-revix-primary/25 bg-revix-primary/5 p-3.5 text-xs text-revix-dark">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[10px] font-semibold text-revix-primary uppercase tracking-wider">
                            {isRtl ? "فئة السيارة المراد تحويلها للأصول" : "Target Vehicle Variant"}
                          </span>
                          <h4 className="text-sm font-bold mt-0.5">
                            {currentVariant
                              ? [currentVariant.make, currentVariant.model, currentVariant.modelYear, currentVariant.trim].filter(Boolean).join(" ")
                              : "Vehicle Variant"}
                          </h4>
                          <p className="text-revix-secondary mt-0.5">
                            {isRtl ? "المورد:" : "Vendor:"} <span className="font-semibold text-revix-dark">{receivingPo.vendorName}</span> • {isRtl ? "فرع الاستلام:" : "Target:"} <span className="font-semibold text-revix-dark">{receivingPo.branchName}</span>
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="rounded-md bg-revix-surface px-2 py-0.5 font-mono text-[11px] font-bold text-revix-primary border border-revix-border">
                            {currentVariant?.sippCode || "ICAR"}
                          </span>
                          {currentItem && (
                            <p className="mt-1 font-semibold text-revix-accent">
                              {isRtl ? "مستلم:" : "Received:"} {currentItem.receivedCount} / {currentItem.quantity}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Item Selector if multiple items */}
                {receivingPo.items && receivingPo.items.length > 1 && (
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark mb-1">
                      {isRtl ? "نوع السيارة في أمر الشراء" : "Select Vehicle Item from PO"} *
                    </label>
                    <RevixSelect
                      size="sm"
                      isRtl={isRtl}
                      value={recvItemId}
                      onChange={(e) => setRecvItemId(e.target.value)}
                      buttonClassName="h-9 rounded-lg text-xs"
                      options={receivingPo.items.map((it) => {
                        const itVar = variants.find((v) => v.id === it.variantId);
                        return {
                          value: it.id,
                          label: `${itVar ? `${itVar.make} ${itVar.model}` : "Item"} (${it.receivedCount}/${it.quantity} ${isRtl ? "مستلم" : "received"})`,
                        };
                      })}
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark">
                      {isRtl ? "رقم الشاسيه (VIN)" : "Chassis / VIN Number"} *
                    </label>
                    <input
                      type="text"
                      required
                      value={recvVin}
                      onChange={(e) => setRecvVin(e.target.value.toUpperCase())}
                      placeholder="JTDKN3DU..."
                      className="mt-1 h-9 w-full rounded-lg border border-revix-border bg-revix-white px-3 text-xs font-mono uppercase text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark">
                      {isRtl ? "رقم اللوحة المعدنية" : "License Plate"} *
                    </label>
                    <input
                      type="text"
                      required
                      value={recvPlate}
                      onChange={(e) => setRecvPlate(e.target.value.toUpperCase())}
                      placeholder="Cairo 1234 ABC..."
                      className="mt-1 h-9 w-full rounded-lg border border-revix-border bg-revix-white px-3 text-xs font-mono text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark">
                      {isRtl ? "اللون الفعلي" : "Color"} *
                    </label>
                    <input
                      type="text"
                      required
                      value={recvColor}
                      onChange={(e) => setRecvColor(e.target.value)}
                      placeholder="White, Black..."
                      className="mt-1 h-9 w-full rounded-lg border border-revix-border bg-revix-white px-3 text-xs text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark">
                      {isRtl ? "رقم المفتاح" : "Key Number"}
                    </label>
                    <input
                      type="text"
                      value={recvKeyNumber}
                      onChange={(e) => setRecvKeyNumber(e.target.value)}
                      placeholder="KEY-01"
                      className="mt-1 h-9 w-full rounded-lg border border-revix-border bg-revix-white px-3 text-xs font-mono text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark">
                      {isRtl ? "قراءة العداد (كم)" : "Mileage (km)"}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={recvMileage}
                      onChange={(e) => setRecvMileage(Number(e.target.value))}
                      className="mt-1 h-9 w-full rounded-lg border border-revix-border bg-revix-white px-3 text-xs text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-revix-dark">
                    {isRtl ? "ملاحظات الفحص والاستلام" : "Inspection & Receiving Notes"}
                  </label>
                  <input
                    type="text"
                    value={recvNotes}
                    onChange={(e) => setRecvNotes(e.target.value)}
                    placeholder={isRtl ? "استلام مفتاحين، كتالوج السيارة، فحص سليم..." : "Received with two keys, inspected..."}
                    className="mt-1 h-9 w-full rounded-lg border border-revix-border bg-revix-white px-3 text-xs text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden transition-colors"
                  />
                </div>
              </div>

              {createError && (
                <div className="mx-6 mb-2 rounded-lg border border-revix-alert/30 bg-revix-alert-soft p-3 text-xs font-medium text-revix-alert">
                  {createError}
                </div>
              )}

              {/* Fixed Sticky Footer */}
              <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-revix-border bg-revix-surface/40 px-6 py-3.5">
                <button
                  type="button"
                  onClick={() => setReceivingPo(null)}
                  className="rounded-lg border border-revix-border bg-revix-white px-3.5 py-2 text-xs font-semibold text-revix-dark hover:bg-revix-surface transition-colors"
                >
                  {isRtl ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={isReceiving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-revix-primary px-4 py-2 text-xs font-semibold text-revix-white shadow-xs hover:bg-revix-primary-hover disabled:opacity-50 transition-colors"
                >
                  {isReceiving && (
                    <RevixIcon name="refresh-cw" className="h-3.5 w-3.5 animate-spin" />
                  )}
                  <span>{isRtl ? "تأكيد تحويل السيارة إلى أصول الأسطول" : "Convert Car to Fleet Asset"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Chassis Numbers Assignment Popup Modal */}
      {isChassisModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          dir={isRtl ? "rtl" : "ltr"}
        >
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-revix-border bg-revix-white shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-revix-border bg-revix-surface/30 px-6 py-4">
              <div>
                <h3 className="text-base font-bold text-revix-dark">
                  {isRtl
                    ? "تحديد أرقام الشاصي لكل سيارة"
                    : "Assign Chassis Number per Vehicle"}
                </h3>
                <p className="text-xs text-revix-secondary mt-0.5">
                  {isRtl
                    ? `إجمالي السيارات: ${expandedVehicleUnits.length} — أدخل رقم الشاصي الفريد لكل سيارة`
                    : `Total vehicles: ${expandedVehicleUnits.length} — enter a unique chassis number for each car`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsChassisModalOpen(false)}
                className="rounded-lg p-1.5 text-revix-muted hover:bg-revix-surface hover:text-revix-dark transition-colors"
              >
                <RevixIcon name="x" className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-2.5">
              {expandedVehicleUnits.map((unit, i) => (
                <div
                  key={unit.key}
                  className="grid grid-cols-1 sm:grid-cols-12 items-center gap-3 rounded-xl border border-revix-border bg-revix-surface/20 p-3"
                >
                  <div className="sm:col-span-1 text-xs font-mono font-bold text-revix-secondary">
                    #{i + 1}
                  </div>
                  <div className="sm:col-span-4">
                    <div className="text-xs font-semibold text-revix-dark">
                      {unit.variantLabel}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="inline-flex rounded-md border border-revix-border bg-revix-white px-2 py-0.5 text-[11px] font-medium text-revix-dark">
                      {unit.color || (isRtl ? "غير محدد" : "—")}
                    </span>
                  </div>
                  <div className="sm:col-span-2 text-xs font-mono font-semibold text-revix-primary">
                    {unit.unitPrice.toLocaleString()}
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      type="text"
                      value={draftChassisByUnitKey[unit.key] ?? ""}
                      onChange={(e) =>
                        setDraftChassisByUnitKey((prev) => ({
                          ...prev,
                          [unit.key]: e.target.value.toUpperCase(),
                        }))
                      }
                      placeholder="e.g. 1HGCR2F83HA001234"
                      className="h-8 w-full rounded-lg border border-revix-border bg-revix-white px-2.5 text-xs font-mono uppercase text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden transition-colors"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-revix-border bg-revix-surface/40 px-6 py-3.5">
              <button
                type="button"
                onClick={() => setIsChassisModalOpen(false)}
                className="rounded-lg border border-revix-border bg-revix-white px-4 py-2 text-xs font-semibold text-revix-secondary hover:bg-revix-surface hover:text-revix-dark transition-all"
              >
                {isRtl ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setChassisByUnitKey({ ...draftChassisByUnitKey });
                  setIsChassisModalOpen(false);
                }}
                className="rounded-lg bg-revix-primary px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-revix-primary-hover transition-all"
              >
                {isRtl ? "حفظ أرقام الشاصي" : "Save Chassis Numbers"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Add New Vendor Modal inside Purchase Order */}
      {isAddVendorModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-150"
          dir={isRtl ? "rtl" : "ltr"}
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-revix-border bg-white shadow-dialog animate-in zoom-in-95 duration-150">
            <div className="flex shrink-0 items-center justify-between border-b border-revix-border px-6 py-4">
              <div>
                <h2 className="text-base font-bold text-revix-dark">
                  {isRtl ? "إضافة مورد جديد" : "Add New Vendor"}
                </h2>
                <p className="mt-0.5 text-xs text-revix-secondary">
                  {isRtl
                    ? "سيتم حفظ المورد واختياره تلقائياً في طلب الشراء الحالي."
                    : "The new vendor will be saved and automatically selected for this purchase order."}
                </p>
              </div>
              <button
                type="button"
                aria-label={isRtl ? "إغلاق" : "Close"}
                onClick={() => setIsAddVendorModalOpen(false)}
                className="cursor-pointer rounded-lg p-1.5 text-revix-secondary hover:bg-revix-surface hover:text-revix-dark transition-colors"
              >
                <RevixIcon name="close" className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleQuickCreateVendor} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                {newVendorError && (
                  <div role="alert" className="rounded-lg bg-revix-alert-soft p-3 text-xs text-revix-alert">
                    {newVendorError}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark">
                      {isRtl ? "اسم المورد / الشركة *" : "Vendor / Supplier Name *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={newVendorName}
                      onChange={(e) => setNewVendorName(e.target.value)}
                      placeholder={isRtl ? "مثال: الفطيم، الجزيرة..." : "e.g. Al-Futtaim, Al-Jazirah..."}
                      className="mt-1 h-9 w-full rounded-lg border border-revix-border bg-revix-white px-3 text-xs text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark">
                      {isRtl ? "الاسم القانوني" : "Legal Entity Name"}
                    </label>
                    <input
                      type="text"
                      value={newVendorLegalName}
                      onChange={(e) => setNewVendorLegalName(e.target.value)}
                      placeholder={isRtl ? "اختياري..." : "Optional..."}
                      className="mt-1 h-9 w-full rounded-lg border border-revix-border bg-revix-white px-3 text-xs text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark mb-1">
                      {isRtl ? "تصنيف المورد" : "Vendor Category"}
                    </label>
                    <RevixSelect
                      size="sm"
                      isRtl={isRtl}
                      value={newVendorCategory}
                      onChange={(e) => setNewVendorCategory(e.target.value as VendorCategory)}
                      buttonClassName="h-9 rounded-lg text-xs"
                      options={[
                        { value: "dealership", label: isRtl ? "وكيل / معرض سيارات" : "Dealership" },
                        { value: "leasing", label: isRtl ? "تمويل وتأجير" : "Leasing" },
                        { value: "maintenance_parts", label: isRtl ? "صيانة وقطع غيار" : "Maintenance & Parts" },
                      ]}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark">
                      {isRtl ? "مسؤول التواصل *" : "Contact Person *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={newVendorContact}
                      onChange={(e) => setNewVendorContact(e.target.value)}
                      placeholder={isRtl ? "الاسم الكامل..." : "Full name..."}
                      className="mt-1 h-9 w-full rounded-lg border border-revix-border bg-revix-white px-3 text-xs text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark">
                      {isRtl ? "رقم الهاتف *" : "Phone Number *"}
                    </label>
                    <input
                      type="tel"
                      required
                      value={newVendorPhone}
                      onChange={(e) => setNewVendorPhone(e.target.value)}
                      placeholder="+201..."
                      dir="ltr"
                      className="mt-1 h-9 w-full rounded-lg border border-revix-border bg-revix-white px-3 text-xs font-mono text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-revix-dark">
                    {isRtl ? "البريد الإلكتروني" : "Email Address"}
                  </label>
                  <input
                    type="email"
                    value={newVendorEmail}
                    onChange={(e) => setNewVendorEmail(e.target.value)}
                    placeholder="sales@vendor.com"
                    dir="ltr"
                    className="mt-1 h-9 w-full rounded-lg border border-revix-border bg-revix-white px-3 text-xs font-mono text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <CountrySelectField
                    isRtl={isRtl}
                    label={`${isRtl ? "الدولة" : "Country"} *`}
                    countryCode={newVendorCountry}
                    showCurrencyInOption={false}
                    onChange={(nextCountry) => {
                      setNewVendorCountry(nextCountry);
                      const cities = getCitiesForCountry(nextCountry);
                      setNewVendorCity(cities[0]?.value || "");
                    }}
                  />
                  <CitySelectField
                    isRtl={isRtl}
                    label={`${isRtl ? "المدينة" : "City"} *`}
                    countryCode={newVendorCountry}
                    city={newVendorCity}
                    onChange={setNewVendorCity}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark">
                      {isRtl ? "السجل التجاري (CR)" : "Commercial Reg (CR)"}
                    </label>
                    <input
                      type="text"
                      value={newVendorCr}
                      onChange={(e) => setNewVendorCr(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-revix-border bg-revix-white px-3 text-xs text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark">
                      {isRtl ? "الرقم الضريبي (Tax ID)" : "Tax ID / VAT"}
                    </label>
                    <input
                      type="text"
                      value={newVendorTax}
                      onChange={(e) => setNewVendorTax(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-revix-border bg-revix-white px-3 text-xs text-revix-dark focus:border-revix-primary focus:ring-1 focus:ring-revix-primary focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-revix-border bg-revix-surface/40 px-6 py-3.5">
                <button
                  type="button"
                  onClick={() => setIsAddVendorModalOpen(false)}
                  className="cursor-pointer rounded-lg border border-revix-border bg-revix-white px-4 py-2 text-xs font-semibold text-revix-secondary hover:bg-revix-surface hover:text-revix-dark transition-all"
                >
                  {isRtl ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={isCreatingVendor}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-revix-primary px-5 py-2 text-xs font-semibold text-revix-white shadow-xs hover:bg-revix-primary-hover disabled:opacity-50 transition-all"
                >
                  {isCreatingVendor && (
                    <RevixIcon name="refresh-cw" className="h-3.5 w-3.5 animate-spin" />
                  )}
                  <span>{isRtl ? "حفظ المورد واختياره" : "Save & Select Vendor"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
