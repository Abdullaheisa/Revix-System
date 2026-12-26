"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "@storefront/i18n/navigation";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";

interface BookingSessionExpiredModalProps {
  pickupDate?: string;
  isOpen?: boolean;
  isArabic?: boolean;
}

const SESSION_TIMEOUT_MS = 20 * 60 * 1000; // 20 minutes session lifetime

export function BookingSessionExpiredModal({
  pickupDate,
  isOpen: externalIsOpen,
  isArabic = false,
}: BookingSessionExpiredModalProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [isDatePast, setIsDatePast] = useState(false);

  useEffect(() => {
    // Session countdown timer: opens ONLY when 20 minutes have actually elapsed on the page
    const timer = setTimeout(() => {
      setInternalIsOpen(true);
    }, SESSION_TIMEOUT_MS);

    return () => clearTimeout(timer);
  }, []);

  const showModal = externalIsOpen ?? internalIsOpen;

  if (!showModal) return null;

  const handleRestartSearch = () => {
    startTransition(() => {
      router.push("/");
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in duration-200"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 sm:p-8 text-center">
        {/* Warning Icon Badge */}
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600 border border-amber-200">
          <RevixIcon name="clock" size={28} />
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-slate-900 sm:text-2xl mb-2">
          {isDatePast
            ? isArabic
              ? "تاريخ الحجز غير متاح"
              : "Booking Date Expired"
            : isArabic
            ? "انتهت مهلة جلسة الحجز"
            : "Booking Session Expired"}
        </h3>

        {/* Description */}
        <p className="text-sm text-slate-600 leading-relaxed mb-6">
          {isDatePast
            ? isArabic
              ? "التاريخ الذي حددته للاستلام أصبح في الماضي أو انتهى وقته. يُرجى اختيار مواعيد جديدة للحصول على أحدث السيارات والأسعار المتاحة."
              : "The pickup date you selected is in the past. Please select new dates to view current availability and rates."
            : isArabic
            ? "مر أكثر من 20 دقيقة على بدء الحجز. لحماية توافر السيارة وضمان دقة السعر، يُرجى تحديث البحث للمتابعة."
            : "You have been on this page for more than 20 minutes. To guarantee vehicle availability and accurate pricing, please refresh your search."}
        </p>

        {/* Action Button */}
        <button
          type="button"
          onClick={handleRestartSearch}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#14532D] px-5 py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#0f3f22] active:scale-[0.99] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
        >
          <RevixIcon name="calendar" size={16} />
          <span>
            {isDatePast
              ? isArabic
                ? "اختيار مواعيد جديدة"
                : "Select New Dates"
              : isArabic
              ? "تحديث البحث الآن"
              : "Start New Search"}
          </span>
        </button>
      </div>
    </div>
  );
}
