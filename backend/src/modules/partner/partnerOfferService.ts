import crypto from "node:crypto";
import type { AuthDataStore } from "../../db/store.ts";
import type { EmailDeliveryAdapter } from "../auth/emailDelivery.ts";
import type { CompanyRecord, PartnerApiKeyRecord } from "../../db/contracts/workspace.ts";
import type { FleetVehicleRecord } from "../../db/contracts/fleet.ts";
import type { ReservationRecord } from "../../db/contracts/rentals.ts";

export class PartnerApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface PartnerBranchRef {
  branchId: string;
  ownerCompanyId: string;
  companyName: string;
  country: string;
  currency: string;
  branchCode: string;
}

export interface PartnerScopeOptions {
  includeNetwork?: boolean;
}

export interface PartnerLocationDto {
  id: string;
  code: string;
  name: string;
  nameAr: string;
  city: string;
  country: string;
  currency: string;
  type: string;
  category: string;
  companyName: string;
  _branchRefs: PartnerBranchRef[];
}

interface CanonicalCityMeta {
  key: string;
  code: string;
  name: string;
  nameAr: string;
  city: string;
}

const CANONICAL_CITIES: Array<{ aliases: string[]; meta: CanonicalCityMeta }> = [
  // Egypt (EG)
  { aliases: ["cairo", "al qahirah", "el qahirah", "القاهرة", "القاهره", "مطار القاهرة"], meta: { key: "cairo", code: "CAI", name: "Cairo (CAI)", nameAr: "القاهرة (CAI)", city: "Cairo" } },
  { aliases: ["giza", "الجيزة", "الجيزه"], meta: { key: "giza", code: "SPX", name: "Giza (SPX)", nameAr: "الجيزة (SPX)", city: "Giza" } },
  { aliases: ["alexandria", "alex", "الإسكندرية", "الاسكندرية", "الاسكندريه"], meta: { key: "alexandria", code: "HBE", name: "Alexandria (HBE)", nameAr: "الإسكندرية (HBE)", city: "Alexandria" } },
  { aliases: ["sharm el sheikh", "sharm el-sheikh", "sharm", "south sinai", "شرم الشيخ"], meta: { key: "sharm", code: "SSH", name: "Sharm El Sheikh (SSH)", nameAr: "شرم الشيخ (SSH)", city: "Sharm El Sheikh" } },
  { aliases: ["hurghada", "red sea", "الغردقة", "الغردقه", "البحر الأحمر"], meta: { key: "hurghada", code: "HRG", name: "Hurghada (HRG)", nameAr: "الغردقة (HRG)", city: "Hurghada" } },
  { aliases: ["luxor", "الأقصر", "الاقصر"], meta: { key: "luxor", code: "LXR", name: "Luxor (LXR)", nameAr: "الأقصر (LXR)", city: "Luxor" } },
  { aliases: ["aswan", "أسوان", "اسوان"], meta: { key: "aswan", code: "ASW", name: "Aswan (ASW)", nameAr: "أسوان (ASW)", city: "Aswan" } },
  { aliases: ["marsa alam", "مرسى علم"], meta: { key: "marsa alam", code: "RMF", name: "Marsa Alam (RMF)", nameAr: "مرسى علم (RMF)", city: "Marsa Alam" } },
  { aliases: ["el alamein", "العلمين"], meta: { key: "el alamein", code: "DBB", name: "El Alamein (DBB)", nameAr: "العلمين (DBB)", city: "El Alamein" } },
  { aliases: ["matrouh", "marsa matrouh", "مرسى مطروح", "مطروح"], meta: { key: "matrouh", code: "MUH", name: "Marsa Matrouh (MUH)", nameAr: "مرسى مطروح (MUH)", city: "Marsa Matrouh" } },
  { aliases: ["sohag", "سوهاج"], meta: { key: "sohag", code: "HMB", name: "Sohag (HMB)", nameAr: "سوهاج (HMB)", city: "Sohag" } },
  { aliases: ["assiut", "asyut", "أسيوط"], meta: { key: "assiut", code: "ATZ", name: "Assiut (ATZ)", nameAr: "أسيوط (ATZ)", city: "Assiut" } },
  { aliases: ["gharbia", "tanta", "طنطا", "الغربية"], meta: { key: "gharbia", code: "TNT", name: "Tanta (TNT)", nameAr: "طنطا (TNT)", city: "Tanta" } },
  { aliases: ["dakahlia", "mansoura", "المنصورة", "الدقهلية"], meta: { key: "dakahlia", code: "MNS", name: "Mansoura (MNS)", nameAr: "المنصورة (MNS)", city: "Mansoura" } },
  { aliases: ["port said", "بورسعيد"], meta: { key: "port said", code: "PSD", name: "Port Said (PSD)", nameAr: "بورسعيد (PSD)", city: "Port Said" } },
  { aliases: ["ismailia", "الإسماعيلية"], meta: { key: "ismailia", code: "ISM", name: "Ismailia (ISM)", nameAr: "الإسماعيلية (ISM)", city: "Ismailia" } },
  { aliases: ["suez", "السويس"], meta: { key: "suez", code: "SUZ", name: "Suez (SUZ)", nameAr: "السويس (SUZ)", city: "Suez" } },

  // Saudi Arabia (SA)
  { aliases: ["riyadh", "الرياض"], meta: { key: "riyadh", code: "RUH", name: "Riyadh (RUH)", nameAr: "الرياض (RUH)", city: "Riyadh" } },
  { aliases: ["jeddah", "جدة", "جده"], meta: { key: "jeddah", code: "JED", name: "Jeddah (JED)", nameAr: "جدة (JED)", city: "Jeddah" } },
  { aliases: ["dammam", "الدمام"], meta: { key: "dammam", code: "DMM", name: "Dammam (DMM)", nameAr: "الدمام (DMM)", city: "Dammam" } },
  { aliases: ["khobar", "dhahran", "الخبر", "الظهران"], meta: { key: "khobar", code: "DHA", name: "Khobar (DHA)", nameAr: "الخبر (DHA)", city: "Khobar" } },
  { aliases: ["makkah", "mecca", "مكة", "مكة المكرمة"], meta: { key: "makkah", code: "MKH", name: "Makkah (MKH)", nameAr: "مكة المكرمة (MKH)", city: "Makkah" } },
  { aliases: ["madinah", "medina", "المدينة المنورة", "المدينة", "المدينه"], meta: { key: "medina", code: "MED", name: "Madinah (MED)", nameAr: "المدينة المنورة (MED)", city: "Madinah" } },
  { aliases: ["abha", "أبها"], meta: { key: "abha", code: "AHB", name: "Abha (AHB)", nameAr: "أبها (AHB)", city: "Abha" } },
  { aliases: ["tabuk", "تبوك"], meta: { key: "tabuk", code: "TUU", name: "Tabuk (TUU)", nameAr: "تبوك (TUU)", city: "Tabuk" } },
  { aliases: ["taif", "الطائف"], meta: { key: "taif", code: "TIF", name: "Taif (TIF)", nameAr: "الطائف (TIF)", city: "Taif" } },
  { aliases: ["qassim", "buraidah", "القصيم"], meta: { key: "qassim", code: "ELQ", name: "Qassim (ELQ)", nameAr: "القصيم (ELQ)", city: "Qassim" } },
  { aliases: ["hail", "حائل"], meta: { key: "hail", code: "HAS", name: "Hail (HAS)", nameAr: "حائل (HAS)", city: "Hail" } },
  { aliases: ["jazan", "جازان"], meta: { key: "jazan", code: "GIZ", name: "Jazan (GIZ)", nameAr: "جازان (GIZ)", city: "Jazan" } },
  { aliases: ["najran", "نجران"], meta: { key: "najran", code: "EAM", name: "Najran (EAM)", nameAr: "نجران (EAM)", city: "Najran" } },
  { aliases: ["yanbu", "ينبع"], meta: { key: "yanbu", code: "YNB", name: "Yanbu (YNB)", nameAr: "ينبع (YNB)", city: "Yanbu" } },
  { aliases: ["jubail", "الجبيل"], meta: { key: "jubail", code: "QJB", name: "Jubail (QJB)", nameAr: "الجبيل (QJB)", city: "Jubail" } },
  { aliases: ["al-ahsa", "hofuf", "الأحساء"], meta: { key: "al-ahsa", code: "HOF", name: "Al-Ahsa (HOF)", nameAr: "الأحساء (HOF)", city: "Al-Ahsa" } },
  { aliases: ["alula", "العلا"], meta: { key: "alula", code: "ULH", name: "AlUla (ULH)", nameAr: "العلا (ULH)", city: "AlUla" } },
  { aliases: ["neom", "نيوم"], meta: { key: "neom", code: "NUM", name: "NEOM (NUM)", nameAr: "نيوم (NUM)", city: "NEOM" } },

  // UAE (AE)
  { aliases: ["dubai", "دبي"], meta: { key: "dubai", code: "DXB", name: "Dubai (DXB)", nameAr: "دبي (DXB)", city: "Dubai" } },
  { aliases: ["abu dhabi", "abudhabi", "أبو ظبي", "ابوظبي", "أبوظبي"], meta: { key: "abudhabi", code: "AUH", name: "Abu Dhabi (AUH)", nameAr: "أبوظبي (AUH)", city: "Abu Dhabi" } },
  { aliases: ["sharjah", "الشارقة", "الشارقه"], meta: { key: "sharjah", code: "SHJ", name: "Sharjah (SHJ)", nameAr: "الشارقة (SHJ)", city: "Sharjah" } },
  { aliases: ["ajman", "عجمان"], meta: { key: "ajman", code: "AJM", name: "Ajman (AJM)", nameAr: "عجمان (AJM)", city: "Ajman" } },
  { aliases: ["al ain", "العين"], meta: { key: "al ain", code: "AAN", name: "Al Ain (AAN)", nameAr: "العين (AAN)", city: "Al Ain" } },
  { aliases: ["ras al khaimah", "رأس الخيمة"], meta: { key: "ras al khaimah", code: "RKT", name: "Ras Al Khaimah (RKT)", nameAr: "رأس الخيمة (RKT)", city: "Ras Al Khaimah" } },
  { aliases: ["fujairah", "الفجيرة"], meta: { key: "fujairah", code: "FJR", name: "Fujairah (FJR)", nameAr: "الفجيرة (FJR)", city: "Fujairah" } },

  // Iraq (IQ)
  { aliases: ["baghdad", "بغداد"], meta: { key: "baghdad", code: "BGW", name: "Baghdad (BGW)", nameAr: "بغداد (BGW)", city: "Baghdad" } },
  { aliases: ["basra", "البصرة"], meta: { key: "basra", code: "BSR", name: "Basra (BSR)", nameAr: "البصرة (BSR)", city: "Basra" } },
  { aliases: ["erbil", "أربيل"], meta: { key: "erbil", code: "EBL", name: "Erbil (EBL)", nameAr: "أربيل (EBL)", city: "Erbil" } },
  { aliases: ["sulaymaniyah", "السليمانية"], meta: { key: "sulaymaniyah", code: "ISU", name: "Sulaymaniyah (ISU)", nameAr: "السليمانية (ISU)", city: "Sulaymaniyah" } },
  { aliases: ["najaf", "النجف"], meta: { key: "najaf", code: "NJF", name: "Najaf (NJF)", nameAr: "النجف (NJF)", city: "Najaf" } },
  { aliases: ["kirkuk", "كركوك"], meta: { key: "kirkuk", code: "KIK", name: "Kirkuk (KIK)", nameAr: "كركوك (KIK)", city: "Kirkuk" } },
  { aliases: ["mosul", "الموصل"], meta: { key: "mosul", code: "OSM", name: "Mosul (OSM)", nameAr: "الموصل (OSM)", city: "Mosul" } },
  { aliases: ["karbala", "كربلاء"], meta: { key: "karbala", code: "KRB", name: "Karbala (KRB)", nameAr: "كربلاء (KRB)", city: "Karbala" } },

  // Qatar (QA)
  { aliases: ["doha", "الدوحة", "الدوحه"], meta: { key: "doha", code: "DOH", name: "Doha (DOH)", nameAr: "الدوحة (DOH)", city: "Doha" } },
  { aliases: ["al wakrah", "الوكرة"], meta: { key: "al wakrah", code: "WKR", name: "Al Wakrah (WKR)", nameAr: "الوكرة (WKR)", city: "Al Wakrah" } },
  { aliases: ["al khor", "الخور"], meta: { key: "al khor", code: "KHR", name: "Al Khor (KHR)", nameAr: "الخور (KHR)", city: "Al Khor" } },
  { aliases: ["al rayyan", "alrayyan", "الريان"], meta: { key: "al rayyan", code: "RYN", name: "Al Rayyan (RYN)", nameAr: "الريان (RYN)", city: "Al Rayyan" } },
  { aliases: ["lusail", "لوسيل"], meta: { key: "lusail", code: "LSL", name: "Lusail (LSL)", nameAr: "لوسيل (LSL)", city: "Lusail" } },

  // Bahrain (BH)
  { aliases: ["manama", "bahrain", "المنامة", "المنامه", "البحرين"], meta: { key: "manama", code: "BAH", name: "Manama (BAH)", nameAr: "المنامة (BAH)", city: "Manama" } },
  { aliases: ["muharraq", "المحرق"], meta: { key: "muharraq", code: "MUQ", name: "Muharraq (MUQ)", nameAr: "المحرق (MUQ)", city: "Muharraq" } },
  { aliases: ["riffa", "الرفاع"], meta: { key: "riffa", code: "RIF", name: "Riffa (RIF)", nameAr: "الرفاع (RIF)", city: "Riffa" } },

  // Kuwait (KW)
  { aliases: ["kuwait", "kuwait city", "الكويت", "مدينة الكويت"], meta: { key: "kuwait", code: "KWI", name: "Kuwait City (KWI)", nameAr: "الكويت (KWI)", city: "Kuwait City" } },
  { aliases: ["hawalli", "حولي"], meta: { key: "hawalli", code: "HWL", name: "Hawalli (HWL)", nameAr: "حولي (HWL)", city: "Hawalli" } },
  { aliases: ["salmiya", "السالمية"], meta: { key: "salmiya", code: "SLM", name: "Salmiya (SLM)", nameAr: "السالمية (SLM)", city: "Salmiya" } },
  { aliases: ["ahmadi", "الأحمدي"], meta: { key: "ahmadi", code: "AHM", name: "Al Ahmadi (AHM)", nameAr: "الأحمدي (AHM)", city: "Al Ahmadi" } },

  // Jordan (JO)
  { aliases: ["amman", "عمان", "عمّان"], meta: { key: "amman", code: "AMM", name: "Amman (AMM)", nameAr: "عمّان (AMM)", city: "Amman" } },
  { aliases: ["aqaba", "العقبة", "عقبة"], meta: { key: "aqaba", code: "AQJ", name: "Aqaba (AQJ)", nameAr: "العقبة (AQJ)", city: "Aqaba" } },
  { aliases: ["irbid", "إربد", "اربد"], meta: { key: "irbid", code: "IRB", name: "Irbid (IRB)", nameAr: "إربد (IRB)", city: "Irbid" } },
  { aliases: ["zarqa", "الزرقاء"], meta: { key: "zarqa", code: "ZQA", name: "Zarqa (ZQA)", nameAr: "الزرقاء (ZQA)", city: "Zarqa" } },

  // Oman (OM)
  { aliases: ["muscat", "مسقط"], meta: { key: "muscat", code: "MCT", name: "Muscat (MCT)", nameAr: "مسقط (MCT)", city: "Muscat" } },
  { aliases: ["salalah", "صلالة"], meta: { key: "salalah", code: "SLL", name: "Salalah (SLL)", nameAr: "صلالة (SLL)", city: "Salalah" } },
  { aliases: ["sohar", "صحار"], meta: { key: "sohar", code: "OHS", name: "Sohar (OHS)", nameAr: "صحار (OHS)", city: "Sohar" } },
  { aliases: ["nizwa", "نزوى"], meta: { key: "nizwa", code: "NZW", name: "Nizwa (NZW)", nameAr: "نزوى (NZW)", city: "Nizwa" } },
  { aliases: ["duqm", "الدقم"], meta: { key: "duqm", code: "DQM", name: "Duqm (DQM)", nameAr: "الدقم (DQM)", city: "Duqm" } },

  // Morocco (MA)
  { aliases: ["casablanca", "الدار البيضاء"], meta: { key: "casablanca", code: "CMN", name: "Casablanca (CMN)", nameAr: "الدار البيضاء (CMN)", city: "Casablanca" } },
  { aliases: ["rabat", "الرباط"], meta: { key: "rabat", code: "RBA", name: "Rabat (RBA)", nameAr: "الرباط (RBA)", city: "Rabat" } },
  { aliases: ["marrakesh", "marrakech", "مراكش"], meta: { key: "marrakesh", code: "RAK", name: "Marrakesh (RAK)", nameAr: "مراكش (RAK)", city: "Marrakesh" } },
  { aliases: ["tangier", "طنجة"], meta: { key: "tangier", code: "TNG", name: "Tangier (TNG)", nameAr: "طنجة (TNG)", city: "Tangier" } },
  { aliases: ["agadir", "أكادير"], meta: { key: "agadir", code: "AGA", name: "Agadir (AGA)", nameAr: "أكادير (AGA)", city: "Agadir" } },

  // Tunisia (TN)
  { aliases: ["tunis", "تونس"], meta: { key: "tunis", code: "TUN", name: "Tunis (TUN)", nameAr: "تونس (TUN)", city: "Tunis" } },
  { aliases: ["sfax", "صفاقس"], meta: { key: "sfax", code: "SFA", name: "Sfax (SFA)", nameAr: "صفاقس (SFA)", city: "Sfax" } },
  { aliases: ["sousse", "سوسة"], meta: { key: "sousse", code: "QSO", name: "Sousse (QSO)", nameAr: "سوسة (QSO)", city: "Sousse" } },

  // Algeria (DZ)
  { aliases: ["algiers", "الجزائر"], meta: { key: "algiers", code: "ALG", name: "Algiers (ALG)", nameAr: "الجزائر (ALG)", city: "Algiers" } },
  { aliases: ["oran", "وهران"], meta: { key: "oran", code: "ORN", name: "Oran (ORN)", nameAr: "وهران (ORN)", city: "Oran" } },
  { aliases: ["constantine", "قسنطينة"], meta: { key: "constantine", code: "CZL", name: "Constantine (CZL)", nameAr: "قسنطينة (CZL)", city: "Constantine" } },

  // Lebanon (LB)
  { aliases: ["beirut", "بيروت"], meta: { key: "beirut", code: "BEY", name: "Beirut (BEY)", nameAr: "بيروت (BEY)", city: "Beirut" } },
  { aliases: ["sidon", "صيدا"], meta: { key: "sidon", code: "SDN", name: "Sidon (SDN)", nameAr: "صيدا (SDN)", city: "Sidon" } },

  // Libya (LY)
  { aliases: ["benghazi", "بنغازي"], meta: { key: "benghazi", code: "BEN", name: "Benghazi (BEN)", nameAr: "بنغازي (BEN)", city: "Benghazi" } },
  { aliases: ["misrata", "مصراتة"], meta: { key: "misrata", code: "MRA", name: "Misrata (MRA)", nameAr: "مصراتة (MRA)", city: "Misrata" } },
  { aliases: ["tripoli", "طرابلس"], meta: { key: "tripoli", code: "TIP", name: "Tripoli (TIP)", nameAr: "طرابلس (TIP)", city: "Tripoli" } },

  // Sudan (SD)
  { aliases: ["khartoum", "الخرطوم"], meta: { key: "khartoum", code: "KRT", name: "Khartoum (KRT)", nameAr: "الخرطوم (KRT)", city: "Khartoum" } },
  { aliases: ["port sudan", "بورتسودان"], meta: { key: "port sudan", code: "PZU", name: "Port Sudan (PZU)", nameAr: "بورتسودان (PZU)", city: "Port Sudan" } },

  // Syria (SY)
  { aliases: ["damascus", "دمشق"], meta: { key: "damascus", code: "DAM", name: "Damascus (DAM)", nameAr: "دمشق (DAM)", city: "Damascus" } },
  { aliases: ["aleppo", "حلب"], meta: { key: "aleppo", code: "ALP", name: "Aleppo (ALP)", nameAr: "حلب (ALP)", city: "Aleppo" } },
  { aliases: ["latakia", "اللاذقية"], meta: { key: "latakia", code: "LTK", name: "Latakia (LTK)", nameAr: "اللاذقية (LTK)", city: "Latakia" } },

  // Yemen (YE)
  { aliases: ["sanaa", "صنعاء"], meta: { key: "sanaa", code: "SAH", name: "Sanaa (SAH)", nameAr: "صنعاء (SAH)", city: "Sanaa" } },
  { aliases: ["aden", "عدن"], meta: { key: "aden", code: "ADE", name: "Aden (ADE)", nameAr: "عدن (ADE)", city: "Aden" } },
  { aliases: ["mukalla", "المكلا"], meta: { key: "mukalla", code: "RIY", name: "Mukalla (RIY)", nameAr: "المكلا (RIY)", city: "Mukalla" } },

  // Palestine (PS)
  { aliases: ["ramallah", "رام الله"], meta: { key: "ramallah", code: "RAM", name: "Ramallah (RAM)", nameAr: "رام الله (RAM)", city: "Ramallah" } },
  { aliases: ["gaza", "غزة"], meta: { key: "gaza", code: "GZA", name: "Gaza (GZA)", nameAr: "غزة (GZA)", city: "Gaza" } },
  { aliases: ["nablus", "نابلس"], meta: { key: "nablus", code: "NBL", name: "Nablus (NBL)", nameAr: "نابلس (NBL)", city: "Nablus" } },
  { aliases: ["bethlehem", "بيت لحم"], meta: { key: "bethlehem", code: "BTL", name: "Bethlehem (BTL)", nameAr: "بيت لحم (BTL)", city: "Bethlehem" } },

  // Mauritania (MR)
  { aliases: ["nouakchott", "نواكشوط"], meta: { key: "nouakchott", code: "NKC", name: "Nouakchott (NKC)", nameAr: "نواكشوط (NKC)", city: "Nouakchott" } },
  { aliases: ["nouadhibou", "نواذيبو"], meta: { key: "nouadhibou", code: "NDB", name: "Nouadhibou (NDB)", nameAr: "نواذيبو (NDB)", city: "Nouadhibou" } },

  // Djibouti (DJ)
  { aliases: ["djibouti", "جيبوتي"], meta: { key: "djibouti", code: "JIB", name: "Djibouti (JIB)", nameAr: "جيبوتي (JIB)", city: "Djibouti" } },

  // Somalia (SO)
  { aliases: ["mogadishu", "مقديشو"], meta: { key: "mogadishu", code: "MGQ", name: "Mogadishu (MGQ)", nameAr: "مقديشو (MGQ)", city: "Mogadishu" } },
  { aliases: ["hargeisa", "هرجيسا"], meta: { key: "hargeisa", code: "HGA", name: "Hargeisa (HGA)", nameAr: "هرجيسا (HGA)", city: "Hargeisa" } },

  // Comoros (KM)
  { aliases: ["moroni", "موروني"], meta: { key: "moroni", code: "HAH", name: "Moroni (HAH)", nameAr: "موروني (HAH)", city: "Moroni" } },
];

