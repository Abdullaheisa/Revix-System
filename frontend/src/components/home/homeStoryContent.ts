/**
 * Editorial copy for the "one booking journey" landing narrative.
 * Kept local to the home feature (AR/EN) because it describes the
 * scroll story structure rather than reusable product strings.
 */

export interface StoryStep {
  id: string;
  time: string;
  short: string;
  title: string;
  description: string;
  points: [string, string, string];
  image: string;
  route: string;
}

export interface HomeStoryContent {
  heroKicker: string;
  heroTitleLead: string;
  heroTitleAccent: string;
  heroDescription: string;
  routeCaption: string;
  storyKicker: string;
  storyTitle: string;
  storyDescription: string;
  automaticLabel: string;
  stepLabel: string;
  networkScreenLabel: string;
  steps: StoryStep[];
}

const IMAGES = {
  calendar: "/images/showcase/rental-calendar-revix.png",
  fleet: "/images/showcase/fleet-vehicles-revix.png",
  overview: "/images/showcase/overview-revix.png",
  invoices: "/images/showcase/finance-invoices-revix.png",
  coa: "/images/showcase/finance-coa-revix.png",
} as const;

const ar: HomeStoryContent = {
  heroKicker: "نظام تشغيل شركات تأجير السيارات",
  heroTitleLead: "من أول حجز",
  heroTitleAccent: "لآخر قيد محاسبي.",
  heroDescription:
    "Revix بيربط الحجوزات والأسطول والفواتير والحسابات في نظام واحد. كل خطوة في رحلة العربية بتتسجل مرة واحدة، وكل الأقسام شايفة نفس الحقيقة في نفس اللحظة.",
  routeCaption: "رحلة حجز واحد داخل النظام",
  storyKicker: "انزل وشوف بنفسك",
  storyTitle: "حجز واحد، خمس محطات، ومن غير إكسل.",
  storyDescription:
    "تابع عربية واحدة من لحظة الحجز لحد ما الإيراد يتسجل في الحسابات. الشاشات اللي هتشوفها دي من النظام الحقيقي.",
  automaticLabel: "بيحصل تلقائيًا",
  stepLabel: "المحطة",
  networkScreenLabel: "شبكة الشركاء",
  steps: [
    {
      id: "booking",
      time: "09:12 ص",
      short: "حجز",
      title: "العميل يحجز",
      description:
        "الحجز بيتسجل على تقويم التأجير مباشرة، والنظام بيتأكد إن العربية متاحة في الفرع وطول المدة المطلوبة قبل التأكيد.",
      points: [
        "منع الحجز المزدوج على نفس العربية",
        "تسعير حسب الفئة والمدة",
        "بيانات العميل والعقد في سجل واحد",
      ],
      image: IMAGES.calendar,
      route: "/fleet/rental-calendar",
    },
    {
      id: "handover",
      time: "10:30 ص",
      short: "تسليم",
      title: "العربية تتسلم",
      description:
        "حالة العربية بتتحول لـ«مؤجرة» على طول، ويتسجل العداد والوقود وحالة العربية وقت التسليم.",
      points: [
        "حالة كل عربية لحظيًا",
        "اللوحة والشاسيه وسعر الإيجار",
        "سجل كامل لكل أصل في الأسطول",
      ],
      image: IMAGES.fleet,
      route: "/fleet/vehicles",
    },
    {
      id: "return",
      time: "بعد 3 أيام",
      short: "إرجاع",
      title: "العربية ترجع",
      description:
        "الإرجاع بيقفل العقد ويحسب رسوم التأخير أو الكيلومترات الزيادة، والعربية ترجع متاحة أو تتحول للصيانة.",
      points: [
        "رسوم التأخير محسوبة تلقائيًا",
        "تحويل مباشر للصيانة لو محتاجة",
        "المبيعات والتشغيل والمالية متزامنين",
      ],
      image: IMAGES.overview,
      route: "/workspace",
    },
    {
      id: "invoice",
      time: "نفس اللحظة",
      short: "فاتورة",
      title: "الفاتورة تطلع",
      description:
        "الفاتورة بتتصدر من بيانات العقد من غير إدخال يدوي، ومتابعة التحصيل والمدفوعات من نفس الشاشة.",
      points: [
        "فواتير بيع وشراء مرتبطة بالعقد",
        "حالة الدفع والمستحق لكل فاتورة",
        "طباعة وإرسال بالبريد مباشرة",
      ],
      image: IMAGES.invoices,
      route: "/finance/invoices",
    },
    {
      id: "ledger",
      time: "آخر اليوم",
      short: "قيد",
      title: "الحسابات تتقفل",
      description:
        "كل حركة بتتسجل كقيد في دليل الحسابات: الإيراد والضريبة والبنك. التقارير جاهزة من غير ما حد يجمع أرقام.",
      points: [
        "دليل حسابات جاهز لشركات التأجير",
        "أرصدة البنوك والموردين لحظيًا",
        "كل قيد مربوط بمصدره",
      ],
      image: IMAGES.coa,
      route: "/finance/chart-of-accounts",
    },
  ],
};

