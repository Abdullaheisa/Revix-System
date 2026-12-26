"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { apiRequest } from "@storefront/lib/api/adminApi";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";

interface InvoiceBooking {
  bookingId: string;
  email?: string;
}

interface Invoice {
  title: string;
  sections: Array<{ kind?: string; title: string; rows: Array<{ label: string; value: string }> }>;
}

const customerSectionOrder = ["schedule", "driver", "vehicle", "reservation", "extras", "pricing"];

async function requestInvoice<T>(bookingId: string, email: string | undefined, locale: string, pdf = false): Promise<T> {
  const params = new URLSearchParams({ locale, ...(pdf ? { format: "pdf" } : {}) });
  if (email) {
    try {
      return await apiRequest<T>(`/bookings/lookup/invoice?${params}`, {
        method: "POST",
        body: { reference: bookingId, email },
      });
    } catch {
      return apiRequest<T>(`/bookings/${encodeURIComponent(bookingId)}/invoice?${params}`);
    }
  }
  return apiRequest<T>(`/bookings/${encodeURIComponent(bookingId)}/invoice?${params}`);
}

export function BookingInvoiceDownload({ bookingId, email }: InvoiceBooking) {
  const locale = useLocale();
  const isArabic = locale.startsWith("ar");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function download() {
    setLoading(true);
    setError(false);
    try {
      const { content, filename } = await requestInvoice<{ content: string; filename: string }>(bookingId, email, isArabic ? "ar" : "en", true);
      const bytes = Uint8Array.from(atob(content), (char) => char.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={download}
        disabled={loading}
        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#14532D] hover:bg-emerald-100 disabled:opacity-60 transition-colors cursor-pointer shadow-2xs"
      >
        <RevixIcon name="download" size={13} className="shrink-0 text-emerald-700" />
        <span>{loading ? (isArabic ? "جاري التنزيل…" : "Downloading…") : (isArabic ? "تنزيل الفاتورة PDF" : "Download Invoice PDF")}</span>
      </button>
      {error && <p role="alert" className="text-xs text-red-700">{isArabic ? "تعذر تنزيل الفاتورة." : "Unable to download the invoice."}</p>}
    </div>
  );
}

export function BookingInvoicePanel({ bookingId, email, customerLayout = false }: InvoiceBooking & { customerLayout?: boolean }) {
  const locale = useLocale();
  const isArabic = locale.startsWith("ar");
  const [invoice, setInvoice] = useState<Invoice>();
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    requestInvoice<Invoice>(bookingId, email, isArabic ? "ar" : "en")
      .then((result) => { if (active) setInvoice(result); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [bookingId, email, isArabic]);

  const sections = customerLayout ? [...(invoice?.sections ?? [])].sort((a, b) =>
    customerSectionOrder.indexOf(a.kind ?? "") - customerSectionOrder.indexOf(b.kind ?? "")) : invoice?.sections;
  return (
    <section className={customerLayout ? "space-y-4" : "space-y-4 rounded-2xl border border-slate-200 bg-white p-5"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">{customerLayout ? (isArabic ? "تفاصيل الحجز" : "Reservation details") : invoice?.title || (isArabic ? "فاتورة الحجز" : "Booking Invoice")}</h2>
        {!customerLayout && <BookingInvoiceDownload bookingId={bookingId} {...(email ? { email } : {})} />}
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{isArabic ? "تعذر تحميل تفاصيل الفاتورة." : "Unable to load invoice details."}</p>}
      {!invoice && !error && <p role="status" className="text-sm text-slate-600">{isArabic ? "جاري تحميل الفاتورة…" : "Loading invoice…"}</p>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {sections?.map((section) => (
          <div key={section.title} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <h3 className="mb-3 border-b border-slate-100 pb-3 text-sm font-bold text-[#14532D]">{section.title}</h3>
            <dl className="divide-y divide-slate-100 text-sm">
              {section.rows.map((row, index) => (
                <div key={index} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2 py-2">
                  <dt className="break-words text-slate-600">{row.label}</dt>
                  <dd dir="auto" className="whitespace-pre-wrap break-words text-start font-medium text-slate-900">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
