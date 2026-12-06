"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { RevixSelect } from "@/components/ui/RevixSelect";
import { DetailTileGrid } from "@/components/shared/workspace";
import {
  useCreateBankAccountMutation,
  useDeleteBankAccountMutation,
  useGetBankingOverviewQuery,
  useListBankAccountsQuery,
  useUpdateBankAccountMutation,
  type BankAccountType,
  type FinanceBankAccountDto,
} from "@/store/api/fleetApi";

interface FinanceBankingPanelProps {
  isRtl: boolean;
  baseCurrency?: string | null;
}

const CURRENCY_OPTIONS = [
  { value: "EGP", en: "EGP — Egyptian Pound", ar: "EGP — جنيه مصري" },
  { value: "SAR", en: "SAR — Saudi Riyal", ar: "SAR — ريال سعودي" },
  { value: "KWD", en: "KWD — Kuwaiti Dinar", ar: "KWD — دينار كويتي" },
  { value: "AED", en: "AED — UAE Dirham", ar: "AED — درهم إماراتي" },
  { value: "QAR", en: "QAR — Qatari Riyal", ar: "QAR — ريال قطري" },
  { value: "BHD", en: "BHD — Bahraini Dinar", ar: "BHD — دينار بحريني" },
  { value: "OMR", en: "OMR — Omani Rial", ar: "OMR — ريال عماني" },
  { value: "USD", en: "USD — US Dollar", ar: "USD — دولار أمريكي" },
  { value: "EUR", en: "EUR — Euro", ar: "EUR — يورو" },
  { value: "GBP", en: "GBP — British Pound", ar: "GBP — جنيه إسترليني" },
];

function BankLandmarkIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="22" x2="21" y2="22" />
      <line x1="6" y1="18" x2="6" y2="11" />
      <line x1="10" y1="18" x2="10" y2="11" />
      <line x1="14" y1="18" x2="14" y2="11" />
      <line x1="18" y1="18" x2="18" y2="11" />
      <polygon points="12 2 20 7 4 7" />
    </svg>
  );
}

function CreditCardSvgIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  );
}

