"use client";

import { useState, useMemo, useEffect } from "react";
import { useLocale } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";

export interface DateRange {
  startDate: Date | null;
  endDate: Date | null;
}

export interface BookingCalendarPickerProps {
  value?: DateRange;
  onChange?: (range: DateRange) => void;
  onConfirm?: (range: DateRange) => void;
  onClose?: () => void;
  minDate?: Date;
  pickupTimeLabel?: string;
  dropoffTimeLabel?: string;
  className?: string;
  mode?: "range" | "single";
}

const MONTH_NAMES_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const MONTH_NAMES_AR = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
];

const WEEKDAY_NAMES_EN = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const WEEKDAY_NAMES_AR = ["إث", "ثلا", "أر", "خم", "جم", "سب", "أح"];

export function formatDisplayDate(d: Date | null, locale = "en"): string {
  if (!d) return "--, -- --- ----";
  const isAr = locale.startsWith("ar");
  const daysEn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const daysAr = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const monthsEn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthsAr = [
    "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
  ];

  const dayName = isAr ? daysAr[d.getDay()] : daysEn[d.getDay()];
  const dayNum = d.getDate();
  const monthName = isAr ? monthsAr[d.getMonth()] : monthsEn[d.getMonth()];
  const year = d.getFullYear();
  return isAr ? `${dayName}، ${dayNum} ${monthName} ${year}` : `${dayName}, ${dayNum} ${monthName} ${year}`;
}

function getMidnight(d: Date): Date {
  const res = new Date(d);
  res.setHours(0, 0, 0, 0);
  return res;
}