function resolveCanonicalCity(rawCity: string, fallbackCode: string): CanonicalCityMeta {
  const normalized = rawCity.trim().toLowerCase();
  for (const entry of CANONICAL_CITIES) {
    if (entry.aliases.some((a) => normalized === a || normalized.includes(a))) {
      return entry.meta;
    }
  }
  const cleanCity = rawCity.trim() || fallbackCode.trim() || "Branch";
  return {
    key: cleanCity.toLowerCase(),
    code: (fallbackCode || cleanCity.slice(0, 3)).trim().toUpperCase(),
    name: cleanCity,
    nameAr: cleanCity,
    city: cleanCity,
  };
}

export interface PartnerOfferInternal {
  vehicleId: string;
  ownerCompanyId: string;
  variantId: string;
  branchIds: Set<string>;
  country: string;
  currency: string;
  displayName: string;
  category: string;
  imageUrl: string | null;
  companyName: string;
  specifications: {
    seats: number;
    doors: number;
    bags: number;
    transmission: string;
    fuel: string;
    fuelTypes: string[];
    airConditioning: boolean;
  };
  mileagePolicy: string;
  mileage: number;
  includedKmPerDay: number;
  extraKmPrice: number;
  excess: number;
  fuelPolicy: string;
  deliveryPolicy: string;
  instantConfirmation: boolean;
  securityDeposit: {
    amount: number;
    currency: string;
    required: boolean;
    refundable: boolean;
    collectedAt: "PICKUP";
    policy: string;
  };
  dailyRate1to2: number;
  dailyRate3to7: number;
  dailyRate8Plus: number;
  vehicles: FleetVehicleRecord[];
}

