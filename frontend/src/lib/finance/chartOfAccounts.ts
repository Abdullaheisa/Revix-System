import type { ChartAccountCategory } from "@/store/api/fleetApi";

export interface ChartAccountTypeOption {
  value: string;
  category: ChartAccountCategory;
  labelEn: string;
  labelAr: string;
  descEn: string;
  descAr: string;
}

export const CHART_CATEGORY_META: Record<
  ChartAccountCategory,
  { en: string; ar: string; badgeClass: string }
> = {
  asset: {
    en: "Asset",
    ar: "الأصول",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  liability: {
    en: "Liability",
    ar: "الالتزامات",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  equity: {
    en: "Equity",
    ar: "حقوق الملكية",
    badgeClass: "bg-slate-100 text-slate-800 border-slate-200",
  },
  income: {
    en: "Income",
    ar: "الإيرادات",
    badgeClass: "bg-teal-50 text-teal-800 border-teal-200",
  },
  expense: {
    en: "Expense",
    ar: "المصروفات",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
  },
};

export const CHART_ACCOUNT_TYPES: ChartAccountTypeOption[] = [
  // Asset
  {
    value: "other_asset",
    category: "asset",
    labelEn: "Other Asset",
    labelAr: "أصول أخرى",
    descEn: "Track special assets like goodwill and other intangible assets.",
    descAr: "تتبع الأصول الخاصة مثل الشهرة والأصول غير الملموسة.",
  },
  {
    value: "other_current_asset",
    category: "asset",
    labelEn: "Other Current Asset",
    labelAr: "أصول متداولة أخرى",
    descEn: "Short-term assets like prepaid expenses, advance tax, and employee advances.",
    descAr: "أصول قصيرة الأجل مثل المصروفات المدفوعة مقدماً والضرائب المقدمة وعُهد الموظفين.",
  },
  {
    value: "cash",
    category: "asset",
    labelEn: "Cash",
    labelAr: "نقدية / خزينة",
    descEn: "Track cash on hand, petty cash, and undeposited funds.",
    descAr: "تتبع النقدية بالخزينة والعُهد النقدية والأموال غير المودعة.",
  },
  {
    value: "bank",
    category: "asset",
    labelEn: "Bank",
    labelAr: "حساب بنكي",
    descEn: "Track bank accounts linked to deposits, transfers, and vendor payments.",
    descAr: "تتبع الحسابات البنكية المرتبطة بالإيداعات والتحويلات وسداد الموردين.",
  },
  {
    value: "accounts_receivable",
    category: "asset",
    labelEn: "Accounts Receivable",
    labelAr: "الذمم المدينة (العملاء)",
    descEn: "Track money owed to your company by customers for rentals and invoices.",
    descAr: "تتبع المبالغ المستحقة للشركة على العملاء من عقود الإيجار والفواتير.",
  },
  {
    value: "fixed_asset",
    category: "asset",
    labelEn: "Fixed Asset",
    labelAr: "أصول ثابتة",
    descEn: "Long-term tangible assets like fleet vehicles, buildings, and equipment.",
    descAr: "أصول ملموسة طويلة الأجل مثل مركبات الأسطول والمباني والمعدات.",
  },
  {
    value: "stock",
    category: "asset",
    labelEn: "Stock",
    labelAr: "مخزون",
    descEn: "Track inventory items, spare parts, or vehicles held for resale.",
    descAr: "تتبع المخزون وقطع الغيار أو المركبات المخصصة للبيع.",
  },

  // Liability
  {
    value: "accounts_payable",
    category: "liability",
    labelEn: "Accounts Payable",
    labelAr: "الذمم الدائنة (الموردون)",
    descEn: "Track money your company owes to vehicle vendors, workshops, and suppliers.",
    descAr: "تتبع المبالغ المستحقة على الشركة للموردين والوكالات والورش.",
  },
  {
    value: "other_current_liability",
    category: "liability",
    labelEn: "Other Current Liability",
    labelAr: "التزامات متداولة أخرى",
    descEn: "Short-term obligations due within a year, such as accounts payable and taxes.",
    descAr: "التزامات قصيرة الأجل مستحقة خلال عام مثل حسابات الموردين والضرائب.",
  },
  {
    value: "credit_card",
    category: "liability",
    labelEn: "Credit Card",
    labelAr: "بطاقة ائتمان",
    descEn: "Track corporate credit card balances and monthly card statements.",
    descAr: "تتبع أرصدة بطاقات الائتمان الخاصة بالشركة وكشوفها الشهرية.",
  },
  {
    value: "non_current_liability",
    category: "liability",
    labelEn: "Non Current Liability",
    labelAr: "التزامات غير متداولة",
    descEn: "Long-term loans, fleet financing, and lease obligations.",
    descAr: "القروض طويلة الأجل وتمويل الأسطول والالتزامات التمويلية.",
  },
  {
    value: "other_liability",
    category: "liability",
    labelEn: "Other Liability",
    labelAr: "التزامات أخرى",
    descEn: "Track deferred liabilities or other obligations not classified elsewhere.",
    descAr: "تتبع الالتزامات المؤجلة أو الالتزامات الأخرى.",
  },

  // Equity
  {
    value: "equity",
    category: "equity",
    labelEn: "Equity",
    labelAr: "حقوق الملكية",
    descEn: "Owner's capital, retained earnings, and partner equity contributions.",
    descAr: "رأس مال الملاك والأرباح المحتجزة ومساهمات الشركاء.",
  },

  // Income
  {
    value: "income",
    category: "income",
    labelEn: "Income",
    labelAr: "إيرادات",
    descEn: "Primary operating revenue such as vehicle rentals and service fees.",
    descAr: "الإيرادات التشغيلية الأساسية مثل تأجير المركبات ورسوم الخدمات.",
  },
  {
    value: "other_income",
    category: "income",
    labelEn: "Other Income",
    labelAr: "إيرادات أخرى",
    descEn: "Non-operating income like purchase discounts, rebates, and interest.",
    descAr: "إيرادات غير تشغيلية مثل الخصومات المكتسبة والفوائد.",
  },

  // Expense
  {
    value: "expense",
    category: "expense",
    labelEn: "Expense",
    labelAr: "مصروفات",
    descEn: "Day-to-day operating expenses like maintenance, fuel, and insurance.",
    descAr: "المصروفات التشغيلية اليومية مثل الصيانة والوقود والتأمين.",
  },
  {
    value: "cost_of_goods_sold",
    category: "expense",
    labelEn: "Cost of Goods Sold",
    labelAr: "تكلفة المبيعات / المشتريات",
    descEn: "Direct costs of acquiring vehicles, parts, or direct rental costs.",
    descAr: "التكاليف المباشرة لشراء المركبات أو قطع الغيار أو تكاليف التشغيل المباشرة.",
  },
  {
    value: "other_expense",
    category: "expense",
    labelEn: "Other Expense",
    labelAr: "مصروفات أخرى",
    descEn: "Miscellaneous administrative fees, bank charges, and adjustments.",
    descAr: "الرسوم الإدارية المتنوعة والمصاريف البنكية والتسويات.",
  },
];

export function getChartAccountTypeMeta(typeValue: string): ChartAccountTypeOption {
  return (
    CHART_ACCOUNT_TYPES.find((t) => t.value === typeValue) ??
    CHART_ACCOUNT_TYPES[0]!
  );
}