function isSameDay(d1: Date | null, d2: Date | null): boolean {
  if (!d1 || !d2) return false;
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

function isDateInRange(date: Date, start: Date | null, end: Date | null): boolean {
  if (!start || !end) return false;
  const time = getMidnight(date).getTime();
  const startTime = getMidnight(start).getTime();
  const endTime = getMidnight(end).getTime();
  return time > startTime && time < endTime;
}

export function BookingCalendarPicker({
  value,
  onChange,
  onConfirm,
  onClose,
  minDate,
  className = "",
  mode = "range",
}: BookingCalendarPickerProps) {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");
  const singleDay = mode === "single";
  const heading = singleDay
    ? (isAr ? "حدد تاريخ النشر" : "Choose publication date")
    : (isAr ? "حدد تواريخ الحجز" : "Choose rental dates");

  // Real, dynamic minimum selectable date at 00:00:00 (locks today & past days for rental bookings)
  const today = useMemo(() => {
    if (minDate) return getMidnight(minDate);
    const d = getMidnight(new Date());
    if (!singleDay) {
      d.setDate(d.getDate() + 1);
    }
    return d;
  }, [minDate, singleDay]);

  const [range, setRange] = useState<DateRange>({
    startDate: value?.startDate || null,
    endDate: value?.endDate || null,
  });

  const [hoverDate, setHoverDate] = useState<Date | null>(null);

  useEffect(() => {
    if (value) {
      setRange(value);
    }
  }, [value]);

  // Calendar starts on the selected date month, or the current real-time month
  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    if (value?.startDate) {
      return new Date(value.startDate.getFullYear(), value.startDate.getMonth(), 1);
    }
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const nextMonth = useMemo(() => {
    return new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1);
  }, [currentMonth]);

  // Disable navigating to past months
  const isAtMinMonth = useMemo(() => {
    const currentMonthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const minMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    return currentMonthStart <= minMonthStart;
  }, [currentMonth, today]);

  const handlePrevMonth = () => {
    if (isAtMinMonth) return;
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
    );
  };

  const effectiveEnd = range.endDate || hoverDate;



  // Desktop confirms on the second click. Mobile keeps the selection open for review.
  const handleDateClick = (clickedDate: Date) => {
    const clickedMidnight = getMidnight(clickedDate);
    // Disallow past dates
    if (clickedMidnight < today) return;

    if (singleDay) {
      const selection = { startDate: clickedDate, endDate: null };
      setRange(selection);
      onChange?.(selection);
      onConfirm?.(selection);
      return;
    }

    if (!range.startDate || (range.startDate && range.endDate)) {
      // 1st click: sets start date, clears end date
      const newRange: DateRange = { startDate: clickedDate, endDate: null };
      setRange(newRange);
      onChange?.(newRange);
    } else if (range.startDate && !range.endDate) {
      if (clickedMidnight < getMidnight(range.startDate)) {
        // Earlier than start: reset start date
        const newRange: DateRange = { startDate: clickedDate, endDate: null };
        setRange(newRange);
        onChange?.(newRange);
      } else {
        // Complete the range before confirming it.
        const newRange: DateRange = { startDate: range.startDate, endDate: clickedDate };
        setRange(newRange);
        onChange?.(newRange);
        if (window.matchMedia("(min-width: 640px)").matches) {
          if (onConfirm) onConfirm(newRange);
          else onClose?.();
        }
      }
    }
  };

  const renderMonthGrid = (monthDate: Date, showNav = false) => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const startingDayIndex = (firstDay + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (Date | null)[] = [];
    for (let i = 0; i < startingDayIndex; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(new Date(year, month, d));
    }
    while (cells.length < 42) cells.push(null);

    const monthLabel = isAr ? MONTH_NAMES_AR[month] : MONTH_NAMES_EN[month];
    const weekdayLabels = isAr ? WEEKDAY_NAMES_AR : WEEKDAY_NAMES_EN;

    return (
      <div className="flex flex-col select-none">
        {/* Month Header with Integrated Prev / Next Nav Chevrons beside Month & Year */}
        <div className="flex items-center justify-between pb-2 px-1">
          {showNav ? (
            <button
              type="button"
              disabled={isAtMinMonth}
              onClick={handlePrevMonth}
              aria-label={isAr ? "الشهر السابق" : "Previous month"}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900 active:scale-95 disabled:opacity-20 disabled:pointer-events-none cursor-pointer"
            >
              <RevixIcon name="chevron-left" size={13} className="rtl:rotate-180" />
            </button>
          ) : (
            <div className="w-7 h-7" />
          )}

          <h4 className="text-center text-xs sm:text-sm font-extrabold text-slate-900">
            {monthLabel} {year}
          </h4>

          {showNav ? (
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label={isAr ? "الشهر التالي" : "Next month"}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900 active:scale-95 cursor-pointer"
            >
              <RevixIcon name="chevron-right" size={13} className="rtl:rotate-180" />
            </button>
          ) : (
            <div className="w-7 h-7" />
          )}
        </div>

        {/* Weekday Labels */}
        <div className="grid grid-cols-7 text-center text-xs font-black text-slate-500 mb-1.5">
          {weekdayLabels.map((d) => (
            <div key={d} className="py-0.5">
              {d}
            </div>
          ))}
        </div>

        {/* Days Grid: Balanced, compact & legible with smooth connector strips */}
        <div className="grid grid-cols-7 gap-y-1">
          {cells.map((day, idx) => {
            if (!day) {
              return <div key={`empty-${idx}`} className="h-8 sm:h-9 w-full" />;
            }

            const dayMidnight = getMidnight(day);
            const isPast = dayMidnight < today;
            const isToday = isSameDay(day, today);
            const isStart = isSameDay(day, range.startDate);
            const isEnd = isSameDay(day, range.endDate);
            const isInRange = isDateInRange(day, range.startDate, effectiveEnd);
            const isHoverEnd =
              Boolean(hoverDate &&
              isSameDay(day, hoverDate) &&
              !range.endDate &&
              range.startDate &&
              dayMidnight > getMidnight(range.startDate));

            let cellBg = "";
            let btnStyle = "text-slate-800 hover:bg-emerald-50 hover:text-[#14532D] hover:scale-110 font-bold";

            if (isPast) {
              btnStyle = "text-slate-300 font-medium line-through decoration-slate-300/80 cursor-not-allowed hover:bg-transparent pointer-events-none";
            } else if (isStart) {
              btnStyle = "bg-[#14532D] text-white font-black rounded-full shadow-md shadow-emerald-950/20 scale-105 animate-revix-date-pop z-10";
              if (effectiveEnd) {
                cellBg = "bg-[#EAF3EC] rounded-s-full";
              }
            } else if (isEnd) {
              btnStyle = "bg-[#14532D] text-white font-black rounded-full shadow-md shadow-emerald-950/20 scale-105 animate-revix-date-pop z-10";
              cellBg = "bg-[#EAF3EC] rounded-e-full";
            } else if (isHoverEnd) {
              btnStyle = "bg-emerald-600 text-white font-black rounded-full shadow-md shadow-emerald-600/30 scale-105 ring-2 ring-emerald-300 ring-offset-1 z-10 animate-revix-date-pop";
              cellBg = "bg-[#EAF3EC] rounded-e-full";
            } else if (isInRange) {
              btnStyle = "text-[#14532D] font-extrabold hover:bg-emerald-200/50 rounded-full transition-colors";
              cellBg = "bg-[#EAF3EC]";
            } else if (isToday) {
              btnStyle = "border-2 border-[#14532D] text-[#14532D] font-black rounded-full hover:bg-emerald-50 hover:scale-110";
            }

            return (
              <div
                key={day.toISOString()}
                className={`flex items-center justify-center h-8 sm:h-9 ${cellBg} transition-colors duration-150`}
              >
                <button
                  type="button"
                  disabled={isPast}
                  aria-pressed={isStart || isEnd}
                  aria-label={formatDisplayDate(day, locale)}
                  onClick={() => handleDateClick(day)}
                  onMouseEnter={() => {
                    if (!singleDay && range.startDate && !range.endDate && dayMidnight >= getMidnight(range.startDate)) {
                      setHoverDate(day);
                    }
                  }}
                  onMouseLeave={() => setHoverDate(null)}
                  className={`flex h-7.5 w-7.5 sm:h-8 sm:w-8 items-center justify-center text-xs sm:text-[13px] active:scale-95 transition-all duration-150 cursor-pointer ${btnStyle}`}
                >
                  {day.getDate()}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

    const isExiting = className.includes("animate-revix-calendar-exit");

    return (
      <div
        role={singleDay ? "group" : "dialog"}
        aria-modal={singleDay ? undefined : true}
        aria-label={heading}
        className={`w-full max-w-[580px] rounded-2xl border border-slate-200/90 bg-white p-3 sm:p-4 shadow-2xl ring-1 ring-black/10 backdrop-blur-sm ${
          isExiting ? "animate-revix-calendar-exit" : "animate-revix-calendar"
        } ${className}`.trim()}
        dir={isAr ? "rtl" : "ltr"}
      >
      {/* Visible Months Grid: Month Grid with Integrated Month Nav */}
      <div className={singleDay ? "" : "grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-5"}>
        <div>{renderMonthGrid(currentMonth, true)}</div>
        {!singleDay && <div className="hidden sm:block">{renderMonthGrid(nextMonth, false)}</div>}
      </div>
      {!singleDay && onConfirm && (
        <button
          type="button"
          disabled={!range.startDate || !range.endDate}
          onClick={() => onConfirm(range)}
          className="mt-3 min-h-11 w-full rounded-xl bg-[#14532D] px-3 text-sm font-bold text-white disabled:opacity-45 sm:hidden"
        >
          {range.endDate ? (isAr ? "تأكيد التواريخ" : "Confirm dates")
            : range.startDate ? (isAr ? "حدد تاريخ الإرجاع" : "Select return date")
              : (isAr ? "حدد تاريخ الاستلام" : "Select pick-up date")}
        </button>
      )}
    </div>
  );
}

export default BookingCalendarPicker;
