"use client";

import Image from "next/image";
import { Link } from "@storefront/i18n/navigation";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { Button } from "@storefront/components/ui/Button";

export function VehicleCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex animate-pulse flex-col overflow-hidden rounded-[16px] border border-gray-200 bg-revix-white p-5 lg:flex-row"
    >
      <div className="flex flex-1 flex-col gap-4 sm:flex-row">
        {/* Car Image Placeholder */}
        <div className="h-[180px] w-full rounded-[14px] bg-gray-200 sm:w-[240px] md:w-[280px]" />
        
        {/* Car Details Placeholder */}
        <div className="flex flex-1 flex-col justify-between py-1">
          <div>
            <div className="h-6 w-3/5 rounded bg-gray-200" />
            <div className="mt-2 h-4 w-1/4 rounded bg-gray-100" />
            
            {/* Specs Grid Placeholder */}
            <div className="mt-5 grid grid-cols-3 gap-2">
              <div className="h-8 rounded-[8px] bg-gray-100" />
              <div className="h-8 rounded-[8px] bg-gray-100" />
              <div className="h-8 rounded-[8px] bg-gray-100" />
              <div className="h-8 rounded-[8px] bg-gray-100" />
              <div className="h-8 rounded-[8px] bg-gray-100" />
              <div className="h-8 rounded-[8px] bg-gray-100" />
            </div>
          </div>

          <div className="mt-4 h-4 w-1/2 rounded bg-gray-100" />
        </div>
      </div>

      {/* Price Box Placeholder */}
      <div className="mt-4 flex flex-col justify-between border-t border-gray-100 pt-4 lg:mt-0 lg:border-s lg:border-t-0 lg:ps-6 lg:pt-0">
        <div>
          <div className="h-4 w-28 rounded bg-gray-100" />
          <div className="mt-2 h-8 w-20 rounded bg-gray-200" />
        </div>
        <div className="mt-4 h-11 w-full rounded-[8px] bg-gray-200 lg:w-32" />
      </div>
    </div>
  );
}

export interface EmptyResultsStateProps {
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyResultsState({
  title = "No vehicles for this search",
  description = "No vehicles match your selected dates or active filters. Try different dates or reset your search filters.",
  actionText = "Edit search",
  onAction,
  className = "",
}: EmptyResultsStateProps) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center rounded-[16px] border border-gray-200 bg-revix-white p-8 text-center sm:p-12 ${className}`.trim()}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-revix-tint text-revix-primary">
        <RevixIcon name="car-front" size={28} />
      </div>

      <h3 className="mt-4 text-[18px] font-bold text-revix-dark sm:text-[20px]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-revix-secondary">
        {description}
      </p>

      {onAction && (
        <div className="mt-6">
          <Button variant="primary" onClick={onAction}>
            {actionText}
          </Button>
        </div>
      )}
    </div>
  );
}

export interface ConnectionErrorStateProps {
  title?: string;
  description?: string;
  retryText?: string;
  onRetry?: () => void;
  className?: string;
}

export function ConnectionErrorState({
  title = "We couldn't connect to the source",
  description = "Your search details are preserved. Please retry your connection to retrieve updated fleet rates.",
  retryText = "Retry",
  onRetry,
  className = "",
}: ConnectionErrorStateProps) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center rounded-[16px] border border-red-200 bg-red-50/50 p-8 text-center sm:p-12 ${className}`.trim()}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-revix-error">
        <RevixIcon name="minus-circle" size={28} />
      </div>

      <h3 className="mt-4 text-[18px] font-bold text-revix-dark sm:text-[20px]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-revix-secondary">
        {description}
      </p>

      {onRetry && (
        <div className="mt-6">
          <Button variant="secondary" onClick={onRetry}>
            {retryText}
          </Button>
        </div>
      )}
    </div>
  );
}

/**
 * DemoConfirmationPanel (Figma 05 — Supporting States: 54639:39150)
 * Verified confirmation state representing a completed booking reservation.
 */
export interface DemoConfirmationPanelProps {
  bookingReference: string;
  carTitle?: string;
  carCategory?: string;
  imageSrc?: string;
  pickupLocation?: string;
  pickupDate?: string;
  dropoffDate?: string;
  driverName?: string;
  totalAmount?: number;
  currency?: string;
  className?: string;
}

