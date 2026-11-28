"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Link, useRouter } from "@/i18n/navigation";
import { useSmartBack } from "@/lib/navigationHistory";
import { SmartBackButton } from "@/components/ui/SmartBackButton";
import {
  useCreateRentalContractMutation,
  useGetReservationAvailableVehiclesQuery,
  useListCustomersQuery,
  useListRentalContractsQuery,
  useListVehiclesQuery,
  type CustomerDto,
  type RentalContractDto,
} from "@/store/api/fleetApi";
import { useGetMeQuery, useUpdateMySignatureMutation } from "@/store/api/authApi";
import { useGetWorkspaceContextQuery } from "@/store/api/workspaceApi";
import { Alert } from "@/components/ui/Alert";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { RevixDatePicker } from "@/components/ui/RevixDatePicker";
import { SignaturePadModal } from "@/components/shared/SignaturePadModal";
import { CustomerFormModal } from "./CustomerFormModal";
import { RentalContractPrintModal } from "./RentalContractPrintModal";
import { getApiErrorMessage } from "@/lib/api/errors";

interface CreateRentalContractPageProps {
  isRtl: boolean;
}

type ContractSectionKey = "customer" | "vehicle" | "period" | "pricing";

function toLocalIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function highlightMatch(text: string, query: string) {
  const q = query.trim();
  if (!q || !text) return text;
  const lower = text.toLowerCase();
  const qLower = q.toLowerCase();
  const idx = lower.indexOf(qLower);
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded-xs bg-amber-200/90 px-0.5 text-revix-dark">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

export function CreateRentalContractPage({ isRtl }: CreateRentalContractPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialVehicleId = searchParams.get("vehicleId") || "";
  const initialCustomerId = searchParams.get("customerId") || "";
  const initialStartParam = searchParams.get("startDate") || "";
  const initialEndParam = searchParams.get("endDate") || "";
  const reservationId = searchParams.get("reservationId") || "";
  const { backHref } = useSmartBack(
    reservationId ? "/workspace/fleet/reservations" : "/workspace/fleet/rental-contracts",
  );

  const { data: reservationResp } = useGetReservationAvailableVehiclesQuery(
    reservationId,
    { skip: !reservationId },
  );
  const activeReservation = reservationResp?.data?.reservation ?? null;
  const isSimilarToReservation = useMemo(() => {
    return (v: { variantId?: string | null; variant?: { category?: string | null; sippCode?: string | null; make: string; model: string } | null }) => {
      if (!activeReservation || v.variantId === activeReservation.variantId) return false;
      const vv = v.variant;
      if (!vv) return false;
      if (
        activeReservation.variantCategory &&
        vv.category &&
        vv.category === activeReservation.variantCategory
      ) {
        return true;
      }
      if (
        activeReservation.variantSippCode &&
        vv.sippCode &&
        vv.sippCode === activeReservation.variantSippCode
      ) {
        return true;
      }
      if (
        activeReservation.variantTitle &&
        activeReservation.variantTitle
          .toLowerCase()
          .includes(`${vv.make} ${vv.model}`.toLowerCase())
      ) {
        return true;
      }
      return false;
    };
  }, [activeReservation]);
  const reservationExactIds = useMemo(
    () => new Set((reservationResp?.data?.exactMatches ?? []).map((v) => v.id)),
    [reservationResp?.data?.exactMatches],
  );
  const reservationAppliedRef = useRef<string | null>(null);

  const { data: vehiclesData, isLoading: isLoadingVehicles } = useListVehiclesQuery({
    pageSize: 500,
  });
  const { data: customersData, isLoading: isLoadingCustomers } = useListCustomersQuery();
  const { data: contractsData } = useListRentalContractsQuery();
  const { data: ctx, refetch: refetchWorkspace } = useGetWorkspaceContextQuery();
  const { data: meResp } = useGetMeQuery();
  const currentUser = meResp?.data?.user ?? ctx?.data?.user ?? null;
  const [updateMySignature, { isLoading: isSavingEmpSig }] = useUpdateMySignatureMutation();
  const [isEmpSignOpen, setIsEmpSignOpen] = useState(false);
  const [localEmpSigned, setLocalEmpSigned] = useState(false);

  const [createContract, { isLoading: isCreating }] = useCreateRentalContractMutation();

  const today = useMemo(() => toLocalIso(new Date()), []);
  const addDaysIso = (iso: string, days: number) => {
    const [y, m, d] = iso.split("-").map(Number);
    return toLocalIso(new Date(y, (m || 1) - 1, (d || 1) + Math.max(1, days)));
  };
  const diffDaysIso = (start: string, end: string) => {
    const parseUtc = (s: string) => {
      const [y, m, d] = s.split("-").map(Number);
      return Date.UTC(y || 1970, (m || 1) - 1, d || 1);
    };
    const diff = Math.round((parseUtc(end) - parseUtc(start)) / (1000 * 60 * 60 * 24));
    return Math.max(1, diff);
  };

  const defaultEnd = useMemo(() => {
    if (initialEndParam && initialEndParam >= today) {
      return initialEndParam;
    }
    return addDaysIso(today, 1);
  }, [today, initialEndParam]);

  const [openSections, setOpenSections] = useState<Record<ContractSectionKey, boolean>>({
    customer: true,
    vehicle: false,
    period: true,
    pricing: false,
  });

  const toggleSection = (key: ContractSectionKey) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const openOnlySection = (key: ContractSectionKey) =>
    setOpenSections({
      customer: key === "customer",
      vehicle: key === "vehicle",
      period: key === "period",
      pricing: key === "pricing",
    });

  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [endMode, setEndMode] = useState<"days" | "calendar">("days");
  const [daysInput, setDaysInput] = useState<number>(() => diffDaysIso(today, defaultEnd));
  const [returnTime, setReturnTime] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  });
  const [selectedVehicleId, setSelectedVehicleId] = useState(initialVehicleId);
  const [selectedCustomerId, setSelectedCustomerId] = useState(initialCustomerId);
  const [customerQuery, setCustomerQuery] = useState("");
  const [isCustomerDropdownOpen, setIsCustomerDropdownOpen] = useState(false);
  const [isCustomerFocused, setIsCustomerFocused] = useState(false);
  const [vehicleQuery, setVehicleQuery] = useState("");
  const [isVehicleDropdownOpen, setIsVehicleDropdownOpen] = useState(false);
  const [isVehicleFocused, setIsVehicleFocused] = useState(false);
  const customerBoxRef = useRef<HTMLDivElement | null>(null);
  const vehicleBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (customerBoxRef.current && !customerBoxRef.current.contains(target)) {
        setIsCustomerDropdownOpen(false);
      }
      if (vehicleBoxRef.current && !vehicleBoxRef.current.contains(target)) {
        setIsVehicleDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);
  const [discount, setDiscount] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [notes, setNotes] = useState("");
  const [secondDriverName, setSecondDriverName] = useState("");
  const [secondDriverLicenseNo, setSecondDriverLicenseNo] = useState("");
  const [secondDriverLicenseExpiry, setSecondDriverLicenseExpiry] = useState("");
  const [secondDriverNationalId, setSecondDriverNationalId] = useState("");
  const [secondDriverNationalIdExpiry, setSecondDriverNationalIdExpiry] = useState("");
  const [sponsorName, setSponsorName] = useState("");
  const [sponsorNationalId, setSponsorNationalId] = useState("");
  const [sponsorPhone, setSponsorPhone] = useState("");
  const [showSecondDriver, setShowSecondDriver] = useState(false);
  const [showSponsor, setShowSponsor] = useState(false);
  const [createdContract, setCreatedContract] = useState<RentalContractDto | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [editingCustomerModal, setEditingCustomerModal] = useState<CustomerDto | null>(null);

  const customers = useMemo(() => customersData?.data ?? [], [customersData?.data]);

  const filteredCustomers = useMemo(() => {
    const q = customerQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        (c.customerCode ?? "").toLowerCase().includes(q) ||
        c.fullName.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q),
    );
  }, [customers, customerQuery]);

  const customerId = useMemo(() => {
    if (selectedCustomerId && customers.some((c) => c.id === selectedCustomerId)) {
      return selectedCustomerId;
    }
    return "";
  }, [selectedCustomerId, customers]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === customerId) ?? null,
    [customers, customerId],
  );

  const activeContracts = useMemo(
    () => (contractsData?.data ?? []).filter((c) => c.status === "active"),
    [contractsData?.data],
  );

  useEffect(() => {
    if (!activeReservation || reservationAppliedRef.current === activeReservation.id) {
      return;
    }
    reservationAppliedRef.current = activeReservation.id;
    setSelectedCustomerId(activeReservation.customerId);
    const nextEnd = activeReservation.returnDate >= startDate ? activeReservation.returnDate : startDate;
    setEndDate(nextEnd);
    setDaysInput(diffDaysIso(startDate, nextEnd));
    if (activeReservation.returnTime) {
      setReturnTime(activeReservation.returnTime);
    }
    const firstExact = reservationResp?.data?.exactMatches?.[0]?.id;
    const firstSimilar = reservationResp?.data?.similarMatches?.[0]?.id;
    if (firstExact || firstSimilar) {
      setSelectedVehicleId(firstExact || firstSimilar || "");
    }
    if (activeReservation.notes) {
      setNotes(activeReservation.notes);
    }
    setOpenSections({
      customer: false,
      vehicle: false,
      period: false,
      pricing: false,
    });
  }, [activeReservation, reservationResp?.data?.exactMatches, reservationResp?.data?.similarMatches]);

  const allAvailableVehicles = useMemo(() => {
    const all = (vehiclesData?.data ?? []).filter(
      (v) =>
        !v.isPartnerVehicle &&
        Boolean(v.branchId) &&
        v.status !== "maintenance" &&
        v.status !== "out_of_service" &&
        (Number(v.dailyRate1to2 || 0) > 0 ||
          Number(v.dailyRate3to7 || 0) > 0 ||
          Number(v.dailyRate8Plus || 0) > 0),
    );
    const filtered =
      !startDate || !endDate
        ? all
        : all.filter((v) => {
            const hasOverlap = activeContracts.some(
              (c) =>
                c.vehicleId === v.id && c.startDate <= endDate && c.endDate >= startDate,
            );
            return !hasOverlap;
          });
    if (!activeReservation) return filtered;
    const getMatchRank = (v: (typeof filtered)[number]) => {
      const sameBranch = v.branchId === activeReservation.branchId ? 10 : 0;
      if (v.variantId === activeReservation.variantId) return sameBranch + 2;
      if (isSimilarToReservation(v)) return sameBranch + 1;
      return sameBranch;
    };
    return [...filtered].sort((a, b) => getMatchRank(b) - getMatchRank(a));
  }, [vehiclesData?.data, activeContracts, startDate, endDate, activeReservation, isSimilarToReservation]);

  const availableVehicles = useMemo(() => {
    if (!activeReservation) return allAvailableVehicles;
    const branchFiltered = allAvailableVehicles.filter(
      (v) => v.branchId === activeReservation.branchId,
    );
    return branchFiltered.length > 0 ? branchFiltered : allAvailableVehicles;
  }, [allAvailableVehicles, activeReservation]);

  const filteredVehicles = useMemo(() => {
    const q = vehicleQuery.trim().toLowerCase();
    if (!q) return availableVehicles;
    return allAvailableVehicles.filter((v) => {
      const modelLabel = v.variant
        ? `${v.variant.make} ${v.variant.model} ${v.variant.modelYear} ${v.variant.trim ?? ""}`.toLowerCase()
        : "";
      return (
        (v.assetCode ?? "").toLowerCase().includes(q) ||
        v.licensePlate.toLowerCase().includes(q) ||
        modelLabel.includes(q) ||
        (v.branchName ?? "").toLowerCase().includes(q)
      );
    });
  }, [availableVehicles, allAvailableVehicles, vehicleQuery]);

  const vehicleId = useMemo(() => {
    if (selectedVehicleId && allAvailableVehicles.some((v) => v.id === selectedVehicleId)) {
      return selectedVehicleId;
    }
    return "";
  }, [selectedVehicleId, allAvailableVehicles]);

  const selectedVehicle = useMemo(
    () => allAvailableVehicles.find((v) => v.id === vehicleId) ?? null,
    [allAvailableVehicles, vehicleId],
  );

  const totalDays = useMemo(() => {
    const parseUtc = (iso: string) => {
      const [y, m, d] = iso.split("-").map(Number);
      return y && m && d ? Date.UTC(y, m - 1, d) : NaN;
    };
    const s = parseUtc(startDate);
    const e = parseUtc(endDate);
    if (!Number.isFinite(s) || !Number.isFinite(e)) return 1;
    const diff = Math.round((e - s) / 86400000);
    return diff > 0 ? diff : 1;
  }, [startDate, endDate]);

  const activeTierLabel =
    totalDays >= 8
      ? isRtl
        ? "شريحة 8–30 يوم"
        : "8–30 days tier"
      : totalDays >= 3
        ? isRtl
          ? "شريحة 3–7 أيام"
          : "3–7 days tier"
        : isRtl
          ? "شريحة 1–2 يوم"
          : "1–2 days tier";

  const tierRate =
    totalDays >= 8
      ? Number(
          selectedVehicle?.dailyRate8Plus ||
            selectedVehicle?.dailyRate3to7 ||
            selectedVehicle?.dailyRate1to2 ||
            0,
        )
      : totalDays >= 3
        ? Number(selectedVehicle?.dailyRate3to7 || selectedVehicle?.dailyRate1to2 || 0)
        : Number(selectedVehicle?.dailyRate1to2 || 0);

  const dailyRate = tierRate;
  const pickupOdometer = Number(selectedVehicle?.mileageOdometer || 0);
  const depositAmount = Number(selectedVehicle?.securityDeposit || 0);

  const subtotal = dailyRate * totalDays;
  const totalAmount = Math.max(0, subtotal - discount);
  const balanceDue = Math.max(0, totalAmount - paidAmount);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (!customerId) {
      openOnlySection("customer");
      setErrorMsg(isRtl ? "يرجى اختيار أو إضافة العميل أولاً." : "Please select or add a customer first.");
      return;
    }
    if (!vehicleId) {
      openOnlySection("vehicle");
      setErrorMsg(isRtl ? "يرجى اختيار السيارة المتاحة." : "Please select an available vehicle.");
      return;
    }
    if (endDate < startDate) {
      openOnlySection("period");
      setErrorMsg(
        isRtl
          ? "تاريخ التسليم يجب أن يكون بعد أو نفس تاريخ الاستلام."
          : "End date must be on or after start date.",
      );
      return;
    }
    const hasEmpSignature = Boolean(
      meResp?.data?.user?.signatureDataUrl ||
        ctx?.data?.user?.signatureDataUrl ||
        localEmpSigned,
    );
    if (currentUser && !hasEmpSignature) {
      setIsEmpSignOpen(true);
      return;
    }
    await submitCreateContract();
  }

  async function submitCreateContract() {
    try {
      const res = await createContract({
        vehicleId,
        customerId,
        startDate,
        endDate,
        returnTime: returnTime || null,
        pickupOdometer: Number(pickupOdometer) || 0,
        dailyRate: Number(dailyRate) || 0,
        discount: Number(discount) || 0,
        insuranceFee: 0,
        depositAmount: Number(depositAmount) || 0,
        paidAmount: Number(paidAmount) || 0,
        notes: notes.trim() || null,
        secondDriverName: secondDriverName.trim() || null,
        secondDriverLicenseNo: secondDriverLicenseNo.trim() || null,
        secondDriverLicenseExpiry: secondDriverLicenseExpiry.trim() || null,
        secondDriverNationalId: secondDriverNationalId.trim() || null,
        secondDriverNationalIdExpiry: secondDriverNationalIdExpiry.trim() || null,
        sponsorName: sponsorName.trim() || null,
        sponsorNationalId: sponsorNationalId.trim() || null,
        sponsorPhone: sponsorPhone.trim() || null,
        reservationId: reservationId || null,
      }).unwrap();
      setCreatedContract(res.data);
    } catch (err: unknown) {
      setErrorMsg(
        getApiErrorMessage(err) ||
          (isRtl ? "تعذر إنشاء عقد التأجير." : "Failed to create rental contract."),
      );
    }
  }

  return (
    <div
      className="flex h-full min-h-0 flex-col gap-4 overflow-y-auto pb-8"
      dir={isRtl ? "rtl" : "ltr"}
    >
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-revix-border pb-4 shrink-0">
        <div className="flex items-center gap-3">
          <SmartBackButton isRtl={isRtl} fallbackHref={backHref} size={16} />
          <div>
            <h1 className="text-xl font-bold tracking-tight text-revix-dark sm:text-2xl">
              {isRtl ? "إنشاء عقد تأجير جديد" : "New Rental Contract"}
            </h1>
          </div>
        </div>

        <Link
          href="/workspace/fleet/rental-contracts"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-revix-border bg-revix-white px-3.5 text-xs font-semibold text-revix-secondary hover:bg-revix-surface"
        >
          <span>{isRtl ? "قائمة العقود" : "All Contracts"}</span>
        </Link>
      </div>

      {errorMsg && <Alert variant="error" message={errorMsg} />}

      <form noValidate onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Main Collapsible Steps Column */}
        <div className="space-y-3 lg:col-span-8">
          {/* STEP 1: Customer */}
          <div className={`relative rounded-xl border border-revix-border bg-revix-white ${isCustomerDropdownOpen ? "z-20" : ""}`}>
            <button
              type="button"
              onClick={() => toggleSection("customer")}
              className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-start hover:bg-revix-surface/60 transition-colors ${openSections.customer ? "rounded-t-xl" : "rounded-xl"}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-50 font-mono text-xs font-bold text-revix-primary">
                  1
                </span>
                <span className="text-sm font-bold text-revix-dark">
                  {isRtl ? "بيانات العميل" : "Customer Details"}
                </span>
                {selectedCustomer && (
                  <span className="truncate rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-revix-primary">
                    {selectedCustomer.customerCode || "CUS"} · {selectedCustomer.fullName}
                  </span>
                )}
              </div>
              <RevixIcon
                name={openSections.customer ? "chevron-up" : "chevron-down"}
                size={16}
                className="shrink-0 text-revix-secondary"
              />
            </button>

            {openSections.customer && (
              <div className="border-t border-revix-border/70 p-4 space-y-4">
                <div className="flex items-end gap-2">
                  <div ref={customerBoxRef} className="relative flex-1 min-w-0">
                    <label className="block text-xs font-semibold text-revix-dark mb-1.5">
                      {isRtl
                        ? "ابحث بالاسم أو الهاتف أو رقم العميل (0001) *"
                        : "Search Customer by ID (0001), Name, or Phone *"}
                    </label>
                    <div className="relative">
                      <RevixIcon
                        name="search"
                        size={14}
                        className="pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 text-revix-secondary"
                      />
                      <input
                        type="text"
                        value={
                          isCustomerFocused || isCustomerDropdownOpen
                            ? customerQuery
                            : selectedCustomer
                              ? `${selectedCustomer.customerCode || ""} · ${selectedCustomer.fullName} · ${selectedCustomer.phone}`
                              : customerQuery
                        }
                        onFocus={() => {
                          setCustomerQuery("");
                          setIsCustomerFocused(true);
                        }}
                        onBlur={() => {
                          setIsCustomerFocused(false);
                        }}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomerQuery(val);
                          setIsCustomerDropdownOpen(val.trim().length > 0);
                        }}
                        disabled={isLoadingCustomers}
                        placeholder={
                          isLoadingCustomers
                            ? isRtl
                              ? "جاري التحميل..."
                              : "Loading..."
                            : isRtl
                              ? "اكتب الكود أو الاسم أو الهاتف للبحث..."
                              : "Type ID, name, or phone to search..."
                        }
                        className="h-10 w-full rounded-lg border border-revix-border bg-revix-white ps-9 pe-8 text-xs text-revix-dark placeholder:text-revix-muted focus:border-revix-primary focus:outline-hidden"
                      />
                      {(selectedCustomer || customerQuery) && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCustomerId("");
                            setCustomerQuery("");
                            setIsCustomerDropdownOpen(false);
                          }}
                          className="absolute top-1/2 end-2.5 -translate-y-1/2 cursor-pointer text-revix-secondary hover:text-revix-dark"
                        >
                          <RevixIcon name="x" size={14} />
                        </button>
                      )}
                    </div>

                    {isCustomerDropdownOpen && customerQuery.trim().length > 0 && (
                      <div className="absolute start-0 end-0 top-full z-30 mt-1 max-h-[214px] overflow-y-auto rounded-xl border border-revix-border bg-white shadow-lg">
                        <div className="sticky top-0 grid h-8 grid-cols-12 items-center gap-2 border-b border-revix-border bg-revix-surface px-3 text-[10.5px] font-bold uppercase text-revix-secondary">
                          <div className="col-span-2">{isRtl ? "الكود" : "ID"}</div>
                          <div className="col-span-6">{isRtl ? "الاسم" : "Name"}</div>
                          <div className="col-span-4">{isRtl ? "الهاتف" : "Phone"}</div>
                        </div>
                        {filteredCustomers.length === 0 ? (
                          <div className="px-3 py-4 text-center text-xs text-revix-secondary">
                            {isRtl ? "لا يوجد عملاء مطابقون" : "No matching customers"}
                          </div>
                        ) : (
                          filteredCustomers.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setSelectedCustomerId(c.id);
                                setCustomerQuery("");
                                setIsCustomerDropdownOpen(false);
                              }}
                              className={`grid h-9 w-full cursor-pointer grid-cols-12 items-center gap-2 border-b border-revix-border/40 px-3 text-start text-xs transition-colors hover:bg-emerald-50/70 ${
                                c.id === customerId ? "bg-emerald-50 font-semibold text-revix-primary" : "text-revix-dark"
                              }`}
                            >
                              <div className="col-span-2 font-mono font-bold text-revix-primary" dir="ltr">
                                {c.customerCode ? highlightMatch(c.customerCode, customerQuery) : "—"}
                              </div>
                              <div className="col-span-6 truncate font-semibold text-revix-dark">
                                {highlightMatch(c.fullName, customerQuery)}
                              </div>
                              <div className="col-span-4 truncate font-mono font-semibold text-revix-dark" dir="ltr">
                                {highlightMatch(c.phone, customerQuery)}
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                  {selectedCustomer &&
                    (!selectedCustomer.nationalId?.trim() ||
                      !selectedCustomer.driverLicenseNo?.trim() ||
                      !selectedCustomer.licenseExpiry?.trim() ||
                      !selectedCustomer.email?.trim() ||
                      !selectedCustomer.nationality?.trim() ||
                      !selectedCustomer.address?.trim()) && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCustomerModal(selectedCustomer);
                        setIsAddCustomerOpen(true);
                      }}
                      title={isRtl ? "تعديل بيانات العميل" : "Edit Customer"}
                      className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-revix-primary/35 bg-emerald-50 px-3.5 text-xs font-bold text-revix-primary shadow-xs hover:bg-emerald-100 transition-colors"
                    >
                      <RevixIcon name="file-text" size={14} />
                      <span>{isRtl ? "تعديل البيانات" : "Edit"}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCustomerModal(null);
                      setIsAddCustomerOpen(true);
                    }}
                    title={isRtl ? "إضافة عميل جديد" : "Add New Customer"}
                    className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-revix-primary px-3.5 text-xs font-bold text-white shadow-xs hover:bg-revix-primary-hover transition-colors"
                  >
                    <RevixIcon name="plus" size={14} />
                    <span>{isRtl ? "عميل جديد" : "New"}</span>
                  </button>
                </div>

                {selectedCustomer && (
                  <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-emerald-900/10 bg-emerald-50/45 p-3 sm:grid-cols-4 text-xs">
                    {[
                      {
                        label: isRtl ? "كود العميل" : "Customer ID",
                        value: selectedCustomer.customerCode || "—",
                        mono: true,
                        highlight: true,
                      },
                      {
                        label: isRtl ? "الاسم الكامل" : "Full Name",
                        value: selectedCustomer.fullName,
                      },
                      {
                        label: isRtl ? "الهاتف" : "Phone",
                        value: selectedCustomer.phone,
                        mono: true,
                      },
                      {
                        label: isRtl ? "البريد الإلكتروني" : "Email",
                        value: selectedCustomer.email || "—",
                      },
                      {
                        label: isRtl ? "الهوية / الجواز" : "National ID",
                        value: `${selectedCustomer.nationalId || "—"}${selectedCustomer.nationalIdExpiry ? ` (${selectedCustomer.nationalIdExpiry})` : ""}`,
                        mono: true,
                      },
                      {
                        label: isRtl ? "رقم الرخصة" : "Driver License",
                        value: selectedCustomer.driverLicenseNo || "—",
                        mono: true,
                      },
                      {
                        label: isRtl ? "انتهاء الرخصة" : "License Expiry",
                        value: selectedCustomer.licenseExpiry || "—",
                        mono: true,
                      },
                      {
                        label: isRtl ? "العنوان / الجنسية" : "Address / Nat.",
                        value:
                          [selectedCustomer.nationality, selectedCustomer.address]
                            .filter(Boolean)
                            .join(" · ") || "—",
                      },
                    ].map((tile) => (
                      <div
                        key={tile.label}
                        className="rounded-lg border border-emerald-900/10 bg-white/90 px-3 py-2 text-start"
                      >
                        <div className="text-[10.5px] font-medium text-slate-500">
                          {tile.label}
                        </div>
                        <div
                          className={`mt-0.5 truncate font-semibold ${
                            tile.highlight ? "text-revix-primary font-bold" : "text-revix-dark"
                          } ${tile.mono ? "font-mono" : ""}`}
                        >
                          {tile.mono ? (
                            <span dir="ltr" className="inline-block">
                              {tile.value}
                            </span>
                          ) : (
                            tile.value
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => openOnlySection("vehicle")}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-revix-primary/30 bg-emerald-50 px-3 text-xs font-semibold text-revix-primary hover:bg-emerald-100"
                  >
                    <span>{isRtl ? "التالي: اختيار السيارة" : "Next: Select Vehicle"}</span>
                    <RevixIcon name={isRtl ? "chevron-left" : "chevron-right"} size={13} />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* STEP 2: Vehicle */}
          <div className={`relative rounded-xl border border-revix-border bg-revix-white ${isVehicleDropdownOpen ? "z-20" : ""}`}>
            <button
              type="button"
              onClick={() => toggleSection("vehicle")}
              className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-start hover:bg-revix-surface/60 transition-colors ${openSections.vehicle ? "rounded-t-xl" : "rounded-xl"}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-50 font-mono text-xs font-bold text-revix-primary">
                  2
                </span>
                <span className="text-sm font-bold text-revix-dark">
                  {isRtl ? "اختيار السيارة" : "Select Vehicle"}
                </span>
                {selectedVehicle && (
                  <span className="truncate rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-revix-primary" dir="ltr">
                    {selectedVehicle.assetCode || "VEH"} · {selectedVehicle.licensePlate}
                  </span>
                )}
              </div>
              <RevixIcon
                name={openSections.vehicle ? "chevron-up" : "chevron-down"}
                size={16}
                className="shrink-0 text-revix-secondary"
              />
            </button>

            {openSections.vehicle && (
              <div className="border-t border-revix-border/70 p-4 space-y-4">
                <div ref={vehicleBoxRef} className="relative">
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-xs font-semibold text-revix-dark">
                      {isRtl
                        ? "ابحث بالاسم أو رقم اللوحة أو Asset ID (0001) *"
                        : "Search Vehicle by Asset ID (0001), Plate, or Model *"}
                    </label>
                    {activeReservation && (() => {
                      const exactCount = availableVehicles.filter(
                        (v) => v.variantId === activeReservation.variantId,
                      ).length;
                      const similarCount = availableVehicles.filter((v) =>
                        isSimilarToReservation(v),
                      ).length;
                      return (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                            {isRtl ? `متاح من الفئة: ${exactCount}` : `Exact Class: ${exactCount}`}
                          </span>
                          <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200">
                            {isRtl ? `مماثلة: ${similarCount}` : `Similar: ${similarCount}`}
                          </span>
                        </div>
                      );
                    })()}
                  </div>
                  <div className="relative">
                    <RevixIcon
                      name="search"
                      size={14}
                      className="pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 text-revix-secondary"
                    />
                    <input
                      type="text"
                      value={
                        isVehicleFocused || isVehicleDropdownOpen
                          ? vehicleQuery
                          : selectedVehicle
                            ? `${selectedVehicle.assetCode || ""} · ${selectedVehicle.licensePlate} · ${
                                selectedVehicle.variant
                                  ? `${selectedVehicle.variant.make} ${selectedVehicle.variant.model} ${selectedVehicle.variant.modelYear}`
                                  : ""
                              }`
                            : vehicleQuery
                      }
                      onFocus={() => {
                        setVehicleQuery("");
                        setIsVehicleFocused(true);
                        setIsVehicleDropdownOpen(true);
                      }}
                      onBlur={() => {
                        setIsVehicleFocused(false);
                      }}
                      onChange={(e) => {
                        const val = e.target.value;
                        setVehicleQuery(val);
                        setIsVehicleDropdownOpen(true);
                      }}
                      disabled={isLoadingVehicles}
                      placeholder={
                        availableVehicles.length === 0
                          ? isRtl
                            ? "لا توجد سيارات مسعرة متاحة"
                            : "No priced vehicles available"
                          : isRtl
                            ? "اكتب رقم الأصل أو اللوحة أو الموديل للبحث..."
                            : "Type Asset ID, plate, or model to search..."
                      }
                      className="h-10 w-full rounded-lg border border-revix-border bg-revix-white ps-9 pe-8 text-xs text-revix-dark placeholder:text-revix-muted focus:border-revix-primary focus:outline-hidden"
                    />
                    {(selectedVehicle || vehicleQuery) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVehicleId("");
                          setVehicleQuery("");
                          setIsVehicleDropdownOpen(false);
                        }}
                        className="absolute top-1/2 end-2.5 -translate-y-1/2 cursor-pointer text-revix-secondary hover:text-revix-dark"
                      >
                        <RevixIcon name="x" size={14} />
                      </button>
                    )}
                  </div>

                  {isVehicleDropdownOpen && (
                    <div className="absolute start-0 end-0 top-full z-30 mt-1 max-h-[214px] overflow-y-auto rounded-xl border border-revix-border bg-white shadow-lg">
                      <div className="sticky top-0 grid h-8 grid-cols-12 items-center gap-2 border-b border-revix-border bg-revix-surface px-3 text-[10.5px] font-bold uppercase text-revix-secondary">
                        <div className="col-span-2">Asset ID</div>
                        <div className="col-span-3">{isRtl ? "اللوحة" : "Plate"}</div>
                        <div className="col-span-4">{isRtl ? "الموديل" : "Model"}</div>
                        <div className="col-span-3">{isRtl ? "الفرع" : "Branch"}</div>
                      </div>
                      {filteredVehicles.length === 0 ? (
                        <div className="px-3 py-4 text-center text-xs text-revix-secondary">
                          {isRtl ? "لا توجد سيارات مطابقة" : "No matching vehicles"}
                        </div>
                      ) : (
                        filteredVehicles.map((v) => {
                          const modelLabel = v.variant
                            ? `${v.variant.make} ${v.variant.model} ${v.variant.modelYear}${v.variant.trim ? ` ${v.variant.trim}` : ""}`
                            : "—";
                          const isExact = activeReservation
                            ? v.variantId === activeReservation.variantId
                            : false;
                          const isSimilar = isSimilarToReservation(v);
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setSelectedVehicleId(v.id);
                                setVehicleQuery("");
                                setIsVehicleDropdownOpen(false);
                              }}
                              className={`grid h-9 w-full cursor-pointer grid-cols-12 items-center gap-2 border-b border-revix-border/40 px-3 text-start text-xs transition-colors hover:bg-emerald-50/70 ${
                                v.id === vehicleId ? "bg-emerald-50 font-semibold text-revix-primary" : "text-revix-dark"
                              }`}
                            >
                              <div className="col-span-2 font-mono font-bold text-revix-primary" dir="ltr">
                                {v.assetCode ? highlightMatch(v.assetCode, vehicleQuery) : "—"}
                              </div>
                              <div className="col-span-3 truncate font-mono font-bold text-revix-dark" dir="ltr">
                                {highlightMatch(v.licensePlate, vehicleQuery)}
                              </div>
                              <div className="col-span-4 flex items-center gap-1.5 truncate font-semibold text-revix-dark">
                                <span className="truncate">{highlightMatch(modelLabel, vehicleQuery)}</span>
                                {activeReservation && (
                                  <span
                                    className={`shrink-0 rounded px-1.5 py-0.5 text-[9.5px] font-semibold ${
                                      isExact
                                        ? "bg-emerald-50 text-emerald-700"
                                        : isSimilar
                                          ? "bg-amber-50 text-amber-700"
                                          : "bg-slate-100 text-slate-600"
                                    }`}
                                  >
                                    {isExact
                                      ? isRtl
                                        ? "مطابقة"
                                        : "Exact"
                                      : isSimilar
                                        ? isRtl
                                          ? "مماثلة"
                                          : "Similar"
                                        : isRtl
                                          ? "فئة أخرى"
                                          : "Other"}
                                  </span>
                                )}
                              </div>
                              <div className="col-span-3 truncate font-medium text-revix-secondary">
                                {v.branchName ? highlightMatch(v.branchName, vehicleQuery) : "—"}
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                  )}

                  {availableVehicles.length === 0 && (
                    <p className="mt-1.5 text-[11px] text-amber-700">
                      {isRtl
                        ? "تأكد من تسعير الفئة في قائمة الأسعار (Price List) ونقل السيارة لفرع."
                        : "Ensure the vehicle variant has pricing in Price List and is assigned to a branch."}
                    </p>
                  )}
                </div>

                {selectedVehicle && (
                  <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-emerald-900/10 bg-emerald-50/45 p-3 sm:grid-cols-4 text-xs">
                    {[
                      {
                        label: "Asset ID",
                        value: selectedVehicle.assetCode || "—",
                        mono: true,
                        highlight: true,
                      },
                      {
                        label: isRtl ? "رقم اللوحة" : "License Plate",
                        value: selectedVehicle.licensePlate,
                        mono: true,
                      },
                      {
                        label: isRtl ? "الموديل" : "Model",
                        value: selectedVehicle.variant
                          ? `${selectedVehicle.variant.make} ${selectedVehicle.variant.model} ${selectedVehicle.variant.modelYear}`
                          : "—",
                      },
                      {
                        label: isRtl ? "الفرع" : "Branch",
                        value: selectedVehicle.branchName || "—",
                      },
                      {
                        label: isRtl ? "اللون" : "Color",
                        value: selectedVehicle.color || "—",
                      },
                      {
                        label: isRtl ? "العداد" : "Odometer",
                        value: `${selectedVehicle.mileageOdometer.toLocaleString()} km`,
                        mono: true,
                      },
                      {
                        label: isRtl ? "أسعار الشرائح (1–2 / 3–7 / 8+)" : "Tier Rates (1–2 / 3–7 / 8+)",
                        value: `${Number(selectedVehicle.dailyRate1to2 || 0).toLocaleString()} / ${Number(selectedVehicle.dailyRate3to7 || 0).toLocaleString()} / ${Number(selectedVehicle.dailyRate8Plus || 0).toLocaleString()}`,
                        mono: true,
                        highlight: true,
                        span2: true,
                      },
                    ].map((tile) => (
                      <div
                        key={tile.label}
                        className={`rounded-lg border border-emerald-900/10 bg-white/90 px-3 py-2 text-start ${
                          tile.span2 ? "col-span-2" : ""
                        }`}
                      >
                        <div className="text-[10.5px] font-medium text-slate-500">
                          {tile.label}
                        </div>
                        <div
                          className={`mt-0.5 truncate font-semibold ${
                            tile.highlight ? "text-revix-primary font-bold" : "text-revix-dark"
                          } ${tile.mono ? "font-mono" : ""}`}
                        >
                          {tile.mono ? (
                            <span dir="ltr" className="inline-block">
                              {tile.value}
                            </span>
                          ) : (
                            tile.value
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenSections({
                        customer: false,
                        vehicle: false,
                        period: true,
                        pricing: true,
                      })
                    }
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-revix-primary/30 bg-emerald-50 px-3 text-xs font-semibold text-revix-primary hover:bg-emerald-100"
                  >
                    <span>{isRtl ? "التالي: الفترة والتسعير" : "Next: Period & Pricing"}</span>
                    <RevixIcon name={isRtl ? "chevron-left" : "chevron-right"} size={13} />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* STEP 3: Rental Period */}
          <div className="rounded-xl border border-revix-border bg-revix-white overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection("period")}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-start hover:bg-revix-surface/60 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-50 font-mono text-xs font-bold text-revix-primary">
                  3
                </span>
                <span className="text-sm font-bold text-revix-dark">
                  {isRtl ? "فترة الإيجار" : "Rental Period"}
                </span>
                <span className="truncate rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-revix-primary" dir="ltr">
                  {startDate} → {endDate} ({totalDays}d)
                </span>
              </div>
              <RevixIcon
                name={openSections.period ? "chevron-up" : "chevron-down"}
                size={16}
                className="shrink-0 text-revix-secondary"
              />
            </button>

            {openSections.period && (
              <div className="border-t border-revix-border/70 p-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-end">
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark mb-1.5">
                      {isRtl ? "تاريخ البداية *" : "Start Date *"}
                    </label>
                    <RevixDatePicker
                      size="sm"
                      isRtl={isRtl}
                      required
                      value={startDate}
                      onChange={(nextStart) => {
                        setStartDate(nextStart);
                        if (endMode === "days") {
                          setEndDate(addDaysIso(nextStart, daysInput));
                        } else if (endDate < nextStart) {
                          setEndDate(addDaysIso(nextStart, 1));
                        }
                      }}
                      buttonClassName="!h-10 rounded-lg text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark mb-1.5">
                      {isRtl ? "وقت البداية والعودة" : "Start & Return Time"}
                    </label>
                    <input
                      type="time"
                      value={returnTime}
                      onChange={(e) => setReturnTime(e.target.value)}
                      className="h-10 w-full rounded-lg border border-revix-border bg-white px-3 text-xs font-mono font-bold text-revix-dark focus:border-revix-primary focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-revix-border bg-revix-surface/60 px-3 py-2">
                  <span className="text-xs font-semibold text-revix-dark">
                    {isRtl ? "طريقة تحديد النهاية:" : "End Date Mode:"}
                  </span>
                  <div className="inline-flex rounded-lg border border-revix-border bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEndMode("days");
                        setDaysInput(totalDays);
                      }}
                      className={`cursor-pointer rounded-md px-3 py-1 text-[11px] font-semibold transition-colors ${
                        endMode === "days"
                          ? "bg-revix-primary text-white"
                          : "text-revix-secondary hover:text-revix-dark"
                      }`}
                    >
                      {isRtl ? "إدخال عدد الأيام" : "By Days"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEndMode("calendar")}
                      className={`cursor-pointer rounded-md px-3 py-1 text-[11px] font-semibold transition-colors ${
                        endMode === "calendar"
                          ? "bg-revix-primary text-white"
                          : "text-revix-secondary hover:text-revix-dark"
                      }`}
                    >
                      {isRtl ? "اختيار من التقويم" : "Calendar"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-end">
                  {endMode === "days" ? (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-revix-dark mb-1.5">
                          {isRtl ? "عدد الأيام *" : "Number of Days *"}
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={3650}
                          required
                          value={daysInput}
                          onChange={(e) => {
                            const nextDays = Math.max(1, Number.parseInt(e.target.value || "1", 10) || 1);
                            setDaysInput(nextDays);
                            setEndDate(addDaysIso(startDate, nextDays));
                          }}
                          className="h-10 w-full rounded-lg border border-revix-border bg-white px-3 text-xs font-mono font-bold text-revix-dark focus:border-revix-primary focus:outline-hidden"
                        />
                      </div>
                      <div className="flex h-10 items-center justify-between rounded-lg border border-emerald-900/15 bg-emerald-50/70 px-3 text-xs">
                        <span className="text-revix-secondary font-medium">
                          {isRtl ? "تاريخ انتهاء العقد المحسوب:" : "Calculated End Date:"}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-revix-dark" dir="ltr">
                            {endDate} · {returnTime}
                          </span>
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                            {activeTierLabel}
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-revix-dark mb-1.5">
                          {isRtl ? "تاريخ انتهاء العقد *" : "Contract End Date *"}
                        </label>
                        <RevixDatePicker
                          size="sm"
                          isRtl={isRtl}
                          required
                          minDate={startDate}
                          value={endDate}
                          onChange={(next) => {
                            setEndDate(next);
                            setDaysInput(diffDaysIso(startDate, next));
                          }}
                          buttonClassName="!h-10 rounded-lg text-xs font-mono"
                        />
                      </div>
                      <div className="flex h-10 items-center justify-between rounded-lg border border-emerald-900/15 bg-emerald-50/70 px-3 text-xs">
                        <span className="text-revix-secondary font-medium">
                          {isRtl ? "المدة المحسوبة:" : "Calculated Duration:"}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-revix-dark">
                            {totalDays} {isRtl ? "يوم" : "d"}
                          </span>
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                            {activeTierLabel}
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* STEP 4: Pricing, Odometer & Payments */}
          <div className="rounded-xl border border-revix-border bg-revix-white overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection("pricing")}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-start hover:bg-revix-surface/60 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-50 font-mono text-xs font-bold text-revix-primary">
                  4
                </span>
                <span className="text-sm font-bold text-revix-dark">
                  {isRtl ? "التسعير والمدفوعات" : "Pricing & Payments"}
                </span>
              </div>
              <RevixIcon
                name={openSections.pricing ? "chevron-up" : "chevron-down"}
                size={16}
                className="shrink-0 text-revix-secondary"
              />
            </button>

            {openSections.pricing && (
              <div className="border-t border-revix-border/70 p-4 space-y-4">
                {/* Auto-populated read-only vehicle & tier pricing */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-emerald-900/10 bg-emerald-50/55 px-3.5 py-2.5">
                    <div className="text-[11px] font-medium text-revix-secondary">
                      {isRtl ? "عداد الخروج (كم)" : "Pickup Odometer (km)"}
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-revix-dark" dir="ltr">
                      {pickupOdometer.toLocaleString()} km
                    </div>
                  </div>
                  <div className="rounded-xl border border-emerald-900/10 bg-emerald-50/55 px-3.5 py-2.5">
                    <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-revix-secondary">
                      <span>{isRtl ? "السعر اليومي" : "Daily Rate"}</span>
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                        {activeTierLabel}
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-revix-primary" dir="ltr">
                      {dailyRate.toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded-xl border border-emerald-900/10 bg-emerald-50/55 px-3.5 py-2.5">
                    <div className="text-[11px] font-medium text-revix-secondary">
                      {isRtl ? "التأمين المسترد (الديبوزت)" : "Security Deposit"}
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-revix-dark" dir="ltr">
                      {depositAmount.toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Editable contract fields */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2 border-t border-revix-border/60">
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark mb-1.5">
                      {isRtl ? "الخصم" : "Discount"}
                    </label>
                    <input
                      type="number"
                      min={0}
                      placeholder="0"
                      value={discount === 0 ? "" : discount}
                      onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
                      className="h-10 w-full rounded-lg border border-revix-border px-3 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-revix-dark mb-1.5">
                      {isRtl ? "المدفوع مقدماً" : "Paid Amount"}
                    </label>
                    <input
                      type="number"
                      min={0}
                      placeholder="0"
                      value={paidAmount === 0 ? "" : paidAmount}
                      onChange={(e) => setPaidAmount(Math.max(0, Number(e.target.value) || 0))}
                      className="h-10 w-full rounded-lg border border-revix-border px-3 font-mono text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-revix-dark mb-1.5">
                    {isRtl ? "ملاحظات العقد" : "Contract Notes"}
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={isRtl ? "ملاحظات التسليم أو الشروط..." : "Pickup notes or terms..."}
                    className="h-10 w-full rounded-lg border border-revix-border px-3 text-xs"
                  />
                </div>

                {/* Optional Second Driver */}
                <div className="rounded-xl border border-revix-border bg-revix-surface/40 p-3">
                  <button
                    type="button"
                    onClick={() => setShowSecondDriver((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between text-xs font-semibold text-revix-dark"
                  >
                    <span>
                      {isRtl
                        ? "بيانات السائق الثاني (اختياري)"
                        : "Second Driver Details (Optional)"}
                    </span>
                    <span className="text-[11px] font-medium text-revix-primary">
                      {showSecondDriver
                        ? isRtl
                          ? "إخفاء"
                          : "Hide"
                        : isRtl
                          ? "إضافة"
                          : "Add"}
                    </span>
                  </button>

                  {showSecondDriver && (
                    <div className="mt-3 grid grid-cols-1 gap-3 border-t border-revix-border pt-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-revix-dark">
                          {isRtl ? "اسم السائق الثاني" : "Second Driver Name"}
                        </label>
                        <input
                          type="text"
                          value={secondDriverName}
                          onChange={(e) => setSecondDriverName(e.target.value)}
                          placeholder={isRtl ? "الاسم الكامل..." : "Full name..."}
                          className="h-10 w-full rounded-lg border border-revix-border bg-white px-3 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-revix-dark">
                          {isRtl ? "رقم رخصة السائق الثاني" : "Second Driver License No."}
                        </label>
                        <input
                          type="text"
                          value={secondDriverLicenseNo}
                          onChange={(e) => setSecondDriverLicenseNo(e.target.value)}
                          placeholder={isRtl ? "رقم الرخصة..." : "License number..."}
                          className="h-10 w-full rounded-lg border border-revix-border bg-white px-3 font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-revix-dark">
                          {isRtl ? "انتهاء رخصة السائق الثاني" : "Second Driver License Expiry"}
                        </label>
                        <RevixDatePicker
                          size="sm"
                          value={secondDriverLicenseExpiry}
                          onChange={setSecondDriverLicenseExpiry}
                          isRtl={isRtl}
                          placeholder={isRtl ? "تاريخ انتهاء الرخصة..." : "License expiry..."}
                          buttonClassName="!h-10 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-revix-dark">
                          {isRtl ? "هوية / بطاقة السائق الثاني" : "Second Driver National ID"}
                        </label>
                        <input
                          type="text"
                          value={secondDriverNationalId}
                          onChange={(e) => setSecondDriverNationalId(e.target.value)}
                          placeholder={isRtl ? "رقم الهوية..." : "National ID..."}
                          className="h-10 w-full rounded-lg border border-revix-border bg-white px-3 font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-revix-dark">
                          {isRtl ? "انتهاء بطاقة السائق الثاني" : "Second Driver ID Expiry"}
                        </label>
                        <RevixDatePicker
                          size="sm"
                          value={secondDriverNationalIdExpiry}
                          onChange={setSecondDriverNationalIdExpiry}
                          isRtl={isRtl}
                          placeholder={isRtl ? "تاريخ انتهاء البطاقة..." : "ID expiry..."}
                          buttonClassName="!h-10 rounded-lg text-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Optional Sponsor */}
                <div className="rounded-xl border border-revix-border bg-revix-surface/40 p-3">
                  <button
                    type="button"
                    onClick={() => setShowSponsor((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between text-xs font-semibold text-revix-dark"
                  >
                    <span>
                      {isRtl
                        ? "بيانات الكفيل (اختياري)"
                        : "Sponsor Details (Optional)"}
                    </span>
                    <span className="text-[11px] font-medium text-revix-primary">
                      {showSponsor
                        ? isRtl
                          ? "إخفاء"
                          : "Hide"
                        : isRtl
                          ? "إضافة"
                          : "Add"}
                    </span>
                  </button>

                  {showSponsor && (
                    <div className="mt-3 grid grid-cols-1 gap-3 border-t border-revix-border pt-3 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-revix-dark">
                          {isRtl ? "اسم الكفيل" : "Sponsor Name"}
                        </label>
                        <input
                          type="text"
                          value={sponsorName}
                          onChange={(e) => setSponsorName(e.target.value)}
                          placeholder={isRtl ? "اسم الكفيل..." : "Sponsor name..."}
                          className="h-10 w-full rounded-lg border border-revix-border bg-white px-3 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-revix-dark">
                          {isRtl ? "الرقم المدني للكفيل" : "Sponsor Civil ID"}
                        </label>
                        <input
                          type="text"
                          value={sponsorNationalId}
                          onChange={(e) => setSponsorNationalId(e.target.value)}
                          placeholder={isRtl ? "الرقم المدني..." : "Civil ID..."}
                          className="h-10 w-full rounded-lg border border-revix-border bg-white px-3 font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-revix-dark">
                          {isRtl ? "هاتف الكفيل" : "Sponsor Phone"}
                        </label>
                        <input
                          type="text"
                          value={sponsorPhone}
                          onChange={(e) => setSponsorPhone(e.target.value)}
                          placeholder={isRtl ? "رقم الهاتف..." : "Phone..."}
                          className="h-10 w-full rounded-lg border border-revix-border bg-white px-3 font-mono text-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Summary Column */}
        <div className="lg:col-span-4 lg:sticky lg:top-4">
          <div className="rounded-2xl border border-emerald-900/15 bg-revix-white p-5 shadow-xs space-y-4">
            <div className="border-b border-revix-border pb-3">
              <h2 className="text-sm font-bold text-revix-dark">
                {isRtl ? "ملخص العقد والحساب" : "Contract Summary"}
              </h2>
              <p className="text-[11px] text-revix-secondary mt-0.5">
                {startDate} → {endDate} {returnTime ? `(${returnTime})` : ""} · {totalDays}{" "}
                {isRtl ? "يوم" : "day(s)"}
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-revix-secondary">{isRtl ? "العميل" : "Customer"}</span>
                <span className="font-semibold text-revix-dark truncate max-w-[190px]">
                  {selectedCustomer
                    ? `${selectedCustomer.customerCode || "CUS"} · ${selectedCustomer.fullName}`
                    : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-revix-secondary">{isRtl ? "المركبة" : "Vehicle"}</span>
                <span className="font-mono font-semibold text-revix-dark" dir="ltr">
                  {selectedVehicle
                    ? `${selectedVehicle.assetCode || "VEH"} · ${selectedVehicle.licensePlate}`
                    : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-revix-secondary">{isRtl ? "الشريحة" : "Pricing Tier"}</span>
                <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-revix-primary">
                  {activeTierLabel}
                </span>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-emerald-900/10 bg-emerald-50/75 p-3.5 text-xs">
              <div className="flex items-center justify-between text-revix-secondary">
                <span>
                  {isRtl
                    ? `إيجار المدة (${totalDays} × ${dailyRate.toLocaleString()})`
                    : `Rental (${totalDays} × ${dailyRate.toLocaleString()})`}
                </span>
                <span className="font-mono font-semibold text-revix-dark">
                  {subtotal.toLocaleString()}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between text-rose-700">
                  <span>{isRtl ? "- الخصم" : "- Discount"}</span>
                  <span className="font-mono font-semibold">-{discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-emerald-900/10 pt-2 text-base font-bold text-revix-primary">
                <span>{isRtl ? "الإجمالي" : "Total"}</span>
                <span className="font-mono">{totalAmount.toLocaleString()}</span>
              </div>
              {paidAmount > 0 && (
                <div className="flex items-center justify-between border-t border-emerald-900/10 pt-1.5 text-[11px]">
                  <span className="text-revix-secondary">
                    {isRtl ? `المدفوع: ${paidAmount.toLocaleString()}` : `Paid: ${paidAmount.toLocaleString()}`}
                  </span>
                  <span className="font-mono font-bold text-revix-dark">
                    {isRtl
                      ? `المتبقي: ${balanceDue.toLocaleString()}`
                      : `Due: ${balanceDue.toLocaleString()}`}
                  </span>
                </div>
              )}
              {depositAmount > 0 && (
                <div className="flex items-center justify-between text-[11px] text-revix-secondary">
                  <span>{isRtl ? "التأمين المسترد (وديعة)" : "Refundable Deposit"}</span>
                  <span className="font-mono font-semibold">{depositAmount.toLocaleString()}</span>
                </div>
              )}
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="submit"
                disabled={isCreating || !vehicleId || !customerId}
                className="w-full h-10 cursor-pointer rounded-xl bg-revix-primary px-4 text-xs font-bold text-white shadow-xs hover:bg-revix-primary-hover disabled:opacity-50 transition-colors"
              >
                {isCreating
                  ? isRtl
                    ? "جاري الحفظ..."
                    : "Saving..."
                  : isRtl
                    ? "تأكيد العقد والطباعة"
                    : "Create & Print Contract"}
              </button>
              <Link
                href={backHref}
                className="flex h-9 w-full items-center justify-center rounded-xl border border-revix-border text-xs font-semibold text-revix-secondary hover:bg-revix-surface"
              >
                {isRtl ? "إلغاء" : "Cancel"}
              </Link>
            </div>
          </div>
        </div>
      </form>

      <CustomerFormModal
        isOpen={isAddCustomerOpen}
        isRtl={isRtl}
        editingCustomer={editingCustomerModal}
        onClose={() => {
          setIsAddCustomerOpen(false);
          setEditingCustomerModal(null);
        }}
        onCreated={(created) => setSelectedCustomerId(created.id)}
      />

      <SignaturePadModal
        isOpen={isEmpSignOpen}
        isRtl={isRtl}
        title={isRtl ? "توقيع الموظف المسئول (مطلوب قبل الطباعة)" : "Employee Signature (Required Before Printing)"}
        description={
          isRtl
            ? "لم تقم بإضافة توقيعك الشخصي بعد. وقّع مرة واحدة الآن ليُحفظ على حسابك ويظهر في جميع عقودك."
            : "You haven't saved your personal signature yet. Sign once now to save it to your account for all your contracts."
        }
        isSaving={isSavingEmpSig}
        onClose={() => setIsEmpSignOpen(false)}
        onSave={async (dataUrl) => {
          try {
            await updateMySignature({ signatureDataUrl: dataUrl }).unwrap();
            setLocalEmpSigned(true);
            setIsEmpSignOpen(false);
            void refetchWorkspace();
            await submitCreateContract();
          } catch (err) {
            setIsEmpSignOpen(false);
            setErrorMsg(
              getApiErrorMessage(err) ||
                (isRtl ? "تعذر حفظ توقيع الموظف." : "Failed to save employee signature."),
            );
          }
        }}
      />

      <RentalContractPrintModal
        contract={createdContract}
        isRtl={isRtl}
        onClose={() => {
          setCreatedContract(null);
          router.push("/workspace/fleet/rental-contracts");
        }}
        onSigned={(updated) => setCreatedContract(updated)}
      />
    </div>
  );
}
