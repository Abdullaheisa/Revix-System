"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useListReservationsQuery } from "@/store/api/fleetApi";
import { RevixIcon } from "@/components/ui/RevixIcons";

interface ReservationNotificationsBellProps {
  isRtl: boolean;
  companyId: string;
  onGoReservations: () => void;
}

export function ReservationNotificationsBell({
  isRtl,
  companyId,
  onGoReservations,
}: ReservationNotificationsBellProps) {
  const storageKey = `revix_res_bell_seen_${companyId}`;
  const [open, setOpen] = useState(false);
  const [lastSeenAt, setLastSeenAt] = useState<string>("");
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      setLastSeenAt(localStorage.getItem(storageKey) || "");
    } catch {}
  }, [storageKey]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleOutside);
      return () => document.removeEventListener("mousedown", handleOutside);
    }
  }, [open]);

  const { data } = useListReservationsQuery(undefined, {
    pollingInterval: 30000,
    refetchOnFocus: true,
  });

  const latest = useMemo(() => {
    const items = Array.isArray(data?.data) ? [...data.data] : [];
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return items.slice(0, 8);
  }, [data?.data]);

  const unreadCount = useMemo(() => {
    if (!latest.length) return 0;
    const seenMs = lastSeenAt ? new Date(lastSeenAt).getTime() : 0;
    return latest.filter((r) => new Date(r.createdAt).getTime() > seenMs).length;
  }, [latest, lastSeenAt]);

  function markAllRead() {
    const now = new Date().toISOString();
    setLastSeenAt(now);
    try {
      localStorage.setItem(storageKey, now);
    } catch {}
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={isRtl ? "تنبيهات الحجوزات" : "Booking notifications"}
        title={isRtl ? "تنبيهات الحجوزات" : "Booking notifications"}
        className="relative inline-flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-[7px] border border-revix-border bg-revix-white text-revix-dark transition-colors hover:border-revix-primary/40 hover:bg-revix-surface"
      >
        <svg
          width={16}
          height={16}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -end-1 inline-flex min-w-[16px] h-[16px] items-center justify-center rounded-full bg-revix-primary px-1 text-[10px] font-bold text-white shadow-xs">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          dir={isRtl ? "rtl" : "ltr"}
          className="absolute end-0 mt-2 w-[310px] sm:w-[340px] rounded-xl border border-revix-border bg-white shadow-xl z-50 overflow-hidden"
        >
          <div className="flex items-center justify-between border-b border-revix-border px-3.5 py-2.5">
            <span className="text-xs font-extrabold text-revix-dark">
              {isRtl ? "أحدث الحجوزات" : "Recent Bookings"}
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="cursor-pointer text-[11px] font-semibold text-revix-primary hover:underline"
              >
                {isRtl ? "تحديد الكل كمقروء" : "Mark all read"}
              </button>
            )}
          </div>

          <div className="max-h-[340px] overflow-y-auto divide-y divide-revix-border/60">
            {latest.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-revix-secondary">
                {isRtl ? "لا توجد حجوزات جديدة حالياً." : "No recent bookings yet."}
              </div>
            ) : (
              latest.map((r) => {
                const isNew = new Date(r.createdAt).getTime() > (lastSeenAt ? new Date(lastSeenAt).getTime() : 0);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      markAllRead();
                      setOpen(false);
                      onGoReservations();
                    }}
                    className={`flex w-full cursor-pointer items-start justify-between gap-2 px-3.5 py-2.5 text-start transition-colors hover:bg-revix-surface/70 ${
                      isNew ? "bg-revix-tint/60" : "bg-white"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[12px] font-bold text-revix-dark truncate">
                          {r.reservationNumber}
                        </span>
                        {isNew && (
                          <span className="inline-flex h-1.5 w-1.5 shrink-0 rounded-full bg-revix-primary" />
                        )}
                        {r.source === "website" && (
                          <span className="rounded bg-revix-surface px-1.5 py-0.5 text-[9.5px] font-bold text-revix-primary">
                            {isRtl ? "موقع" : "Web"}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[11px] text-revix-secondary truncate">
                        {r.customerName || "—"} · {r.variantTitle || "—"}
                      </div>
                    </div>
                    <div className="shrink-0 text-end">
                      <div className="text-[11px] font-bold text-revix-primary" dir="ltr">
                        {Number(r.estimatedTotal || 0).toFixed(0)} {r.currencyCode || "SAR"}
                      </div>
                      <div className="text-[10px] text-revix-secondary">
                        {String(r.pickupDate || "").slice(0, 10)}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              markAllRead();
              setOpen(false);
              onGoReservations();
            }}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 border-t border-revix-border bg-revix-surface/50 px-3 py-2 text-[11.5px] font-bold text-revix-primary hover:bg-revix-tint"
          >
            <RevixIcon name="file-text" size={13} />
            <span>{isRtl ? "عرض كل الحجوزات" : "View all reservations"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
