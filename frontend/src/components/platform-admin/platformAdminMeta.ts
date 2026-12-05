import type {
  CompanyBillingStatus,
  PlatformInvoiceStatus,
  PlatformPaymentMethod,
  PlatformServerTelemetryDto,
} from "@/store/api/platformAdminApi";

export const BILLING_STATUS_META: Record<
  CompanyBillingStatus,
  { ar: string; en: string; cls: string; dotCls: string }
> = {
  paid: {
    ar: "مدفوع / نشط",
    en: "Paid / Active",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-800",
    dotCls: "bg-emerald-500",
  },
  trial: {
    ar: "فترة تجربة",
    en: "Trial",
    cls: "border-sky-200 bg-sky-50 text-sky-800",
    dotCls: "bg-sky-500",
  },
  unpaid: {
    ar: "غير مدفوع",
    en: "Unpaid",
    cls: "border-amber-200 bg-amber-50 text-amber-800",
    dotCls: "bg-amber-500",
  },
  suspended: {
    ar: "موقوف",
    en: "Suspended",
    cls: "border-rose-200 bg-rose-50 text-rose-800",
    dotCls: "bg-rose-500",
  },
};

export const INVOICE_STATUS_META: Record<
  PlatformInvoiceStatus,
  { ar: string; en: string; cls: string }
> = {
  pending: {
    ar: "بانتظار الدفع",
    en: "Pending",
    cls: "border-amber-200 bg-amber-50 text-amber-800",
  },
  paid: {
    ar: "مدفوعة",
    en: "Paid",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  overdue: {
    ar: "متأخرة",
    en: "Overdue",
    cls: "border-rose-200 bg-rose-50 text-rose-800",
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
  cash: { ar: "نقدي (كاش)", en: "Cash" },
};

export const MODE_LABELS: Record<
  string,
  { ar: string; en: string; badgeCls: string }
> = {
  independent: {
    ar: "شركة مستقلة",
    en: "Independent",
    badgeCls: "border-slate-200 bg-slate-100 text-slate-700",
  },
  network_main: {
    ar: "شركة أم (شبكة)",
    en: "Parent Network",
    badgeCls: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  local_partner: {
    ar: "شركة محلية (فرعية)",
    en: "Local Partner",
    badgeCls: "border-indigo-200 bg-indigo-50 text-indigo-800",
  },
};

export function fmtDate(val?: string | null): string {
  if (!val) return "—";
  return val.slice(0, 10);
}

export function formatStorageBytes(bytes?: number | null): string {
  if (bytes == null || !Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb < 10 ? mb.toFixed(2) : mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

export function formatUptime(seconds?: number | null): string {
  if (!seconds || seconds <= 0) return "0m";
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${Math.max(1, m)}m`;
}

export interface ServerHealthEvaluation {
  level: "healthy" | "warning" | "critical";
  ramPct: number;
  cpuPct: number;
  dbConnPct: number;
  eventLoopMs: number;
  titleAr: string;
  titleEn: string;
  reasonAr: string;
  reasonEn: string;
  badgeCls: string;
  dotCls: string;
}

export function evaluateServerHealth(
  t?: PlatformServerTelemetryDto | null,
): ServerHealthEvaluation {
  if (!t) {
    return {
      level: "healthy",
      ramPct: 0,
      cpuPct: 0,
      dbConnPct: 0,
      eventLoopMs: 0,
      titleAr: "جاري الفحص...",
      titleEn: "Checking...",
      reasonAr: "بانتظار قراءة مؤشرات السيرفر الحية.",
      reasonEn: "Waiting for live server telemetry.",
      badgeCls: "border-slate-200 bg-slate-100 text-slate-700",
      dotCls: "bg-slate-400",
    };
  }

  const ramPct =
    t.ramTotalBytes > 0
      ? Math.min(100, Math.round((t.ramUsedBytes / t.ramTotalBytes) * 100))
      : 0;
  const cpuPct = Math.min(100, Math.round(t.processCpuPercent ?? 0));
  const dbMax = t.dbMaxConnections && t.dbMaxConnections > 0 ? t.dbMaxConnections : 100;
  const dbConnPct = Math.min(
    100,
    Math.round(((t.dbActiveConnections ?? 1) / dbMax) * 100),
  );
  const eventLoopMs = Number((t.eventLoopP99Ms ?? 0).toFixed(1));

  if (ramPct >= 85 || cpuPct >= 85 || dbConnPct >= 85 || eventLoopMs >= 80) {
    const reasonsAr: string[] = [];
    const reasonsEn: string[] = [];
    if (ramPct >= 85) {
      reasonsAr.push(`استهلاك الذاكرة مرتفع (${ramPct}%)`);
      reasonsEn.push(`High RAM usage (${ramPct}%)`);
    }
    if (cpuPct >= 85) {
      reasonsAr.push(`ضغط المعالج مرتفع (${cpuPct}%)`);
      reasonsEn.push(`High CPU load (${cpuPct}%)`);
    }
    if (dbConnPct >= 85) {
      reasonsAr.push(`اتصالات قاعدة البيانات قريبة من الحد (${dbConnPct}%)`);
      reasonsEn.push(`DB connections near max (${dbConnPct}%)`);
    }
    if (eventLoopMs >= 80) {
      reasonsAr.push(`تأخر استجابة Node (${eventLoopMs}ms)`);
      reasonsEn.push(`Event loop lag (${eventLoopMs}ms)`);
    }
    return {
      level: "critical",
      ramPct,
      cpuPct,
      dbConnPct,
      eventLoopMs,
      titleAr: "يُنصح بترقية السيرفر",
      titleEn: "Upgrade Recommended",
      reasonAr: reasonsAr.join(" · "),
      reasonEn: reasonsEn.join(" · "),
      badgeCls: "border-rose-200 bg-rose-50 text-rose-800",
      dotCls: "bg-rose-500",
    };
  }

  if (ramPct >= 68 || cpuPct >= 65 || dbConnPct >= 70 || eventLoopMs >= 40) {
    return {
      level: "warning",
      ramPct,
      cpuPct,
      dbConnPct,
      eventLoopMs,
      titleAr: "ضغط متوسط — تحت المراقبة",
      titleEn: "Moderate Load",
      reasonAr: "السيرفر يعمل بكفاءة حالياً لكن يقترب من حدود الذروة.",
      reasonEn: "Server is stable but approaching peak thresholds.",
      badgeCls: "border-amber-200 bg-amber-50 text-amber-800",
      dotCls: "bg-amber-500",
    };
  }

  return {
    level: "healthy",
    ramPct,
    cpuPct,
    dbConnPct,
    eventLoopMs,
    titleAr: "سعة السيرفر ممتازة",
    titleEn: "Capacity Optimal",
    reasonAr: "جميع موارد المعالج والذاكرة وقاعدة البيانات ضمن النطاق الآمن.",
    reasonEn: "CPU, memory ceiling, event loop, and database connections are well within limits.",
    badgeCls: "border-emerald-200 bg-emerald-50 text-emerald-800",
    dotCls: "bg-emerald-500",
  };
}