function deterministicUuid(seed: string): string {
  const hex = crypto.createHash("sha256").update(seed).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

function computeRateForDays(offer: PartnerOfferInternal, days: number): number {
  if (days >= 8) {
    return Number(offer.dailyRate8Plus || offer.dailyRate3to7 || offer.dailyRate1to2 || 0);
  }
  if (days >= 3) {
    return Number(offer.dailyRate3to7 || offer.dailyRate1to2 || 0);
  }
  return Number(offer.dailyRate1to2 || offer.dailyRate3to7 || offer.dailyRate8Plus || 0);
}

function parseDateRangeDays(pickupDate: string, returnDate: string): number {
  const dateRe = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRe.test(pickupDate) || !dateRe.test(returnDate)) {
    throw new PartnerApiError(400, "INVALID_RENTAL_PERIOD", "Dates must use YYYY-MM-DD format.");
  }
  const startMs = new Date(`${pickupDate}T00:00:00Z`).getTime();
  const endMs = new Date(`${returnDate}T00:00:00Z`).getTime();
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) {
    throw new PartnerApiError(
      400,
      "INVALID_RENTAL_PERIOD",
      "return_date must be on or after pickup_date.",
    );
  }
  return Math.max(1, Math.ceil((endMs - startMs) / (1000 * 60 * 60 * 24)));
}

