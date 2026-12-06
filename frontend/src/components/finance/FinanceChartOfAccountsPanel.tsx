"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import { TableEmptyRow } from "@/components/ui/EmptyState";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { RevixSelect } from "@/components/ui/RevixSelect";
import { StudioModal } from "@/components/shared/workspace";
import {
  CHART_ACCOUNT_TYPES,
  CHART_CATEGORY_META,
  getChartAccountTypeMeta,
} from "@/lib/finance/chartOfAccounts";
import {
  useCreateChartAccountMutation,
  useDeleteChartAccountMutation,
  useGetChartAccountDetailQuery,
  useListChartAccountsQuery,
  useUpdateChartAccountMutation,
  type ChartAccountCategory,
  type FinanceChartAccountDto,
} from "@/store/api/fleetApi";

interface FinanceChartOfAccountsPanelProps {
  isRtl: boolean;
}

export function FinanceChartOfAccountsPanel({ isRtl }: FinanceChartOfAccountsPanelProps) {
  const router = useRouter();
  const pathname = usePathname();
  const selectedAccountId = useMemo(() => {
    if (!pathname) return null;
    const clean = pathname.replace(/^\/(en|ar)(?=\/|$)/, "");
    const match = clean.match(/^\/workspace\/finance\/chart-of-accounts\/([^/]+)/);
    return match?.[1] ? decodeURIComponent(match[1]) : null;
  }, [pathname]);

  const { data, isLoading, isFetching, refetch } = useListChartAccountsQuery();
  const [createAccount, { isLoading: isCreating }] = useCreateChartAccountMutation();
  const [updateAccount, { isLoading: isUpdating }] = useUpdateChartAccountMutation();
  const [deleteAccount, { isLoading: isDeleting }] = useDeleteChartAccountMutation();

  const accounts = useMemo(() => data?.data ?? [], [data?.data]);

  const [search, setSearch] = useState("");
  const [txSearch, setTxSearch] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const {
    data: detailData,
    isFetching: isDetailFetching,
    refetch: refetchDetail,
  } = useGetChartAccountDetailQuery(selectedAccountId ?? "", {
    skip: !selectedAccountId,
  });
  const accountDetail = detailData?.data ?? null;

  const filteredTransactions = useMemo(() => {
    const list = accountDetail?.transactions ?? [];
    const q = txSearch.trim().toLowerCase();
    return list.filter((tx) => {
      if (!q) return true;
      return (
        tx.referenceNumber.toLowerCase().includes(q) ||
        (tx.partyName ?? "").toLowerCase().includes(q) ||
        (tx.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [accountDetail?.transactions, txSearch]);

  // Create / Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<FinanceChartAccountDto | null>(null);
  const [accountType, setAccountType] = useState("other_asset");
  const [accountName, setAccountName] = useState("");
  const [isSubAccount, setIsSubAccount] = useState(false);
  const [parentAccountId, setParentAccountId] = useState("");
  const [accountCode, setAccountCode] = useState("");
  const [description, setDescription] = useState("");
  const [isWatchlist, setIsWatchlist] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const selectedTypeMeta = useMemo(
    () => getChartAccountTypeMeta(accountType),
    [accountType],
  );

  const availableParentAccounts = useMemo(
    () =>
      accounts.filter(
        (a) =>
          a.accountCategory === selectedTypeMeta.category &&
          a.id !== editingAccount?.id &&
          a.isActive,
      ),
    [accounts, selectedTypeMeta.category, editingAccount?.id],
  );

  const filteredAccounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (!q) return true;
      const typeMeta = getChartAccountTypeMeta(acc.accountType);
      return (
        acc.accountName.toLowerCase().includes(q) ||
        (acc.accountCode ?? "").toLowerCase().includes(q) ||
        (acc.parentAccountName ?? "").toLowerCase().includes(q) ||
        typeMeta.labelEn.toLowerCase().includes(q) ||
        typeMeta.labelAr.toLowerCase().includes(q)
      );
    });
  }, [accounts, search]);

  function openCreateModal() {
    setEditingAccount(null);
    setAccountType("other_asset");
    setAccountName("");
    setIsSubAccount(false);
    setParentAccountId("");
    setAccountCode("");
    setDescription("");
    setIsWatchlist(false);
    setSubmitted(false);
    setErrorMsg(null);
    setIsModalOpen(true);
  }

  function openEditModal(acc: FinanceChartAccountDto) {
    setEditingAccount(acc);
    setAccountType(acc.accountType);
    setAccountName(acc.accountName);
    setIsSubAccount(acc.isSubAccount);
    setParentAccountId(acc.parentAccountId ?? "");
    setAccountCode(acc.accountCode ?? "");
    setDescription(acc.description ?? "");
    setIsWatchlist(acc.isWatchlist);
    setSubmitted(false);
    setErrorMsg(null);
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingAccount(null);
    setSubmitted(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setErrorMsg(null);

    if (!accountName.trim()) return;
    if (isSubAccount && !parentAccountId) return;

    const payload = {
      accountCategory: selectedTypeMeta.category,
      accountType: selectedTypeMeta.value,
      accountName: accountName.trim(),
      accountCode: accountCode.trim() || null,
      isSubAccount,
      parentAccountId: isSubAccount ? parentAccountId : null,
      description: description.trim() || null,
      isWatchlist,
    };

    try {
      if (editingAccount) {
        await updateAccount({ id: editingAccount.id, ...payload }).unwrap();
        setFeedback(
          isRtl
            ? `تم تحديث الحساب "${payload.accountName}" بنجاح.`
            : `Account "${payload.accountName}" updated.`,
        );
      } else {
        await createAccount(payload).unwrap();
        setFeedback(
          isRtl
            ? `تم إنشاء الحساب "${payload.accountName}" بنجاح.`
            : `Account "${payload.accountName}" created.`,
        );
      }
      closeModal();
    } catch {
      setErrorMsg(
        isRtl
          ? "تعذّر حفظ الحساب. يرجى المحاولة مرة أخرى."
          : "Could not save account. Please try again.",
      );
    }
  }

  async function handleToggleActive(acc: FinanceChartAccountDto) {
    setErrorMsg(null);
    try {
      await updateAccount({ id: acc.id, isActive: !acc.isActive }).unwrap();
      setFeedback(
        isRtl
          ? `تم ${acc.isActive ? "تعطيل" : "تفعيل"} الحساب "${acc.accountName}".`
          : `Account "${acc.accountName}" ${acc.isActive ? "deactivated" : "activated"}.`,
      );
    } catch {
      setErrorMsg(isRtl ? "تعذّر تحديث حالة الحساب." : "Failed to update account status.");
    }
  }

  async function handleDelete(id: string) {
    setErrorMsg(null);
    try {
      await deleteAccount(id).unwrap();
      setConfirmDeleteId(null);
      setFeedback(isRtl ? "تم حذف الحساب بنجاح." : "Account deleted.");
    } catch {
      setErrorMsg(
        isRtl
          ? "تعذّر حذف الحساب (قد يكون حساب نظام أساسي)."
          : "Could not delete account (system accounts cannot be deleted).",
      );
    }
  }

  const isSaving = isCreating || isUpdating;

  if (selectedAccountId) {
    const detailAcc = accountDetail?.account ?? accounts.find((a) => a.id === selectedAccountId) ?? null;
    const typeMeta = detailAcc ? getChartAccountTypeMeta(detailAcc.accountType) : null;
    const catMeta = detailAcc ? CHART_CATEGORY_META[detailAcc.accountCategory] : null;

    return (
      <div className="flex h-full min-h-0 flex-col gap-3 overflow-hidden" dir={isRtl ? "rtl" : "ltr"}>
        {/* Top Action Bar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-revix-border bg-white px-4 py-3 shadow-xs">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setTxSearch("");
                router.push("/workspace/finance/chart-of-accounts");
              }}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-revix-border bg-white px-3 text-xs font-semibold text-revix-dark transition-colors hover:bg-revix-surface"
            >
              <RevixIcon name={isRtl ? "arrow-right" : "arrow-left"} size={14} />
              <span>{isRtl ? "رجوع لدليل الحسابات" : "Back to Chart of Accounts"}</span>
            </button>

            {detailAcc && (
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-base font-bold text-revix-dark sm:text-lg">
                    {detailAcc.accountName}
                  </h1>
                  {detailAcc.accountCode && (
                    <span className="rounded-md border border-revix-border bg-revix-surface px-2 py-0.5 font-mono text-xs font-bold text-revix-dark">
                      {detailAcc.accountCode}
                    </span>
                  )}
                  {catMeta && typeMeta && (
                    <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${catMeta.badgeClass}`}>
                      {isRtl ? `${catMeta.ar} · ${typeMeta.labelAr}` : `${catMeta.en} · ${typeMeta.labelEn}`}
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      detailAcc.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {detailAcc.isActive ? (isRtl ? "نشط" : "Active") : isRtl ? "معطل" : "Inactive"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-revix-muted">
                  {detailAcc.description ||
                    (typeMeta ? (isRtl ? typeMeta.descAr : typeMeta.descEn) : "")}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {accountDetail && (
              <div className="flex items-center gap-1.5 rounded-lg border border-revix-border bg-revix-surface/50 px-2.5 py-1 text-xs">
                <span className="text-revix-muted">{isRtl ? "الرصيد الختامي:" : "Closing:"}</span>
                <span className="font-mono font-bold text-revix-primary" dir="ltr">
                  {accountDetail.closingBalance.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  {accountDetail.currency} ({accountDetail.balanceSide})
                </span>
              </div>
            )}
            <input
              type="text"
              value={txSearch}
              onChange={(e) => setTxSearch(e.target.value)}
              placeholder={
                isRtl ? "بحث برقم الفاتورة، المورد، الوصف..." : "Search invoice #, party, description..."
              }
              className="h-8 w-60 rounded-lg border border-revix-border bg-revix-surface/40 px-3 text-xs text-revix-dark outline-none focus:border-revix-primary focus:bg-white"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={() => void refetchDetail()}
              className="!min-h-0 h-8 px-3 text-xs"
            >
              <RevixIcon
                name="refresh-cw"
                size={13}
                className={isDetailFetching ? "animate-spin" : ""}
              />
              <span>{isRtl ? "تحديث" : "Refresh"}</span>
            </Button>
            {detailAcc && (
              <Button
                type="button"
                onClick={() => openEditModal(detailAcc)}
                className="!min-h-0 h-8 px-3.5 text-xs"
              >
                <span>{isRtl ? "تعديل الحساب" : "Edit Account"}</span>
              </Button>
            )}
          </div>
        </div>

        {feedback && <Alert variant="success" message={feedback} />}
        {errorMsg && <Alert variant="error" message={errorMsg} />}

        {/* Full-Width Transactions & Invoices Table */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-revix-border bg-white shadow-xs">

          <DataTable fitAvailableHeight className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-revix-border/80 bg-revix-surface/50 text-[10.5px] font-bold uppercase tracking-wide text-revix-muted">
                <th className="px-4 py-2.5 text-start w-28">{isRtl ? "التاريخ" : "Date"}</th>
                <th className="px-3 py-2.5 text-start w-36">{isRtl ? "نوع الحركة" : "Type"}</th>
                <th className="px-3 py-2.5 text-start w-40">{isRtl ? "رقم الفاتورة / المرجع" : "Invoice / Ref #"}</th>
                <th className="px-3 py-2.5 text-start">{isRtl ? "المورد / التفاصيل" : "Party / Details"}</th>
                <th className="px-3 py-2.5 text-end w-32">{isRtl ? "مدين (Debit)" : "Debit"}</th>
                <th className="px-4 py-2.5 text-end w-32">{isRtl ? "دائن (Credit)" : "Credit"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-revix-border/60">
              {isDetailFetching && !accountDetail ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-xs text-revix-muted">
                    {isRtl ? "جاري تحميل المعاملات والفواتير..." : "Loading transactions & invoices..."}
                  </td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <TableEmptyRow
                  colSpan={6}
                  title={isRtl ? "لا توجد فواتير أو معاملات على هذا الحساب" : "No transactions or invoices found"}
                  description={
                    isRtl
                      ? "عند تسجيل فواتير أو دفعات مرتبطة برمز هذا الحساب ستظهر هنا مباشرة."
                      : "Invoices, vendor payables, and payments linked to this account code will appear here."
                  }
                />
              ) : (
                filteredTransactions.map((tx) => {
                  const entryLabel =
                    tx.entryType === "purchase_invoice"
                      ? isRtl
                        ? "فاتورة شراء"
                        : "Purchase Invoice"
                      : tx.entryType === "invoice_payable"
                        ? isRtl
                          ? "استحقاق مورد"
                          : "Vendor Payable"
                        : tx.entryType === "invoice_adjustment"
                          ? isRtl
                            ? "تسوية فاتورة"
                            : "Adjustment"
                          : isRtl
                            ? "دفعة سداد"
                            : "Payment";
                  return (
                    <tr key={tx.id} className="hover:bg-revix-surface/35">
                      <td className="px-4 py-2.5 font-mono text-revix-secondary">{tx.date}</td>
                      <td className="px-3 py-2.5">
                        <span className="rounded bg-revix-surface px-2 py-0.5 text-[11px] font-semibold text-revix-dark">
                          {entryLabel}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 font-mono font-bold text-revix-primary">
                        {tx.referenceNumber}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-semibold text-revix-dark">{tx.partyName || "—"}</div>
                        {tx.description && (
                          <div className="line-clamp-1 text-[11px] text-revix-muted">{tx.description}</div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-end font-mono font-semibold text-revix-dark tabular-nums" dir="ltr">
                        {tx.debit > 0
                          ? `${tx.debit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${tx.currency}`
                          : "—"}
                      </td>
                      <td className="px-4 py-2.5 text-end font-mono font-semibold text-revix-dark tabular-nums" dir="ltr">
                        {tx.credit > 0
                          ? `${tx.credit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${tx.currency}`
                          : "—"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </DataTable>
        </div>

        {/* Create / Edit Account Modal (accessible from detail page too) */}
        {isModalOpen && (
          <StudioModal
            isOpen={isModalOpen}
            onClose={closeModal}
            title={
              editingAccount
                ? isRtl
                  ? "تعديل الحساب"
                  : "Edit Account"
                : isRtl
                  ? "إنشاء حساب جديد"
                  : "Create Account"
            }
            maxWidthClass="max-w-2xl"
          >
            <form noValidate onSubmit={(e) => void handleSave(e)} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-12 items-start">
                <div className="space-y-3.5 md:col-span-8">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                      {isRtl ? "نوع الحساب *" : "Account Type *"}
                    </label>
                    <RevixSelect
                      size="sm"
                      searchable
                      isRtl={isRtl}
                      value={accountType}
                      onChange={(e) => {
                        setAccountType(e.target.value);
                        setParentAccountId("");
                      }}
                      buttonClassName="h-9 rounded-lg text-xs"
                      options={CHART_ACCOUNT_TYPES.map((t) => ({
                        value: t.value,
                        label: `${isRtl ? CHART_CATEGORY_META[t.category].ar : CHART_CATEGORY_META[t.category].en} — ${isRtl ? t.labelAr : t.labelEn}`,
                      }))}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                      {isRtl ? "اسم الحساب *" : "Account Name *"}
                    </label>
                    <input
                      type="text"
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      className={`h-9 w-full rounded-lg border bg-white px-3 text-xs text-revix-dark outline-none focus:ring-1 ${
                        submitted && !accountName.trim()
                          ? "border-red-400 focus:ring-red-400"
                          : "border-revix-border focus:border-revix-primary focus:ring-revix-primary"
                      }`}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                      {isRtl ? "رمز الحساب" : "Account Code"}
                    </label>
                    <input
                      type="text"
                      value={accountCode}
                      onChange={(e) => setAccountCode(e.target.value)}
                      className="h-9 w-full rounded-lg border border-revix-border bg-white px-3 font-mono text-xs text-revix-dark outline-none focus:border-revix-primary focus:ring-1 focus:ring-revix-primary"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                      {isRtl ? "الوصف" : "Description"}
                    </label>
                    <textarea
                      rows={3}
                      maxLength={500}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full rounded-lg border border-revix-border bg-white px-3 py-2 text-xs text-revix-dark outline-none focus:border-revix-primary focus:ring-1 focus:ring-revix-primary"
                    />
                  </div>
                </div>
                <div className="rounded-xl border border-revix-primary/20 bg-revix-primary p-4 text-white shadow-xs md:col-span-4">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-white/75">
                    {isRtl
                      ? CHART_CATEGORY_META[selectedTypeMeta.category].ar
                      : CHART_CATEGORY_META[selectedTypeMeta.category].en}
                  </div>
                  <div className="mt-1 text-sm font-bold text-white">
                    {isRtl ? selectedTypeMeta.labelAr : selectedTypeMeta.labelEn}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-white/90">
                    {isRtl ? selectedTypeMeta.descAr : selectedTypeMeta.descEn}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-revix-border pt-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="h-9 cursor-pointer rounded-lg border border-revix-border bg-white px-4 text-xs font-semibold text-revix-secondary hover:bg-revix-surface"
                >
                  {isRtl ? "إلغاء" : "Cancel"}
                </button>
                <Button type="submit" disabled={isSaving} className="!min-h-0 h-9 px-5 text-xs">
                  <span>{isSaving ? (isRtl ? "جارٍ الحفظ..." : "Saving...") : isRtl ? "حفظ" : "Save"}</span>
                </Button>
              </div>
            </form>
          </StudioModal>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-hidden" dir={isRtl ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold text-revix-dark">
            {isRtl ? "دليل الحسابات" : "Chart of Accounts"}
          </h1>
          <p className="text-xs text-revix-muted">
            {isRtl
              ? "إدارة شجرة الحسابات المالية (الأصول، الالتزامات، حقوق الملكية، الإيرادات، المصروفات)"
              : "Manage active accounts across Assets, Liabilities, Equity, Income, and Expenses"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isRtl
                ? "بحث باسم الحساب، الرمز، النوع، الحساب الأب..."
                : "Search account name, code, type, parent..."
            }
            className="h-8 w-64 rounded-lg border border-revix-border bg-white px-3 text-xs text-revix-dark outline-none focus:border-revix-primary"
          />
          <Button
            type="button"
            variant="secondary"
            onClick={() => void refetch()}
            className="!min-h-0 h-8 px-3 text-xs"
          >
            <RevixIcon
              name="refresh-cw"
              size={13}
              className={isFetching ? "animate-spin" : ""}
            />
            <span>{isRtl ? "تحديث" : "Refresh"}</span>
          </Button>
          <Button
            type="button"
            onClick={openCreateModal}
            className="!min-h-0 h-8 px-3.5 text-xs"
          >
            <RevixIcon name="plus" size={13} />
            <span>{isRtl ? "حساب جديد" : "New Account"}</span>
          </Button>
        </div>
      </div>

      {feedback && <Alert variant="success" message={feedback} />}
      {errorMsg && <Alert variant="error" message={errorMsg} />}

      {/* Main Table Card */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-revix-border bg-white shadow-xs">

        <DataTable fitAvailableHeight className="w-full text-start text-xs">
          <thead>
            <tr className="border-b border-revix-border/80 bg-revix-surface/50 text-[10.5px] font-bold uppercase tracking-wide text-revix-muted">
              <th className="px-4 py-2.5 text-start">{isRtl ? "اسم الحساب" : "Account Name"}</th>
              <th className="px-3 py-2.5 text-start w-28 whitespace-nowrap">{isRtl ? "رمز الحساب" : "Code"}</th>
              <th className="px-3 py-2.5 text-start w-32 whitespace-nowrap">{isRtl ? "التصنيف" : "Category"}</th>
              <th className="px-3 py-2.5 text-start w-52 whitespace-nowrap">{isRtl ? "نوع الحساب" : "Account Type"}</th>
              <th className="px-3 py-2.5 text-start w-40 whitespace-nowrap">{isRtl ? "الحساب الأب" : "Parent"}</th>
              <th className="px-3 py-2.5 text-start w-28 whitespace-nowrap">{isRtl ? "الحالة" : "Status"}</th>
              <th className="px-4 py-2.5 text-end w-28 whitespace-nowrap">{isRtl ? "الإجراءات" : "Actions"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-revix-border/60">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-xs text-revix-muted">
                  {isRtl ? "جاري تحميل دليل الحسابات..." : "Loading chart of accounts..."}
                </td>
              </tr>
            ) : filteredAccounts.length === 0 ? (
              <TableEmptyRow
                colSpan={7}
                title={isRtl ? "لا توجد حسابات مطابقة" : "No matching accounts"}
                description={
                  isRtl
                    ? "جرّب تغيير البحث أو أضف حساباً جديداً لدليل الحسابات."
                    : "Try adjusting your filter or create a new account."
                }
              />
            ) : (
              filteredAccounts.map((acc) => {
                const typeMeta = getChartAccountTypeMeta(acc.accountType);
                const catMeta = CHART_CATEGORY_META[acc.accountCategory];
                return (
                  <tr
                    key={acc.id}
                    onClick={() => router.push(`/workspace/finance/chart-of-accounts/${encodeURIComponent(acc.id)}`)}
                    className="cursor-pointer hover:bg-revix-surface/35 transition-colors"
                  >
                    <td className="px-4 py-2.5">
                      <div className={`flex items-center gap-2 ${acc.isSubAccount ? "ps-5" : ""}`}>
                        {acc.isSystem ? (
                          <span
                            title={isRtl ? "حساب نظام أساسي" : "System account"}
                            className="shrink-0 text-revix-muted"
                          >
                            <RevixIcon name="shield" size={13} />
                          </span>
                        ) : (
                          <span className="size-1.5 shrink-0 rounded-full bg-revix-primary/60" />
                        )}
                        <span className="truncate font-semibold text-revix-dark">{acc.accountName}</span>
                        {acc.isWatchlist && (
                          <span className="shrink-0 rounded-full bg-revix-primary/10 px-2 py-0.5 text-[10px] font-bold text-revix-primary">
                            {isRtl ? "متابعة" : "Watchlist"}
                          </span>
                        )}
                      </div>
                      {acc.description && (
                        <p className={`mt-0.5 line-clamp-1 text-[11px] text-revix-muted ${acc.isSubAccount ? "ps-5" : "ps-3.5"}`}>
                          {acc.description}
                        </p>
                      )}
                    </td>

                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {acc.accountCode ? (
                        <span className="inline-flex rounded-md border border-revix-border/70 bg-revix-surface/60 px-2 py-0.5 font-mono text-[11px] font-semibold text-revix-dark">
                          {acc.accountCode}
                        </span>
                      ) : (
                        <span className="text-revix-muted">—</span>
                      )}
                    </td>

                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-semibold ${catMeta.badgeClass}`}>
                        {isRtl ? catMeta.ar : catMeta.en}
                      </span>
                    </td>

                    <td className="px-3 py-2.5 whitespace-nowrap font-medium text-revix-dark">
                      {isRtl ? typeMeta.labelAr : typeMeta.labelEn}
                    </td>

                    <td className="px-3 py-2.5 whitespace-nowrap text-revix-secondary">
                      {acc.parentAccountName || "—"}
                    </td>

                    <td className="px-3 py-2.5 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(acc)}
                        title={
                          acc.isActive
                            ? isRtl
                              ? "اضغط للتعطيل"
                              : "Click to disable"
                            : isRtl
                              ? "اضغط للتفعيل"
                              : "Click to enable"
                        }
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                          acc.isActive
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${
                            acc.isActive ? "bg-emerald-500" : "bg-slate-400"
                          }`}
                        />
                        <span>{acc.isActive ? (isRtl ? "نشط" : "Active") : isRtl ? "معطل" : "Inactive"}</span>
                      </button>
                    </td>

                    <td className="px-4 py-2.5 text-end whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(acc)}
                          className="cursor-pointer rounded-md border border-revix-border bg-white px-2.5 py-1 text-[11px] font-semibold text-revix-dark hover:bg-revix-surface"
                        >
                          {isRtl ? "تعديل" : "Edit"}
                        </button>
                        {!acc.isSystem && (
                          confirmDeleteId === acc.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => void handleDelete(acc.id)}
                                className="cursor-pointer rounded-md bg-red-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                              >
                                {isRtl ? "تأكيد" : "Yes"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="cursor-pointer rounded-md border border-revix-border bg-white px-1.5 py-1 text-[11px] text-revix-secondary"
                              >
                                {isRtl ? "لا" : "No"}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(acc.id)}
                              aria-label={isRtl ? "حذف الحساب" : "Delete account"}
                              className="cursor-pointer rounded-md p-1.5 text-revix-muted hover:bg-red-50 hover:text-red-600"
                            >
                              <RevixIcon name="trash-2" size={13} />
                            </button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </DataTable>
      </div>

      {/* Create / Edit Account Modal */}
      {isModalOpen && (
        <StudioModal
          isOpen={isModalOpen}
          onClose={closeModal}
          title={
            editingAccount
              ? isRtl
                ? "تعديل الحساب"
                : "Edit Account"
              : isRtl
                ? "إنشاء حساب جديد"
                : "Create Account"
          }
          maxWidthClass="max-w-2xl"
        >
        <form noValidate onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-12 items-start">
            <div className="space-y-3.5 md:col-span-8">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                  {isRtl ? "نوع الحساب *" : "Account Type *"}
                </label>
                <RevixSelect
                  size="sm"
                  searchable
                  isRtl={isRtl}
                  value={accountType}
                  onChange={(e) => {
                    setAccountType(e.target.value);
                    setParentAccountId("");
                  }}
                  buttonClassName="h-9 rounded-lg text-xs"
                  options={CHART_ACCOUNT_TYPES.map((t) => ({
                    value: t.value,
                    label: `${isRtl ? CHART_CATEGORY_META[t.category].ar : CHART_CATEGORY_META[t.category].en} — ${isRtl ? t.labelAr : t.labelEn}`,
                  }))}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                  {isRtl ? "اسم الحساب *" : "Account Name *"}
                </label>
                <input
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder={isRtl ? "أدخل اسم الحساب..." : "Enter account name..."}
                  className={`h-9 w-full rounded-lg border bg-white px-3 text-xs text-revix-dark outline-none focus:ring-1 ${
                    submitted && !accountName.trim()
                      ? "border-red-400 focus:ring-red-400"
                      : "border-revix-border focus:border-revix-primary focus:ring-revix-primary"
                  }`}
                />
                {submitted && !accountName.trim() && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {isRtl ? "اسم الحساب مطلوب" : "Account name is required"}
                  </p>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-revix-dark">
                <input
                  type="checkbox"
                  checked={isSubAccount}
                  onChange={(e) => {
                    setIsSubAccount(e.target.checked);
                    if (!e.target.checked) setParentAccountId("");
                  }}
                  className="size-4 rounded border-revix-border text-revix-primary accent-revix-primary"
                />
                <span>{isRtl ? "اجعل هذا حساباً فرعياً" : "Make this a sub-account"}</span>
              </label>

              {isSubAccount && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                    {isRtl ? "الحساب الأب *" : "Parent Account *"}
                  </label>
                  <RevixSelect
                    size="sm"
                    searchable
                    isRtl={isRtl}
                    value={parentAccountId}
                    onChange={(e) => setParentAccountId(e.target.value)}
                    placeholder={isRtl ? "اختر الحساب الأب..." : "Select an account..."}
                    buttonClassName="h-9 rounded-lg text-xs"
                    options={availableParentAccounts.map((p) => ({
                      value: p.id,
                      label: p.accountCode ? `${p.accountCode} — ${p.accountName}` : p.accountName,
                    }))}
                  />
                  {submitted && !parentAccountId && (
                    <p className="mt-1 text-[11px] text-red-600">
                      {isRtl ? "يرجى اختيار الحساب الأب" : "Parent account is required"}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                  {isRtl ? "رمز الحساب" : "Account Code"}
                </label>
                <input
                  type="text"
                  value={accountCode}
                  onChange={(e) => setAccountCode(e.target.value)}
                  placeholder={isRtl ? "مثال: 1520" : "e.g. 1520"}
                  className="h-9 w-full rounded-lg border border-revix-border bg-white px-3 font-mono text-xs text-revix-dark outline-none focus:border-revix-primary focus:ring-1 focus:ring-revix-primary"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-xs font-semibold text-revix-dark">
                    {isRtl ? "الوصف" : "Description"}
                  </label>
                  <span className="text-[11px] font-mono text-revix-muted">
                    {description.length} / 500
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={isRtl ? "الحد الأقصى 500 حرف" : "Max. 500 characters"}
                  className="w-full rounded-lg border border-revix-border bg-white px-3 py-2 text-xs text-revix-dark outline-none focus:border-revix-primary focus:ring-1 focus:ring-revix-primary"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-revix-dark">
                <input
                  type="checkbox"
                  checked={isWatchlist}
                  onChange={(e) => setIsWatchlist(e.target.checked)}
                  className="size-4 rounded border-revix-border text-revix-primary accent-revix-primary"
                />
                <span>
                  {isRtl
                    ? "إضافة إلى قائمة المتابعة في لوحة التحكم"
                    : "Add to the watchlist on my dashboard"}
                </span>
              </label>
            </div>

            {/* Account Type Helper Box (Revix Dark Emerald) */}
            <div className="rounded-xl border border-revix-primary/20 bg-revix-primary p-4 text-white shadow-xs md:col-span-4">
              <div className="text-[11px] font-bold uppercase tracking-wide text-white/75">
                {isRtl
                  ? CHART_CATEGORY_META[selectedTypeMeta.category].ar
                  : CHART_CATEGORY_META[selectedTypeMeta.category].en}
              </div>
              <div className="mt-1 text-sm font-bold text-white">
                {isRtl ? selectedTypeMeta.labelAr : selectedTypeMeta.labelEn}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-white/90">
                {isRtl ? selectedTypeMeta.descAr : selectedTypeMeta.descEn}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-revix-border pt-3">
            <button
              type="button"
              onClick={closeModal}
              className="h-9 cursor-pointer rounded-lg border border-revix-border bg-white px-4 text-xs font-semibold text-revix-secondary hover:bg-revix-surface"
            >
              {isRtl ? "إلغاء" : "Cancel"}
            </button>
            <Button type="submit" disabled={isSaving} className="!min-h-0 h-9 px-5 text-xs">
              {isSaving && <RevixIcon name="refresh-cw" size={13} className="animate-spin" />}
              <span>{isSaving ? (isRtl ? "جارٍ الحفظ..." : "Saving...") : isRtl ? "حفظ" : "Save"}</span>
            </Button>
          </div>
        </form>
        </StudioModal>
      )}
    </div>
  );
}
