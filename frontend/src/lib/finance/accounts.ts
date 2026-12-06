/**
 * Starter Chart of Accounts & Banking account codes for Finance invoices & payments.
 * Designed so the upcoming Banking and Chart of Accounts modules can replace or extend these dynamically.
 */
export interface FinanceAccountOption {
  code: string;
  ar: string;
  en: string;
}

export const EXPENSE_ASSET_ACCOUNTS: FinanceAccountOption[] = [
  { code: "1510", ar: "1510 — أصول الأسطول والمركبات", en: "1510 — Fleet Vehicles (Fixed Asset)" },
  { code: "5110", ar: "5110 — مشتريات المركبات", en: "5110 — Vehicle Purchases" },
  { code: "5120", ar: "5120 — مصاريف تشغيل وصيانة الأسطول", en: "5120 — Fleet Operating & Maintenance" },
  { code: "5210", ar: "5210 — رسوم ترخيص وتأمين المركبات", en: "5210 — Licensing & Insurance Fees" },
];

export const PAYABLE_ACCOUNTS: FinanceAccountOption[] = [
  { code: "2110", ar: "2110 — حسابات الموردين (الذمم الدائنة)", en: "2110 — Accounts Payable (Vendors)" },
  { code: "2120", ar: "2120 — أوراق دفع ومستحقات تمويل", en: "2120 — Notes & Financing Payable" },
];

export const ADJUSTMENT_ACCOUNTS: FinanceAccountOption[] = [
  { code: "5290", ar: "5290 — رسوم إدارية ونقل وتسويات", en: "5290 — Admin, Freight & Adjustments" },
  { code: "4290", ar: "4290 — خصومات مكتسبة وتسويات", en: "4290 — Purchase Discounts & Rebates" },
];

export const BANK_CASH_ACCOUNTS: FinanceAccountOption[] = [
  { code: "1110", ar: "1110 — الحساب البنكي الرئيسي", en: "1110 — Main Operating Bank" },
  { code: "1112", ar: "1112 — حساب بنك فرعي / تمويل", en: "1112 — Secondary / Fleet Bank" },
  { code: "1101", ar: "1101 — الخزينة الرئيسية (نقدي)", en: "1101 — Main Cash Treasury" },
  { code: "1102", ar: "1102 — عهدة المشتريات", en: "1102 — Petty Cash / Procurement" },
];

export const PAYMENT_METHOD_OPTIONS: FinanceAccountOption[] = [
  { code: "cash", ar: "كاش", en: "Cash" },
  { code: "knet", ar: "كي نت (K-Net)", en: "K-Net" },
  { code: "link", ar: "رابط دفع", en: "Payment Link" },
  { code: "bank_transfer", ar: "تحويل بنكي", en: "Bank Transfer" },
  { code: "cheque", ar: "شيك", en: "Cheque" },
];

export function formatPaymentMethodLabel(
  method: string | null | undefined,
  isRtl: boolean,
): string {
  if (!method) return "—";
  const normalized = method === "check" ? "cheque" : method;
  const found = PAYMENT_METHOD_OPTIONS.find((m) => m.code === normalized);
  if (!found) return method;
  return isRtl ? found.ar : found.en;
}

export function getAccountsForPaymentMethod(method: string): FinanceAccountOption[] {
  if (method === "cash") {
    return BANK_CASH_ACCOUNTS.filter((a) => a.code.startsWith("110"));
  }
  return BANK_CASH_ACCOUNTS.filter((a) => a.code.startsWith("111"));
}

export function getPaymentReferenceMeta(
  method: string,
  isRtl: boolean,
): { label: string; placeholder: string } {
  switch (method) {
    case "knet":
      return {
        label: isRtl ? "رقم التفويض / المرجع (K-Net Auth / Ref)" : "Auth / Track Ref No.",
        placeholder: isRtl ? "أدخل رقم التفويض..." : "Enter auth/ref number...",
      };
    case "link":
      return {
        label: isRtl ? "رقم المعاملة / المرجع (Transaction ID)" : "Transaction / Link Ref No.",
        placeholder: isRtl ? "أدخل رقم المعاملة..." : "Enter transaction ID...",
      };
    case "bank_transfer":
      return {
        label: isRtl ? "رقم الحوالة البنكية" : "Transfer Ref No.",
        placeholder: isRtl ? "أدخل رقم الحوالة..." : "Enter transfer ref...",
      };
    case "cheque":
    case "check":
      return {
        label: isRtl ? "رقم الشيك" : "Cheque No.",
        placeholder: isRtl ? "أدخل رقم الشيك..." : "Enter cheque number...",
      };
    default:
      return {
        label: isRtl ? "رقم المرجع / الإيصال" : "Reference #",
        placeholder: isRtl ? "أدخل الرقم المرجعي..." : "Enter reference number...",
      };
  }
}

export function formatAccountLabel(
  code: string | null | undefined,
  options: FinanceAccountOption[],
  isRtl: boolean,
): string {
  if (!code) return "—";
  const found = options.find((o) => o.code === code);
  if (!found) return code;
  return isRtl ? found.ar : found.en;
}
