"use client";

import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useListPlatformUsersQuery } from "@/store/api/platformAdminApi";
import { DetailTileGrid } from "@/components/shared/workspace";
import { SectionCard } from "@/components/ui/SectionCard";
import { DataTable } from "@/components/ui/DataTable";
import { TableEmptyRow } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { RevixIcon } from "@/components/ui/RevixIcons";
import {
  BILLING_STATUS_META,
  PAYMENT_METHOD_META,
  fmtDate,
} from "./platformAdminMeta";

interface PlatformUsersViewProps {
  isRtl: boolean;
}

export function PlatformUsersView({ isRtl }: PlatformUsersViewProps) {
  const { data, isLoading, refetch } = useListPlatformUsersQuery();
  const users = useMemo(() => data?.data ?? [], [data?.data]);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "owners" | "verified">("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter === "owners" && !u.companies.some((c) => c.isOwner)) return false;
      if (roleFilter === "verified" && !u.emailVerifiedAt) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.companies.some((c) => c.companyName.toLowerCase().includes(q))
      );
    });
  }, [users, search, roleFilter]);

  const ownersCount = useMemo(
    () => users.filter((u) => u.companies.some((c) => c.isOwner)).length,
    [users],
  );
  const verifiedCount = useMemo(
    () => users.filter((u) => Boolean(u.emailVerifiedAt)).length,
    [users],
  );
  const payingUsersCount = useMemo(
    () => users.filter((u) => u.paymentsCount > 0).length,
    [users],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-revix-dark sm:text-xl">
            {isRtl ? "المستخدمون وطرق الدفع" : "Users & Payment Methods"}
          </h1>
          <p className="text-xs text-revix-secondary">
            {isRtl
              ? "استعرض بيانات كل مستخدم، الشركات المرتبط بها، وطرق الدفع والفواتير الخاصة به."
              : "Inspect every user profile, linked companies, payment methods, and billing history."}
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={() => void refetch()}
          className="!min-h-0 h-9 px-3 text-xs"
        >
          <RevixIcon name="refresh-cw" size={14} />
          <span>{isRtl ? "تحديث" : "Refresh"}</span>
        </Button>
      </div>

      <DetailTileGrid
        columns={4}
        items={[
          {
            label: isRtl ? "إجمالي المستخدمين" : "Total Users",
            value: String(users.length),
            valueClassName: "font-mono font-bold text-revix-dark",
          },
          {
            label: isRtl ? "ملاك الشركات" : "Company Owners",
            value: String(ownersCount),
            valueClassName: "font-mono font-bold text-revix-primary",
          },
          {
            label: isRtl ? "حسابات موثقة بالبريد" : "Verified Emails",
            value: String(verifiedCount),
            valueClassName: "font-mono font-bold text-emerald-700",
          },
          {
            label: isRtl ? "مستخدمون لديهم مدفوعات" : "Users With Payments",
            value: String(payingUsersCount),
            valueClassName: "font-mono font-bold text-revix-dark",
          },
        ]}
      />

      <SectionCard
        title={isRtl ? "دليل المستخدمين" : "Users Directory"}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isRtl ? "بحث بالاسم، البريد، أو الشركة..." : "Search name, email, company..."}
              className="h-8 w-56 rounded-lg border border-revix-border bg-white px-3 text-xs text-revix-dark placeholder:text-revix-secondary/70 focus:border-revix-primary focus:outline-none"
            />
            {(
              [
                { id: "all", ar: "الكل", en: "All" },
                { id: "owners", ar: "الملاك فقط", en: "Owners" },
                { id: "verified", ar: "الموثقون", en: "Verified" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setRoleFilter(f.id)}
                className={`h-8 cursor-pointer rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  roleFilter === f.id
                    ? "border-revix-primary bg-revix-primary text-white"
                    : "border-revix-border bg-white text-revix-secondary hover:text-revix-dark"
                }`}
              >
                {isRtl ? f.ar : f.en}
              </button>
            ))}
          </div>
        }
      >
        <DataTable className="text-xs">
          <thead>
            <tr className="border-b border-revix-border bg-revix-surface/70 text-[11px] font-semibold text-revix-secondary">
              <th className="px-3.5 py-2.5 text-start">{isRtl ? "المستخدم" : "User"}</th>
              <th className="px-3 py-2.5 text-start">{isRtl ? "الشركات والدور" : "Companies & Role"}</th>
              <th className="px-3 py-2.5 text-start">{isRtl ? "طرق الدفع المستخدمة" : "Payment Methods"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "إجمالي المدفوع" : "Total Paid"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "تاريخ التسجيل" : "Joined"}</th>
              <th className="px-3.5 py-2.5 text-end">{isRtl ? "التفاصيل" : "Details"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-revix-border/60">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-xs text-revix-secondary">
                  {isRtl ? "جاري تحميل المستخدمين..." : "Loading users..."}
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <TableEmptyRow
                colSpan={6}
                title={isRtl ? "لا يوجد مستخدمون مطابقون" : "No matching users"}
                description={isRtl ? "جرب تغيير كلمات البحث أو الفلتر." : "Try adjusting your search or filter."}
              />
            ) : (
              filtered.map((u) => {
                const paidEntries = Object.entries(u.totalPaidByCurrency);
                return (
                  <tr key={u.id} className="hover:bg-revix-surface/35">
                    <td className="px-3.5 py-2.5">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/platform-admin/users/${u.id}`}
                            className="font-bold text-revix-primary hover:underline"
                          >
                            {u.fullName}
                          </Link>
                          {u.emailVerifiedAt && (
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                              {isRtl ? "موثق" : "Verified"}
                            </span>
                          )}
                          {u.isPlatformAdmin && (
                            <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
                              Owner
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[11px] text-revix-secondary" dir="ltr">
                          {u.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      {u.companies.length === 0 ? (
                        <span className="text-revix-secondary">—</span>
                      ) : (
                        <div className="flex flex-col gap-1">
                          {u.companies.map((c) => {
                            const bs = BILLING_STATUS_META[c.billingStatus];
                            return (
                              <div key={c.companyId} className="flex flex-wrap items-center gap-1.5">
                                <Link
                                  href={`/platform-admin/companies/${c.companyId}`}
                                  className="font-semibold text-revix-dark hover:text-revix-primary hover:underline"
                                >
                                  {c.companyName}
                                </Link>
                                <span className="rounded bg-revix-surface px-1.5 py-0.5 text-[10px] font-semibold text-revix-secondary">
                                  {c.isOwner ? (isRtl ? "مالك" : "Owner") : c.roleName}
                                </span>
                                <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${bs.cls}`}>
                                  {isRtl ? bs.ar : bs.en}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      {u.paymentMethodsUsed.length === 0 ? (
                        <span className="text-[11px] text-revix-secondary">
                          {isRtl ? "لا توجد مدفوعات بعد" : "No payments yet"}
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {u.paymentMethodsUsed.map((pmKey) => {
                            const pm = PAYMENT_METHOD_META[pmKey];
                            return (
                              <span
                                key={pmKey}
                                className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800"
                              >
                                {pm ? (isRtl ? pm.ar : pm.en) : pmKey}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono font-bold text-emerald-700" dir="ltr">
                      {paidEntries.length === 0
                        ? "—"
                        : paidEntries
                            .map(([curr, amt]) => `${Number(amt).toLocaleString()} ${curr}`)
                            .join(" · ")}
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono text-[11px] text-revix-secondary" dir="ltr">
                      {fmtDate(u.createdAt)}
                    </td>
                    <td className="px-3.5 py-2.5 text-end">
                      <Link
                        href={`/platform-admin/users/${u.id}`}
                        className="inline-flex h-7 items-center gap-1 rounded border border-revix-border bg-white px-2.5 text-[11px] font-bold text-revix-primary hover:bg-emerald-50/50"
                      >
                        <span>{isRtl ? "تفاصيل المستخدم" : "User Details"}</span>
                        <RevixIcon name="arrow-up-right" size={12} />
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </DataTable>
      </SectionCard>
    </div>
  );
}
