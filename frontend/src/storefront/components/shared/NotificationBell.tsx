"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { Link, useRouter } from "@storefront/i18n/navigation";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { getAdminNotifications, markAllNotificationsAsRead, markNotificationAsRead } from "@storefront/lib/api/adminApi";
import type { AdminNotification } from "@storefront/types/admin";

export function NotificationBell({ portal }: { portal: "admin" | "company" }) {
  const locale = useLocale();
  const ar = locale.startsWith("ar");
  const router = useRouter();
  const anchor = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AdminNotification[] | null>(null);
  const [error, setError] = useState(false);
  const requestNumber = useRef(0);
  const unread = items?.filter((item) => !item.isRead).length ?? 0;

  async function refresh() {
    const id = ++requestNumber.current;
    try {
      const notifications = await getAdminNotifications();
      if (id !== requestNumber.current) return;
      setItems(notifications);
      setError(false);
    } catch {
      if (id === requestNumber.current) setError(true);
    }
  }

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(refresh, 20000);
    function close(event: PointerEvent) {
      if (!anchor.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", close);
    return () => {
      requestNumber.current++;
      window.clearInterval(timer);
      document.removeEventListener("pointerdown", close);
    };
  }, []);

  async function read(item?: AdminNotification) {
    try {
      if (item) {
        if (!item.isRead) await markNotificationAsRead(item.id);
        if (item.link) {
          setOpen(false);
          router.push(item.link);
        }
      } else {
        await markAllNotificationsAsRead();
      }
      await refresh();
    } catch {
      setError(true);
    }
  }

  return (
    <div ref={anchor} className="relative" onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}>
      <button type="button" aria-expanded={open} aria-label={ar ? "الإشعارات" : "Notifications"}
        onClick={() => { if (!open) void refresh(); setOpen(!open); }}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-800">
        <RevixIcon name="bell" size={18} />
        {unread > 0 && <span className="absolute -end-1 -top-1 rounded-full bg-emerald-800 px-1.5 py-0.5 text-[10px] font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="fixed inset-x-4 top-16 z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:absolute sm:inset-x-auto sm:end-0 sm:top-full sm:mt-2 sm:w-[22rem]">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
            <h2 className="font-bold text-slate-900">{ar ? "الإشعارات" : "Notifications"}</h2>
            {unread > 0 && <button type="button" onClick={() => void read()} className="text-xs font-semibold text-emerald-800 hover:underline">{ar ? "تحديد الكل كمقروء" : "Mark all read"}</button>}
          </div>
          {error && <p role="alert" className="px-4 pt-3 text-xs text-red-700">{ar ? "تعذر تحديث الإشعارات." : "Could not update notifications."}</p>}
          <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
            {items?.length ? items.map((item) => (
              <button key={item.id} type="button" onClick={() => void read(item)}
                className={`flex w-full items-start gap-3 px-4 py-3 text-start hover:bg-slate-50 ${item.isRead ? "" : "bg-emerald-50"}`}>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                  <RevixIcon name={item.type === "SUPPLIER_SYNC" || item.type === "PARTNERSHIP" ? "building-2" : "car-front"} size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-900">{ar ? item.titleAr : item.title}</span>
                  <span className="block text-xs text-slate-600">{ar ? item.descriptionAr : item.description}</span>
                  <time dateTime={item.timestamp} className="mt-1 block text-[11px] text-slate-500">{new Date(item.timestamp).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" })}</time>
                </span>
              </button>
            )) : !error && <p className="px-4 py-8 text-center text-sm text-slate-500">{items ? (ar ? "لا توجد إشعارات" : "No notifications yet") : (ar ? "جاري التحميل…" : "Loading…")}</p>}
          </div>
          <Link href={`/${portal}/bookings`} onClick={() => setOpen(false)} className="block border-t border-slate-100 px-4 py-3 text-center text-xs font-semibold text-emerald-800">
            {ar ? "عرض الحجوزات" : "View bookings"}
          </Link>
        </div>
      )}
    </div>
  );
}