function buildRateCard(offer: PartnerOfferInternal) {
  const rates: Array<{
    unit: "DAY";
    unitDays: number;
    amount: number;
    dailyEquivalent: number;
    minRentalDays: number;
    maxRentalDays: number | null;
  }> = [];

  if (offer.dailyRate1to2 > 0) {
    rates.push({
      unit: "DAY",
      unitDays: 1,
      amount: offer.dailyRate1to2,
      dailyEquivalent: offer.dailyRate1to2,
      minRentalDays: 1,
      maxRentalDays: 2,
    });
  }
  if (offer.dailyRate3to7 > 0) {
    rates.push({
      unit: "DAY",
      unitDays: 1,
      amount: offer.dailyRate3to7,
      dailyEquivalent: offer.dailyRate3to7,
      minRentalDays: 3,
      maxRentalDays: 7,
    });
  }
  if (offer.dailyRate8Plus > 0) {
    rates.push({
      unit: "DAY",
      unitDays: 1,
      amount: offer.dailyRate8Plus,
      dailyEquivalent: offer.dailyRate8Plus,
      minRentalDays: 8,
      maxRentalDays: null,
    });
  }

  return {
    currency: offer.currency,
    schema: "REVIX_RATE_CARD_V1",
    quoteRequiredForExactRental: true,
    taxesIncluded: null,
    rates,
  };
}

export class PartnerOfferService {
  private readonly store: AuthDataStore;
  private readonly emailAdapter?: EmailDeliveryAdapter;

  constructor(store: AuthDataStore, emailAdapter?: EmailDeliveryAdapter) {
    this.store = store;
    this.emailAdapter = emailAdapter;
  }

  async getLocations(parentCompany: CompanyRecord, options?: PartnerScopeOptions): Promise<PartnerLocationDto[]> {
    const includeNetwork = options?.includeNetwork ?? parentCompany.operatingMode === "network_main";
    const grouped = new Map<string, PartnerLocationDto>();

    const addBranch = (
      b: { id: string; code: string; name: string; city: string; countryCode: string; currencyCode?: string },
      ownerCompanyId: string,
      ownerCompanyName: string,
      fallbackCountry: string,
      fallbackCurrency: string,
    ) => {
      const country = (b.countryCode || fallbackCountry || "SA").trim().toUpperCase();
      const currency = (b.currencyCode || fallbackCurrency || "SAR").trim().toUpperCase();
      const canonical = resolveCanonicalCity(b.city || b.name, b.code);
      const groupKey = `${country}|${canonical.key}`;
      const ref: PartnerBranchRef = { branchId: b.id, ownerCompanyId, companyName: ownerCompanyName, country, currency, branchCode: b.code };
      const existing = grouped.get(groupKey);
      if (existing) {
        existing._branchRefs.push(ref);
        return;
      }
      grouped.set(groupKey, {
        id: deterministicUuid(`${parentCompany.id}|loc|${groupKey}`),
        code: canonical.code,
        name: canonical.name,
        nameAr: canonical.nameAr,
        city: canonical.city,
        country,
        currency: (parentCompany.baseCurrency || currency).trim().toUpperCase(),
        type: "city",
        category: "City",
        companyName: ownerCompanyName,
        _branchRefs: [ref],
      });
    };

    const [ownBranches, links] = await Promise.all([
      this.store.listBranchesByCompanyId(parentCompany.id),
      includeNetwork ? this.store.listNetworkLinksForMain(parentCompany.id) : Promise.resolve([]),
    ]);
    for (const b of ownBranches) {
      if (!b.isActive) continue;
      addBranch(b, parentCompany.id, parentCompany.name, parentCompany.countryCode, parentCompany.baseCurrency);
    }

    if (includeNetwork && links.length > 0) {
      const activeLinks = links.filter((l) => l.status === "active");
      const linkResults = await Promise.all(
        activeLinks.map(async (link) => {
          const [localCompany, localBranches, permitted] = await Promise.all([
            this.store.findCompanyById(link.localCompanyId),
            this.store.listBranchesByCompanyId(link.localCompanyId),
            this.store.listNetworkPermittedBranches(link.id),
          ]);
          return { localCompany, localBranches, permitted };
        }),
      );
      for (const { localCompany, localBranches, permitted } of linkResults) {
        if (!localCompany) continue;
        const permittedIds = new Set(permitted.map((p) => p.branchId));
        for (const b of localBranches) {
          if (!b.isActive) continue;
          if (permittedIds.size > 0 && !permittedIds.has(b.id)) continue;
          addBranch(b, localCompany.id, localCompany.name, localCompany.countryCode, localCompany.baseCurrency);
        }
      }
    }

    return Array.from(grouped.values());
  }

