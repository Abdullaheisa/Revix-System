"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { Link } from "@storefront/i18n/navigation";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { BookingInvoiceDownload, BookingInvoicePanel } from "@storefront/features/bookings/components/BookingInvoicePanel";
import { CustomerBookingPhoto, CustomerBookingStatus, customerBookingTotal } from "@storefront/features/bookings/components/CustomerBookingSummary";
import { useAppSelector } from "@storefront/lib/redux/hooks";
import { useLookupBookingQuery, useCancelCustomerBookingMutation } from "@storefront/lib/redux/services/bookingApi";

export default function ManageBookingDetailsPage() {
  const { bookingReference = "" } = useParams<{ bookingReference?: string }>();
  const locale = useLocale();
  const ar = locale.startsWith("ar");
  const t = (en: string, arabic: string) => ar ? arabic : en;
  const authenticated = useAppSelector((state) => state.auth.isAuthenticated && state.auth.user?.role === "CUSTOMER");
  const [guest, setGuest] = useState<{ reference: string; email: string }>();
  const [cancelError, setCancelError] = useState(false);
  const [cancelBooking, { isLoading: cancelling }] = useCancelCustomerBookingMutation();

  useEffect(() => {
    function readGuest() {
      let email = "";
      try { email = sessionStorage.getItem(`revix_booking_email:${bookingReference}`) || ""; } catch {}
      setGuest({ reference: bookingReference, email });
    }
    readGuest();
    window.addEventListener("revix_auth_updated", readGuest);
    return () => window.removeEventListener("revix_auth_updated", readGuest);
  }, [bookingReference]);

  const guestReady = guest?.reference === bookingReference;
  const email = authenticated ? "" : guestReady ? guest.email : "";
  const canRead = Boolean(bookingReference && (authenticated || email));
  const { currentData: booking, isLoading, isError, refetch } = useLookupBookingQuery(
    { reference: bookingReference, ...(email ? { email } : {}) },
    { skip: !canRead, refetchOnMountOrArgChange: true }
  );

  async function cancel() {
    if (!window.confirm(t("Cancel this reservation?", "هل تريد إلغاء هذا الحجز؟"))) return;
    setCancelError(false);
    try {
      await cancelBooking({ idOrRef: bookingReference, reason: "Cancelled by customer from reservation details" }).unwrap();
      await refetch();
    } catch {
      setCancelError(true);
    }
  }

  return (
    <main dir={ar ? "rtl" : "ltr"} className="min-h-[65vh] bg-[#f5f8f6] px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-6xl space-y-5">
        <Link href="/manage-booking" className="inline-flex items-center gap-2 text-sm font-semibold text-[#14532d] hover:underline">
          <RevixIcon name="arrow-left" size={16} className="rtl:rotate-180" />
          {t("Back to my bookings", "العودة لحجوزاتي")}
        </Link>
        {isLoading || (!authenticated && !guestReady)
          ? <p role="status" className="rounded-2xl bg-white p-8 text-center text-slate-600">{t("Loading reservation…", "جاري تحميل بيانات الحجز…")}</p>
          : !canRead || !booking || isError
            ? <p role="alert" className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
                {!canRead ? (
                  <Link href="/login" className="font-semibold text-[#14532d] hover:underline">
                    {t("Sign in to view your booking.", "سجّل الدخول لعرض حجزك.")}
                  </Link>
                ) : t("Unable to load this booking.", "تعذر تحميل هذا الحجز.")}
              </p>
            : <>
              <section className="grid gap-5 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
                <CustomerBookingPhoto booking={booking} className="min-h-52" />
                <div className="flex min-w-0 flex-col justify-center gap-4 py-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span dir="ltr" className="text-sm font-semibold text-slate-500">{booking.referenceNumber}</span>
                    <CustomerBookingStatus status={booking.status} ar={ar} />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{booking.vehicleName}</h1>
                    <p className="mt-1 text-sm text-slate-600">{[booking.vehicleCategory, booking.vehicleOwningCompanyName].filter(Boolean).join(" · ")}</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 py-1">
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
                      <span className="text-[10px] font-bold text-slate-500 uppercase block">
                        {ar ? "عدد الكيلوهات" : "Included Mileage"}
                      </span>
                      <span className="text-xs font-black text-[#14532D] block mt-0.5">
                        {booking.vehicleDetails?.mileage && booking.vehicleDetails.mileage > 0
                          ? (ar ? `${booking.vehicleDetails.mileage.toLocaleString()} كم/يوم` : `${booking.vehicleDetails.mileage.toLocaleString()} km/day`)
                          : (ar ? "غير محدود (مفتوح)" : "Unlimited Kilometers")}
                      </span>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
                      <span className="text-[10px] font-bold text-slate-500 uppercase block">
                        {ar ? "سعر الكيلو الزائد" : "Extra km Price"}
                      </span>
                      <span className="text-xs font-bold text-slate-900 block mt-0.5">
                        {booking.vehicleDetails?.extraKmPrice && booking.vehicleDetails.extraKmPrice > 0
                          ? (ar ? `${booking.vehicleDetails.extraKmPrice} ${booking.priceSnapshot?.currency} / كم` : `${booking.vehicleDetails.extraKmPrice} ${booking.priceSnapshot?.currency} / km`)
                          : (!booking.vehicleDetails?.mileage || booking.vehicleDetails.mileage === 0
                              ? (ar ? "غير منطبق (مفتوح)" : "N/A (Unlimited)")
                              : (ar ? "غير محدد" : "N/A"))}
                      </span>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
                      <span className="text-[10px] font-bold text-slate-500 uppercase block">
                        {ar ? "نسبة التحمل (Excess)" : "Damage Excess"}
                      </span>
                      <span className="text-xs font-black text-[#14532D] block mt-0.5">
                        {booking.vehicleDetails?.excess === 0
                          ? (ar ? "0 (Zero Excess)" : "0 (Zero Excess)")
                          : (booking.vehicleDetails?.excess && booking.vehicleDetails.excess > 0
                              ? `${booking.vehicleDetails.excess.toLocaleString()} ${booking.priceSnapshot?.currency}`
                              : (ar ? "حسب البوليصة" : "Standard policy"))}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#edf4ef] px-4 py-3">
                    <div>
                      <p className="text-xs font-medium text-slate-600">{t("Grand total", "الإجمالي النهائي")}</p>
                      <p dir="auto" className="text-2xl font-bold text-[#0a4a2f]">{customerBookingTotal(booking, locale)}</p>
                    </div>
                    <BookingInvoiceDownload bookingId={booking.referenceNumber} {...(email ? { email } : {})} />
                  </div>
                </div>
              </section>
              <BookingInvoicePanel key={`${booking.referenceNumber}:${booking.status}:${email}`}
                bookingId={booking.referenceNumber} {...(email ? { email } : {})} customerLayout />
              {authenticated && !["CANCELLED", "COMPLETED", "REJECTED", "EXPIRED"].includes(booking.status) && (
                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-4">
                  {cancelError && <p role="alert" className="text-sm text-rose-700">{t("Could not cancel the reservation.", "تعذر إلغاء الحجز.")}</p>}
                  <button type="button" disabled={cancelling} onClick={() => void cancel()}
                    className="rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60">
                    {cancelling ? t("Cancelling…", "جاري الإلغاء…") : t("Cancel reservation", "إلغاء الحجز")}
                  </button>
                </div>
              )}
            </>}
      </div>
    </main>
  );
}
