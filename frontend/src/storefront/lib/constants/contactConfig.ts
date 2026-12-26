import type { RevixIconName } from "@storefront/components/ui/RevixIcons";

/**
 * ============================================================================
 * ملف إعدادات وبيانات التواصل وروابط التواصل الاجتماعي للموقع
 * CONTACT & SOCIAL MEDIA CONFIGURATION FILE
 * ============================================================================
 * يمكنك تعديل هذا الملف في أي وقت لتغيير:
 * 1. رقم الهاتف الظاهر وروابط الاتصال السريع.
 * 2. البريد الإلكتروني الرسمي (info@revixmobility.com).
 * 3. العنوان والمقر الرئيسي (بالعربية والإنجليزية).
 * 4. ساعات العمل والدعم الفني.
 * 5. روابط قنوات التواصل الاجتماعي (فيسبوك، إنستغرام، إكس، لينكد إن).
 *
 * جميع التعديلات هنا تنعكس تلقائياً ومباشرة على صفحة التواصل وفوتر الموقع بالكامل.
 */

export interface SocialLinkItem {
  name: string;
  label: string;
  href: string;
  icon: RevixIconName;
}

export interface LocalizedText {
  en: string;
  ar: string;
}

const REVIX_HEADQUARTERS: LocalizedText = {
  en: "Kuwait",
  ar: "الكويت",
};

export interface ContactConfig {
  // 1. البريد الإلكتروني المعتمد لاستقبال الرسائل
  email: string;

  // 2. أرقام الهواتف وخدمة العملاء
  phone: {
    display: string;      // الرقم الظاهر للمستخدمين على الموقع
    raw: string;          // الرقم المخصص لروابط الاتصال tel:
    countryCode: string;  // كود الدولة الافتراضي
  };

  // 3. خدمة واتساب
  whatsapp: {
    display: string;
    link: string;         // رابط فتح محادثة واتساب مباشرة
  };

  // 4. العنوان والمقر الرئيسي (يمكنك تغييره هنا بسهولة تامة)
  address: {
    label: LocalizedText;    // عنوان البطاقة (مثال: المقر الرئيسي)
    text: LocalizedText;     // نص العنوان الأساسي
    details?: LocalizedText; // تفاصيل إضافية أو الشارع والمدينة (اختياري)
  };

  // 5. ساعات العمل والدعم الفني
  workingHours: {
    label: LocalizedText;    // عنوان البطاقة
    text: LocalizedText;     // تفاصيل أوقات العمل
  };

  // متوافق مع الاستخدامات السابقة
  headquarters: LocalizedText;

  // 6. روابط التواصل الاجتماعي (تم استبعاد يوتيوب نهائياً)
  socialLinks: SocialLinkItem[];
}

