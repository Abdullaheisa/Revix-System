"use client";

import { useMemo, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import {
  useListReservationsQuery,
  useUpdateReservationStatusMutation,
  type ReservationDto,
  type ReservationSource,
  type ReservationStatus,
} from "@/store/api/fleetApi";
import { DataTable } from "@/components/ui/DataTable";
import { TableEmptyRow } from "@/components/ui/EmptyState";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { RevixPagination } from "@/components/ui/RevixPagination";
import { SmartSearchInput } from "@/components/ui/SmartSearchInput";
import { smartMatch } from "@/lib/search/smartSearch";
import {
  parseFleetResourceRoute,
  rentalContractHref,
  rentalContractNewHref,
  reservationNewHref,
} from "@/lib/workspace/resourceRoutes";
import { CreateReservationPage } from "./CreateReservationPage";
import { ReservationDetailModal } from "./ReservationDetailModal";

interface ReservationsPanelProps {
  isRtl: boolean;
}

const STATUS_BADGE: Record<
  ReservationStatus,
  { ar: string; en: string; cls: string }
> = {
  pending: {
    ar: "معلق",
    en: "Pending",
    cls: "border-amber-200 bg-amber-50 text-amber-700",
  },
  confirmed: {
    ar: "مؤكد",
    en: "Confirmed",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  converted: {
    ar: "تم التحويل لعقد",
    en: "Converted",
    cls: "border-blue-200 bg-blue-50 text-blue-700",
  },
  cancelled: {
    ar: "ملغي",
    en: "Cancelled",
    cls: "border-red-200 bg-red-50 text-red-700",
  },
  no_show: {
    ar: "لم يحضر",
    en: "No-Show",
    cls: "border-slate-200 bg-slate-100 text-slate-700",
  },
};

const SOURCE_LABEL: Record<ReservationSource, { ar: string; en: string }> = {
  phone: { ar: "هاتف", en: "Phone" },
  walk_in: { ar: "فرع", en: "Walk-in" },
  website: { ar: "موقع", en: "Website" },
  ota_partner: { ar: "OTA", en: "OTA" },
};

export function ReservationsPanel({ isRtl }: ReservationsPanelProps) {
  const pathname = usePathname();
  const resourceRoute = parseFleetResourceRoute(pathname);
  const { data, isLoading } = useListReservationsQuery();
  const [updateStatus, { isLoading: isUpdating }] =
    useUpdateReservationStatusMutation();

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedReservation, setSelectedReservation] = useState<ReservationDto | null>(null);
  const pageSize = 15;

  const reservations = useMemo(() => data?.data ?? [], [data?.data]);

  const filtered = useMemo(() => {
    return reservations.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      return smartMatch(search, {
        id: [r.reservationNumber, r.externalBookingRef],
        name: [r.customerName, r.variantTitle, r.companyName, r.partnerName],
        phone: [r.customerPhone],
      });
    });
  }, [reservations, statusFilter, search]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  if (resourceRoute?.resource === "reservations" && resourceRoute.action === "create") {
    return <CreateReservationPage isRtl={isRtl} />;
  }

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="flex min-h-0 flex-col gap-3 pb-4 lg:h-full lg:pb-0"
    >
      {/* Header */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-revix-dark sm:text-xl">
              {isRtl ? "الحجوزات (حسب الفئة)" : "Reservations (By Variant)"}
            </h1>
            <span className="rounded-md bg-revix-surface px-2 py-0.5 font-mono text-xs font-semibold text-revix-secondary">
              {filtered.length}
            </span>
          </div>
          <p className="mt-0.5 text-xs leading-relaxed text-revix-secondary">
            {isRtl
              ? "حجز فئة سيارة (أو ما يماثلها) عبر الهاتف أو المواقع وتحويلها لعقد يوم الاستلام."
              : "Reserve vehicle variants (or similar) from phone or web channels and convert to contracts on pickup."}
          </p>
        </div>

        <Link
          href={reservationNewHref()}
          className="inline-flex h-10 w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-revix-primary px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-revix-primary-hover sm:h-9 sm:w-auto sm:rounded-lg"
        >
          <RevixIcon name="plus" size={14} />
          <span>{isRtl ? "حجز جديد" : "New Reservation"}</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="-mx-1 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          {(["all", "confirmed", "pending", "converted", "no_show", "cancelled"] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:py-1 ${
                  statusFilter === st
                    ? "border-revix-primary bg-revix-primary text-white shadow-2xs"
                    : "border-revix-border bg-white text-revix-secondary hover:bg-revix-surface"
                }`}
              >
                {st === "all"
                  ? isRtl
                    ? "الكل"
                    : "All"
                  : isRtl
                    ? STATUS_BADGE[st].ar
                    : STATUS_BADGE[st].en}
              </button>
            ),
          )}
        </div>

        <SmartSearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          isRtl={isRtl}
          placeholder={
            isRtl ? "بحث ذكي: رقم الحجز، عميل، هاتف، فئة..." : "Smart search: ref, customer, phone, variant..."
          }
          className="w-full sm:w-64"
        />
      </div>

      {/* Mobile & Tablet Card List */}
      <div className="flex flex-col gap-2.5 lg:hidden">
        {isLoading ? (
          <div className="rounded-xl border border-revix-border bg-white px-4 py-10 text-center text-xs font-medium text-revix-secondary">
            {isRtl ? "جاري التحميل..." : "Loading reservations..."}
          </div>
        ) : paginated.length === 0 ? (
          <div className="rounded-xl border border-revix-border bg-white px-4 py-10 text-center">
            <div className="text-sm font-semibold text-revix-dark">
              {isRtl ? "لا توجد حجوزات" : "No reservations found"}
            </div>
            <p className="mt-1 text-xs text-revix-secondary">
              {isRtl
                ? "أنشئ أول حجز بالفئة لتخصيص السيارة وتحويله لعقد عند حضور العميل."
                : "Create your first variant reservation to assign a plate and convert on pickup."}
            </p>
          </div>
        ) : (
          paginated.map((r) => {
            const badge = STATUS_BADGE[r.status] || STATUS_BADGE.confirmed;
            const src = SOURCE_LABEL[r.source] || SOURCE_LABEL.phone;
            return (
              <article
                key={r.id}
                className="rounded-xl border border-revix-border bg-white p-3.5 shadow-2xs"
              >
                {/* Top row: Ref # & Status */}
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedReservation(r)}
                    className="cursor-pointer truncate font-mono text-xs font-bold text-revix-primary hover:underline"
                  >
                    {r.reservationNumber}
                  </button>
                  <span
                    className={`shrink-0 inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                  >
                    {isRtl ? badge.ar : badge.en}
                  </span>
                </div>

                {/* Customer */}
                <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <div className="text-sm font-bold text-revix-dark">
                    {r.customerName}
                  </div>
                  {r.customerPhone && (
                    <div
                      dir="ltr"
                      className="inline-flex items-center gap-1 font-mono text-xs text-revix-secondary"
                    >
                      <RevixIcon name="phone" size={12} className="text-revix-muted" />
                      <span>{r.customerPhone}</span>
                    </div>
                  )}
                </div>

                {/* Requested Vehicle Variant */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-lg border border-revix-border/60 bg-revix-surface/55 px-2.5 py-2">
                  <RevixIcon name="car-front" size={14} className="shrink-0 text-revix-primary" />
                  <span className="text-xs font-semibold text-revix-dark">
                    {r.variantTitle}
                  </span>
                  {r.allowSimilar && (
                    <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                      {isRtl ? "أو ما يماثلها" : "or similar"}
                    </span>
                  )}
                </div>

                {/* Branch, Company, Dates & Source */}
                <div className="mt-2.5 space-y-2 text-xs text-revix-secondary">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <RevixIcon name="map-pin" size={13} className="shrink-0 text-revix-muted" />
                    <span className="font-medium text-revix-dark">
                      {r.branchName || "—"}
                    </span>
                    {r.companyName && (
                      <span
                        className={`inline-flex rounded-md border px-2 py-0.5 text-[10.5px] font-semibold ${
                          r.isPartnerReservation
                            ? "border-indigo-200 bg-indigo-50 text-indigo-800"
                            : "border-emerald-200 bg-emerald-50 text-emerald-800"
                        }`}
                      >
                        {r.isPartnerReservation
                          ? isRtl
                            ? `شركة محلية: ${r.companyName}`
                            : `Local: ${r.companyName}`
                          : isRtl
                            ? `الشركة الأم: ${r.companyName}`
                            : `Main: ${r.companyName}`}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <RevixIcon name="calendar" size={13} className="shrink-0 text-revix-muted" />
                      <span dir="ltr" className="font-mono text-[11.5px] font-medium text-revix-dark">
                        {r.pickupDate} → {r.returnDate}
                      </span>
                      <span className="rounded-md bg-revix-surface px-1.5 py-0.5 text-[10.5px] font-medium text-revix-secondary">
                        {r.totalDays} {isRtl ? "أيام" : "days"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      <span className="rounded-md border border-revix-border bg-revix-surface px-2 py-0.5 text-[10.5px] font-medium text-revix-dark">
                        {isRtl ? src.ar : src.en}
                      </span>
                      {r.partnerName && (
                        <span className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10.5px] font-semibold text-sky-800">
                          {r.partnerName}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-revix-border/60 pt-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedReservation(r)}
                    className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-revix-border bg-white px-3 text-xs font-semibold text-revix-dark hover:bg-revix-surface"
                  >
                    <RevixIcon name="file-text" size={13} />
                    <span>{isRtl ? "التفاصيل" : "Details"}</span>
                  </button>

                  {(r.status === "confirmed" || r.status === "pending") && (
                    <>
                      <Link
                        href={rentalContractNewHref({ reservationId: r.id })}
                        className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-revix-primary px-3 text-xs font-semibold text-white hover:bg-revix-primary-hover"
                      >
                        {isRtl ? "تحويل لعقد" : "Convert"}
                      </Link>
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => updateStatus({ id: r.id, status: "no_show" })}
                        className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-revix-border px-2.5 text-[11px] font-medium text-revix-secondary hover:bg-revix-surface"
                      >
                        {isRtl ? "لم يحضر" : "No-show"}
                      </button>
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => updateStatus({ id: r.id, status: "cancelled" })}
                        className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50/40 px-2.5 text-[11px] font-medium text-red-600 hover:bg-red-50"
                      >
                        {isRtl ? "إلغاء" : "Cancel"}
                      </button>
                    </>
                  )}

                  {r.status === "converted" && r.convertedContractId && (
                    <Link
                      href={rentalContractHref(r.convertedContractId)}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-lg border border-revix-primary/30 bg-emerald-50/40 px-3 text-xs font-semibold text-revix-primary hover:bg-emerald-50"
                    >
                      {r.convertedContractNumber || (isRtl ? "فتح العقد" : "Open Contract")}
                    </Link>
                  )}
                </div>
              </article>
            );
          })
        )}

        <div className="overflow-hidden rounded-xl border border-revix-border bg-white">
          <RevixPagination
            compact
            currentPage={page}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
            lang={isRtl ? "ar" : "en"}
            itemLabel={isRtl ? "حجز" : "reservations"}
          />
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-revix-border bg-white lg:flex">
        <DataTable fitAvailableHeight className="w-full text-start text-xs">
          <thead>
            <tr className="border-b border-revix-border bg-revix-surface/70 text-[11px] font-semibold text-revix-secondary">
              <th className="px-3.5 py-2.5 text-start whitespace-nowrap">{isRtl ? "رقم الحجز" : "Reservation #"}</th>
              <th className="px-3 py-2.5 text-start whitespace-nowrap">{isRtl ? "العميل" : "Customer"}</th>
              <th className="px-3 py-2.5 text-start whitespace-nowrap">{isRtl ? "الفئة المطلوبة" : "Variant"}</th>
              <th className="px-3 py-2.5 text-start whitespace-nowrap">{isRtl ? "الفرع" : "Branch"}</th>
              <th className="px-3 py-2.5 text-start whitespace-nowrap">{isRtl ? "الفترة" : "Dates"}</th>
              <th className="px-3 py-2.5 text-start whitespace-nowrap">{isRtl ? "المصدر" : "Source"}</th>
              <th className="px-3 py-2.5 text-start whitespace-nowrap">{isRtl ? "الحالة" : "Status"}</th>
              <th className="px-3.5 py-2.5 text-end whitespace-nowrap">{isRtl ? "إجراءات" : "Actions"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-revix-border/60">
            {isLoading ? (
              <TableEmptyRow
                colSpan={8}
                title={isRtl ? "جاري التحميل..." : "Loading reservations..."}
                description=""
              />
            ) : paginated.length === 0 ? (
              <TableEmptyRow
                colSpan={8}
                title={isRtl ? "لا توجد حجوزات" : "No reservations found"}
                description={
                  isRtl
                    ? "أنشئ أول حجز بالفئة لتخصيص السيارة وتحويله لعقد عند حضور العميل."
                    : "Create your first variant reservation to assign a plate and convert on pickup."
                }
              />
            ) : (
              paginated.map((r) => {
                const badge = STATUS_BADGE[r.status] || STATUS_BADGE.confirmed;
                const src = SOURCE_LABEL[r.source] || SOURCE_LABEL.phone;
                return (
                  <tr key={r.id} className="hover:bg-revix-surface/35">
                    <td className="px-3.5 py-2.5 font-mono font-bold text-revix-dark whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedReservation(r)}
                        className="cursor-pointer text-revix-primary hover:underline"
                      >
                        {r.reservationNumber}
                      </button>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <div className="font-semibold text-revix-dark">{r.customerName}</div>
                      <div dir="ltr" className="font-mono text-[11px] text-revix-muted">{r.customerPhone}</div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-revix-dark whitespace-nowrap">{r.variantTitle}</div>
                      {r.allowSimilar && (
                        <span className="inline-block text-[10px] text-amber-700 whitespace-nowrap">
                          {isRtl ? "أو ما يماثلها" : "or similar"}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-revix-secondary whitespace-nowrap">
                      <div>{r.branchName || "—"}</div>
                      {r.companyName && (
                        <span
                          className={`mt-1 inline-flex rounded-md border px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                            r.isPartnerReservation
                              ? "border-indigo-200 bg-indigo-50 text-indigo-800"
                              : "border-emerald-200 bg-emerald-50 text-emerald-800"
                          }`}
                        >
                          {r.isPartnerReservation
                            ? isRtl
                              ? `شركة محلية: ${r.companyName}`
                              : `Local: ${r.companyName}`
                            : isRtl
                              ? `الشركة الأم: ${r.companyName}`
                              : `Main: ${r.companyName}`}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-revix-secondary whitespace-nowrap">
                      <span dir="ltr" className="inline-block">
                        {r.pickupDate} → {r.returnDate}
                      </span>
                      <div className="text-[10px] text-revix-muted">
                        {r.totalDays} {isRtl ? "أيام" : "days"}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="rounded-md border border-revix-border bg-revix-surface px-2 py-0.5 text-[10.5px] font-medium text-revix-dark">
                          {isRtl ? src.ar : src.en}
                        </span>
                        {r.partnerName && (
                          <span className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10.5px] font-semibold text-sky-800">
                            {r.partnerName}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                      >
                        {isRtl ? badge.ar : badge.en}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedReservation(r)}
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-revix-border bg-white px-2 text-[11px] font-semibold text-revix-dark hover:bg-revix-surface"
                        >
                          <RevixIcon name="file-text" size={12} />
                          <span>{isRtl ? "التفاصيل" : "Details"}</span>
                        </button>
                        {(r.status === "confirmed" || r.status === "pending") && (
                          <>
                            <Link
                              href={rentalContractNewHref({ reservationId: r.id })}
                              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md bg-revix-primary px-2.5 text-[11px] font-semibold text-white hover:bg-revix-primary-hover"
                            >
                              {isRtl ? "تحويل لعقد" : "Convert"}
                            </Link>
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => updateStatus({ id: r.id, status: "no_show" })}
                              className="inline-flex h-8 cursor-pointer items-center rounded-md border border-revix-border px-2 text-[11px] text-revix-secondary hover:bg-revix-surface"
                            >
                              {isRtl ? "لم يحضر" : "No-show"}
                            </button>
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => updateStatus({ id: r.id, status: "cancelled" })}
                              className="inline-flex h-8 cursor-pointer items-center rounded-md border border-red-200 px-2 text-[11px] text-red-600 hover:bg-red-50"
                            >
                              {isRtl ? "إلغاء" : "Cancel"}
                            </button>
                          </>
                        )}
                        {r.status === "converted" && r.convertedContractId && (
                          <Link
                            href={rentalContractHref(r.convertedContractId)}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-revix-primary/30 bg-emerald-50/40 px-2.5 text-[11px] font-semibold text-revix-primary hover:bg-emerald-50"
                          >
                            {r.convertedContractNumber || (isRtl ? "فتح العقد" : "Open Contract")}
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </DataTable>

        <RevixPagination
          compact
          currentPage={page}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={setPage}
          lang={isRtl ? "ar" : "en"}
          itemLabel={isRtl ? "حجز" : "reservations"}
          className="shrink-0"
        />
      </div>

      <ReservationDetailModal
        reservation={selectedReservation}
        isRtl={isRtl}
        onClose={() => setSelectedReservation(null)}
      />
    </div>
  );
}
