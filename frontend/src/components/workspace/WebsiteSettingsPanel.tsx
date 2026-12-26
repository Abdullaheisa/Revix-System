"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { resolveAssetUrl } from "@/store/api/baseApi";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormField";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { RevixSelect } from "@/components/ui/RevixSelect";
import { SectionCard } from "@/components/ui/SectionCard";
import { getApiErrorMessage } from "@/lib/api/errors";
import {
  useCreateWebsiteExtraMutation,
  useDeleteWebsiteExtraMutation,
  useGetCompanyWebsiteQuery,
  useGetWebsiteExtrasQuery,
  useUpdateCompanyWebsiteMutation,
  useUpdateWebsiteExtraMutation,
  useUpdateWebsiteProfitMarginMutation,
  useUploadWebsiteHeroBackgroundMutation,
  type ProfitMarginType,
  type StorefrontExtraDto,
  type StorefrontExtraPricingType,
  type StorefrontLocale,
} from "@/store/api/storefrontApi";

type SettingsTab = "general" | "profit" | "extras";

const EXTRA_PRESETS = [
  { nameAr: "كرسي أطفال", nameEn: "Child Seat", pricingType: "per_day" as const, price: 20, maxQuantity: 3 },
  { nameAr: "سائق إضافي", nameEn: "Additional Driver", pricingType: "per_booking" as const, price: 75, maxQuantity: 2 },
  { nameAr: "جهاز ملاحة GPS", nameEn: "GPS Navigation", pricingType: "per_day" as const, price: 15, maxQuantity: 1 },
  { nameAr: "تأمين شامل بدون تحمل", nameEn: "Full Zero-Excess Insurance", pricingType: "per_day" as const, price: 45, maxQuantity: 1 },
];