  private resolveLocation(
    locations: PartnerLocationDto[],
    identifier: string,
    codeOnError = "INVALID_LOCATION",
  ): PartnerLocationDto {
    const q = identifier.trim().toLowerCase();
    const parenCode = q.match(/\(([a-z]{3})\)/i)?.[1]?.toLowerCase() ?? "";
    const match = locations.find(
      (l) =>
        l.id.toLowerCase() === q ||
        l.code.toLowerCase() === q ||
        (parenCode !== "" && l.code.toLowerCase() === parenCode) ||
        l.city.toLowerCase() === q ||
        l.name.toLowerCase() === q ||
        l.nameAr.toLowerCase() === q ||
        l._branchRefs.some(
          (ref) => ref.branchId.toLowerCase() === q || ref.branchCode.toLowerCase() === q,
        ),
    );
    if (!match) {
      throw new PartnerApiError(400, codeOnError, `Unknown location identifier: ${identifier}`);
    }
    return match;
  }

  async buildOffers(parentCompany: CompanyRecord, options?: PartnerScopeOptions): Promise<{
    locations: PartnerLocationDto[];
    offers: PartnerOfferInternal[];
  }> {
    const includeNetwork = options?.includeNetwork ?? parentCompany.operatingMode === "network_main";
    const [locations, allVehicles, photos, website] = await Promise.all([
      this.getLocations(parentCompany, { includeNetwork }),
      this.store.listFleetVehicles(parentCompany.id, { includeNetwork }),
      this.store.listVehiclePhotos(parentCompany.id),
      this.store.getCompanyWebsite(parentCompany.id),
    ]);

    // Strict completeness gate (applies to BOTH Partner API and Storefront website):
    // A company's vehicles must NOT appear unless profit margin and at least 1 active extra are configured.
    const hasProfitMargin = Boolean(
      website && website.profitMarginType !== "none" && Number(website.profitMarginValue) > 0,
    );
    const activeExtras = website
      ? await this.store.listStorefrontExtras(website.id, { activeOnly: true })
      : [];
    if (!hasProfitMargin || activeExtras.length === 0) {
      return { locations, offers: [] };
    }

    const branchRefById = new Map<string, PartnerBranchRef>();
    for (const loc of locations) {
      for (const ref of loc._branchRefs) {
        branchRefById.set(ref.branchId, ref);
      }
    }
    const photoByNameMap = new Map<string, string>();
    for (const p of photos) {
      const key = p.vehicleName.trim().toLowerCase();
      if (p.photoUrl && key && !photoByNameMap.has(key)) {
        photoByNameMap.set(key, p.photoUrl);
      }
    }

    const offersMap = new Map<string, PartnerOfferInternal>();

    for (const v of allVehicles) {
      if (!v.branchId) continue;
      const ref = branchRefById.get(v.branchId);
      if (!ref) continue;
      if (v.status !== "available") continue;

      const variant = v.variant;
      if (!variant) continue;

      // Strict completeness check: photo + specifications + pricing + inclusions required
      if (!Array.isArray(v.inclusions) || v.inclusions.length === 0) continue;
      const fullVariantName = `${variant.make} ${variant.model}${variant.trim ? ` ${variant.trim}` : ""} ${variant.modelYear}`.toLowerCase();
      const shortVariantName = `${variant.make} ${variant.model} ${variant.modelYear}`.toLowerCase();
      const makeModelName = `${variant.make} ${variant.model}`.trim().toLowerCase();
      const imageUrl =
        v.photoUrl ||
        photoByNameMap.get(fullVariantName) ||
        photoByNameMap.get(shortVariantName) ||
        photoByNameMap.get(makeModelName) ||
        null;
      if (!imageUrl) continue;

      const seats = Number(variant.seatingCapacity ?? 0);
      const transmission = (variant.transmission || "").toUpperCase();
      const fuel = (variant.fuelType || "").toUpperCase();
      if (seats <= 0 || !transmission || !fuel) continue;

      const r1 = Number(v.dailyRate1to2 || 0);
      const r2 = Number(v.dailyRate3to7 || 0);
      const r3 = Number(v.dailyRate8Plus || 0);
      if (r1 <= 0 && r2 <= 0 && r3 <= 0) continue;

      const ownerCompanyId = v.companyId || ref.ownerCompanyId;
      const country = ref.country;
      const currency = ref.currency;
      const groupKey = `${ownerCompanyId}|${v.variantId}|${country}|${currency}|${r1}|${r2}|${r3}`;
      const vehicleId = deterministicUuid(groupKey);

      const existing = offersMap.get(groupKey);
      if (existing) {
        existing.branchIds.add(v.branchId);
        existing.vehicles.push(v);
        continue;
      }

      const displayName = `${variant.make} ${variant.model}${variant.trim ? ` ${variant.trim}` : ""} ${variant.modelYear}`;
      const category = (variant.category || "SEDAN").toUpperCase();
      const depositAmt = Number(v.securityDeposit ?? 0);
      const kmLimit = Number(v.dailyKmLimit || 250);
      const mileagePolicy =
        v.mileagePolicy === "unlimited" ? "Unlimited" : `Limited ${kmLimit} km/day`;

      offersMap.set(groupKey, {
        vehicleId,
        ownerCompanyId,
        variantId: v.variantId,
        branchIds: new Set([v.branchId]),
        country,
        currency,
        displayName,
        category,
        imageUrl,
        companyName: ref.companyName || v.companyName || parentCompany.name,
        specifications: {
          seats,
          doors: 4,
          bags: seats >= 7 ? 4 : 2,
          transmission,
          fuel,
          fuelTypes: [fuel],
          airConditioning: true,
        },
        mileagePolicy,
        mileage: v.mileagePolicy === "unlimited" ? 0 : kmLimit,
        includedKmPerDay: v.mileagePolicy === "unlimited" ? 0 : kmLimit,
        extraKmPrice: Number(v.extraKmRate || 0),
        excess: Number(v.damageExcess || 0),
        fuelPolicy: v.fuelPolicy || "Same to same",
        deliveryPolicy: v.deliveryPolicy || "Counter pickup at branch",
        instantConfirmation: Boolean(v.instantConfirmation),
        securityDeposit: {
          amount: depositAmt,
          currency,
          required: depositAmt > 0,
          refundable: true,
          collectedAt: "PICKUP",
          policy:
            depositAmt > 0
              ? "Refundable card hold collected at pickup and released after return under the rental terms."
              : "No security deposit hold is required.",
        },
        dailyRate1to2: r1,
        dailyRate3to7: r2,
        dailyRate8Plus: r3,
        vehicles: [v],
      });
    }

    return { locations, offers: Array.from(offersMap.values()) };
  }

  async getCatalog(
    parentCompany: CompanyRecord,
    query: { limit?: number; cursor?: string; category?: string; transmission?: string },
    options?: PartnerScopeOptions,
  ) {
    const { offers } = await this.buildOffers(parentCompany, options);
    let filtered = offers;
    if (query.category) {
      const c = query.category.trim().toUpperCase();
      filtered = filtered.filter((o) => o.category === c);
    }
    if (query.transmission) {
      const t = query.transmission.trim().toUpperCase();
      filtered = filtered.filter((o) => o.specifications.transmission === t);
    }

    const limit = Math.min(50, Math.max(1, Number(query.limit || 20)));
    const offset = query.cursor ? Math.max(0, Number.parseInt(query.cursor, 10) || 0) : 0;
    const slice = filtered.slice(offset, offset + limit);
    const hasMore = offset + limit < filtered.length;

    return {
      data: slice.map((o) => ({
        vehicleId: o.vehicleId,
        displayName: o.displayName,
        category: o.category,
        imageUrl: o.imageUrl,
        companyName: o.companyName,
        specifications: o.specifications,
        mileagePolicy: o.mileagePolicy,
        mileage: o.mileage,
        includedKmPerDay: o.includedKmPerDay,
        extraKmPrice: o.extraKmPrice,
        excess: o.excess,
        securityDeposit: o.securityDeposit,
        pricing: buildRateCard(o),
      })),
      pagination: {
        nextCursor: hasMore ? String(offset + limit) : null,
        hasMore,
      },
    };
  }