export function DemoConfirmationPanel({
  bookingReference,
  carTitle = "Sample Compact",
  carCategory = "Compact",
  imageSrc = "/images/revix/14_Vehicle_media_cf47ea07.png",
  pickupLocation = "Vienna International Airport (VIE)",
  pickupDate = "30/10/2026",
  dropoffDate = "04/11/2026",
  driverName = "Alex Huber",
  totalAmount = 200,
  currency = "EUR",
  className = "",
}: DemoConfirmationPanelProps) {
  return (
    <div
      className={`flex flex-col rounded-[20px] border border-revix-border bg-revix-white p-6 sm:p-8 md:p-10 shadow-sm ${className}`.trim()}
    >
      {/* Top Banner */}
      <div className="flex flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EDF4EF] text-[#14532D]">
          <RevixIcon name="shield-check" size={36} />
        </div>

        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#EDF4EF] px-3.5 py-1 text-[13px] font-semibold text-[#14532D]">
          <RevixIcon name="check" size={13} className="text-[#14532D]" />
          Reservation Confirmed
        </span>

        <h1 className="text-[24px] sm:text-[30px] font-extrabold text-revix-dark mt-3">
          Thank You for Booking with Revix!
        </h1>

        <p className="mt-2 text-[14px] sm:text-[15px] text-revix-secondary max-w-lg">
          Your booking voucher has been issued and sent to your email. Keep your booking reference handy for pickup.
        </p>

        {/* Reference Code Box */}
        <div className="mt-5 rounded-[12px] border border-dashed border-[#14532D]/40 bg-[#EDF4EF]/50 px-6 py-3.5">
          <span className="text-[12px] font-semibold uppercase tracking-wider text-revix-secondary">
            Booking Reference
          </span>
          <div className="text-[24px] sm:text-[28px] font-mono font-black text-[#14532D] tracking-widest mt-0.5">
            {bookingReference}
          </div>
        </div>
      </div>

      {/* Vehicle & Trip Summary Card */}
      <div className="mt-8 rounded-[16px] border border-revix-border bg-[#F9FAFB] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative aspect-[16/10] w-full sm:w-[220px] rounded-[12px] bg-revix-white p-2 shrink-0 flex items-center justify-center overflow-hidden border border-gray-200">
            <Image
              src={imageSrc}
              alt={carTitle}
              fill
              className="object-contain p-2"
            />
          </div>

          <div className="flex flex-1 flex-col w-full">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] sm:text-[20px] font-bold text-revix-dark">
                {carTitle}
              </h3>
              <span className="rounded-full bg-[#EDF4EF] px-3 py-0.5 text-[12px] font-semibold text-[#14532D]">
                {carCategory}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
              <div>
                <span className="text-revix-secondary">Pick-up / Drop-off:</span>
                <p className="font-semibold text-revix-dark mt-0.5">{pickupLocation}</p>
              </div>

              <div>
                <span className="text-revix-secondary">Rental Dates:</span>
                <p className="font-semibold text-revix-dark mt-0.5">
                  {pickupDate} – {dropoffDate} (5 days)
                </p>
              </div>

              <div>
                <span className="text-revix-secondary">Primary Driver:</span>
                <p className="font-semibold text-revix-dark mt-0.5">{driverName}</p>
              </div>

              <div>
                <span className="text-revix-secondary">Total Confirmed:</span>
                <p className="font-extrabold text-[#14532D] text-[16px] mt-0.5">
                  {currency} {totalAmount} (Taxes & fees included)
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* What to Bring to Desk Checklist */}
      <div className="mt-6 rounded-[14px] border border-revix-border bg-revix-white p-5">
        <h4 className="text-[14px] font-bold text-revix-dark flex items-center gap-2">
          <RevixIcon name="file-check-2" size={17} className="text-[#14532D]" />
          What to bring at vehicle collection
        </h4>

        <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12.5px] text-revix-secondary">
          <div className="flex items-start gap-2">
            <span className="text-[#14532D] font-bold">✓</span>
            <span>Valid Driver&apos;s License held for at least 1 year</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-[#14532D] font-bold">✓</span>
            <span>Passport or Government National ID</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-[#14532D] font-bold">✓</span>
            <span>Credit card in main driver&apos;s name</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          href={`/manage-booking/${encodeURIComponent(bookingReference)}`}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-[8px] bg-[#14532D] hover:bg-[#104626] text-revix-white font-semibold px-6 py-3 text-[14px] transition-colors"
        >
          <RevixIcon name="file-text" size={16} className="text-white" />
          Manage Your Booking
        </Link>

        <Link
          href="/"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-[8px] border border-revix-border bg-revix-white hover:bg-revix-surface text-revix-dark font-semibold px-6 py-3 text-[14px] transition-colors"
        >
          Return to Home
        </Link>
      </div>
    </div>
  );
}