const en: HomeStoryContent = {
  heroKicker: "The operating system for car rental companies",
  heroTitleLead: "From the first booking",
  heroTitleAccent: "to the last ledger entry.",
  heroDescription:
    "Revix connects bookings, fleet, invoicing and accounting in one system. Every step of a vehicle's journey is recorded once, and every department sees the same truth at the same moment.",
  routeCaption: "One booking, inside the system",
  storyKicker: "Scroll and see it happen",
  storyTitle: "One booking. Five stops. Zero spreadsheets.",
  storyDescription:
    "Follow a single vehicle from the moment it's booked until the revenue lands in your books. Every screen below is the real product.",
  automaticLabel: "Happens automatically",
  stepLabel: "Stop",
  networkScreenLabel: "Partner network",
  steps: [
    {
      id: "booking",
      time: "09:12 AM",
      short: "Book",
      title: "A customer books",
      description:
        "The booking lands straight on the rental calendar, and Revix confirms the vehicle is free at that branch for the whole period before it's accepted.",
      points: [
        "No double-booking on the same vehicle",
        "Pricing by class and duration",
        "Customer and contract in one record",
      ],
      image: IMAGES.calendar,
      route: "/fleet/rental-calendar",
    },
    {
      id: "handover",
      time: "10:30 AM",
      short: "Hand over",
      title: "The car is handed over",
      description:
        "The vehicle flips to On Rent instantly, with odometer, fuel and condition captured at handover.",
      points: [
        "Live status for every vehicle",
        "Plate, VIN and rental rate on file",
        "Full history for every asset",
      ],
      image: IMAGES.fleet,
      route: "/fleet/vehicles",
    },
    {
      id: "return",
      time: "3 days later",
      short: "Return",
      title: "The car comes back",
      description:
        "Check-in closes the contract, calculates late or extra-mileage fees, and returns the car to available or sends it to maintenance.",
      points: [
        "Late fees calculated automatically",
        "One click to send it to maintenance",
        "Sales, operations and finance in sync",
      ],
      image: IMAGES.overview,
      route: "/workspace",
    },
    {
      id: "invoice",
      time: "Same moment",
      short: "Invoice",
      title: "The invoice is issued",
      description:
        "The invoice is generated from the contract with no re-typing, and collections are tracked from the same screen.",
      points: [
        "Sales and purchase invoices linked to contracts",
        "Paid and outstanding status per invoice",
        "Print or email directly",
      ],
      image: IMAGES.invoices,
      route: "/finance/invoices",
    },
    {
      id: "ledger",
      time: "End of day",
      short: "Ledger",
      title: "The books close themselves",
      description:
        "Every movement is posted to the chart of accounts — revenue, tax and bank. Reports are ready without anyone compiling numbers.",
      points: [
        "Chart of accounts built for rental",
        "Live bank and vendor balances",
        "Every entry traced to its source",
      ],
      image: IMAGES.coa,
      route: "/finance/chart-of-accounts",
    },
  ],
};

export function getHomeStoryContent(isRtl: boolean): HomeStoryContent {
  return isRtl ? ar : en;
}
