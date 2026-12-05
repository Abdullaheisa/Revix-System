"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Link } from "@/i18n/navigation";
import {
  useListPlatformCompaniesQuery,
  useUpsertCompanyResourceLimitsMutation,
  type PlatformCompanyDto,
} from "@/store/api/platformAdminApi";
import { StudioModal } from "@/components/shared/workspace";
import { DataTable } from "@/components/ui/DataTable";
import { TableEmptyRow } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormField";
import { Alert } from "@/components/ui/Alert";
import { getApiErrorMessage } from "@/lib/api/errors";
import { MODE_LABELS, formatStorageBytes } from "./platformAdminMeta";

interface PlatformLimitsViewProps {
  isRtl: boolean;
}

function QuotaCell({
  used,
  limit,
  usedLabel,
  limitLabel,
  isRtl,
}: {
  used: number;
  limit: number | null | undefined;
  usedLabel?: string;
  limitLabel?: string;
  isRtl: boolean;
}) {
  const hasLimit = limit != null && limit > 0;
  const pct = hasLimit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const barCls = !hasLimit
    ? "bg-emerald-500/35"
    : pct >= 95
      ? "bg-rose-500"
      : pct >= 75
        ? "bg-amber-500"
        : "bg-emerald-600";

  return (
    <div className="mx-auto max-w-[120px] space-y-1">
      <div className="font-mono text-[11px] font-bold text-slate-800" dir="ltr">
        {usedLabel ?? used.toLocaleString()}{" "}
        <span className="font-normal text-slate-400">
          / {limit != null ? (limitLabel ?? limit.toLocaleString()) : isRtl ? "مفتوح" : "∞"}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${barCls}`}
          style={{ width: hasLimit ? `${Math.max(4, pct)}%` : "100%" }}
        />
      </div>
    </div>
  );
}

export function PlatformLimitsView({ isRtl }: PlatformLimitsViewProps) {
  const { data: companiesRes, isLoading } = useListPlatformCompaniesQuery();
  const [upsertLimits, { isLoading: isSaving }] = useUpsertCompanyResourceLimitsMutation();

  const companies = useMemo(() => companiesRes?.data ?? [], [companiesRes?.data]);
  const [searchQuery, setSearchQuery] = useState("");
  const [modeFilter, setModeFilter] = useState<"all" | "top" | "local">("all");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [editingCompany, setEditingCompany] = useState<PlatformCompanyDto | null>(null);
  const [maxBranches, setMaxBranches] = useState("");
  const [maxVehicles, setMaxVehicles] = useState("");
  const [maxUsers, setMaxUsers] = useState("");
  const [maxStorageMb, setMaxStorageMb] = useState("");
  const [maxApiMonthly, setMaxApiMonthly] = useState("");
  const [notes, setNotes] = useState("");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return companies.filter((c) => {
      if (modeFilter === "top" && c.operatingMode === "local_partner") return false;
      if (modeFilter === "local" && c.operatingMode !== "local_partner") return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.ownerEmail.toLowerCase().includes(q) ||
        c.countryCode.toLowerCase().includes(q)
      );
    });
  }, [companies, modeFilter, searchQuery]);

  function openEditModal(c: PlatformCompanyDto) {
    setEditingCompany(c);
    setMaxBranches(c.limits?.maxBranches != null ? String(c.limits.maxBranches) : "");
    setMaxVehicles(c.limits?.maxVehicles != null ? String(c.limits.maxVehicles) : "");
    setMaxUsers(c.limits?.maxUsers != null ? String(c.limits.maxUsers) : "");
    setMaxStorageMb(c.limits?.maxStorageMb != null ? String(c.limits.maxStorageMb) : "");
    setMaxApiMonthly(
      c.limits?.maxApiRequestsMonthly != null ? String(c.limits.maxApiRequestsMonthly) : "",
    );
    setNotes(c.limits?.notes || "");
    setErrorMsg(null);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!editingCompany) return;
    setErrorMsg(null);
    setFeedback(null);

    const parseLimit = (raw: string): number | null => {
      const t = raw.trim();
      if (!t) return null;
      const n = Number.parseInt(t, 10);
      return Number.isFinite(n) && n >= 0 ? n : null;
    };

    try {
      await upsertLimits({
        companyId: editingCompany.id,
        maxBranches: parseLimit(maxBranches),
        maxVehicles: parseLimit(maxVehicles),
        maxUsers: parseLimit(maxUsers),
        maxStorageMb: parseLimit(maxStorageMb),
        maxApiRequestsMonthly: parseLimit(maxApiMonthly),
        notes: notes.trim() || null,
      }).unwrap();
      setFeedback(
        isRtl
          ? `تم تحديث حدود شركة ${editingCompany.name}.`
          : `Updated limits for ${editingCompany.name}.`,
      );
      setEditingCompany(null);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err) || (isRtl ? "تعذر حفظ الحدود." : "Failed."));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
          {isRtl ? "إدارة الحدود والباقات (Quotas & Limits)" : "Company Quotas & Resource Limits"}
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          {isRtl
            ? "راقب الاستهلاك الفعلي مقابل الحد الأقصى لكل شركة أم ومحلية، وعدّل أو ارفع الحدود في أي وقت (الحقل الفارغ = مفتوح بلا حد)."
            : "Compare real usage against configured quotas across parent and local companies, and adjust limits anytime."}
        </p>
      </div>

      {feedback && <Alert variant="success" message={feedback} />}
      {errorMsg && <Alert variant="error" message={errorMsg} />}

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <h2 className="text-sm font-extrabold text-slate-900">
            {isRtl ? "الاستهلاك الفعلي مقابل الحدود" : "Real Usage vs. Quotas"}
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isRtl ? "بحث باسم الشركة..." : "Search company..."}
              className="h-9 w-52 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs outline-none focus:border-revix-primary focus:bg-white"
            />
            <div className="flex gap-1">
              {(
                [
                  { id: "all", ar: "الكل", en: "All" },
                  { id: "top", ar: "أم / مستقلة", en: "Parent / Indep." },
                  { id: "local", ar: "شركات محلية", en: "Local Partners" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setModeFilter(f.id)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                    modeFilter === f.id
                      ? "border-revix-primary bg-revix-primary text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {isRtl ? f.ar : f.en}
                </button>
              ))}
            </div>
          </div>
        </div>

        <DataTable className="text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-600">
              <th className="px-4 py-3 text-start">{isRtl ? "الشركة" : "Company"}</th>
              <th className="px-3 py-3 text-center">{isRtl ? "الفروع" : "Branches"}</th>
              <th className="px-3 py-3 text-center">{isRtl ? "السيارات" : "Vehicles"}</th>
              <th className="px-3 py-3 text-center">{isRtl ? "المستخدمون" : "Users"}</th>
              <th className="px-3 py-3 text-center">{isRtl ? "التخزين الفعلي" : "Storage"}</th>
              <th className="px-3 py-3 text-center">{isRtl ? "طلبات API" : "API Calls"}</th>
              <th className="px-4 py-3 text-end">{isRtl ? "إدارة الحد" : "Configure"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-xs text-slate-500">
                  {isRtl ? "جاري التحميل..." : "Loading..."}
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <TableEmptyRow
                colSpan={7}
                title={isRtl ? "لا توجد شركات مطابقة" : "No matching companies"}
                description={isRtl ? "جرّب تغيير البحث أو الفلتر." : "Adjust search or filter."}
              />
            ) : (
              filtered.map((c) => {
                const modeMeta = MODE_LABELS[c.operatingMode];
                const usedStorageMb = Number(((c.storageTotalBytes ?? 0) / (1024 * 1024)).toFixed(2));
                return (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/platform-admin/companies/${c.id}`}
                        className="font-bold text-slate-900 hover:text-revix-primary hover:underline"
                      >
                        {c.name}
                      </Link>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {modeMeta ? (isRtl ? modeMeta.ar : modeMeta.en) : c.operatingMode}
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-center">
                      <QuotaCell
                        used={c.branchCount}
                        limit={c.limits?.maxBranches}
                        isRtl={isRtl}
                      />
                    </td>
                    <td className="px-3 py-3.5 text-center">
                      <QuotaCell
                        used={c.vehicleCount}
                        limit={c.limits?.maxVehicles}
                        isRtl={isRtl}
                      />
                    </td>
                    <td className="px-3 py-3.5 text-center">
                      <QuotaCell
                        used={c.memberCount}
                        limit={c.limits?.maxUsers}
                        isRtl={isRtl}
                      />
                    </td>
                    <td className="px-3 py-3.5 text-center">
                      <QuotaCell
                        used={usedStorageMb}
                        limit={c.limits?.maxStorageMb}
                        usedLabel={formatStorageBytes(c.storageTotalBytes)}
                        limitLabel={
                          c.limits?.maxStorageMb != null ? `${c.limits.maxStorageMb} MB` : undefined
                        }
                        isRtl={isRtl}
                      />
                    </td>
                    <td className="px-3 py-3.5 text-center">
                      <QuotaCell
                        used={c.partnerApiRequestsTotal}
                        limit={c.limits?.maxApiRequestsMonthly}
                        isRtl={isRtl}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-end">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => openEditModal(c)}
                        className="!min-h-0 h-8 px-3 py-0 text-[11px]"
                      >
                        {isRtl ? "تعديل / زيادة" : "Adjust Quota"}
                      </Button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </DataTable>
      </div>

      <StudioModal
        isOpen={Boolean(editingCompany)}
        onClose={() => setEditingCompany(null)}
        maxWidthClass="max-w-lg"
        title={
          editingCompany
            ? `${isRtl ? "تعديل حدود الشركة — " : "Adjust Limits — "}${editingCompany.name}`
            : ""
        }
      >
        {editingCompany && (
          <form onSubmit={handleSave} className="space-y-4 text-xs" dir={isRtl ? "rtl" : "ltr"}>
            <p className="text-xs text-slate-600">
              {isRtl
                ? "اترك أي خانة فارغة ليبقى المورد مفتوحاً بدون حد أقصى."
                : "Leave any field blank to keep it Unlimited."}
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormInput
                type="number"
                min={0}
                label={isRtl ? `الفروع (الحالي: ${editingCompany.branchCount})` : `Max Branches (used: ${editingCompany.branchCount})`}
                value={maxBranches}
                onChange={(e) => setMaxBranches(e.target.value)}
                placeholder={isRtl ? "غير محدود" : "Unlimited"}
                className="font-mono"
              />
              <FormInput
                type="number"
                min={0}
                label={isRtl ? `السيارات (الحالي: ${editingCompany.vehicleCount})` : `Max Vehicles (used: ${editingCompany.vehicleCount})`}
                value={maxVehicles}
                onChange={(e) => setMaxVehicles(e.target.value)}
                placeholder={isRtl ? "غير محدود" : "Unlimited"}
                className="font-mono"
              />
              <FormInput
                type="number"
                min={0}
                label={isRtl ? `المستخدمون (الحالي: ${editingCompany.memberCount})` : `Max Users (used: ${editingCompany.memberCount})`}
                value={maxUsers}
                onChange={(e) => setMaxUsers(e.target.value)}
                placeholder={isRtl ? "غير محدود" : "Unlimited"}
                className="font-mono"
              />
              <FormInput
                type="number"
                min={0}
                label={isRtl ? `التخزين MB (الحالي: ${formatStorageBytes(editingCompany.storageTotalBytes)})` : `Max Storage MB`}
                value={maxStorageMb}
                onChange={(e) => setMaxStorageMb(e.target.value)}
                placeholder={isRtl ? "غير محدود" : "Unlimited"}
                className="font-mono"
              />
              <div className="sm:col-span-2">
                <FormInput
                  type="number"
                  min={0}
                  label={isRtl ? `طلبات Partner API (الحالي: ${editingCompany.partnerApiRequestsTotal})` : `Max API Requests (used: ${editingCompany.partnerApiRequestsTotal})`}
                  value={maxApiMonthly}
                  onChange={(e) => setMaxApiMonthly(e.target.value)}
                  placeholder={isRtl ? "غير محدود" : "Unlimited"}
                  className="font-mono"
                />
              </div>
            </div>
            <FormInput
              label={isRtl ? "ملاحظات" : "Notes"}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isRtl ? "ملاحظات اختيارية..." : "Optional notes..."}
            />
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="secondary" onClick={() => setEditingCompany(null)}>
                {isRtl ? "إلغاء" : "Cancel"}
              </Button>
              <Button type="submit" isLoading={isSaving}>
                {isRtl ? "حفظ الحدود" : "Save Limits"}
              </Button>
            </div>
          </form>
        )}
      </StudioModal>
    </div>
  );
}