  private async countAvailableUnitsForOffer(
    offer: PartnerOfferInternal,
    branchId: string,
    pickupDate: string,
    returnDate: string,
    prefetched?: {
      contracts: Awaited<ReturnType<AuthDataStore["listRentalContracts"]>>;
      reservations: Awaited<ReturnType<AuthDataStore["listReservations"]>>;
    },
  ): Promise<number> {
    const branchVehicles = offer.vehicles.filter(
      (v) => v.branchId === branchId && v.status === "available",
    );
    if (branchVehicles.length === 0) return 0;

    const [contracts, reservations] = prefetched
      ? [prefetched.contracts, prefetched.reservations]
      : await Promise.all([
          this.store.listRentalContracts(offer.ownerCompanyId),
          this.store.listReservations(offer.ownerCompanyId),
        ]);

    const busyVehicleIds = new Set(
      contracts
        .filter(
          (c) =>
            c.status === "active" &&
            c.startDate <= returnDate &&
            c.endDate >= pickupDate,
        )
        .map((c) => c.vehicleId),
    );

    const freePhysical = branchVehicles.filter((v) => !busyVehicleIds.has(v.id)).length;
    const overlappingReservations = reservations.filter(
      (r) =>
        (r.status === "pending" || r.status === "confirmed") &&
        r.branchId === branchId &&
        r.variantId === offer.variantId &&
        r.pickupDate <= returnDate &&
        r.returnDate >= pickupDate,
    ).length;

    return Math.max(0, freePhysical - overlappingReservations);
  }

  async searchAvailability(
    parentCompany: CompanyRecord,
    params: {
      pickup_location: string;
      return_location?: string;
      pickup_date: string;
      return_date: string;
      pickup_time?: string;
      return_time?: string;
      driver_age: number;
      page?: number;
      limit?: number;
      vehicle_id?: string;
      category?: string;
      transmission?: string;
    },
    options?: PartnerScopeOptions,
  ) {
    const durationDays = parseDateRangeDays(params.pickup_date, params.return_date);
    if (!Number.isInteger(params.driver_age) || params.driver_age < 18 || params.driver_age > 120) {
      throw new PartnerApiError(400, "VALIDATION_ERROR", "driver_age must be an integer between 18 and 120.");
    }

    const { locations, offers } = await this.buildOffers(parentCompany, options);
    const pickupLoc = this.resolveLocation(locations, params.pickup_location, "INVALID_LOCATION");
    if (params.return_location) {
      this.resolveLocation(locations, params.return_location, "INVALID_LOCATION");
    }

    let candidates = offers.filter((o) =>
      pickupLoc._branchRefs.some(
        (ref) => ref.ownerCompanyId === o.ownerCompanyId && o.branchIds.has(ref.branchId),
      ),
    );
    if (params.vehicle_id) {
      candidates = candidates.filter((o) => o.vehicleId === params.vehicle_id);
    }
    if (params.category) {
      const c = params.category.trim().toUpperCase();
      candidates = candidates.filter((o) => o.category === c);
    }
    if (params.transmission) {
      const t = params.transmission.trim().toUpperCase();
      candidates = candidates.filter((o) => o.specifications.transmission === t);
    }

    // Prefetch contracts & reservations ONCE per unique ownerCompanyId (eliminates N+1 queries)
    const uniqueOwnerIds = Array.from(new Set(candidates.map((o) => o.ownerCompanyId)));
    const prefetchedByOwner = new Map<
      string,
      {
        contracts: Awaited<ReturnType<AuthDataStore["listRentalContracts"]>>;
        reservations: Awaited<ReturnType<AuthDataStore["listReservations"]>>;
      }
    >();
    await Promise.all(
      uniqueOwnerIds.map(async (ownerId) => {
        const [contracts, reservations] = await Promise.all([
          this.store.listRentalContracts(ownerId),
          this.store.listReservations(ownerId),
        ]);
        prefetchedByOwner.set(ownerId, { contracts, reservations });
      }),
    );

    const availableItems = [];
    for (const offer of candidates) {
      const matchingRefs = pickupLoc._branchRefs.filter(
        (ref) => ref.ownerCompanyId === offer.ownerCompanyId && offer.branchIds.has(ref.branchId),
      );
      let avail = 0;
      const prefetched = prefetchedByOwner.get(offer.ownerCompanyId);
      for (const ref of matchingRefs) {
        avail += await this.countAvailableUnitsForOffer(
          offer,
          ref.branchId,
          params.pickup_date,
          params.return_date,
          prefetched,
        );
      }
      if (avail <= 0) continue;
      const dailyRate = computeRateForDays(offer, durationDays);
      const totalPrice = Number((dailyRate * durationDays).toFixed(3));
      availableItems.push({
        vehicleId: offer.vehicleId,
        displayName: offer.displayName,
        category: offer.category,
        imageUrl: offer.imageUrl,
        companyName: offer.companyName,
        specifications: {
          seats: offer.specifications.seats,
          doors: offer.specifications.doors,
          fuel: offer.specifications.fuel,
          transmission: offer.specifications.transmission,
          airConditioning: offer.specifications.airConditioning,
          suitcases: offer.specifications.bags,
        },
        includedFeatures: ["Basic Insurance", offer.mileagePolicy],
        fuelPolicy: offer.fuelPolicy,
        deliveryPolicy: offer.deliveryPolicy,
        mileagePolicy: offer.mileagePolicy,
        mileage: offer.mileage,
        includedKmPerDay: offer.includedKmPerDay,
        extraKmPrice: offer.extraKmPrice,
        excess: offer.excess,
        freeCancellation: true,
        instantConfirmation: offer.instantConfirmation,
        pricing: {
          currency: offer.currency,
          durationDays,
          dailyRate,
          totalPrice,
        },
        securityDeposit: offer.securityDeposit,
        availableExtras: [],
      });
    }

    const page = Math.max(1, Number(params.page || 1));
    const limit = Math.min(50, Math.max(1, Number(params.limit || 20)));
    const start = (page - 1) * limit;
    const paged = availableItems.slice(start, start + limit);

    return {
      data: paged,
      pagination: {
        page,
        limit,
        totalCount: availableItems.length,
        hasNextPage: start + limit < availableItems.length,
      },
    };
  }

