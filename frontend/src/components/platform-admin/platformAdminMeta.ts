import type {
  CompanyBillingStatus,
  PlatformInvoiceStatus,
  PlatformPaymentMethod,
} from "@/store/api/platformAdminApi";

export const BILLING_STATUS_META: Record<
  CompanyBillingStatus,
  { ar: string; en: string; cls: string }
> = {
  paid: {
    ar: "مدفوع / نشط",
    en: "Paid / Active",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  trial: {
    ar: "فترة تجربة",
    en: "Trial",
    cls: "border-sky-200 bg-sky-50 text-sky-700",
  },
  unpaid: {
    ar: "غير مدفوع",
    en: "Unpaid",
    cls: "border-amber-200 bg-amber-50 text-amber-700",
  },
  suspended: {
    ar: "موقوف",
    en: "Suspended",
    cls: "border-rose-200 bg-rose-50 text-rose-700",
  },
};

export const INVOICE_STATUS_META: Record<
  PlatformInvoiceStatus,
  { ar: string; en: string; cls: string }
> = {
  pending: {
    ar: "بانتظار الدفع",
    en: "Pending",
    cls: "border-amber-200 bg-amber-50 text-amber-700",
  },
  paid: {
    ar: "مدفوعة",
    en: "Paid",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  overdue: {
    ar: "متأخرة",
    en: "Overdue",
    cls: "border-rose-200 bg-rose-50 text-rose-700",
  },
  void: {
    ar: "ملغاة",
    en: "Void",
    cls: "border-slate-200 bg-slate-100 text-slate-600",
  },
};

export const PAYMENT_METHOD_META: Record<
  PlatformPaymentMethod,
  { ar: string; en: string }
> = {
  bank_transfer: { ar: "تحويل بنكي", en: "Bank Transfer" },
  knet: { ar: "كي نت (K-Net)", en: "K-Net" },
  instapay: { ar: "إنستاباي", en: "Instapay" },
  payment_link: { ar: "رابط دفع", en: "Payment Link" },
  cash: { ar: "كاش", en: "Cash" },
};

export const MODE_LABELS: Record<string, { ar: string; en: string }> = {
  independent: { ar: "شركة مستقلة", en: "Independent" },
  network_main: { ar: "شركة أم (شبكة)", en: "Parent Network" },
  local_partner: { ar: "شركة محلية", en: "Local Partner" },
};

export function fmtDate(val?: string | null): string {
  if (!val) return "—";
  return val.slice(0, 10);
}

export function formatStorageBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 MB";
  const mb = bytes / (1024 * 1024);
  if (mb < 0.1) return `${Math.round(bytes / 1024)} KB`;
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
  return `${mb.toFixed(2)} MB`;
}
