export interface CountryMetadata {
  code: string;
  nameEn: string;
  nameAr: string;
  currencyCode: string;
  defaultTimezone: string;
}

export const SUPPORTED_COUNTRIES: readonly CountryMetadata[] = [
  {
    code: "SA",
    nameEn: "Saudi Arabia",
    nameAr: "المملكة العربية السعودية",
    currencyCode: "SAR",
    defaultTimezone: "Asia/Riyadh",
  },
  {
    code: "KW",
    nameEn: "Kuwait",
    nameAr: "الكويت",
    currencyCode: "KWD",
    defaultTimezone: "Asia/Kuwait",
  },
  {
    code: "AE",
    nameEn: "United Arab Emirates",
    nameAr: "الإمارات العربية المتحدة",
    currencyCode: "AED",
    defaultTimezone: "Asia/Dubai",
  },
  {
    code: "EG",
    nameEn: "Egypt",
    nameAr: "مصر",
    currencyCode: "EGP",
    defaultTimezone: "Africa/Cairo",
  },
  {
    code: "JO",
    nameEn: "Jordan",
    nameAr: "الأردن",
    currencyCode: "JOD",
    defaultTimezone: "Asia/Amman",
  },
  {
    code: "QA",
    nameEn: "Qatar",
    nameAr: "قطر",
    currencyCode: "QAR",
    defaultTimezone: "Asia/Qatar",
  },
  {
    code: "BH",
    nameEn: "Bahrain",
    nameAr: "البحرين",
    currencyCode: "BHD",
    defaultTimezone: "Asia/Bahrain",
  },
  {
    code: "OM",
    nameEn: "Oman",
    nameAr: "سلطنة عُمان",
    currencyCode: "OMR",
    defaultTimezone: "Asia/Muscat",
  },
  {
    code: "GB",
    nameEn: "United Kingdom",
    nameAr: "المملكة المتحدة",
    currencyCode: "GBP",
    defaultTimezone: "Europe/London",
  },
  {
    code: "US",
    nameEn: "United States",
    nameAr: "الولايات المتحدة",
    currencyCode: "USD",
    defaultTimezone: "America/New_York",
  },
  {
    code: "DE",
    nameEn: "Germany",
    nameAr: "ألمانيا",
    currencyCode: "EUR",
    defaultTimezone: "Europe/Berlin",
  },
  {
    code: "TR",
    nameEn: "Turkey",
    nameAr: "تركيا",
    currencyCode: "TRY",
    defaultTimezone: "Europe/Istanbul",
  },
  {
    code: "MA",
    nameEn: "Morocco",
    nameAr: "المغرب",
    currencyCode: "MAD",
    defaultTimezone: "Africa/Casablanca",
  },
  {
    code: "TN",
    nameEn: "Tunisia",
    nameAr: "تونس",
    currencyCode: "TND",
    defaultTimezone: "Africa/Tunis",
  },
  {
    code: "DZ",
    nameEn: "Algeria",
    nameAr: "الجزائر",
    currencyCode: "DZD",
    defaultTimezone: "Africa/Algiers",
  },
  {
    code: "IQ",
    nameEn: "Iraq",
    nameAr: "العراق",
    currencyCode: "IQD",
    defaultTimezone: "Asia/Baghdad",
  },
  {
    code: "LB",
    nameEn: "Lebanon",
    nameAr: "لبنان",
    currencyCode: "LBP",
    defaultTimezone: "Asia/Beirut",
  },
  {
    code: "LY",
    nameEn: "Libya",
    nameAr: "ليبيا",
    currencyCode: "LYD",
    defaultTimezone: "Africa/Tripoli",
  },
  {
    code: "SD",
    nameEn: "Sudan",
    nameAr: "السودان",
    currencyCode: "SDG",
    defaultTimezone: "Africa/Khartoum",
  },
  {
    code: "SY",
    nameEn: "Syria",
    nameAr: "سوريا",
    currencyCode: "SYP",
    defaultTimezone: "Asia/Damascus",
  },
  {
    code: "YE",
    nameEn: "Yemen",
    nameAr: "اليمن",
    currencyCode: "YER",
    defaultTimezone: "Asia/Aden",
  },
  {
    code: "PS",
    nameEn: "Palestine",
    nameAr: "فلسطين",
    currencyCode: "ILS",
    defaultTimezone: "Asia/Gaza",
  },
  {
    code: "MR",
    nameEn: "Mauritania",
    nameAr: "موريتانيا",
    currencyCode: "MRU",
    defaultTimezone: "Africa/Nouakchott",
  },
  {
    code: "DJ",
    nameEn: "Djibouti",
    nameAr: "جيبوتي",
    currencyCode: "DJF",
    defaultTimezone: "Africa/Djibouti",
  },
  {
    code: "SO",
    nameEn: "Somalia",
    nameAr: "الصومال",
    currencyCode: "SOS",
    defaultTimezone: "Africa/Mogadishu",
  },
  {
    code: "KM",
    nameEn: "Comoros",
    nameAr: "جزر القمر",
    currencyCode: "KMF",
    defaultTimezone: "Indian/Comoro",
  },
  {
    code: "FR",
    nameEn: "France",
    nameAr: "فرنسا",
    currencyCode: "EUR",
    defaultTimezone: "Europe/Paris",
  },
  {
    code: "IT",
    nameEn: "Italy",
    nameAr: "إيطاليا",
    currencyCode: "EUR",
    defaultTimezone: "Europe/Rome",
  },
  {
    code: "ES",
    nameEn: "Spain",
    nameAr: "إسبانيا",
    currencyCode: "EUR",
    defaultTimezone: "Europe/Madrid",
  },
  {
    code: "CA",
    nameEn: "Canada",
    nameAr: "كندا",
    currencyCode: "CAD",
    defaultTimezone: "America/Toronto",
  },
] as const;