export function FinanceBankingPanel({ isRtl, baseCurrency }: FinanceBankingPanelProps) {
  const defaultCurrency = (baseCurrency || "EGP").toUpperCase();
  const { data, isLoading, isFetching, refetch } = useListBankAccountsQuery();
  const [createAccount, { isLoading: isCreating }] = useCreateBankAccountMutation();
  const [updateAccount, { isLoading: isUpdating }] = useUpdateBankAccountMutation();
  const [deleteAccount, { isLoading: isDeleting }] = useDeleteBankAccountMutation();

  const accounts = useMemo(() => data?.data ?? [], [data?.data]);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | BankAccountType>("all");
  const [overviewAccountId, setOverviewAccountId] = useState<string>("all");
  const [overviewDays, setOverviewDays] = useState<number>(30);
  const [showChart, setShowChart] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: overviewData, refetch: refetchOverview } = useGetBankingOverviewQuery({
    days: overviewDays,
    accountId: overviewAccountId,
  });
  const overview = overviewData?.data;
  const overviewCurrency = overview?.currency || defaultCurrency;
  const chartSeries = useMemo(
    () =>
      (overview?.series ?? []).map((p) => {
        const dt = new Date(`${p.date}T00:00:00Z`);
        return {
          ...p,
          label: dt.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            timeZone: "UTC",
          }),
        };
      }),
    [overview?.series],
  );

  // Add / Edit form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<FinanceBankAccountDto | null>(null);
  const [accountType, setAccountType] = useState<BankAccountType>("bank");
  const [accountName, setAccountName] = useState("");
  const [accountCode, setAccountCode] = useState("");
  const [currency, setCurrency] = useState(defaultCurrency);
  const [accountNumber, setAccountNumber] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankIdentifierCode, setBankIdentifierCode] = useState("");
  const [description, setDescription] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isSaving = isCreating || isUpdating;

  const filteredAccounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (typeFilter !== "all" && acc.accountType !== typeFilter) return false;
      if (!q) return true;
      return (
        acc.accountName.toLowerCase().includes(q) ||
        (acc.bankName ?? "").toLowerCase().includes(q) ||
        (acc.accountCode ?? "").toLowerCase().includes(q) ||
        (acc.accountNumber ?? "").toLowerCase().includes(q) ||
        acc.currency.toLowerCase().includes(q)
      );
    });
  }, [accounts, search, typeFilter]);

  const stats = useMemo(() => {
    const bankCount = accounts.filter((a) => a.accountType === "bank").length;
    const cardCount = accounts.filter((a) => a.accountType === "credit_card").length;
    const primary = accounts.find((a) => a.isPrimary) ?? null;
    return {
      total: accounts.length,
      bankCount,
      cardCount,
      primary,
    };
  }, [accounts]);

  function openCreateForm() {
    setEditingAccount(null);
    setAccountType("bank");
    setAccountName("");
    setAccountCode("");
    setCurrency(defaultCurrency);
    setAccountNumber("");
    setBankName("");
    setBankIdentifierCode("");
    setDescription("");
    setIsPrimary(accounts.length === 0);
    setSubmitted(false);
    setErrorMsg(null);
    setIsFormOpen(true);
  }

  function openEditForm(acc: FinanceBankAccountDto) {
    setEditingAccount(acc);
    setAccountType(acc.accountType);
    setAccountName(acc.accountName);
    setAccountCode(acc.accountCode ?? "");
    setCurrency(acc.currency);
    setAccountNumber(acc.accountNumber ?? "");
    setBankName(acc.bankName ?? "");
    setBankIdentifierCode(acc.bankIdentifierCode ?? "");
    setDescription(acc.description ?? "");
    setIsPrimary(acc.isPrimary);
    setSubmitted(false);
    setErrorMsg(null);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingAccount(null);
    setSubmitted(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setErrorMsg(null);

    if (!accountName.trim() || !currency.trim()) {
      return;
    }

    const payload = {
      accountType,
      accountName: accountName.trim(),
      accountCode: accountCode.trim() || null,
      currency: currency.trim().toUpperCase(),
      accountNumber: accountType === "bank" ? (accountNumber.trim() || null) : null,
      bankName: bankName.trim() || null,
      bankIdentifierCode: accountType === "bank" ? (bankIdentifierCode.trim() || null) : null,
      description: description.trim() || null,
      isPrimary: accountType === "bank" ? isPrimary : false,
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
            ? `تمت إضافة الحساب "${payload.accountName}" بنجاح.`
            : `Account "${payload.accountName}" added.`,
        );
      }
      closeForm();
    } catch {
      setErrorMsg(
        isRtl
          ? "تعذّر حفظ بيانات الحساب. يرجى المحاولة مرة أخرى."
          : "Could not save account details. Please try again.",
      );
    }
  }

  async function handleSetPrimary(acc: FinanceBankAccountDto) {
    setErrorMsg(null);
    setFeedback(null);
    try {
      await updateAccount({ id: acc.id, isPrimary: true }).unwrap();
      setFeedback(
        isRtl
          ? `تم تعيين "${acc.accountName}" كحساب رئيسي.`
          : `"${acc.accountName}" set as primary account.`,
      );
    } catch {
      setErrorMsg(isRtl ? "تعذّر تحديث الحساب الرئيسي." : "Failed to update primary account.");
    }
  }

  async function handleDelete(id: string) {
    setErrorMsg(null);
    setFeedback(null);
    try {
      await deleteAccount(id).unwrap();
      setConfirmDeleteId(null);
      setFeedback(isRtl ? "تم حذف الحساب بنجاح." : "Account deleted.");
    } catch {
      setErrorMsg(isRtl ? "تعذّر حذف الحساب." : "Failed to delete account.");
    }
  }

  if (isFormOpen) {
    return (
      <form
        noValidate
        onSubmit={(e) => void handleSave(e)}
        className="flex h-full min-h-0 flex-col gap-4 overflow-hidden"
        dir={isRtl ? "rtl" : "ltr"}
      >
        {/* Top Bar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-revix-border bg-white px-5 py-3.5 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={closeForm}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-revix-border bg-white px-3 text-xs font-semibold text-revix-dark transition-colors hover:bg-revix-surface"
            >
              <RevixIcon name={isRtl ? "arrow-right" : "arrow-left"} size={14} />
              <span>{isRtl ? "رجوع" : "Back"}</span>
            </button>
            <div>
              <h1 className="text-base font-bold tracking-tight text-revix-dark sm:text-lg leading-tight">
                {editingAccount
                  ? isRtl
                    ? "تعديل الحساب المصرفي"
                    : "Edit Bank or Credit Card"
                  : isRtl
                    ? "أضف حسابًا بنكيًا أو بطاقة ائتمان"
                    : "Add Bank or Credit Card"}
              </h1>
              <p className="text-[11px] text-revix-muted">
                {isRtl
                  ? "أدخل بيانات الحساب المصرفي أو بطاقة الائتمان الخاصة بالشركة"
                  : "Configure bank or credit card account details for company finance"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={closeForm}
              className="h-9 cursor-pointer rounded-lg border border-revix-border bg-white px-4 text-xs font-semibold text-revix-secondary transition-colors hover:bg-revix-surface"
            >
              {isRtl ? "إلغاء" : "Cancel"}
            </button>
            <Button type="submit" disabled={isSaving} className="!min-h-0 h-9 px-5 text-xs">
              {isSaving && <RevixIcon name="refresh-cw" size={13} className="animate-spin" />}
              <span>{isSaving ? (isRtl ? "جارٍ الحفظ..." : "Saving...") : isRtl ? "حفظ" : "Save"}</span>
            </Button>
          </div>
        </div>

        {errorMsg && <Alert variant="error" message={errorMsg} />}

        {/* Scrollable Form Body */}
        <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
          <div className="space-y-3.5 rounded-xl border border-revix-border bg-white p-5 shadow-xs">
              <div>
                <label className="mb-2.5 block text-xs font-bold text-revix-dark">
                  {isRtl ? "حدد نوع الحساب *" : "Select Account Type *"}
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setAccountType("bank")}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-start transition-all ${
                      accountType === "bank"
                        ? "border-revix-primary bg-revix-primary/5 ring-1 ring-revix-primary/25"
                        : "border-revix-border bg-white hover:bg-revix-surface/50"
                    }`}
                  >
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-lg ${
                        accountType === "bank"
                          ? "bg-revix-primary text-white"
                          : "bg-revix-surface text-revix-secondary"
                      }`}
                    >
                      <BankLandmarkIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-revix-dark">
                        {isRtl ? "بنك" : "Bank"}
                      </div>
                      <div className="text-[11px] text-revix-muted">
                        {isRtl ? "حساب بنكي جاري أو توفير" : "Checking, savings, or operating bank"}
                      </div>
                    </div>
                    <span
                      className={`grid size-4 shrink-0 place-items-center rounded-full border ${
                        accountType === "bank"
                          ? "border-revix-primary bg-revix-primary text-white"
                          : "border-revix-border bg-white"
                      }`}
                    >
                      {accountType === "bank" && <span className="size-1.5 rounded-full bg-white" />}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAccountType("credit_card");
                      setIsPrimary(false);
                    }}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-start transition-all ${
                      accountType === "credit_card"
                        ? "border-revix-primary bg-revix-primary/5 ring-1 ring-revix-primary/25"
                        : "border-revix-border bg-white hover:bg-revix-surface/50"
                    }`}
                  >
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-lg ${
                        accountType === "credit_card"
                          ? "bg-revix-primary text-white"
                          : "bg-revix-surface text-revix-secondary"
                      }`}
                    >
                      <CreditCardSvgIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-revix-dark">
                        {isRtl ? "بطاقة ائتمان" : "Credit Card"}
                      </div>
                      <div className="text-[11px] text-revix-muted">
                        {isRtl ? "بطاقة ائتمان للشركة أو المصروفات" : "Corporate or expense credit card"}
                      </div>
                    </div>
                    <span
                      className={`grid size-4 shrink-0 place-items-center rounded-full border ${
                        accountType === "credit_card"
                          ? "border-revix-primary bg-revix-primary text-white"
                          : "border-revix-border bg-white"
                      }`}
                    >
                      {accountType === "credit_card" && <span className="size-1.5 rounded-full bg-white" />}
                    </span>
                  </button>
                </div>
              </div>

              <div className="border-t border-revix-border/70 pt-3.5">
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                      {isRtl ? "اسم الحساب *" : "Account Name *"}
                    </label>
                    <input
                      type="text"
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      placeholder={isRtl ? "مثال: البنك الأهلي - الحساب الرئيسي" : "e.g. Main Operating Bank"}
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

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                      {isRtl ? "رمز الحساب" : "Account Code"}
                    </label>
                    <input
                      type="text"
                      value={accountCode}
                      onChange={(e) => setAccountCode(e.target.value)}
                      placeholder={isRtl ? "مثال: 1110" : "e.g. 1110"}
                      className="h-9 w-full rounded-lg border border-revix-border bg-white px-3 font-mono text-xs text-revix-dark outline-none focus:border-revix-primary focus:ring-1 focus:ring-revix-primary"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                      {isRtl ? "العملة *" : "Currency *"}
                    </label>
                    <RevixSelect
                      size="sm"
                      isRtl={isRtl}
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      buttonClassName="h-9 rounded-lg text-xs"
                      options={CURRENCY_OPTIONS.map((c) => ({
                        value: c.value,
                        label: isRtl ? c.ar : c.en,
                      }))}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                      {isRtl ? "اسم البنك" : "Bank Name"}
                    </label>
                    <input
                      type="text"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder={isRtl ? "مثال: البنك الأهلي المصري / مصرف الراجحي" : "e.g. CIB / Al Rajhi Bank"}
                      className="h-9 w-full rounded-lg border border-revix-border bg-white px-3 text-xs text-revix-dark outline-none focus:border-revix-primary focus:ring-1 focus:ring-revix-primary"
                    />
                  </div>

                  {accountType === "bank" && (
                    <>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                          {isRtl ? "رقم الحساب" : "Account Number"}
                        </label>
                        <input
                          type="text"
                          dir={accountNumber ? "ltr" : isRtl ? "rtl" : "ltr"}
                          value={accountNumber}
                          onChange={(e) => setAccountNumber(e.target.value)}
                          placeholder={isRtl ? "أدخل رقم الحساب البنكي" : "Enter bank account number"}
                          className="h-9 w-full rounded-lg border border-revix-border bg-white px-3 font-mono text-xs text-revix-dark outline-none focus:border-revix-primary focus:ring-1 focus:ring-revix-primary"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                          {isRtl ? "رمز تعريف البنك (SWIFT / IBAN)" : "Bank Identifier Code"}
                        </label>
                        <input
                          type="text"
                          dir={bankIdentifierCode ? "ltr" : isRtl ? "rtl" : "ltr"}
                          value={bankIdentifierCode}
                          onChange={(e) => setBankIdentifierCode(e.target.value.toUpperCase())}
                          placeholder={isRtl ? "مثال: NBEGEGCX أو IBAN" : "e.g. SWIFT / IBAN / Routing"}
                          className="h-9 w-full rounded-lg border border-revix-border bg-white px-3 font-mono text-xs uppercase text-revix-dark outline-none focus:border-revix-primary focus:ring-1 focus:ring-revix-primary"
                        />
                      </div>
                    </>
                  )}
                </div>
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
                  rows={2}
                  maxLength={500}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={isRtl ? "الحد الأقصى 500 حرف" : "Max. 500 characters"}
                  className="w-full rounded-lg border border-revix-border bg-white px-3 py-2 text-xs text-revix-dark outline-none focus:border-revix-primary focus:ring-1 focus:ring-revix-primary"
                />
              </div>

              {accountType === "bank" && (
                <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-revix-border/80 bg-revix-surface/40 px-3.5 py-2 text-xs font-semibold text-revix-dark">
                  <input
                    type="checkbox"
                    checked={isPrimary}
                    onChange={(e) => setIsPrimary(e.target.checked)}
                    className="size-4 rounded border-revix-border text-revix-primary accent-revix-primary"
                  />
                  <span>{isRtl ? "حدد هذا كحساب رئيسي" : "Make this primary"}</span>
                </label>
              )}
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-hidden" dir={isRtl ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold text-revix-dark">
            {isRtl ? "الخدمات المصرفية" : "Banking"}
          </h1>
          <p className="text-xs text-revix-muted">
            {isRtl
              ? "إدارة الحسابات البنكية وبطاقات الائتمان والحساب الرئيسي"
              : "Manage bank accounts, credit cards, and primary operating account"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setShowChart((prev) => !prev)}
            className={`!min-h-0 h-8 px-3 text-xs ${
              showChart ? "border-revix-primary/40 bg-revix-primary/5 text-revix-primary" : ""
            }`}
          >
            <RevixIcon name="trending-up" size={13} />
            <span>
              {showChart
                ? isRtl
                  ? "إخفاء الرسم البياني"
                  : "Hide Overview"
                : isRtl
                  ? "الرسم البياني للأرصدة"
                  : "Balance Overview"}
            </span>
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              void refetch();
              void refetchOverview();
            }}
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
            onClick={openCreateForm}
            className="!min-h-0 h-8 px-3.5 text-xs"
          >
            <RevixIcon name="plus" size={13} />
            <span>
              {isRtl ? "إضافة حساب بنكي أو بطاقة" : "Add Bank or Credit Card"}
            </span>
          </Button>
        </div>
      </div>

      {feedback && <Alert variant="success" message={feedback} />}
      {errorMsg && <Alert variant="error" message={errorMsg} />}

      <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
        <div className="space-y-4 pb-6">
          {/* Banking Overview Chart & Balances Card (Shown on demand) */}
          {showChart && (
          <div className="rounded-xl border border-revix-border bg-white shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-revix-border/70 px-5 py-3">
              <div className="w-56">
                <RevixSelect
                  size="sm"
                  isRtl={isRtl}
                  value={overviewAccountId}
                  onChange={(e) => setOverviewAccountId(e.target.value)}
                  buttonClassName="h-8 rounded-lg text-xs font-semibold"
                  options={[
                    { value: "all", label: isRtl ? "جميع الحسابات" : "All Accounts" },
                    ...accounts.map((a) => ({
                      value: a.id,
                      label: `${a.accountName} (${a.currency})`,
                    })),
                  ]}
                />
              </div>

              <div className="w-40">
                <RevixSelect
                  size="sm"
                  isRtl={isRtl}
                  value={String(overviewDays)}
                  onChange={(e) => setOverviewDays(Number(e.target.value))}
                  buttonClassName="h-8 rounded-lg text-xs font-semibold"
                  options={[
                    { value: "7", label: isRtl ? "آخر 7 أيام" : "Last 7 days" },
                    { value: "30", label: isRtl ? "آخر 30 يوماً" : "Last 30 days" },
                    { value: "90", label: isRtl ? "آخر 90 يوماً" : "Last 90 days" },
                  ]}
                />
              </div>
            </div>

            <div className="px-5 py-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-6">
                  {/* Cash In Hand */}
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600">
                      <RevixIcon name="wallet" size={18} />
                    </span>
                    <div>
                      <div className="text-[11px] font-medium text-revix-muted">
                        {isRtl ? "نقداً في متناول اليد" : "Cash In Hand"}
                      </div>
                      <div className="font-mono text-sm font-bold text-revix-dark tabular-nums" dir="ltr">
                        {(overview?.cashInHand ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {overviewCurrency}
                      </div>
                    </div>
                  </div>

                  {/* Bank Balance */}
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-revix-primary/10 text-revix-primary">
                      <BankLandmarkIcon className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-[11px] font-medium text-revix-muted">
                        {isRtl ? "رصيد البنك" : "Bank Balance"}
                      </div>
                      <div className="font-mono text-sm font-bold text-revix-primary tabular-nums" dir="ltr">
                        {(overview?.bankBalance ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {overviewCurrency}
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowChart(false)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-revix-secondary transition-colors hover:bg-revix-surface hover:text-revix-dark"
                >
                  <RevixIcon name="x" size={14} />
                  <span>{isRtl ? "إخفاء" : "Hide"}</span>
                </button>
              </div>

              <div className="w-full pt-1" dir="ltr">
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={chartSeries}
                        margin={{ top: 10, right: 16, left: 4, bottom: 4 }}
                      >
                        <defs>
                          <linearGradient id="revixBankGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0F5132" stopOpacity={0.22} />
                            <stop offset="95%" stopColor="#0F5132" stopOpacity={0.0} />
                          </linearGradient>
                          <linearGradient id="revixCashGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#64748B" stopOpacity={0.14} />
                            <stop offset="95%" stopColor="#64748B" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis
                          dataKey="label"
                          tick={{ fontSize: 11, fill: "#64748B" }}
                          axisLine={{ stroke: "#E2E8F0" }}
                          tickLine={false}
                          minTickGap={28}
                        />
                        <YAxis
                          tick={{ fontSize: 11, fill: "#64748B" }}
                          axisLine={false}
                          tickLine={false}
                          width={52}
                          tickFormatter={(val: number) =>
                            Math.abs(val) >= 1000
                              ? `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}K`
                              : String(Math.round(val))
                          }
                        />
                        <Tooltip
                          contentStyle={{
                            borderRadius: "10px",
                            border: "1px solid #E2E8F0",
                            boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                            fontSize: "12px",
                          }}
                          formatter={(value, name) => [
                            `${Number(value ?? 0).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })} ${overviewCurrency}`,
                            String(name),
                          ]}
                        />
                        <Legend
                          verticalAlign="bottom"
                          height={28}
                          iconType="square"
                          wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                        />
                        <Area
                          type="monotone"
                          dataKey="cashInHand"
                          name={isRtl ? "نقداً في متناول اليد" : "Cash In Hand"}
                          stroke="#64748B"
                          strokeWidth={2}
                          fill="url(#revixCashGradient)"
                          activeDot={{ r: 4 }}
                        />
                        <Area
                          type="monotone"
                          dataKey="bankBalance"
                          name={isRtl ? "رصيد البنك" : "Bank Balance"}
                          stroke="#0F5132"
                          strokeWidth={2.2}
                          fill="url(#revixBankGradient)"
                          activeDot={{ r: 5 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
            </div>
          </div>
          )}

          {/* KPI Tiles */}
          <div>
            <DetailTileGrid
          columns={4}
          items={[
            {
              label: isRtl ? "إجمالي الحسابات" : "Total Accounts",
              value: stats.total,
              valueClassName: "font-mono text-base font-bold text-revix-dark",
            },
            {
              label: isRtl ? "الحسابات البنكية" : "Bank Accounts",
              value: stats.bankCount,
              valueClassName: "font-mono text-base font-bold text-revix-primary",
            },
            {
              label: isRtl ? "بطاقات الائتمان" : "Credit Cards",
              value: stats.cardCount,
              valueClassName: "font-mono text-base font-bold text-revix-dark",
            },
            {
              label: isRtl ? "الحساب الرئيسي" : "Primary Account",
              value: stats.primary ? (
                <span className="truncate text-xs font-bold text-revix-primary">
                  {stats.primary.accountName} ({stats.primary.currency})
                </span>
              ) : (
                "—"
              ),
              valueClassName: "text-sm font-bold text-revix-dark",
            },
          ]}
            />
          </div>

          {/* Main Content Card */}
          <div className="flex flex-col overflow-hidden rounded-xl border border-revix-border bg-white shadow-xs">
        {/* Toolbar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-revix-border px-4 py-2.5">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isRtl
                ? "بحث باسم الحساب، البنك، رقم الحساب، العملة..."
                : "Search account name, bank, code, currency..."
            }
            className="h-8 w-64 rounded-lg border border-revix-border bg-revix-surface/40 px-3 text-xs text-revix-dark outline-none focus:border-revix-primary focus:bg-white"
          />

          <div className="flex items-center gap-1 rounded-lg border border-revix-border bg-revix-surface/50 p-0.5">
            {(
              [
                { id: "all", en: "All", ar: "الكل" },
                { id: "bank", en: "Banks", ar: "الحسابات البنكية" },
                { id: "credit_card", en: "Credit Cards", ar: "بطاقات الائتمان" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  typeFilter === tab.id
                    ? "bg-white text-revix-primary shadow-xs"
                    : "text-revix-secondary hover:text-revix-dark"
                }`}
              >
                {isRtl ? tab.ar : tab.en}
              </button>
            ))}
          </div>
        </div>

            {/* Accounts List / Grid */}
            <div className="p-4">
          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-44 animate-pulse rounded-xl border border-revix-border bg-revix-surface/40" />
              ))}
            </div>
          ) : filteredAccounts.length === 0 ? (
            <div className="flex h-full items-center justify-center py-8">
              <EmptyState
                title={isRtl ? "لا توجد حسابات مصرفية بعد" : "No bank or credit card accounts yet"}
                description={
                  isRtl
                    ? "أضف حسابك البنكي الرئيسي أو بطاقة الائتمان لبدء ربط العمليات المالية."
                    : "Add your primary bank account or corporate credit card to manage company banking."
                }
                actionLabel={isRtl ? "إضافة حساب بنكي أو بطاقة" : "Add Bank or Credit Card"}
                onAction={openCreateForm}
              />
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredAccounts.map((acc) => {
                const isBank = acc.accountType === "bank";
                return (
                  <div
                    key={acc.id}
                    className={`flex flex-col justify-between rounded-xl border bg-white p-4 shadow-xs transition-shadow hover:shadow-sm ${
                      acc.isPrimary
                        ? "border-revix-primary/45 ring-1 ring-revix-primary/15"
                        : "border-revix-border"
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className={`grid size-9 shrink-0 place-items-center rounded-lg ${
                              isBank
                                ? "bg-revix-primary/10 text-revix-primary"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {isBank ? (
                              <BankLandmarkIcon className="h-4 w-4" />
                            ) : (
                              <CreditCardSvgIcon className="h-4 w-4" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h3 className="truncate text-sm font-bold text-revix-dark">
                                {acc.accountName}
                              </h3>
                              {acc.isPrimary && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-revix-primary/10 px-2 py-0.5 text-[10px] font-bold text-revix-primary">
                                  <RevixIcon name="check-circle-2" size={10} />
                                  <span>{isRtl ? "رئيسي" : "Primary"}</span>
                                </span>
                              )}
                            </div>
                            <p className="truncate text-xs text-revix-secondary">
                              {acc.bankName || (isBank ? (isRtl ? "حساب بنكي" : "Bank Account") : (isRtl ? "بطاقة ائتمان" : "Credit Card"))}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-md border border-revix-border bg-revix-surface px-2 py-0.5 font-mono text-[11px] font-bold text-revix-dark">
                          {acc.currency}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 rounded-lg border border-revix-border/70 bg-revix-surface/40 p-2.5 text-[11px]">
                        <div>
                          <div className="text-revix-muted">{isRtl ? "رمز الحساب" : "Code"}</div>
                          <div className="font-mono font-semibold text-revix-dark">
                            {acc.accountCode || "—"}
                          </div>
                        </div>
                        <div>
                          <div className="text-revix-muted">{isRtl ? "العملة" : "Currency"}</div>
                          <div className="font-mono font-semibold text-revix-dark">
                            {acc.currency}
                          </div>
                        </div>
                        {isBank && (
                          <>
                            <div>
                              <div className="text-revix-muted">{isRtl ? "رقم الحساب" : "Account #"}</div>
                              <div className="truncate font-mono font-semibold text-revix-dark" dir="ltr">
                                {acc.accountNumber || "—"}
                              </div>
                            </div>
                            <div>
                              <div className="text-revix-muted">{isRtl ? "رمز التعريف" : "Bank ID"}</div>
                              <div className="truncate font-mono font-semibold text-revix-dark" dir="ltr">
                                {acc.bankIdentifierCode || "—"}
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      {acc.description && (
                        <p className="line-clamp-2 text-xs text-revix-secondary">
                          {acc.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-revix-border/70 pt-3">
                      {isBank && !acc.isPrimary ? (
                        <button
                          type="button"
                          onClick={() => void handleSetPrimary(acc)}
                          className="cursor-pointer text-[11px] font-semibold text-revix-primary hover:underline"
                        >
                          {isRtl ? "تعيين كحساب رئيسي" : "Set as Primary"}
                        </button>
                      ) : (
                        <span className="text-[11px] text-revix-muted">
                          {isBank ? (isRtl ? "بنك" : "Bank") : (isRtl ? "بطاقة ائتمان" : "Credit Card")}
                        </span>
                      )}

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditForm(acc)}
                          className="cursor-pointer rounded-md border border-revix-border bg-white px-2.5 py-1 text-[11px] font-semibold text-revix-dark hover:bg-revix-surface"
                        >
                          {isRtl ? "تعديل" : "Edit"}
                        </button>

                        {confirmDeleteId === acc.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => void handleDelete(acc.id)}
                              className="cursor-pointer rounded-md bg-red-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                            >
                              {isRtl ? "تأكيد" : "Confirm"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="cursor-pointer rounded-md border border-revix-border bg-white px-2 py-1 text-[11px] font-semibold text-revix-secondary hover:bg-revix-surface"
                            >
                              {isRtl ? "إلغاء" : "No"}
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
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
            )}
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