  async quoteOffer(
    parentCompany: CompanyRecord,
    body: {
      pickup_location: string;
      return_location?: string;
      pickup_date: string;
      return_date: string;
      driver_age: number;
      vehicle_id: string;
      selected_extras?: Array<{ id: string; quantity: number }>;
    },
    options?: PartnerScopeOptions,
  ) {
    const durationDays = parseDateRangeDays(body.pickup_date, body.return_date);
    if (!Number.isInteger(body.driver_age) || body.driver_age < 18 || body.driver_age > 120) {
      throw new PartnerApiError(400, "VALIDATION_ERROR", "driver_age must be an integer between 18 and 120.");
    }

    const { locations, offers } = await this.buildOffers(parentCompany, options);
    const pickupLoc = this.resolveLocation(locations, body.pickup_location, "INVALID_LOCATION");
    if (body.return_location) {
      this.resolveLocation(locations, body.return_location, "INVALID_LOCATION");
    }

    const offer = offers.find(
      (o) =>
        o.vehicleId === body.vehicle_id &&
        pickupLoc._branchRefs.some(
          (ref) => ref.ownerCompanyId === o.ownerCompanyId && o.branchIds.has(ref.branchId),
        ),
    );
    if (!offer) {
      throw new PartnerApiError(404, "VEHICLE_NOT_FOUND", "Vehicle offer not found at pickup location.");
    }

    const matchingRefs = pickupLoc._branchRefs.filter(
      (ref) => ref.ownerCompanyId === offer.ownerCompanyId && offer.branchIds.has(ref.branchId),
    );
    let avail = 0;
    for (const ref of matchingRefs) {
      avail += await this.countAvailableUnitsForOffer(
        offer,
        ref.branchId,
        body.pickup_date,
        body.return_date,
      );
    }
    if (avail <= 0) {
      throw new PartnerApiError(409, "VEHICLE_UNAVAILABLE", "Selected vehicle offer is no longer available.");
    }

    const dailyRate = computeRateForDays(offer, durationDays);
    const vehicleOnlyTotal = Number((dailyRate * durationDays).toFixed(3));

    return {
      vehicleId: offer.vehicleId,
      durationDays,
      selectedExtras: [],
      pricing: {
        currency: offer.currency,
        dailyRate,
        vehicleOnlyTotal,
        paidExtrasTotal: 0,
        totalPrice: vehicleOnlyTotal,
        grandTotal: vehicleOnlyTotal,
      },
      securityDeposit: offer.securityDeposit,
    };
  }

  private formatBookingResponse(
    r: ReservationRecord,
    parentCompany: CompanyRecord,
    vehicleId: string,
    pickupLocationCode: string,
    securityDeposit: PartnerOfferInternal["securityDeposit"],
  ) {
    const statusMap: Record<string, string> = {
      confirmed: "CONFIRMED",
      pending: "AWAITING_SUPPLIER",
      converted: "CONFIRMED",
      cancelled: "CANCELLED",
      no_show: "CANCELLED",
    };

    return {
      bookingReference: r.reservationNumber,
      externalBookingId: r.externalBookingRef,
      status: statusMap[r.status] ?? "CONFIRMED",
      companyName: parentCompany.name,
      vehicleId,
      pickupLocation: pickupLocationCode,
      rentalDurationDays: r.totalDays,
      pricing: {
        currency: r.currencyCode || parentCompany.baseCurrency || "SAR",
        dailyRate: r.dailyRate,
        vehicleOnlyTotal: r.estimatedTotal,
        paidExtrasTotal: 0,
        totalPrice: r.estimatedTotal,
        grandTotal: r.estimatedTotal,
      },
      securityDeposit,
      selectedExtras: [],
      cancelledAt: r.cancelledAt ? r.cancelledAt.toISOString() : null,
    };
  }