export function getCountryFlag(countryCode?: string): string {
  const clean = countryCode?.trim().toUpperCase();
  if (!clean || clean.length !== 2) return "🌐";
  return String.fromCodePoint(
    ...clean.split("").map((char) => 127397 + char.charCodeAt(0)),
  );
}

export interface CityMetadata {
  value: string;
  nameEn: string;
  nameAr: string;
}

export const CITIES_BY_COUNTRY: Record<string, readonly CityMetadata[]> = {
  EG: [
    { value: "Cairo", nameEn: "Cairo", nameAr: "القاهرة" },
    { value: "Giza", nameEn: "Giza", nameAr: "الجيزة" },
    { value: "Alexandria", nameEn: "Alexandria", nameAr: "الإسكندرية" },
    { value: "Gharbia", nameEn: "Gharbia (Tanta)", nameAr: "الغربية (طنطا)" },
    { value: "Dakahlia", nameEn: "Dakahlia (Mansoura)", nameAr: "الدقهلية (المنصورة)" },
    { value: "Sharqia", nameEn: "Sharqia (Zagazig)", nameAr: "الشرقية (الزقازيق)" },
    { value: "Qalyubia", nameEn: "Qalyubia (Banha)", nameAr: "القليوبية (بنها)" },
    { value: "Monufia", nameEn: "Monufia (Shibin El Kom)", nameAr: "المنوفية (شبين الكوم)" },
    { value: "Beheira", nameEn: "Beheira (Damanhour)", nameAr: "البحيرة (دمنهور)" },
    { value: "Kafr El Sheikh", nameEn: "Kafr El Sheikh", nameAr: "كفر الشيخ" },
    { value: "Damietta", nameEn: "Damietta", nameAr: "دمياط" },
    { value: "Port Said", nameEn: "Port Said", nameAr: "بورسعيد" },
    { value: "Ismailia", nameEn: "Ismailia", nameAr: "الإسماعيلية" },
    { value: "Suez", nameEn: "Suez", nameAr: "السويس" },
    { value: "Fayoum", nameEn: "Fayoum", nameAr: "الفيوم" },
    { value: "Beni Suef", nameEn: "Beni Suef", nameAr: "بني سويف" },
    { value: "Minya", nameEn: "Minya", nameAr: "المنيا" },
    { value: "Asyut", nameEn: "Asyut", nameAr: "أسيوط" },
    { value: "Sohag", nameEn: "Sohag", nameAr: "سوهاج" },
    { value: "Qena", nameEn: "Qena", nameAr: "قنا" },
    { value: "Luxor", nameEn: "Luxor", nameAr: "الأقصر" },
    { value: "Aswan", nameEn: "Aswan", nameAr: "أسوان" },
    { value: "Hurghada", nameEn: "Red Sea (Hurghada)", nameAr: "البحر الأحمر (الغردقة)" },
    { value: "Sharm El Sheikh", nameEn: "South Sinai (Sharm El Sheikh)", nameAr: "جنوب سيناء (شرم الشيخ)" },
    { value: "Matrouh", nameEn: "Matrouh", nameAr: "مطروح" },
    { value: "North Sinai", nameEn: "North Sinai (Arish)", nameAr: "شمال سيناء (العريش)" },
    { value: "New Valley", nameEn: "New Valley", nameAr: "الوادي الجديد" },
  ],
  SA: [
    { value: "Riyadh", nameEn: "Riyadh", nameAr: "الرياض" },
    { value: "Jeddah", nameEn: "Jeddah", nameAr: "جدة" },
    { value: "Dammam", nameEn: "Dammam", nameAr: "الدمام" },
    { value: "Khobar", nameEn: "Khobar", nameAr: "الخبر" },
    { value: "Mecca", nameEn: "Mecca", nameAr: "مكة المكرمة" },
    { value: "Medina", nameEn: "Medina", nameAr: "المدينة المنورة" },
    { value: "Tabuk", nameEn: "Tabuk", nameAr: "تبوك" },
    { value: "Abha", nameEn: "Abha", nameAr: "أبها" },
    { value: "Taif", nameEn: "Taif", nameAr: "الطائف" },
    { value: "Jubail", nameEn: "Jubail", nameAr: "الجبيل" },
    { value: "Yanbu", nameEn: "Yanbu", nameAr: "ينبع" },
    { value: "Hail", nameEn: "Hail", nameAr: "حائل" },
    { value: "Buraidah", nameEn: "Buraidah", nameAr: "بريدة" },
    { value: "Najran", nameEn: "Najran", nameAr: "نجران" },
    { value: "Jazan", nameEn: "Jazan", nameAr: "جازان" },
  ],
  AE: [
    { value: "Dubai", nameEn: "Dubai", nameAr: "دبي" },
    { value: "Abu Dhabi", nameEn: "Abu Dhabi", nameAr: "أبوظبي" },
    { value: "Sharjah", nameEn: "Sharjah", nameAr: "الشارقة" },
    { value: "Ajman", nameEn: "Ajman", nameAr: "عجمان" },
    { value: "Ras Al Khaimah", nameEn: "Ras Al Khaimah", nameAr: "رأس الخيمة" },
    { value: "Fujairah", nameEn: "Fujairah", nameAr: "الفجيرة" },
    { value: "Al Ain", nameEn: "Al Ain", nameAr: "العين" },
    { value: "Umm Al Quwain", nameEn: "Umm Al Quwain", nameAr: "أم القيوين" },
  ],
  KW: [
    { value: "Kuwait City", nameEn: "Kuwait City", nameAr: "مدينة الكويت" },
    { value: "Hawalli", nameEn: "Hawalli", nameAr: "حولي" },
    { value: "Salmiya", nameEn: "Salmiya", nameAr: "السالمية" },
    { value: "Farwaniya", nameEn: "Farwaniya", nameAr: "الفروانية" },
    { value: "Ahmadi", nameEn: "Ahmadi", nameAr: "الأحمدي" },
    { value: "Jahra", nameEn: "Jahra", nameAr: "الجهراء" },
  ],
  JO: [
    { value: "Amman", nameEn: "Amman", nameAr: "عمّان" },
    { value: "Irbid", nameEn: "Irbid", nameAr: "إربد" },
    { value: "Zarqa", nameEn: "Zarqa", nameAr: "الزرقاء" },
    { value: "Aqaba", nameEn: "Aqaba", nameAr: "العقبة" },
    { value: "Salt", nameEn: "Salt", nameAr: "السلط" },
    { value: "Madaba", nameEn: "Madaba", nameAr: "مأدبا" },
    { value: "Karak", nameEn: "Karak", nameAr: "الكرك" },
  ],
  QA: [
    { value: "Doha", nameEn: "Doha", nameAr: "الدوحة" },
    { value: "Al Rayyan", nameEn: "Al Rayyan", nameAr: "الريان" },
    { value: "Al Wakrah", nameEn: "Al Wakrah", nameAr: "الوكرة" },
    { value: "Al Khor", nameEn: "Al Khor", nameAr: "الخور" },
    { value: "Lusail", nameEn: "Lusail", nameAr: "لوسيل" },
  ],
  BH: [
    { value: "Manama", nameEn: "Manama", nameAr: "المنامة" },
    { value: "Muharraq", nameEn: "Muharraq", nameAr: "المحرق" },
    { value: "Riffa", nameEn: "Riffa", nameAr: "الرفاع" },
    { value: "Isa Town", nameEn: "Isa Town", nameAr: "مدينة عيسى" },
  ],
  OM: [
    { value: "Muscat", nameEn: "Muscat", nameAr: "مسقط" },
    { value: "Salalah", nameEn: "Salalah", nameAr: "صلالة" },
    { value: "Sohar", nameEn: "Sohar", nameAr: "صحار" },
    { value: "Nizwa", nameEn: "Nizwa", nameAr: "نزوى" },
    { value: "Sur", nameEn: "Sur", nameAr: "صور" },
  ],
  GB: [
    { value: "London", nameEn: "London", nameAr: "لندن" },
    { value: "Manchester", nameEn: "Manchester", nameAr: "مانشستر" },
    { value: "Birmingham", nameEn: "Birmingham", nameAr: "برمنغهام" },
    { value: "Edinburgh", nameEn: "Edinburgh", nameAr: "إدنبرة" },
    { value: "Liverpool", nameEn: "Liverpool", nameAr: "ليفربول" },
  ],
  US: [
    { value: "New York", nameEn: "New York", nameAr: "نيويورك" },
    { value: "Los Angeles", nameEn: "Los Angeles", nameAr: "لوس أنجلوس" },
    { value: "Chicago", nameEn: "Chicago", nameAr: "شيكاغو" },
    { value: "Miami", nameEn: "Miami", nameAr: "ميامي" },
    { value: "Houston", nameEn: "Houston", nameAr: "هيوستن" },
  ],
  DE: [
    { value: "Berlin", nameEn: "Berlin", nameAr: "برلين" },
    { value: "Munich", nameEn: "Munich", nameAr: "ميونخ" },
    { value: "Frankfurt", nameEn: "Frankfurt", nameAr: "فرانكفورت" },
    { value: "Hamburg", nameEn: "Hamburg", nameAr: "هامبورغ" },
  ],
  TR: [
    { value: "Istanbul", nameEn: "Istanbul", nameAr: "إسطنبول" },
    { value: "Ankara", nameEn: "Ankara", nameAr: "أنقرة" },
    { value: "Izmir", nameEn: "Izmir", nameAr: "إزمير" },
    { value: "Antalya", nameEn: "Antalya", nameAr: "أنطاليا" },
  ],
  MA: [
    { value: "Casablanca", nameEn: "Casablanca", nameAr: "الدار البيضاء" },
    { value: "Rabat", nameEn: "Rabat", nameAr: "الرباط" },
    { value: "Marrakesh", nameEn: "Marrakesh", nameAr: "مراكش" },
    { value: "Tangier", nameEn: "Tangier", nameAr: "طنجة" },
    { value: "Agadir", nameEn: "Agadir", nameAr: "أكادير" },
  ],
  TN: [
    { value: "Tunis", nameEn: "Tunis", nameAr: "تونس" },
    { value: "Sfax", nameEn: "Sfax", nameAr: "صفاقس" },
    { value: "Sousse", nameEn: "Sousse", nameAr: "سوسة" },
  ],
  DZ: [
    { value: "Algiers", nameEn: "Algiers", nameAr: "الجزائر" },
    { value: "Oran", nameEn: "Oran", nameAr: "وهران" },
    { value: "Constantine", nameEn: "Constantine", nameAr: "قسنطينة" },
  ],
  IQ: [
    { value: "Baghdad", nameEn: "Baghdad", nameAr: "بغداد" },
    { value: "Basra", nameEn: "Basra", nameAr: "البصرة" },
    { value: "Erbil", nameEn: "Erbil", nameAr: "أربيل" },
  ],
  LB: [
    { value: "Beirut", nameEn: "Beirut", nameAr: "بيروت" },
    { value: "Tripoli", nameEn: "Tripoli", nameAr: "طرابلس" },
    { value: "Sidon", nameEn: "Sidon", nameAr: "صيدا" },
  ],
  LY: [
    { value: "Tripoli", nameEn: "Tripoli", nameAr: "طرابلس" },
    { value: "Benghazi", nameEn: "Benghazi", nameAr: "بنغازي" },
    { value: "Misrata", nameEn: "Misrata", nameAr: "مصراتة" },
  ],
  SD: [
    { value: "Khartoum", nameEn: "Khartoum", nameAr: "الخرطوم" },
    { value: "Port Sudan", nameEn: "Port Sudan", nameAr: "بورتسودان" },
  ],
  SY: [
    { value: "Damascus", nameEn: "Damascus", nameAr: "دمشق" },
    { value: "Aleppo", nameEn: "Aleppo", nameAr: "حلب" },
    { value: "Latakia", nameEn: "Latakia", nameAr: "اللاذقية" },
  ],
  YE: [
    { value: "Sanaa", nameEn: "Sanaa", nameAr: "صنعاء" },
    { value: "Aden", nameEn: "Aden", nameAr: "عدن" },
    { value: "Mukalla", nameEn: "Mukalla", nameAr: "المكلا" },
  ],
  PS: [
    { value: "Ramallah", nameEn: "Ramallah", nameAr: "رام الله" },
    { value: "Gaza", nameEn: "Gaza", nameAr: "غزة" },
    { value: "Nablus", nameEn: "Nablus", nameAr: "نابلس" },
    { value: "Bethlehem", nameEn: "Bethlehem", nameAr: "بيت لحم" },
  ],
  MR: [
    { value: "Nouakchott", nameEn: "Nouakchott", nameAr: "نواكشوط" },
    { value: "Nouadhibou", nameEn: "Nouadhibou", nameAr: "نواذيبو" },
  ],
  DJ: [
    { value: "Djibouti", nameEn: "Djibouti", nameAr: "جيبوتي" },
  ],
  SO: [
    { value: "Mogadishu", nameEn: "Mogadishu", nameAr: "مقديشو" },
    { value: "Hargeisa", nameEn: "Hargeisa", nameAr: "هرجيسا" },
  ],
  KM: [
    { value: "Moroni", nameEn: "Moroni", nameAr: "موروني" },
  ],
  FR: [
    { value: "Paris", nameEn: "Paris", nameAr: "باريس" },
    { value: "Lyon", nameEn: "Lyon", nameAr: "ليون" },
    { value: "Marseille", nameEn: "Marseille", nameAr: "مرسيليا" },
    { value: "Nice", nameEn: "Nice", nameAr: "نيس" },
  ],
  IT: [
    { value: "Rome", nameEn: "Rome", nameAr: "روما" },
    { value: "Milan", nameEn: "Milan", nameAr: "ميلانو" },
    { value: "Naples", nameEn: "Naples", nameAr: "نابولي" },
  ],
  ES: [
    { value: "Madrid", nameEn: "Madrid", nameAr: "مدريد" },
    { value: "Barcelona", nameEn: "Barcelona", nameAr: "برشلونة" },
    { value: "Valencia", nameEn: "Valencia", nameAr: "فالنسيا" },
  ],
  CA: [
    { value: "Toronto", nameEn: "Toronto", nameAr: "تورونتو" },
    { value: "Vancouver", nameEn: "Vancouver", nameAr: "فانكوفر" },
    { value: "Montreal", nameEn: "Montreal", nameAr: "مونتريال" },
  ],
};

