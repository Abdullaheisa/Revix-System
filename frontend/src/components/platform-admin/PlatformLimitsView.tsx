"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Link } from "@/i18n/navigation";
import {
  useListPlatformCompaniesQuery,
  useUpsertCompanyResourceLimitsMutation,
  type PlatformCompanyDto,
} from "@/store/api/platformAdminApi";
import { StudioModal } from "@/components/shared/workspace";
import { SectionCard } from "@/components/ui/SectionCard";
import { DataTable } from "@/components/ui/DataTable";
import { TableEmptyRow } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormField";
import { Alert } from "@/components/ui/Alert";
import { getApiErrorMessage } from "@/lib/api/errors";
import { MODE_LABELS } from "./platformAdminMeta";

interface PlatformLimitsViewProps {
  isRtl: boolean;
}

function formatUsageVsLimit(used: number, limit: number | null | undefined, isRtl: boolean) {
  return `${used.toLocaleString()} / ${limit != null ? limit.toLocaleString() : isRtl ? "مفتوح" : "∞"}`;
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
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-revix-dark sm:text-xl">
          {isRtl ? "إدارة الحدود والموارد (Limits & Quotas)" : "Company Limits & Resource Quotas"}
        </h1>
        <p className="text-xs text-revix-secondary">
          {isRtl
            ? "راقب الاستهلاك الفعلي لكل شركة أم ومحلية، وحدد أو زوّد حدود الفروع والسيارات والمستخدمين والتخزين وطلبات الـ API في أي وقت."
            : "Monitor real consumption across all parent and local companies, and set or increase limits anytime (blank = Unlimited)."}
        </p>
      </div>

      {feedback && <Alert variant="success" message={feedback} />}
      {errorMsg && <Alert variant="error" message={errorMsg} />}

      <SectionCard
        title={isRtl ? "استهلاك وحدود الشركات" : "Companies Usage vs. Limits"}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isRtl ? "بحث باسم الشركة..." : "Search company..."}
              className="h-9 w-48 rounded-lg border border-revix-border bg-white px-3 text-xs outline-none focus:border-revix-primary"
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
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                    modeFilter === f.id
                      ? "border-revix-primary bg-revix-primary text-white"
                      : "border-revix-border bg-white text-revix-secondary"
                  }`}
                >
                  {isRtl ? f.ar : f.en}
                </button>
              ))}
            </div>
          </div>
        }
      >
        <DataTable className="text-xs">
          <thead>
            <tr className="border-b border-revix-border bg-revix-surface/70 text-[11px] font-semibold text-revix-secondary">
              <th className="px-3.5 py-2.5 text-start">{isRtl ? "الشركة" : "Company"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "الفروع" : "Branches"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "السيارات" : "Vehicles"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "المستخدمون" : "Users"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "التخزين (MB)" : "Storage (MB)"}</th>
              <th className="px-3 py-2.5 text-center">{isRtl ? "طلبات API" : "API Requests"}</th>
              <th className="px-3.5 py-2.5 text-end">{isRtl ? "تعديل / زيادة" : "Edit Limits"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-revix-border/60">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-xs text-revix-secondary">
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
                return (
                  <tr key={c.id} className="hover:bg-revix-surface/35">
                    <td className="px-3.5 py-3">
                      <Link
                        href={`/platform-admin/companies/${c.id}`}
                        className="font-bold text-revix-primary hover:underline"
                      >
                        {c.name}
                      </Link>
                      <div className="text-[11px] text-revix-secondary">
                        {modeMeta ? (isRtl ? modeMeta.ar : modeMeta.en) : c.operatingMode}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center font-mono text-[11px] font-semibold">
                      {formatUsageVsLimit(c.branchCount, c.limits?.maxBranches, isRtl)}
                    </td>
                    <td className="px-3 py-3 text-center font-mono text-[11px] font-semibold">
                      {formatUsageVsLimit(c.vehicleCount, c.limits?.maxVehicles, isRtl)}
                    </td>
                    <td className="px-3 py-3 text-center font-mono text-[11px] font-semibold">
                      {formatUsageVsLimit(c.memberCount, c.limits?.maxUsers, isRtl)}
                    </td>
                    <td className="px-3 py-3 text-center font-mono text-[11px] font-semibold">
                      {c.limits?.maxStorageMb != null
                        ? `${c.limits.maxStorageMb} MB`
                        : isRtl
                          ? "مفتوح"
                          : "∞"}
                    </td>
                    <td className="px-3 py-3 text-center font-mono text-[11px] font-semibold">
                      {formatUsageVsLimit(
                        c.partnerApiRequestsTotal,
                        c.limits?.maxApiRequestsMonthly,
                        isRtl,
                      )}
                    </td>
                    <td className="px-3.5 py-3 text-end">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => openEditModal(c)}
                        className="!min-h-0 h-8 px-3 py-0 text-[11px]"
                      >
                        {isRtl ? "تعديل / زيادة" : "Set / Increase"}
                      </Button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </DataTable>
      </SectionCard>

      <StudioModal
        isOpen={Boolean(editingCompany)}
        onClose={() => setEditingCompany(null)}
        maxWidthClass="max-w-lg"
        title={
          editingCompany
            ? `${isRtl ? "حدود الشركة — " : "Limits — "}${editingCompany.name}`
            : ""
        }
      >
        {editingCompany && (
          <form onSubmit={handleSave} className="space-y-4 text-xs" dir={isRtl ? "rtl" : "ltr"}>
            <p className="text-[11px] text-revix-secondary">
              {isRtl
                ? "اترك أي خانة فارغة ليبقى المورد مفتوحاً بدون حد أقصى."
                : "Leave any field blank to keep it Unlimited."}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <FormInput
                type="number"
                min={0}
                label={isRtl ? `الفروع (الحالي: ${editingCompany.branchCount})` : `Max Branches (used: ${editingCompany.branchCount})`}
                value={maxBranches}
                onChange={(e) => setMaxBranches(e.target.value)}
                placeholder={isRtl ? "غير محدود" : "Unlimited"}
                className="!h-10 font-mono"
              />
              <FormInput
                type="number"
                min={0}
                label={isRtl ? `السيارات (الحالي: ${editingCompany.vehicleCount})` : `Max Vehicles (used: ${editingCompany.vehicleCount})`}
                value={maxVehicles}
                onChange={(e) => setMaxVehicles(e.target.value)}
                placeholder={isRtl ? "غير محدود" : "Unlimited"}
                className="!h-10 font-mono"
              />
              <FormInput
                type="number"
                min={0}
                label={isRtl ? `المستخدمون (الحالي: ${editingCompany.memberCount})` : `Max Users (used: ${editingCompany.memberCount})`}
                value={maxUsers}
                onChange={(e) => setMaxUsers(e.target.value)}
                placeholder={isRtl ? "غير محدود" : "Unlimited"}
                className="!h-10 font-mono"
              />
              <FormInput
                type="number"
                min={0}
                label={isRtl ? "التخزين (MB)" : "Max Storage (MB)"}
                value={maxStorageMb}
                onChange={(e) => setMaxStorageMb(e.target.value)}
                placeholder={isRtl ? "غير محدود" : "Unlimited"}
                className="!h-10 font-mono"
              />
              <div className="col-span-2">
                <FormInput
                  type="number"
                  min={0}
                  label={isRtl ? `طلبات Partner API (الحالي: ${editingCompany.partnerApiRequestsTotal})` : `Max API Requests (used: ${editingCompany.partnerApiRequestsTotal})`}
                  value={maxApiMonthly}
                  onChange={(e) => setMaxApiMonthly(e.target.value)}
                  placeholder={isRtl ? "غير محدود" : "Unlimited"}
                  className="!h-10 font-mono"
                />
              </div>
            </div>
            <FormInput
              label={isRtl ? "ملاحظات" : "Notes"}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="!h-10"
            />
            <div className="flex justify-end gap-2">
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