  async createBooking(
    parentCompany: CompanyRecord,
    partnerKey: PartnerApiKeyRecord,
    idempotencyKeyHeader: string | undefined,
    body: {
      pickup_location: string;
      return_location?: string;
      pickup_date: string;
      return_date: string;
      pickup_time?: string;
      return_time?: string;
      driver_age: number;
      vehicle_id: string;
      selected_extras?: Array<{ id: string; quantity: number }>;
      external_booking_id: string;
      expected_total: number;
      currency: string;
      notes?: string;
      customer: {
        first_name: string;
        last_name: string;
        email: string;
        phone: string;
        country_of_residence: string;
        flight_number?: string;
      };
    },
  ) {
    const extId = body.external_booking_id?.trim();
    if (!extId) {
      throw new PartnerApiError(400, "VALIDATION_ERROR", "external_booking_id is required.");
    }
    if (
      idempotencyKeyHeader &&
      idempotencyKeyHeader.trim().toLowerCase() !== extId.toLowerCase()
    ) {
      throw new PartnerApiError(
        400,
        "IDEMPOTENCY_KEY_MISMATCH",
        "Idempotency-Key header does not match external_booking_id.",
      );
    }
    if (body.expected_total == null || Number.isNaN(Number(body.expected_total))) {
      throw new PartnerApiError(400, "EXPECTED_PRICE_REQUIRED", "expected_total is required.");
    }

    const durationDays = parseDateRangeDays(body.pickup_date, body.return_date);
    const { locations, offers } = await this.buildOffers(parentCompany);
    const pickupLoc = this.resolveLocation(locations, body.pickup_location, "INVALID_LOCATION");
    const returnLoc = body.return_location
      ? this.resolveLocation(locations, body.return_location, "INVALID_LOCATION")
      : pickupLoc;

    const offer = offers.find(
      (o) =>
        o.vehicleId === body.vehicle_id &&
        pickupLoc._branchRefs.some(
          (ref) => ref.ownerCompanyId === o.ownerCompanyId && o.branchIds.has(ref.branchId),
        ),
    );
    if (!offer) {
      throw new PartnerApiError(404, "VEHICLE_NOT_FOUND", "Vehicle offer not found.");
    }

    // Check idempotency across existing reservations in ownerCompanyId
    const existingReservations = await this.store.listReservations(offer.ownerCompanyId);
    const duplicate = existingReservations.find(
      (r) => r.externalBookingRef?.toLowerCase() === extId.toLowerCase(),
    );
    if (duplicate) {
      if (
        duplicate.partnerKeyId &&
        duplicate.partnerKeyId !== partnerKey.id
      ) {
        throw new PartnerApiError(
          409,
          "IDEMPOTENCY_KEY_REUSED",
          "external_booking_id is already in use.",
        );
      }
      if (
        duplicate.variantId !== offer.variantId ||
        duplicate.pickupDate !== body.pickup_date ||
        duplicate.returnDate !== body.return_date
      ) {
        throw new PartnerApiError(
          409,
          "IDEMPOTENCY_KEY_REUSED",
          "external_booking_id was reused with different booking details.",
        );
      }
      return {
        isReplay: true,
        booking: this.formatBookingResponse(
          duplicate,
          parentCompany,
          offer.vehicleId,
          pickupLoc.code,
          offer.securityDeposit,
        ),
      };
    }

    const matchingRefs = pickupLoc._branchRefs.filter(
      (ref) => ref.ownerCompanyId === offer.ownerCompanyId && offer.branchIds.has(ref.branchId),
    );
    let targetBranchId: string | null = null;
    for (const ref of matchingRefs) {
      const branchAvail = await this.countAvailableUnitsForOffer(
        offer,
        ref.branchId,
        body.pickup_date,
        body.return_date,
      );
      if (branchAvail > 0) {
        targetBranchId = ref.branchId;
        break;
      }
    }
    if (!targetBranchId) {
      throw new PartnerApiError(409, "VEHICLE_UNAVAILABLE", "Vehicle offer is no longer available.");
    }

    const dailyRate = computeRateForDays(offer, durationDays);
    const grandTotal = Number((dailyRate * durationDays).toFixed(3));
    if (
      Math.abs(Number(body.expected_total) - grandTotal) > 0.01 ||
      (body.currency || "").trim().toUpperCase() !== offer.currency
    ) {
      throw new PartnerApiError(
        409,
        "PRICE_CHANGED",
        "The retail total or currency changed. Refresh availability and get customer approval before retrying.",
      );
    }

    // Find or create customer under ownerCompanyId (and mark website + partnerName)
    const fullName = `${body.customer.first_name.trim()} ${body.customer.last_name.trim()}`.trim();
    const customers = await this.store.listCustomers(offer.ownerCompanyId);
    let customer = customers.find(
      (c) =>
        c.phone.trim() === body.customer.phone.trim() ||
        (c.email && c.email.toLowerCase() === body.customer.email.trim().toLowerCase()),
    );
    if (!customer) {
      customer = await this.store.createCustomer({
        companyId: offer.ownerCompanyId,
        fullName,
        phone: body.customer.phone.trim(),
        email: body.customer.email.trim(),
        nationality: body.customer.country_of_residence.trim().toUpperCase(),
        notes: `Partner booking via ${partnerKey.partnerName}`,
        source: "website",
        partnerKeyId: partnerKey.id,
        partnerName: partnerKey.partnerName,
      });
    }

    const returnBranchRef =
      returnLoc._branchRefs.find((r) => r.ownerCompanyId === offer.ownerCompanyId) ??
      returnLoc._branchRefs[0];

    const reservation = await this.store.createReservation({
      companyId: offer.ownerCompanyId,
      branchId: targetBranchId,
      returnBranchId: returnBranchRef?.branchId ?? targetBranchId,
      customerId: customer.id,
      variantId: offer.variantId,
      allowSimilar: true,
      source: "website",
      partnerKeyId: partnerKey.id,
      partnerName: partnerKey.partnerName,
      externalBookingRef: extId,
      externalMetadata: {
        offerId: offer.vehicleId,
        pickupLocationCode: pickupLoc.code,
        flightNumber: body.customer.flight_number || null,
        driverAge: body.driver_age,
        customerEmail: body.customer.email,
        countryOfResidence: body.customer.country_of_residence,
        partnerWebsiteUrl: partnerKey.partnerWebsiteUrl,
      },
      status: "confirmed",
      pickupDate: body.pickup_date,
      pickupTime: body.pickup_time || "10:00",
      returnDate: body.return_date,
      returnTime: body.return_time || "10:00",
      dailyRate,
      totalDays: durationDays,
      estimatedTotal: grandTotal,
      notes: body.notes?.trim() || `Booked via ${partnerKey.partnerName}`,
    });

    // Notify local company (if applicable) AND parent company dynamically via email
    if (this.emailAdapter?.sendPartnerBookingNotificationEmail) {
      const isLocalVehicle = offer.ownerCompanyId !== parentCompany.id;
      const ownerCompany = isLocalVehicle
        ? await this.store.findCompanyById(offer.ownerCompanyId)
        : parentCompany;
      const localCompanyName = ownerCompany?.name ?? parentCompany.name;
      const baseEmailPayload = {
        localCompanyName,
        mainCompanyName: parentCompany.name,
        partnerName: partnerKey.partnerName,
        bookingReference: reservation.reservationNumber,
        externalBookingId: extId,
        vehicleName: offer.displayName,
        vehicleCategory: offer.category,
        vehicleSpecs: `${offer.specifications.transmission} · ${offer.specifications.fuel} · ${offer.specifications.seats} seats`,
        branchName: pickupLoc.nameAr || pickupLoc.name,
        returnBranchName: returnLoc.nameAr || returnLoc.name,
        pickupDate: body.pickup_date,
        pickupTime: body.pickup_time || "10:00",
        returnDate: body.return_date,
        returnTime: body.return_time || "10:00",
        totalDays: durationDays,
        dailyRate,
        totalAmount: grandTotal,
        currency: offer.currency,
        securityDepositAmount: offer.securityDeposit.amount,
        mileagePolicy: offer.mileagePolicy,
        fuelPolicy: offer.fuelPolicy,
        customerName: fullName,
        customerPhone: body.customer.phone.trim(),
        customerEmail: body.customer.email.trim(),
        customerCountry: body.customer.country_of_residence.trim().toUpperCase(),
        driverAge: body.driver_age,
        flightNumber: body.customer.flight_number || undefined,
        notes: body.notes?.trim() || undefined,
        locale: "ar" as const,
      };

      // 1. If the vehicle belongs to a local company, email the local company
      if (isLocalVehicle && ownerCompany?.email) {
        void this.emailAdapter
          .sendPartnerBookingNotificationEmail({
            ...baseEmailPayload,
            toEmail: ownerCompany.email,
            isMainCompanyCopy: false,
          })
          .catch((err) => {
            console.error("[PartnerAPI] failed to send local company booking email:", err);
          });
      }

      // 2. Always email the parent company (avoiding duplicate if same email)
      const parentEmail = parentCompany.email?.trim();
      const localEmail = ownerCompany?.email?.trim();
      if (parentEmail && (!isLocalVehicle || parentEmail.toLowerCase() !== localEmail?.toLowerCase())) {
        void this.emailAdapter
          .sendPartnerBookingNotificationEmail({
            ...baseEmailPayload,
            toEmail: parentEmail,
            isMainCompanyCopy: true,
          })
          .catch((err) => {
            console.error("[PartnerAPI] failed to send parent company booking email:", err);
          });
      }
    }

    return {
      isReplay: false,
      booking: this.formatBookingResponse(
        reservation,
        parentCompany,
        offer.vehicleId,
        pickupLoc.code,
        offer.securityDeposit,
      ),
    };
  }

  private async findPartnerReservation(
    parentCompany: CompanyRecord,
    partnerKey: PartnerApiKeyRecord,
    externalBookingId: string,
  ): Promise<{ reservation: ReservationRecord; ownerCompanyId: string }> {
    const extLower = externalBookingId.trim().toLowerCase();
    const companyIds = [parentCompany.id];
    const links = await this.store.listNetworkLinksForMain(parentCompany.id);
    for (const l of links) {
      if (l.status === "active") companyIds.push(l.localCompanyId);
    }

    for (const cid of companyIds) {
      const list = await this.store.listReservations(cid);
      const match = list.find(
        (r) =>
          r.externalBookingRef?.toLowerCase() === extLower &&
          (!r.partnerKeyId || r.partnerKeyId === partnerKey.id),
      );
      if (match) return { reservation: match, ownerCompanyId: cid };
    }

    throw new PartnerApiError(404, "PARTNER_BOOKING_NOT_FOUND", "Booking not found.");
  }

  async getBooking(
    parentCompany: CompanyRecord,
    partnerKey: PartnerApiKeyRecord,
    externalBookingId: string,
  ) {
    const { reservation } = await this.findPartnerReservation(
      parentCompany,
      partnerKey,
      externalBookingId,
    );
    const meta = (reservation.externalMetadata ?? {}) as Record<string, unknown>;
    const offerId = String(meta.offerId || reservation.variantId);
    const pickupCode = String(meta.pickupLocationCode || reservation.branchId);
    const currency = reservation.currencyCode || parentCompany.baseCurrency || "SAR";

    return this.formatBookingResponse(
      reservation,
      parentCompany,
      offerId,
      pickupCode,
      {
        amount: 0,
        currency,
        required: false,
        refundable: true,
        collectedAt: "PICKUP",
        policy: "Refundable card hold collected at pickup and released after return under the rental terms.",
      },
    );
  }

  async cancelBooking(
    parentCompany: CompanyRecord,
    partnerKey: PartnerApiKeyRecord,
    externalBookingId: string,
    reason?: string,
  ) {
    const { reservation, ownerCompanyId } = await this.findPartnerReservation(
      parentCompany,
      partnerKey,
      externalBookingId,
    );

    if (reservation.status !== "cancelled") {
      await this.store.updateReservationStatus(ownerCompanyId, reservation.id, "cancelled");
      await this.store.recordAuditLog({
        companyId: ownerCompanyId,
        branchId: reservation.branchId,
        actorUserId: null,
        action: "fleet.partner_booking_cancelled",
        entityType: "reservation",
        entityId: reservation.id,
        metadata: {
          reservationNumber: reservation.reservationNumber,
          partnerName: partnerKey.partnerName,
          reason: reason || null,
        },
      });
    }

    return this.getBooking(parentCompany, partnerKey, externalBookingId);
  }
}
