"use client";

import { useLocale } from "next-intl";
import { Link } from "@storefront/i18n/navigation";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import type { Booking } from "@storefront/types/admin";
import { CustomerBookingPhoto, CustomerBookingStatus, customerBookingDate, customerBookingTotal } from "./CustomerBookingSummary";

interface Props {
  customerName: string;
  bookings: Booking[];
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  onSignOut: () => void;
}

export function CustomerBookingList({ customerName, bookings, loading, failed, onRetry, onSignOut }: Props) {
  const locale = useLocale();
  const ar = locale.startsWith("ar");
  const t = (en: string, arabic: string) => ar ? arabic : en;
  return (
    <main dir={ar ? "rtl" : "ltr"} className="min-h-[65vh] bg-[#f5f8f6] px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-end justify-between gap-5 rounded-3xl bg-[#0a4a2f] p-6 text-white sm:p-9">
          <div>
            <p className="mb-2 text-sm font-medium text-emerald-100">{customerName}</p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("My bookings", "حجوزاتي")}</h1>
            <p className="mt-2 text-sm text-emerald-100">{t("Find your rental details and invoices in one place.", "تابع تفاصيل الإيجار ونزّل فواتير حجوزاتك.")}</p>
          </div>
          <button type="button" onClick={onSignOut} className="rounded-xl border border-white/40 px-4 py-2 text-sm font-semibold hover:bg-white/15">
            {t("Sign out", "تسجيل الخروج")}
          </button>
        </header>

        <div className="my-5 flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-slate-900">{t("Reservations", "الحجوزات")} <span className="ms-1 text-sm font-medium text-slate-500">{bookings.length}</span></h2>
          <Link href="/" className="text-sm font-semibold text-[#14532d] hover:underline">{t("Book another vehicle", "احجز سيارة أخرى")}</Link>
        </div>

        {loading ? <p role="status" className="rounded-2xl bg-white p-8 text-center text-slate-600">{t("Loading your bookings…", "جاري تحميل الحجوزات…")}</p>
          : failed ? <div role="alert" className="rounded-2xl bg-white p-8 text-center text-slate-600">
            {t("Could not load your bookings.", "تعذر تحميل الحجوزات.")} <button type="button" onClick={onRetry} className="ms-2 font-semibold text-emerald-800 underline">{t("Try again", "أعد المحاولة")}</button>
          </div>
          : bookings.length ? (
            <div className="grid gap-4">
              {bookings.map((booking) => (
                <article key={booking.id} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-[180px_minmax(0,1fr)] lg:grid-cols-[200px_minmax(0,1fr)_170px]">
                  <CustomerBookingPhoto booking={booking} className="min-h-36 sm:min-h-40" />
                  <div className="min-w-0 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span dir="ltr" className="text-xs font-semibold tracking-wide text-slate-500">{booking.referenceNumber}</span>
                      <CustomerBookingStatus status={booking.status} ar={ar} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">{booking.vehicleName}</h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#14532d]">{t("Pick-up", "الاستلام")} · {customerBookingDate(booking.pickupDate, locale)}</p>
                        <p className="mt-1 break-words text-sm text-slate-600">{booking.pickupLocation}</p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#14532d]">{t("Return", "التسليم")} · {customerBookingDate(booking.returnDate, locale)}</p>
                        <p className="mt-1 break-words text-sm text-slate-600">{booking.dropoffLocation}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f5f8f6] p-3 sm:col-span-2 lg:col-span-1 lg:flex-col lg:items-stretch lg:justify-center">
                    <div>
                      <p className="text-xs text-slate-600">{t("Grand total", "الإجمالي")}</p>
                      <p dir="auto" className="mt-1 text-lg font-bold text-slate-900">{customerBookingTotal(booking, locale)}</p>
                    </div>
                    <Link href={`/manage-booking/${encodeURIComponent(booking.referenceNumber)}`}
                      className="flex items-center justify-center gap-2 rounded-lg bg-[#14532d] px-3 py-2 text-sm font-semibold text-white hover:bg-[#0a4a2f]">
                      {t("View details", "عرض التفاصيل")} <RevixIcon name={ar ? "chevron-left" : "chevron-right"} size={14} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-slate-600">
            <RevixIcon name="calendar" size={28} className="mx-auto mb-3 text-[#14532d]" />
            <p>{t("Your reservations will appear here.", "حجوزاتك هتظهر هنا.")}</p>
          </div>}
      </div>
    </main>
  );
}