export function getCitiesForCountry(countryCode: string): readonly CityMetadata[] {
  const upper = countryCode.trim().toUpperCase();
  return CITIES_BY_COUNTRY[upper] ?? [];
}

export function findCountryMetadata(
  countryCode: string,
): CountryMetadata | null {
  const upper = countryCode.trim().toUpperCase();
  return SUPPORTED_COUNTRIES.find((c) => c.code === upper) ?? null;
}

export function resolveCurrencyForCountry(countryCode: string): string {
  const country = findCountryMetadata(countryCode);
  return country ? country.currencyCode : "SAR";
}

const CITY_CODE_MAP: Record<string, string> = {
  // Egypt (EG)
  cairo: "CAI",
  "al qahirah": "CAI",
  "el qahirah": "CAI",
  "القاهرة": "CAI",
  "قاهرة": "CAI",
  giza: "SPX",
  "الجيزة": "SPX",
  alexandria: "HBE",
  alex: "HBE",
  "الإسكندرية": "HBE",
  "الاسكندرية": "HBE",
  "sharm el sheikh": "SSH",
  sharm: "SSH",
  "شرم الشيخ": "SSH",
  hurghada: "HRG",
  "الغردقة": "HRG",
  luxor: "LXR",
  "الأقصر": "LXR",
  aswan: "ASW",
  "أسوان": "ASW",
  "red sea": "HRG",
  "south sinai": "SSH",
  "north sinai": "AAC",
  matrouh: "MUH",
  "marsa matrouh": "MUH",
  "مرسى مطروح": "MUH",
  "marsa alam": "RMF",
  "مرسى علم": "RMF",
  "el alamein": "DBB",
  "العلمين": "DBB",
  sohag: "HMB",
  "سوهاج": "HMB",
  assiut: "ATZ",
  asyut: "ATZ",
  "أسيوط": "ATZ",
  gharbia: "TNT",
  tanta: "TNT",
  "طنطا": "TNT",
  dakahlia: "MNS",
  mansoura: "MNS",
  "المنصورة": "MNS",
  sharqia: "ZAG",
  zagazig: "ZAG",
  qalyubia: "BNH",
  monufia: "MNF",
  beheira: "DMH",
  "kafr el sheikh": "KFS",
  damietta: "DMT",
  "port said": "PSD",
  "بورسعيد": "PSD",
  ismailia: "ISM",
  "الإسماعيلية": "ISM",
  suez: "SUZ",
  "السويس": "SUZ",
  fayoum: "FYM",
  "beni suef": "BNS",
  minya: "MNY",
  qena: "QNA",
  "new valley": "UVL",

  // Saudi Arabia (SA)
  riyadh: "RUH",
  "الرياض": "RUH",
  "رياض": "RUH",
  jeddah: "JED",
  "جدة": "JED",
  dammam: "DMM",
  "الدمام": "DMM",
  khobar: "DHA",
  dhahran: "DHA",
  "الخبر": "DHA",
  mecca: "MKH",
  makkah: "MKH",
  "مكة": "MKH",
  "مكة المكرمة": "MKH",
  medina: "MED",
  madinah: "MED",
  "المدينة": "MED",
  "المدينة المنورة": "MED",
  abha: "AHB",
  "أبها": "AHB",
  tabuk: "TUU",
  "تبوك": "TUU",
  taif: "TIF",
  "الطائف": "TIF",
  qassim: "ELQ",
  buraidah: "ELQ",
  "القصيم": "ELQ",
  hail: "HAS",
  "حائل": "HAS",
  jazan: "GIZ",
  "جازان": "GIZ",
  najran: "EAM",
  "نجران": "EAM",
  yanbu: "YNB",
  "ينبع": "YNB",
  jubail: "QJB",
  "الجبيل": "QJB",
  "al-ahsa": "HOF",
  hofuf: "HOF",
  "الأحساء": "HOF",
  alula: "ULH",
  "العلا": "ULH",
  neom: "NUM",
  "نيوم": "NUM",

  // UAE (AE)
  dubai: "DXB",
  "دبي": "DXB",
  "abu dhabi": "AUH",
  abudhabi: "AUH",
  "أبوظبي": "AUH",
  "ابوظبي": "AUH",
  sharjah: "SHJ",
  "الشارقة": "SHJ",
  ajman: "AJM",
  "عجمان": "AJM",
  "al ain": "AAN",
  "العين": "AAN",
  "ras al khaimah": "RKT",
  "رأس الخيمة": "RKT",
  fujairah: "FJR",
  "الفجيرة": "FJR",
  "umm al quwain": "UAQ",
  "أم القيوين": "UAQ",

  // Iraq (IQ)
  baghdad: "BGW",
  "بغداد": "BGW",
  basra: "BSR",
  "البصرة": "BSR",
  erbil: "EBL",
  "أربيل": "EBL",
  sulaymaniyah: "ISU",
  "السليمانية": "ISU",
  najaf: "NJF",
  "النجف": "NJF",
  kirkuk: "KIK",
  "كركوك": "KIK",
  mosul: "OSM",
  "الموصل": "OSM",
  karbala: "KRB",
  "كربلاء": "KRB",

  // Qatar (QA)
  doha: "DOH",
  "الدوحة": "DOH",
  "al wakrah": "WKR",
  "الوكرة": "WKR",
  "al khor": "KHR",
  "الخور": "KHR",
  alrayyan: "RYN",
  "al rayyan": "RYN",
  "الريان": "RYN",
  lusail: "LSL",
  "لوسيل": "LSL",

  // Bahrain (BH)
  manama: "BAH",
  "المنامة": "BAH",
  muharraq: "MUQ",
  "المحرق": "MUQ",
  riffa: "RIF",
  "الرفاع": "RIF",

  // Kuwait (KW)
  kuwait: "KWI",
  "kuwait city": "KWI",
  "الكويت": "KWI",
  "مدينة الكويت": "KWI",
  hawalli: "HWL",
  "حولي": "HWL",
  salmiya: "SLM",
  "السالمية": "SLM",
  ahmadi: "AHM",
  "الأحمدي": "AHM",

  // Jordan (JO)
  amman: "AMM",
  "عمان": "AMM",
  "عمّان": "AMM",
  aqaba: "AQJ",
  "العقبة": "AQJ",
  "عقبة": "AQJ",
  irbid: "IRB",
  "إربد": "IRB",
  "اربد": "IRB",
  zarqa: "ZQA",
  "الزرقاء": "ZQA",

  // Oman (OM)
  muscat: "MCT",
  "مسقط": "MCT",
  salalah: "SLL",
  "صلالة": "SLL",
  sohar: "OHS",
  "صحار": "OHS",
  nizwa: "NZW",
  "نزوى": "NZW",
  duqm: "DQM",
  "الدقم": "DQM",

  // Morocco (MA)
  casablanca: "CMN",
  "الدار البيضاء": "CMN",
  rabat: "RBA",
  "الرباط": "RBA",
  marrakesh: "RAK",
  marrakech: "RAK",
  "مراكش": "RAK",
  tangier: "TNG",
  "طنجة": "TNG",
  agadir: "AGA",
  "أكادير": "AGA",
  fez: "FEZ",
  "فاس": "FEZ",

  // Tunisia (TN)
  tunis: "TUN",
  "تونس": "TUN",
  sfax: "SFA",
  "صفاقس": "SFA",
  sousse: "QSO",
  "سوسة": "QSO",
  monastir: "MIR",
  djerba: "DJE",

  // Algeria (DZ)
  algiers: "ALG",
  "الجزائر": "ALG",
  oran: "ORN",
  "وهران": "ORN",
  constantine: "CZL",
  "قسنطينة": "CZL",
  annaba: "AAE",

  // Lebanon (LB)
  beirut: "BEY",
  "بيروت": "BEY",
  tripoli: "KYE",
  sidon: "SDN",
  "صيدا": "SDN",

  // Libya (LY)
  benghazi: "BEN",
  "بنغازي": "BEN",
  misrata: "MRA",
  "مصراتة": "MRA",

  // Sudan (SD)
  khartoum: "KRT",
  "الخرطوم": "KRT",
  "port sudan": "PZU",
  "بورتسودان": "PZU",

  // Syria (SY)
  damascus: "DAM",
  "دمشق": "DAM",
  aleppo: "ALP",
  "حلب": "ALP",
  latakia: "LTK",
  "اللاذقية": "LTK",

  // Yemen (YE)
  sanaa: "SAH",
  "صنعاء": "SAH",
  aden: "ADE",
  "عدن": "ADE",
  mukalla: "RIY",
  "المكلا": "RIY",

  // Palestine (PS)
  ramallah: "RAM",
  "رام الله": "RAM",
  gaza: "GZA",
  "غزة": "GZA",
  nablus: "NBL",
  "نابلس": "NBL",
  bethlehem: "BTL",
  "بيت لحم": "BTL",

  // Mauritania (MR)
  nouakchott: "NKC",
  "نواكشوط": "NKC",
  nouadhibou: "NDB",
  "نواذيبو": "NDB",

  // Djibouti (DJ)
  djibouti: "JIB",
  "جيبوتي": "JIB",

  // Somalia (SO)
  mogadishu: "MGQ",
  "مقديشو": "MGQ",
  hargeisa: "HGA",
  "هرجيسا": "HGA",

  // Comoros (KM)
  moroni: "HAH",
  "موروني": "HAH",

  // UK / US / DE / TR / FR / IT / ES / CA
  london: "LON",
  "new york": "NYC",
  berlin: "BER",
  istanbul: "IST",
  paris: "PAR",
  rome: "ROM",
  madrid: "MAD",
  toronto: "YYZ",
};