export const CONTACT_CONFIG: ContactConfig = {
  // ----------------------------------------------------
  // البريد الرسمي المعتمد للتواصل
  // ----------------------------------------------------
  email: "info@revixmobility.com",

  // ----------------------------------------------------
  // رقم الهاتف الموحد وخدمة العملاء
  // ----------------------------------------------------
  phone: {
    display: "01012345678",
    raw: "01012345678",
    countryCode: "+20",
  },

  // ----------------------------------------------------
  // واتساب لخدمة العملاء السريعة
  // ----------------------------------------------------
  whatsapp: {
    display: "01012345678",
    link: "https://wa.me/201012345678",
  },

  // ----------------------------------------------------
  // العنوان والمقر الرئيسي
  // ----------------------------------------------------
  address: {
    label: {
      en: "Headquarters",
      ar: "المقر الرئيسي",
    },
    text: REVIX_HEADQUARTERS,
  },

  // ----------------------------------------------------
  // أوقات العمل والدعم الفني
  // ----------------------------------------------------
  workingHours: {
    label: {
      en: "Operating Hours & Support",
      ar: "أوقات العمل والدعم",
    },
    text: {
      en: "24/7 Roadside Assistance & Customer Support",
      ar: "خدمة العملاء والدعم على مدار الساعة 24/7",
    },
  },

  // للتوافق مع أي استدعاء قديم
  headquarters: REVIX_HEADQUARTERS,

  // ----------------------------------------------------
  // روابط السوشيال ميديا
  // ----------------------------------------------------
  socialLinks: [
    {
      name: "facebook",
      label: "Facebook",
      href: "https://facebook.com/revixmobility",
      icon: "facebook",
    },
    {
      name: "instagram",
      label: "Instagram",
      href: "https://instagram.com/revixmobility",
      icon: "instagram",
    },
    {
      name: "x",
      label: "X (Twitter)",
      href: "https://x.com/revixmobility",
      icon: "x",
    },
    {
      name: "linkedin",
      label: "LinkedIn",
      href: "https://linkedin.com/company/revixmobility",
      icon: "linkedin",
    },
  ],
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1";

export interface WebsiteContactPayload {
  websiteName?: string;
  contactEmail?: string;
  contactPhone?: string;
  emergencySupportPhone?: string;
  headquartersAddressEn?: string;
  headquartersAddressAr?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  linkedinUrl?: string;
}

let liveContactConfigCache: ContactConfig | null = null;
let liveContactConfigPromise: Promise<ContactConfig> | null = null;

function mapWebsiteSettingsToContactConfig(s: WebsiteContactPayload): ContactConfig {
  const email = s.contactEmail || CONTACT_CONFIG.email;
  const phoneNum = s.contactPhone || CONTACT_CONFIG.phone.display;
  const cleanRawPhone = phoneNum.replace(/[^\d+]/g, "");

  const addressEn = s.headquartersAddressEn || CONTACT_CONFIG.address.text.en;
  const addressAr = s.headquartersAddressAr || CONTACT_CONFIG.address.text.ar;

  const facebook = s.facebookUrl ?? "https://facebook.com/revixmobility";
  const instagram = s.instagramUrl ?? "https://instagram.com/revixmobility";
  const linkedin = s.linkedinUrl ?? "https://linkedin.com/company/revixmobility";

  return {
    email,
    phone: {
      display: phoneNum,
      raw: cleanRawPhone,
      countryCode: CONTACT_CONFIG.phone.countryCode,
    },
    whatsapp: {
      display: phoneNum,
      link: `https://wa.me/${
        cleanRawPhone.startsWith("0")
          ? `20${cleanRawPhone.slice(1)}`
          : cleanRawPhone.replace(/^\+/, "")
      }`,
    },
    address: {
      label: CONTACT_CONFIG.address.label,
      text: { en: addressEn, ar: addressAr },
    },
    workingHours: CONTACT_CONFIG.workingHours,
    headquarters: { en: addressEn, ar: addressAr },
    socialLinks: [
      { name: "facebook", label: "Facebook", href: facebook, icon: "facebook" },
      { name: "instagram", label: "Instagram", href: instagram, icon: "instagram" },
      { name: "x", label: "X (Twitter)", href: "https://x.com/revixmobility", icon: "x" },
      { name: "linkedin", label: "LinkedIn", href: linkedin, icon: "linkedin" },
    ],
  };
}

export function setLiveContactConfig(settings: WebsiteContactPayload): ContactConfig {
  liveContactConfigCache = mapWebsiteSettingsToContactConfig(settings);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("revix:website-settings-updated", { detail: liveContactConfigCache }));
  }
  return liveContactConfigCache;
}

export async function fetchLiveContactConfig(forceRefresh = false): Promise<ContactConfig> {
  if (typeof window === "undefined") {
    return CONTACT_CONFIG;
  }
  if (liveContactConfigCache && !forceRefresh) {
    return liveContactConfigCache;
  }
  if (liveContactConfigPromise && !forceRefresh) {
    return liveContactConfigPromise;
  }

  liveContactConfigPromise = fetch(`${API_BASE_URL}/settings/website`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  })
    .then(async (res) => {
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success || !json?.data) {
        return liveContactConfigCache ?? CONTACT_CONFIG;
      }
      liveContactConfigCache = mapWebsiteSettingsToContactConfig(json.data as WebsiteContactPayload);
      return liveContactConfigCache;
    })
    .catch(() => liveContactConfigCache ?? CONTACT_CONFIG)
    .finally(() => {
      liveContactConfigPromise = null;
    });

  return liveContactConfigPromise;
}

/**
 * Return cached live contact settings when available on client,
 * falling back gracefully to static CONTACT_CONFIG.
 */
export function getLiveContactConfig(): ContactConfig {
  if (typeof window === "undefined") {
    return CONTACT_CONFIG;
  }
  return liveContactConfigCache ?? CONTACT_CONFIG;
}

export default CONTACT_CONFIG;