export function WebsiteSettingsPanel({ isRtl }: { isRtl: boolean }) {
  const { data: res, isLoading } = useGetCompanyWebsiteQuery();
  const { data: extrasRes } = useGetWebsiteExtrasQuery();
  const [saveWebsite, { isLoading: isSaving }] = useUpdateCompanyWebsiteMutation();
  const [saveProfit, { isLoading: isSavingProfit }] = useUpdateWebsiteProfitMarginMutation();
  const [uploadHeroBackground, { isLoading: isUploadingHero }] = useUploadWebsiteHeroBackgroundMutation();
  const heroFileInputRef = useRef<HTMLInputElement | null>(null);
  const [createExtra, { isLoading: isCreatingExtra }] = useCreateWebsiteExtraMutation();
  const [updateExtra] = useUpdateWebsiteExtraMutation();
  const [deleteExtra] = useDeleteWebsiteExtraMutation();

  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const eligible = res?.data?.eligible ?? false;
  const existing = res?.data?.website ?? null;
  const brand = res?.data?.brand ?? null;
  const suggestedSlug = res?.data?.suggestedSlug ?? "my-rental";
  const extras: StorefrontExtraDto[] = extrasRes?.data?.extras ?? [];

  const [siteSlug, setSiteSlug] = useState<string | null>(null);
  const [customDomain, setCustomDomain] = useState<string | null>(null);
  const [isEnabled, setIsEnabled] = useState<boolean | null>(null);
  const [whatsappPhone, setWhatsappPhone] = useState<string | null>(null);
  const [whatsappEnabled, setWhatsappEnabled] = useState<boolean | null>(null);
  const [supportEmail, setSupportEmail] = useState<string | null>(null);
  const [bookingNotifyEmail, setBookingNotifyEmail] = useState<string | null>(null);
  const [heroTitleAr, setHeroTitleAr] = useState<string | null>(null);
  const [heroTitleEn, setHeroTitleEn] = useState<string | null>(null);
  const [heroSubtitleAr, setHeroSubtitleAr] = useState<string | null>(null);
  const [heroSubtitleEn, setHeroSubtitleEn] = useState<string | null>(null);
  const [heroBackgroundUrl, setHeroBackgroundUrl] = useState<string | null>(null);
  const [socialInstagram, setSocialInstagram] = useState<string | null>(null);
  const [socialFacebook, setSocialFacebook] = useState<string | null>(null);
  const [socialX, setSocialX] = useState<string | null>(null);
  const [defaultLocale, setDefaultLocale] = useState<StorefrontLocale | null>(null);
  const [includeLocalPartners, setIncludeLocalPartners] = useState<boolean | null>(null);

  const [profitType, setProfitType] = useState<ProfitMarginType | null>(null);
  const [profitValue, setProfitValue] = useState<string | null>(null);
  const [applyProfitOwnFleet, setApplyProfitOwnFleet] = useState<boolean | null>(null);
  const [applyProfitLocalPartners, setApplyProfitLocalPartners] = useState<boolean | null>(null);
  const [simBaseDaily, setSimBaseDaily] = useState("20");
  const [simDays, setSimDays] = useState("5");

  const [extraNameAr, setExtraNameAr] = useState("");
  const [extraNameEn, setExtraNameEn] = useState("");
  const [extraDescAr, setExtraDescAr] = useState("");
  const [extraDescEn, setExtraDescEn] = useState("");
  const [extraPricingType, setExtraPricingType] = useState<StorefrontExtraPricingType>("per_day");
  const [extraPrice, setExtraPrice] = useState("20");
  const [extraMaxQty, setExtraMaxQty] = useState("2");

  const [savedNotice, setSavedNotice] = useState<string | undefined>();
  const [errorNotice, setErrorNotice] = useState<string | undefined>();
  const [copied, setCopied] = useState(false);

  const effectiveSlug = siteSlug ?? existing?.siteSlug ?? suggestedSlug;
  const effectiveEnabled = isEnabled ?? existing?.isEnabled ?? false;
  const effectiveLocale: StorefrontLocale = defaultLocale ?? existing?.defaultLocale ?? "en";
  const effectiveIncludePartners = includeLocalPartners ?? existing?.includeLocalPartners ?? true;
  const effectiveWhatsappEnabled = whatsappEnabled ?? existing?.whatsappNotificationsEnabled ?? true;
  const effectiveProfitType: ProfitMarginType = "percent";
  const effectiveProfitValue = Math.max(0, Number(profitValue ?? String(existing?.profitMarginValue ?? 0)) || 0);
  const effectiveApplyProfitOwn = applyProfitOwnFleet ?? existing?.applyProfitToOwnFleet ?? true;
  const effectiveApplyProfitLocal = applyProfitLocalPartners ?? existing?.applyProfitToLocalPartners ?? true;

  const currency = brand?.baseCurrency || "SAR";
  const sitePath = `/${effectiveLocale}/site/${effectiveSlug}`;

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-56 rounded bg-revix-surface" />
        <div className="h-64 rounded-xl bg-revix-surface" />
      </div>
    );
  }

  if (!eligible) {
    return (
      <div className="space-y-4" dir={isRtl ? "rtl" : "ltr"}>
        <h1 className="text-xl font-bold text-revix-dark">
          {isRtl ? "الموقع الإلكتروني للحجز" : "Company Booking Website"}
        </h1>
        <Alert
          variant="info"
          title={isRtl ? "متاح للشركات الأم والمستقلة فقط" : "Parent & Independent Companies Only"}
          message={
            isRtl
              ? "الشركة المحلية لا تملك موقعاً مستقلاً. أسطولها يظهر تلقائياً باسمها داخل موقع الشركة الأم."
              : "Local partner companies do not have a standalone website."
          }
        />
      </div>
    );
  }

  async function handleSaveGeneral(e: FormEvent) {
    e.preventDefault();
    setSavedNotice(undefined);
    setErrorNotice(undefined);
    try {
      await saveWebsite({
        siteSlug: effectiveSlug.trim().toLowerCase(),
        customDomain: (customDomain ?? existing?.customDomain ?? "").trim() || null,
        isEnabled: effectiveEnabled,
        whatsappPhone: (whatsappPhone ?? existing?.whatsappPhone ?? "").trim() || null,
        whatsappNotificationsEnabled: effectiveWhatsappEnabled,
        supportEmail: (supportEmail ?? existing?.supportEmail ?? "").trim() || null,
        bookingNotificationEmail: (bookingNotifyEmail ?? existing?.bookingNotificationEmail ?? "").trim() || null,
        heroTitleAr: (heroTitleAr ?? existing?.heroTitleAr ?? "").trim() || null,
        heroTitleEn: (heroTitleEn ?? existing?.heroTitleEn ?? "").trim() || null,
        heroSubtitleAr: (heroSubtitleAr ?? existing?.heroSubtitleAr ?? "").trim() || null,
        heroSubtitleEn: (heroSubtitleEn ?? existing?.heroSubtitleEn ?? "").trim() || null,
        heroBackgroundUrl: (heroBackgroundUrl ?? existing?.heroBackgroundUrl ?? "").trim() || null,
        socialInstagram: (socialInstagram ?? existing?.socialInstagram ?? "").trim() || null,
        socialFacebook: (socialFacebook ?? existing?.socialFacebook ?? "").trim() || null,
        socialX: (socialX ?? existing?.socialX ?? "").trim() || null,
        profitMarginType: effectiveProfitType,
        profitMarginValue: effectiveProfitValue,
        applyProfitToOwnFleet: effectiveApplyProfitOwn,
        applyProfitToLocalPartners: effectiveApplyProfitLocal,
        defaultLocale: effectiveLocale,
        includeLocalPartners: effectiveIncludePartners,
      }).unwrap();
      setSavedNotice(isRtl ? "تم حفظ إعدادات الموقع بنجاح." : "Website settings saved successfully.");
    } catch (err) {
      setErrorNotice(getApiErrorMessage(err) || (isRtl ? "تعذّر الحفظ." : "Save failed."));
    }
  }

  async function handleSaveProfit(e: FormEvent) {
    e.preventDefault();
    setSavedNotice(undefined);
    setErrorNotice(undefined);
    try {
      await saveProfit({
        profitMarginType: effectiveProfitType,
        profitMarginValue: Math.max(0, effectiveProfitValue),
        applyProfitToOwnFleet: effectiveApplyProfitOwn,
        applyProfitToLocalPartners: effectiveApplyProfitLocal,
      }).unwrap();
      setSavedNotice(isRtl ? "تم حفظ هامش الربح." : "Profit margin saved.");
    } catch (err) {
      setErrorNotice(getApiErrorMessage(err) || (isRtl ? "احفظ الإعدادات العامة أولاً." : "Save general settings first."));
    }
  }

  async function handleAddExtra(e: FormEvent) {
    e.preventDefault();
    setSavedNotice(undefined);
    setErrorNotice(undefined);
    try {
      await createExtra({
        nameAr: extraNameAr.trim(),
        nameEn: extraNameEn.trim() || extraNameAr.trim(),
        descriptionAr: extraDescAr.trim() || null,
        descriptionEn: extraDescEn.trim() || null,
        pricingType: extraPricingType,
        price: Math.max(0, Number(extraPrice) || 0),
        maxQuantity: Math.min(20, Math.max(1, Number(extraMaxQty) || 1)),
        isActive: true,
      }).unwrap();
      setExtraNameAr("");
      setExtraNameEn("");
      setExtraDescAr("");
      setExtraDescEn("");
      setSavedNotice(isRtl ? "تمت إضافة الإضافة." : "Extra added.");
    } catch (err) {
      setErrorNotice(getApiErrorMessage(err) || (isRtl ? "احفظ الإعدادات العامة أولاً." : "Save general settings first."));
    }
  }

  const tabs: Array<{ id: SettingsTab; label: string }> = [
    { id: "general", label: isRtl ? "الإعدادات والإشعارات" : "General & Alerts" },
    { id: "profit", label: isRtl ? "هامش الربح" : "Profit Margin" },
    { id: "extras", label: isRtl ? `الإضافات (${extras.length})` : `Extras (${extras.length})` },
  ];

  return (
    <div className="space-y-6" dir={isRtl ? "rtl" : "ltr"}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-revix-dark">
            {isRtl ? "الموقع الإلكتروني للحجز" : "Company Booking Website"}
          </h1>
          <p className="mt-1 text-xs text-revix-dark/60">
            {isRtl
              ? "إدارة الموقع وهامش الربح والإضافات والإشعارات من داخل النظام."
              : "Manage your storefront, profit margin, extras, and alerts inside Revix."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              void navigator.clipboard.writeText(`${window.location.origin}${sitePath}`);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
          >
            {copied ? (isRtl ? "تم النسخ ✓" : "Copied ✓") : isRtl ? "نسخ الرابط" : "Copy Link"}
          </Button>
          <a
            href={sitePath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-revix-dark/15 bg-white px-3 text-xs font-semibold text-revix-dark hover:bg-revix-surface"
          >
            <RevixIcon name="globe-2" size={14} />
            {isRtl ? "فتح الموقع" : "Open Site"}
          </a>
        </div>
      </div>

      {savedNotice && <Alert variant="success" message={savedNotice} />}
      {errorNotice && <Alert variant="error" message={errorNotice} />}

      <div className="flex flex-wrap gap-2 border-b border-revix-dark/10 pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => { setActiveTab(tab.id); setSavedNotice(undefined); setErrorNotice(undefined); }}
            className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
              activeTab === tab.id ? "bg-[#14532D] text-white" : "bg-revix-surface text-revix-dark/70 hover:text-revix-dark"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "general" && (
        <form onSubmit={handleSaveGeneral} className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <SectionCard title={isRtl ? "١. التفعيل والرابط" : "1. Activation & URL"}>
            <div className="space-y-4">
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-revix-dark/10 bg-revix-surface/40 px-4 py-3">
                <span className="text-xs font-bold text-revix-dark">{isRtl ? "تفعيل الموقع الإلكتروني" : "Enable Website"}</span>
                <input type="checkbox" checked={effectiveEnabled} onChange={(e) => setIsEnabled(e.target.checked)} className="h-4.5 w-4.5 cursor-pointer accent-[#14532D]" />
              </label>
              <FormInput label={isRtl ? "اسم الرابط (Slug) *" : "Site Slug *"} dir="ltr" required value={effectiveSlug} onChange={(e) => setSiteSlug(e.target.value)} />
              <FormInput label={isRtl ? "الدومين المخصص (اختياري)" : "Custom Domain"} dir="ltr" value={customDomain ?? existing?.customDomain ?? ""} onChange={(e) => setCustomDomain(e.target.value)} />
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-revix-dark">{isRtl ? "اللغة الافتراضية" : "Default Language"}</label>
                <RevixSelect
                  isRtl={isRtl}
                  value={effectiveLocale}
                  onChange={(e) => setDefaultLocale((e.target.value as StorefrontLocale) || "en")}
                  options={[{ value: "en", label: "English" }, { value: "ar", label: "العربية" }]}
                />
              </div>
              {brand?.operatingMode === "network_main" && (
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-revix-dark/10 bg-revix-surface/40 px-4 py-3">
                  <span className="text-xs font-bold text-revix-dark">{isRtl ? "عرض سيارات الشركات المحلية المرتبطة" : "Include Local Partner Fleets"}</span>
                  <input type="checkbox" checked={effectiveIncludePartners} onChange={(e) => setIncludeLocalPartners(e.target.checked)} className="h-4.5 w-4.5 cursor-pointer accent-[#14532D]" />
                </label>
              )}
            </div>
          </SectionCard>

          <SectionCard title={isRtl ? "٢. الإشعارات" : "2. Notifications"}>
            <div className="space-y-4">
              <FormInput label={isRtl ? "بريد استقبال الحجوزات" : "Booking Notification Email"} type="email" dir="ltr" value={bookingNotifyEmail ?? existing?.bookingNotificationEmail ?? ""} onChange={(e) => setBookingNotifyEmail(e.target.value)} />
              <FormInput label={isRtl ? "بريد الدعم" : "Support Email"} type="email" dir="ltr" value={supportEmail ?? existing?.supportEmail ?? ""} onChange={(e) => setSupportEmail(e.target.value)} />
              <FormInput label={isRtl ? "رقم الواتساب" : "WhatsApp Phone"} dir="ltr" value={whatsappPhone ?? existing?.whatsappPhone ?? ""} onChange={(e) => setWhatsappPhone(e.target.value)} />
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-revix-dark/10 bg-revix-surface/40 px-4 py-2.5">
                <span className="text-xs font-bold text-revix-dark">{isRtl ? "تفعيل رابط تأكيد الواتساب" : "Enable WhatsApp Link"}</span>
                <input type="checkbox" checked={effectiveWhatsappEnabled} onChange={(e) => setWhatsappEnabled(e.target.checked)} className="h-4.5 w-4.5 cursor-pointer accent-[#14532D]" />
              </label>
            </div>
          </SectionCard>

          <SectionCard title={isRtl ? "٣. الهوية البصرية والهيرو" : "3. Brand Identity & Hero"}>
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl border border-revix-dark/10 bg-revix-surface/40 p-3">
                <span
                  className="h-9 w-9 shrink-0 rounded-lg border border-black/10"
                  style={{ backgroundColor: brand?.brandColor || "#14532D" }}
                />
                <div className="min-w-0 flex-1 text-xs">
                  <div className="font-bold text-revix-dark truncate">{brand?.name || "—"}</div>
                  <div className="text-revix-dark/60">
                    {isRtl
                      ? "الاسم واللوجو واللون تُسحب تلقائياً من (إعدادات الشركة ← بيانات وهوية الشركة)."
                      : "Name, logo, and primary color sync automatically from Company Identity."}
                  </div>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-revix-dark">
                  {isRtl ? "صورة خلفية الهيرو (Hero Background)" : "Hero Background Image"}
                </label>
                <input
                  ref={heroFileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={async (e: ChangeEvent<HTMLInputElement>) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
                      setErrorNotice(isRtl ? "يرجى اختيار صورة بصيغة PNG أو JPG أو WebP." : "Please select a PNG, JPG, or WebP image.");
                      return;
                    }
                    if (file.size > 5 * 1024 * 1024) {
                      setErrorNotice(isRtl ? "الحد الأقصى لحجم الصورة 5 ميجابايت." : "Maximum image size is 5 MB.");
                      return;
                    }
                    setSavedNotice(undefined);
                    setErrorNotice(undefined);
                    try {
                      const dataUrl = await new Promise<string>((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve(String(reader.result || ""));
                        reader.onerror = () => reject(new Error("Failed to read file"));
                        reader.readAsDataURL(file);
                      });
                      const uploaded = await uploadHeroBackground({ imageDataUrl: dataUrl }).unwrap();
                      setHeroBackgroundUrl(uploaded.data.heroBackgroundUrl);
                      setSavedNotice(isRtl ? "تم رفع صورة الخلفية بنجاح." : "Background image uploaded successfully.");
                    } catch (err) {
                      setErrorNotice(getApiErrorMessage(err) || (isRtl ? "تعذر رفع صورة الخلفية." : "Failed to upload background image."));
                    }
                  }}
                />
                {(() => {
                  const previewSrc = resolveAssetUrl(heroBackgroundUrl ?? existing?.heroBackgroundUrl ?? "");
                  return (
                    <div className="space-y-2.5">
                      <div className="relative h-32 w-full overflow-hidden rounded-xl border border-dashed border-revix-dark/20 bg-revix-surface/50 flex items-center justify-center">
                        {previewSrc ? (
                          <img src={previewSrc} alt="Hero background preview" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex flex-col items-center gap-1 text-center text-xs text-revix-dark/50 px-3">
                            <RevixIcon name="globe-2" size={22} className="text-revix-dark/40" />
                            <span>{isRtl ? "اختر صورة خلفية للموقع (PNG / JPG / WebP — حد أقصى 5MB)" : "Choose a background image (PNG / JPG / WebP — max 5MB)"}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={isUploadingHero}
                          onClick={() => heroFileInputRef.current?.click()}
                        >
                          {isUploadingHero
                            ? (isRtl ? "جاري الرفع..." : "Uploading...")
                            : previewSrc
                              ? (isRtl ? "تغيير الصورة" : "Change Image")
                              : (isRtl ? "رفع صورة" : "Upload Image")}
                        </Button>
                        {previewSrc && (
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setHeroBackgroundUrl("")}
                          >
                            {isRtl ? "إزالة الصورة" : "Remove"}
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
              <FormInput label={isRtl ? "العنوان الرئيسي (عربي)" : "Hero Title (Arabic)"} value={heroTitleAr ?? existing?.heroTitleAr ?? ""} onChange={(e) => setHeroTitleAr(e.target.value)} />
              <FormInput label={isRtl ? "العنوان الرئيسي (إنجليزي)" : "Hero Title (English)"} dir="ltr" value={heroTitleEn ?? existing?.heroTitleEn ?? ""} onChange={(e) => setHeroTitleEn(e.target.value)} />
              <FormInput label={isRtl ? "الوصف الفرعي (عربي)" : "Hero Subtitle (Arabic)"} value={heroSubtitleAr ?? existing?.heroSubtitleAr ?? ""} onChange={(e) => setHeroSubtitleAr(e.target.value)} />
              <FormInput label={isRtl ? "الوصف الفرعي (إنجليزي)" : "Hero Subtitle (English)"} dir="ltr" value={heroSubtitleEn ?? existing?.heroSubtitleEn ?? ""} onChange={(e) => setHeroSubtitleEn(e.target.value)} />
            </div>
          </SectionCard>

          <SectionCard title={isRtl ? "٤. روابط السوشيال ميديا" : "4. Social Media Links"}>
            <div className="space-y-4">
              <FormInput label="Instagram" dir="ltr" placeholder="https://instagram.com/..." value={socialInstagram ?? existing?.socialInstagram ?? ""} onChange={(e) => setSocialInstagram(e.target.value)} />
              <FormInput label="Facebook" dir="ltr" placeholder="https://facebook.com/..." value={socialFacebook ?? existing?.socialFacebook ?? ""} onChange={(e) => setSocialFacebook(e.target.value)} />
              <FormInput label="X (Twitter)" dir="ltr" placeholder="https://x.com/..." value={socialX ?? existing?.socialX ?? ""} onChange={(e) => setSocialX(e.target.value)} />
              <Button type="submit" disabled={isSaving}>{isSaving ? (isRtl ? "جاري الحفظ..." : "Saving...") : isRtl ? "حفظ الإعدادات" : "Save Settings"}</Button>
            </div>
          </SectionCard>
        </form>
      )}

      {activeTab === "profit" && (
        <form onSubmit={handleSaveProfit} className="max-w-xl">
          <SectionCard title={isRtl ? "نسبة هامش الربح (%)" : "Profit Margin Percentage (%)"}>
            <div className="space-y-4">
              <FormInput
                label={isRtl ? "نسبة الربح (%)" : "Profit Percentage (%)"}
                type="number"
                step="0.01"
                min="0"
                max="100"
                dir="ltr"
                placeholder="e.g. 3"
                value={profitValue ?? String(existing?.profitMarginValue ?? 0)}
                onChange={(e) => setProfitValue(e.target.value)}
              />
              <p className="text-xs leading-relaxed text-revix-dark/65">
                {isRtl
                  ? "تُطبَّق النسبة تلقائياً على المبلغ الكلي لكل حجز يظهر للعميل. مثال: إذا كان إجمالي الحجز 100 ونسبة الربح 3% يصبح الربح 3 والإجمالي 103."
                  : "This percentage is automatically applied to the total booking amount shown to the customer (e.g. 100 total + 3% = 103)."}
              </p>
              <div className="space-y-2 pt-1">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-revix-dark/10 bg-revix-surface/40 px-4 py-2.5">
                  <span className="text-xs font-bold text-revix-dark">
                    {isRtl ? "تطبيق هامش الربح على سيارات شركتي" : "Apply profit to my own fleet"}
                  </span>
                  <input
                    type="checkbox"
                    checked={effectiveApplyProfitOwn}
                    onChange={(e) => setApplyProfitOwnFleet(e.target.checked)}
                    className="h-4.5 w-4.5 cursor-pointer accent-[#14532D]"
                  />
                </label>
                {brand?.operatingMode === "network_main" && (
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-revix-dark/10 bg-revix-surface/40 px-4 py-2.5">
                    <span className="text-xs font-bold text-revix-dark">
                      {isRtl ? "تطبيق هامش الربح على سيارات الشركات المحلية" : "Apply profit to local partner fleets"}
                    </span>
                    <input
                      type="checkbox"
                      checked={effectiveApplyProfitLocal}
                      onChange={(e) => setApplyProfitLocalPartners(e.target.checked)}
                      className="h-4.5 w-4.5 cursor-pointer accent-[#14532D]"
                    />
                  </label>
                )}
              </div>
              <Button type="submit" disabled={isSavingProfit}>
                {isSavingProfit ? (isRtl ? "جاري الحفظ..." : "Saving...") : isRtl ? "حفظ نسبة الربح" : "Save Profit %"}
              </Button>
            </div>
          </SectionCard>
        </form>
      )}

      {activeTab === "extras" && (
        <div className="space-y-6">
          <SectionCard title={isRtl ? "إضافة خدمة / ملحق" : "Add Extra"}>
            <form onSubmit={handleAddExtra} className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {EXTRA_PRESETS.map((p) => (
                  <button key={p.nameEn} type="button" onClick={() => void createExtra({ ...p, isActive: true })} className="cursor-pointer rounded-full border border-revix-dark/15 bg-white px-3 py-1 text-[11px] font-semibold hover:bg-revix-surface">
                    + {isRtl ? p.nameAr : p.nameEn}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <FormInput label={isRtl ? "الاسم عربي *" : "Arabic Name *"} required value={extraNameAr} onChange={(e) => setExtraNameAr(e.target.value)} />
                <FormInput label={isRtl ? "الاسم إنجليزي" : "English Name"} dir="ltr" value={extraNameEn} onChange={(e) => setExtraNameEn(e.target.value)} />
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-revix-dark">{isRtl ? "التسعير" : "Type"}</label>
                  <RevixSelect isRtl={isRtl} value={extraPricingType} onChange={(e) => setExtraPricingType((e.target.value as StorefrontExtraPricingType) || "per_day")} options={[{ value: "per_day", label: isRtl ? "لكل يوم" : "Per day" }, { value: "per_booking", label: isRtl ? "للحجز" : "Per booking" }]} />
                </div>
                <FormInput label={isRtl ? `السعر (${currency})` : "Price"} type="number" min="0" step="0.01" dir="ltr" required value={extraPrice} onChange={(e) => setExtraPrice(e.target.value)} />
                <FormInput label={isRtl ? "أقصى كمية" : "Max Qty"} type="number" min="1" max="20" dir="ltr" value={extraMaxQty} onChange={(e) => setExtraMaxQty(e.target.value)} />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormInput label={isRtl ? "وصف الخدمة للعميل (عربي)" : "Service Description (Arabic)"} placeholder={isRtl ? "مثال: كرسي أمان للأطفال حتى عمر 4 سنوات..." : "Optional Arabic overview"} value={extraDescAr} onChange={(e) => setExtraDescAr(e.target.value)} />
                <FormInput label={isRtl ? "وصف الخدمة للعميل (إنجليزي)" : "Service Description (English)"} dir="ltr" placeholder="e.g. Certified child safety seat for ages 0-4..." value={extraDescEn} onChange={(e) => setExtraDescEn(e.target.value)} />
              </div>
              <Button type="submit" disabled={isCreatingExtra}>{isCreatingExtra ? "..." : isRtl ? "إضافة" : "Add"}</Button>
            </form>
          </SectionCard>

          <SectionCard title={isRtl ? "الإضافات الحالية" : "Current Extras"}>
            {extras.length === 0 ? (
              <p className="py-6 text-center text-xs text-revix-dark/55">{isRtl ? "لا توجد إضافات بعد." : "No extras yet."}</p>
            ) : (
              <div className="divide-y divide-revix-dark/10">
                {extras.map((item) => (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                    <div>
                      <div className="font-bold text-revix-dark">{isRtl ? item.nameAr : item.nameEn}</div>
                      {(isRtl ? item.descriptionAr : item.descriptionEn) && (
                        <div className="text-[11px] text-revix-dark/70 mt-0.5">{isRtl ? item.descriptionAr : item.descriptionEn}</div>
                      )}
                      <div className="text-[11px] text-revix-dark/60">{item.price} {currency} · {item.pricingType === "per_day" ? (isRtl ? "يومياً" : "per day") : (isRtl ? "للحجز" : "per booking")}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => void updateExtra({ extraId: item.id, isActive: !item.isActive })} className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold ${item.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                        {item.isActive ? (isRtl ? "مفعّل" : "Active") : isRtl ? "متوقف" : "Disabled"}
                      </button>
                      <button type="button" onClick={() => void deleteExtra(item.id)} className="cursor-pointer rounded-lg border border-rose-200 px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50">
                        {isRtl ? "حذف" : "Delete"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      )}
    </div>
  );
}