/**
 * Returns the standardized 3-letter IATA/city code for a city (e.g. CAI, RUH, DXB, AMM).
 */
export function getCityIataCode(
  city: string | undefined,
  countryCode: string | undefined,
): string {
  const normalizedCity = city?.trim().toLowerCase() ?? "";
  const cc = countryCode?.trim().toUpperCase() || "BR";

  // Disambiguate Tripoli between Lebanon (KYE) and Libya (TIP)
  if ((normalizedCity === "tripoli" || normalizedCity === "طرابلس") && cc === "LY") {
    return "TIP";
  }

  if (normalizedCity && CITY_CODE_MAP[normalizedCity]) {
    return CITY_CODE_MAP[normalizedCity];
  }

  if (normalizedCity) {
    for (const [key, code] of Object.entries(CITY_CODE_MAP)) {
      if (normalizedCity.includes(key)) {
        return code;
      }
    }

    const latinLetters = normalizedCity.replace(/[^a-z]/g, "");
    if (latinLetters.length >= 3) {
      return latinLetters.slice(0, 3).toUpperCase();
    }
  }

  return cc;
}

/**
 * Derives a standardized branch code from the city IATA code.
 * Uses pure IATA code (e.g. CAI, RUH, DXB) for the first branch (seq === 1),
 * and appends -02, -03 only when seq > 1.
 */
