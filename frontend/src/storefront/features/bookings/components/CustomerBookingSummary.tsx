import Image from "next/image";
import { useState } from "react";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import type { Booking } from "@storefront/types/admin";

export function CustomerBookingPhoto({ booking, className = "" }: { booking: Booking; className?: string }) {
  const source = booking.vehicleImageUrl?.trim();
  const [failedSource, setFailedSource] = useState<string>();
  const showPhoto = source && source !== failedSource && /^(?:\/(?!\/)|https?:\/\/|data:image\/)/i.test(source);
  return (
    <div className={`relative flex items-center justify-center overflow-hidden rounded-2xl bg-[#edf4ef] text-[#14532d] ${className}`}>
      {showPhoto
        ? <Image src={source} alt={booking.vehicleName} fill sizes="(max-width: 640px) 100vw, 360px" unoptimized onError={() => setFailedSource(source)} className="object-contain p-3" />
        : <RevixIcon name="car-front" size={44} />}
    </div>
  );
}

const labels: Record<string, [string, string]> = {
  CONFIRMED: ["Confirmed", "مؤكد"], ACTIVE: ["Active", "جارٍ"], COMPLETED: ["Completed", "مكتمل"],
  CANCELLED: ["Cancelled", "ملغى"], REJECTED: ["Rejected", "مرفوض"], EXPIRED: ["Expired", "منتهي"],
  PENDING: ["Pending", "قيد الانتظار"], AWAITING_SUPPLIER: ["Awaiting confirmation", "بانتظار التأكيد"],
  HELD: ["Held", "محجوز مؤقتًا"],
};

export function CustomerBookingStatus({ status, ar }: { status: string; ar: boolean }) {
  const tone = ["CONFIRMED", "ACTIVE", "COMPLETED"].includes(status) ? "bg-emerald-50 text-emerald-800"
    : ["CANCELLED", "REJECTED", "EXPIRED"].includes(status) ? "bg-rose-50 text-rose-800" : "bg-amber-50 text-amber-800";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{labels[status]?.[ar ? 1 : 0] ?? status}</span>;
}

export function customerBookingTotal(booking: Booking, locale: string) {
  const amount = booking.priceSnapshot?.customerGrandTotal;
  const currency = booking.priceSnapshot?.currency;
  if (amount === undefined || !currency || !/^[A-Z]{3}$/i.test(currency)) return "—";
  return new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "code" }).format(amount);
}

export function customerBookingDate(date: string, locale: string) {
  const value = new Date(date);
  return Number.isNaN(value.getTime()) ? "—" : new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(value);
}
