"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  useExtendRentalContractMutation,
  useListVehiclesQuery,
  type RentalContractDto,
} from "@/store/api/fleetApi";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormField";
import { RevixDatePicker } from "@/components/ui/RevixDatePicker";
import { StudioModal } from "@/components/shared/workspace";
import { getApiErrorMessage } from "@/lib/api/errors";

interface ExtendContractModalProps {
  contract: RentalContractDto | null;
  isRtl: boolean;
  onClose: () => void;
}

function addDaysIso(dateStr: string, days: number): string {
  const d = new Date(dateStr.slice(0, 10));
  if (Number.isNaN(d.getTime())) return dateStr;
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function ExtendContractModal({
  contract,
  isRtl,
  onClose,
}: ExtendContractModalProps) {
  if (!contract) return null;
  return (
    <ExtendContractForm
      key={contract.id}
      contract={contract}
      isRtl={isRtl}
      onClose={onClose}
    />
  );
}

export function ExtendContractForm({
  contract,
  isRtl,
  onClose,
  inline = false,
}: {
  contract: RentalContractDto;
  isRtl: boolean;
  onClose?: () => void;
  inline?: boolean;
}) {
  const [extendContract, { isLoading }] = useExtendRentalContractMutation();
  const { data: vehiclesData } = useListVehiclesQuery({ pageSize: 500 });
  const vehicle = useMemo(
    () => (vehiclesData?.data ?? []).find((v) => v.id === contract.vehicleId) ?? null,
    [vehiclesData?.data, contract.vehicleId],
  );
  const minNewEndDate = useMemo(
    () => addDaysIso(contract.endDate, 1),
    [contract.endDate],
  );
  const [inputMode, setInputMode] = useState<"days" | "calendar">("days");
  const [daysInput, setDaysInput] = useState(1);
  const [newEndDate, setNewEndDate] = useState(minNewEndDate);
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const currency = contract.currencyCode || "EGP";

  const addedDays = useMemo(() => {
    const oldMs = new Date(contract.endDate.slice(0, 10)).getTime();
    const newMs = new Date(newEndDate.slice(0, 10)).getTime();
    if (Number.isNaN(oldMs) || Number.isNaN(newMs) || newMs <= oldMs) return 0;
    return Math.ceil((newMs - oldMs) / (1000 * 60 * 60 * 24));
  }, [contract.endDate, newEndDate]);

  const newTotalDays = useMemo(() => {
    const startMs = new Date(contract.startDate.slice(0, 10)).getTime();
    const newMs = new Date(newEndDate.slice(0, 10)).getTime();
    if (Number.isNaN(startMs) || Number.isNaN(newMs) || newMs <= startMs) {
      return Number(contract.totalDays || 1) + addedDays;
    }
    return Math.max(1, Math.ceil((newMs - startMs) / (1000 * 60 * 60 * 24)));
  }, [contract.startDate, contract.totalDays, newEndDate, addedDays]);

  const dailyRate = useMemo(() => {
    const fallback = Number(contract.dailyRate || 0);
    if (!vehicle) return fallback;
    if (newTotalDays >= 8) {
      return Number(vehicle.dailyRate8Plus || vehicle.dailyRate3to7 || vehicle.dailyRate1to2 || fallback);
    }
    if (newTotalDays >= 3) {
      return Number(vehicle.dailyRate3to7 || vehicle.dailyRate1to2 || fallback);
    }
    return Number(vehicle.dailyRate1to2 || fallback);
  }, [vehicle, newTotalDays, contract.dailyRate]);

  const activeTierLabel = useMemo(() => {
    if (newTotalDays >= 8) return isRtl ? "شريحة +8 أيام" : "8+ days tier";
    if (newTotalDays >= 3) return isRtl ? "شريحة 3-7 أيام" : "3-7 days tier";
    return isRtl ? "شريحة 1-2 يوم" : "1-2 days tier";
  }, [newTotalDays, isRtl]);

  const newSubtotal = newTotalDays * dailyRate;
  const newTotalAmount = Math.max(
    0,
    newSubtotal -
      Number(contract.discount || 0) +
      Number(contract.insuranceFee || 0) +
      Number(contract.extraCharges || 0),
  );
  const addedAmount = newTotalAmount - Number(contract.totalAmount || 0);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (addedDays <= 0) {
      setErrorMsg(
        isRtl
          ? "يجب أن يكون تاريخ الانتهاء الجديد بعد تاريخ الانتهاء الحالي."
          : "New end date must be after the current end date.",
      );
      return;
    }

    try {
      await extendContract({
        id: contract.id,
        newEndDate,
        notes: notes.trim() || undefined,
      }).unwrap();
      if (inline) {
        setSuccessMsg(isRtl ? "تم تمديد العقد بنجاح." : "Contract extended successfully.");
        setNotes("");
      }
      onClose?.();
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err) ||
          (isRtl ? "تعذر تمديد العقد." : "Failed to extend contract."),
      );
    }
  }

  const formContent = (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 text-xs"
      dir={isRtl ? "rtl" : "ltr"}
    >
      {errorMsg && (
        <Alert variant="error" message={errorMsg} onClose={() => setErrorMsg(null)} />
      )}
      {successMsg && (
        <Alert variant="success" message={successMsg} onClose={() => setSuccessMsg(null)} />
      )}

      <div className="rounded-xl border border-revix-border bg-revix-surface/50 p-3.5">
        <div className="font-bold text-revix-dark">
          {contract.customerName} — {contract.vehicleName}
        </div>
        <div className="mt-1 text-[11px] text-revix-secondary">
          {isRtl ? "تاريخ الانتهاء الحالي:" : "Current End Date:"}{" "}
          <span className="font-mono font-bold text-revix-dark">{contract.endDate}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-revix-dark">
          {isRtl ? "تحديد مدة التمديد:" : "Extension Duration:"}
        </span>
        <div className="inline-flex rounded-lg border border-revix-border bg-white p-0.5">
          <button
            type="button"
            onClick={() => setInputMode("days")}
            className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold ${
              inputMode === "days" ? "bg-revix-primary text-white" : "text-revix-secondary"
            }`}
          >
            {isRtl ? "بالأيام" : "By Days"}
          </button>
          <button
            type="button"
            onClick={() => setInputMode("calendar")}
            className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold ${
              inputMode === "calendar" ? "bg-revix-primary text-white" : "text-revix-secondary"
            }`}
          >
            {isRtl ? "بالتقويم" : "Calendar"}
          </button>
        </div>
      </div>

      {inputMode === "days" ? (
        <div className="grid grid-cols-2 gap-3">
          <FormInput
            type="number"
            min={1}
            max={3650}
            required
            label={isRtl ? "المدة بالأيام *" : "Days *"}
            value={daysInput}
            onChange={(e) => {
              const d = Math.max(1, Number.parseInt(e.target.value || "1", 10) || 1);
              setDaysInput(d);
              setNewEndDate(addDaysIso(contract.endDate, d));
            }}
          />
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
              {isRtl ? "نهاية التمديد" : "Extension End Date"}
            </label>
            <div className="flex h-10 items-center rounded-lg border border-revix-border bg-slate-50 px-3 font-mono text-xs font-bold text-revix-dark" dir="ltr">
              {newEndDate}
            </div>
          </div>
        </div>
      ) : (
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
            {isRtl ? "تاريخ الانتهاء الجديد *" : "New End Date *"}
          </label>
          <RevixDatePicker
            size="sm"
            isRtl={isRtl}
            required
            minDate={minNewEndDate}
            value={newEndDate}
            onChange={(next) => {
              setNewEndDate(next);
              const diff = Math.max(
                1,
                Math.ceil(
                  (new Date(next.slice(0, 10)).getTime() -
                    new Date(contract.endDate.slice(0, 10)).getTime()) /
                    (1000 * 60 * 60 * 24),
                ),
              );
              setDaysInput(diff);
            }}
            buttonClassName="h-10 rounded-lg text-xs font-mono"
          />
        </div>
      )}

      <div className="grid grid-cols-3 gap-2 rounded-xl border border-emerald-900/15 bg-emerald-50/40 px-3.5 py-3">
        <div>
          <div className="text-[10.5px] text-revix-secondary">
            {isRtl ? "الأيام المضافة" : "Added Days"}
          </div>
          <div className="mt-0.5 font-mono font-bold text-revix-dark">
            +{addedDays} {isRtl ? "يوم" : addedDays === 1 ? "day" : "days"}
          </div>
        </div>
        <div>
          <div className="text-[10.5px] text-revix-secondary">
            {isRtl ? "قيمة التمديد" : "Extension Cost"}
          </div>
          <div className="mt-0.5 font-mono font-bold text-revix-primary">
            +{addedAmount.toLocaleString()} {currency}
          </div>
        </div>
        <div>
          <div className="text-[10.5px] text-revix-secondary">
            {isRtl ? "الإجمالي الجديد" : "New Total"}
          </div>
          <div className="mt-0.5 font-mono font-extrabold text-revix-dark">
            {newTotalAmount.toLocaleString()} {currency}
          </div>
        </div>
      </div>

      <FormInput
        type="text"
        label={isRtl ? "ملاحظات التمديد (اختياري)" : "Extension Notes (Optional)"}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder={isRtl ? "سبب التمديد أو ملاحظات..." : "Reason for extension..."}
      />

      <div className="flex items-center justify-end gap-2 border-t border-revix-border pt-3">
        {!inline && onClose && (
          <Button type="button" variant="secondary" onClick={onClose}>
            {isRtl ? "إلغاء" : "Cancel"}
          </Button>
        )}
        <Button type="submit" disabled={isLoading || addedDays <= 0}>
          {isLoading
            ? isRtl
              ? "جاري التمديد..."
              : "Extending..."
            : isRtl
              ? "تأكيد التمديد"
              : "Confirm Extension"}
        </Button>
      </div>
    </form>
  );

  if (inline) {
    return (
      <form
        onSubmit={handleSubmit}
        className="space-y-3 text-xs"
        dir={isRtl ? "rtl" : "ltr"}
      >
        {errorMsg && (
          <Alert variant="error" message={errorMsg} onClose={() => setErrorMsg(null)} />
        )}
        {successMsg && (
          <Alert variant="success" message={successMsg} onClose={() => setSuccessMsg(null)} />
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-revix-border pb-2.5 text-[11px] text-revix-secondary">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              {isRtl ? "بداية التمديد:" : "Extension Start:"}{" "}
              <strong className="font-mono text-revix-dark" dir="ltr">{contract.endDate}</strong>
            </span>
          </div>

          <div className="inline-flex rounded-lg border border-revix-border bg-white p-0.5">
            <button
              type="button"
              onClick={() => setInputMode("days")}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                inputMode === "days" ? "bg-revix-primary text-white" : "text-revix-secondary"
              }`}
            >
              {isRtl ? "بالأيام" : "By Days"}
            </button>
            <button
              type="button"
              onClick={() => setInputMode("calendar")}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                inputMode === "calendar" ? "bg-revix-primary text-white" : "text-revix-secondary"
              }`}
            >
              {isRtl ? "بالتقويم" : "Calendar"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-end">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[11px] font-semibold text-revix-dark">
              {isRtl ? "بداية التمديد" : "Start Date"}
            </label>
            <div className="flex h-10 items-center rounded-lg border border-revix-border bg-slate-50 px-3 font-mono text-xs font-semibold text-revix-dark" dir="ltr">
              {contract.endDate}
            </div>
          </div>

          {inputMode === "days" ? (
            <>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[11px] font-semibold text-revix-dark">
                  {isRtl ? "المدة بالأيام *" : "Days *"}
                </label>
                <input
                  type="number"
                  min={1}
                  max={3650}
                  required
                  dir="ltr"
                  value={daysInput}
                  className="h-10 w-full rounded-lg border border-revix-border bg-white px-3 font-mono text-xs font-bold text-revix-dark outline-none transition-colors focus:border-revix-primary focus:ring-2 focus:ring-revix-primary/15"
                  onChange={(e) => {
                    const d = Math.max(1, Number.parseInt(e.target.value || "1", 10) || 1);
                    setDaysInput(d);
                    setNewEndDate(addDaysIso(contract.endDate, d));
                  }}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[11px] font-semibold text-revix-dark">
                  {isRtl ? "نهاية التمديد" : "End Date"}
                </label>
                <div className="flex h-10 items-center rounded-lg border border-emerald-900/15 bg-emerald-50/60 px-3 font-mono text-xs font-bold text-revix-primary" dir="ltr">
                  {newEndDate}
                </div>
              </div>
            </>
          ) : (
            <div className="sm:col-span-4">
              <label className="mb-1.5 block text-[11px] font-semibold text-revix-dark">
                {isRtl ? "نهاية التمديد *" : "New End Date *"}
              </label>
              <RevixDatePicker
                size="sm"
                isRtl={isRtl}
                required
                minDate={minNewEndDate}
                value={newEndDate}
                onChange={(next) => {
                  setNewEndDate(next);
                  const diff = Math.max(
                    1,
                    Math.ceil(
                      (new Date(next.slice(0, 10)).getTime() -
                        new Date(contract.endDate.slice(0, 10)).getTime()) /
                        (1000 * 60 * 60 * 24),
                    ),
                  );
                  setDaysInput(diff);
                }}
                buttonClassName="!h-10 rounded-lg text-xs font-mono"
              />
            </div>
          )}

          <div className="sm:col-span-4">
            <label className="mb-1.5 block text-[11px] font-semibold text-revix-dark">
              {isRtl ? "ملاحظات (اختياري)" : "Notes (Optional)"}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isRtl ? "سبب التمديد..." : "Reason..."}
              className="h-10 w-full rounded-lg border border-revix-border bg-white px-3 text-xs text-revix-dark placeholder:text-revix-muted outline-none transition-colors focus:border-revix-primary focus:ring-2 focus:ring-revix-primary/15"
            />
          </div>

          <div className="sm:col-span-2">
            <Button
              type="submit"
              disabled={isLoading || addedDays <= 0}
              className="!min-h-0 !h-10 w-full justify-center py-0"
            >
              {isLoading
                ? isRtl
                  ? "جاري..."
                  : "Saving..."
                : isRtl
                  ? "تأكيد التمديد"
                  : "Extend"}
            </Button>
          </div>
        </div>
      </form>
    );
  }

  return (
    <StudioModal
      isOpen={Boolean(contract)}
      onClose={onClose ?? (() => {})}
      maxWidthClass="max-w-lg"
      title={
        isRtl
          ? `تمديد العقد — ${contract.contractNumber}`
          : `Extend Contract — ${contract.contractNumber}`
      }
    >
      {formContent}
    </StudioModal>
  );
}