export function deriveBranchCode(
  city: string | undefined,
  countryCode: string | undefined,
  seq: number = 1,
): string {
  const baseCode = getCityIataCode(city, countryCode);
  if (seq <= 1) {
    return baseCode;
  }
  const num = String(seq).padStart(2, "0");
  return `${baseCode}-${num}`;
}

/**
 * Resolves an automatic, read-only branch code for a company branch.
 * Returns the standardized city IATA code (e.g. CAI) if unused in the same company,
 * or CAI-02, CAI-03, etc. if that company already has another branch in the same city.
 */
export function resolveAutoBranchCode(
  city: string | undefined,
  countryCode: string | undefined,
  existingBranchCodes: readonly string[] = [],
  excludeCode?: string,
): string {
  const baseCode = getCityIataCode(city, countryCode);
  const taken = new Set(
    existingBranchCodes
      .map((c) => c.trim().toUpperCase())
      .filter((c) => c && c !== excludeCode?.trim().toUpperCase()),
  );

  if (!taken.has(baseCode)) {
    return baseCode;
  }

  let seq = 2;
  while (taken.has(`${baseCode}-${String(seq).padStart(2, "0")}`)) {
    seq += 1;
  }
  return `${baseCode}-${String(seq).padStart(2, "0")}`;
}
