"use client";

import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import type { InvoiceItem } from "./types";

export interface BookingInvoiceBreakdownProps {
  vehicleTitle: string;
  vehicleCategory: string;
  dailyRate: number;
  durationDays: number;
  currency?: string;
  extras?: InvoiceItem[];
  protectionPlanName?: string;
  protectionPlanDailyRate?: number;
  securityDeposit?: number;
  className?: string;
}

export function BookingInvoiceBreakdown({
  vehicleTitle,
  vehicleCategory,
  dailyRate,
  durationDays,
  currency = "EUR",
  extras = [],
  protectionPlanName,
  protectionPlanDailyRate = 0,
  securityDeposit = 0,
  className = "",
}: BookingInvoiceBreakdownProps) {
  const vehicleSubtotal = dailyRate * durationDays;
  const protectionSubtotal = protectionPlanDailyRate * durationDays;
  const extrasSubtotal = extras.reduce((acc, item) => acc + item.totalPrice, 0);
  const grandTotal = vehicleSubtotal + protectionSubtotal + extrasSubtotal;

  return (
    <div
      aria-label="Rental invoice price summary"
      className={`rounded-[16px] border border-gray-200/90 bg-revix-white p-5 shadow-sm sm:p-6 ${className}`.trim()}
    >
      <div className="flex items-center justify-between border-b border-gray-100 pb-3.5">
        <h3 className="text-[17px] font-bold text-revix-dark sm:text-[19px]">
          Price Summary & Invoice
        </h3>
        <span className="rounded-[6px] bg-revix-tint px-2 py-0.5 text-[12px] font-bold text-revix-primary uppercase">
          Guaranteed
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-3.5 text-[13.5px]">
        {/* Vehicle Base Rental */}
        <div className="flex flex-col gap-1 border-b border-gray-100/80 pb-3">
          <div className="flex justify-between font-semibold text-revix-dark">
            <span>
              {vehicleTitle} ({vehicleCategory})
            </span>
            <span className="tabular-nums font-bold">
              {currency} {vehicleSubtotal.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-[12px] text-revix-secondary tabular-nums">
            <span>
              {currency} {dailyRate}/day × {durationDays} days
            </span>
            <span>Vehicle subtotal</span>
          </div>
        </div>

        {/* Protection Plan (if selected) */}
        {protectionPlanName && (
          <div className="flex flex-col gap-1 border-b border-gray-100/80 pb-3">
            <div className="flex justify-between font-semibold text-revix-dark">
              <span className="flex items-center gap-1.5">
                <RevixIcon name="shield-check" size={15} className="text-revix-primary" />
                {protectionPlanName}
              </span>
              <span className="tabular-nums font-bold">
                {protectionSubtotal === 0 ? "Included" : `${currency} ${protectionSubtotal.toLocaleString()}`}
              </span>
            </div>
            {protectionPlanDailyRate > 0 && (
              <div className="flex justify-between text-[12px] text-revix-secondary tabular-nums">
                <span>
                  +{currency} {protectionPlanDailyRate}/day × {durationDays} days
                </span>
                <span>Zero excess protection</span>
              </div>
            )}
          </div>
        )}

        {/* Selected Extras Line Items */}
        {extras.length > 0 ? (
          <div className="flex flex-col gap-2 border-b border-gray-100/80 pb-3">
            <span className="text-[12px] font-bold tracking-wider text-revix-secondary uppercase">
              Selected Extras
            </span>
            {extras.map((extra) => (
              <div key={extra.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-revix-dark font-medium">
                    {extra.name} {extra.quantity ? `(×${extra.quantity})` : ""}
                  </span>
                  {extra.onRemove && (
                    <button
                      type="button"
                      onClick={extra.onRemove}
                      className="text-[11px] font-semibold text-revix-error hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <span className="tabular-nums font-semibold text-revix-dark">
                  {currency} {extra.totalPrice.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex justify-between text-[12px] text-revix-secondary border-b border-gray-100/80 pb-3">
            <span>Optional extras</span>
            <span className="tabular-nums">No extras selected (EUR 0)</span>
          </div>
        )}

        {/* Taxes & Fees Line */}
        <div className="flex justify-between text-[12px] text-revix-secondary">
          <span>VAT & Local airport concession fees</span>
          <span className="font-medium text-revix-primary">Included</span>
        </div>

        {/* Grand Total */}
        <div className="mt-2 rounded-[12px] bg-revix-tint/50 p-4">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-[16px] font-bold text-revix-dark">
                Total Price
              </span>
              <p className="text-[11px] text-revix-secondary">
                Includes all taxes & mandatory fees
              </p>
            </div>
            <div className="text-end tabular-nums">
              <span className="text-[14px] font-bold text-revix-secondary me-1">
                {currency}
              </span>
              <span className="text-[28px] font-extrabold leading-none text-revix-dark">
                {grandTotal.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Security Deposit Note */}
        <div className="flex items-center justify-between text-[12px] text-revix-secondary px-1">
          <span>Refundable security deposit at counter:</span>
          <span className="font-semibold text-revix-dark tabular-nums">
            {securityDeposit === 0 ? "EUR 0 (Zero deposit)" : `${currency} ${securityDeposit}`}
          </span>
        </div>
      </div>
    </div>
  );
}
