"use client";

import { useState, type FormEvent } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Button } from "@storefront/components/ui/Button";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { Select, type SelectOption } from "@storefront/components/ui/Select";
import { submitPartnershipRequest } from "@storefront/lib/mock/adminRepository";

export interface PartnerInquiryFormValues {
  companyName: string;
  contactName: string;
  businessEmail: string;
  phoneNumber: string;
  countryCity: string;
  fleetSizeRange: string;
  pickupLocations: string;
  currentSystem: string;
  message: string;
}

export interface PartnerInquiryFormProps {
  onSuccessClose?: () => void;
  className?: string;
}

const initialValues: PartnerInquiryFormValues = {
  companyName: "",
  contactName: "",
  businessEmail: "",
  phoneNumber: "",
  countryCity: "",
  fleetSizeRange: "",
  pickupLocations: "",
  currentSystem: "",
  message: "",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function PartnerInquiryForm({
  onSuccessClose,
  className = "",
}: PartnerInquiryFormProps) {
  const t = useTranslations("PartnerInquiry");
  const locale = useLocale();
  const isAr = locale === "ar";

  const [values, setValues] = useState<PartnerInquiryFormValues>(initialValues);
  const [errors, setErrors] = useState<
    Partial<Record<keyof PartnerInquiryFormValues, string>>
  >({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const fleetOptions: SelectOption[] = [
    {
      id: "10-49",
      name: t("form.fields.fleetSizeRange.options.range1"),
      icon: "car-front",
    },
    {
      id: "50-149",
      name: t("form.fields.fleetSizeRange.options.range2"),
      icon: "car-front",
    },
    {
      id: "150-499",
      name: t("form.fields.fleetSizeRange.options.range3"),
      icon: "car-front",
    },
    {
      id: "500+",
      name: t("form.fields.fleetSizeRange.options.range4"),
      icon: "car-front",
    },
  ];

  function validate(): boolean {
    const nextErrors: Partial<Record<keyof PartnerInquiryFormValues, string>> =
      {};

    if (!values.companyName.trim()) {
      nextErrors.companyName = t("form.fields.companyName.errorRequired");
    }
    if (!values.contactName.trim()) {
      nextErrors.contactName = t("form.fields.contactName.errorRequired");
    }
    if (
      !values.businessEmail.trim() ||
      !EMAIL_REGEX.test(values.businessEmail.trim())
    ) {
      nextErrors.businessEmail = t("form.fields.businessEmail.errorInvalid");
    }
    if (!values.phoneNumber.trim()) {
      nextErrors.phoneNumber = t("form.fields.phoneNumber.errorRequired");
    }
    if (!values.countryCity.trim()) {
      nextErrors.countryCity = t("form.fields.countryCity.errorRequired");
    }
    if (!values.fleetSizeRange) {
      nextErrors.fleetSizeRange = t("form.fields.fleetSizeRange.errorRequired");
    }
    if (!values.pickupLocations.trim()) {
      nextErrors.pickupLocations = t(
        "form.fields.pickupLocations.errorRequired"
      );
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleChange(
    field: keyof PartnerInquiryFormValues,
    value: string
  ): void {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isSubmitting || !validate()) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await submitPartnershipRequest({
        companyName: values.companyName.trim(),
        contactPerson: values.contactName.trim(),
        email: values.businessEmail.trim(),
        phone: values.phoneNumber.trim(),
        city: values.countryCity.trim(),
        fleetSizeRange: values.fleetSizeRange,
        pickupLocations: values.pickupLocations.trim(),
        currentSystem: values.currentSystem.trim() || undefined,
        message: values.message.trim() || undefined,
      });
      setIsSubmitted(true);
    } catch (err: unknown) {
      console.error("Failed to submit partnership request:", err);
      setSubmitError(
        isAr
          ? "حدث خطأ أثناء إرسال طلب الشراكة. يُرجى المحاولة مرة أخرى."
          : "An error occurred while sending your inquiry. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReset(): void {
    setValues(initialValues);
    setErrors({});
    setIsSubmitted(false);
    onSuccessClose?.();
  }

  const hasErrors = Object.keys(errors).length > 0;

  if (isSubmitted) {
    return (
      <div
        className={`flex flex-col items-center text-center py-5 px-3 sm:px-6 space-y-5 animate-revix-modal-in ${className}`.trim()}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800 shadow-md">
          <RevixIcon name="check-circle-2" size={32} />
        </div>

        <div className="space-y-1.5 max-w-[480px]">
          <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
            {t("success.badge")}
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {t("success.title")}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {t("success.description")}
          </p>
        </div>

        {/* Inquiry Summary Box */}
        <div className="w-full max-w-[440px] rounded-2xl border border-slate-200/90 bg-slate-50/70 p-3.5 text-start text-xs space-y-2">
          <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
            <span className="text-slate-500 font-medium">
              {isAr ? "الشركة المُسجلة" : "Company"}
            </span>
            <span className="text-slate-900 font-bold">{values.companyName}</span>
          </div>
          <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
            <span className="text-slate-500 font-medium">
              {isAr ? "جهة الاتصال" : "Contact"}
            </span>
            <span className="text-slate-900 font-bold">{values.contactName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">
              {isAr ? "حجم الأسطول" : "Fleet Range"}
            </span>
            <span className="text-emerald-700 font-bold">{values.fleetSizeRange}</span>
          </div>
        </div>

        <div className="w-full max-w-[320px] pt-1">
          <Button
            variant="primary"
            onClick={handleReset}
            className="w-full h-10 text-xs font-bold bg-emerald-700 hover:bg-emerald-600 rounded-xl"
          >
            {t("success.close")}
          </Button>
        </div>

        <p className="text-[11px] text-slate-400">
          {t("success.note")}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={`flex flex-col gap-4 ${className}`.trim()}
    >
      {/* Validation Alert */}
      {hasErrors ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50/80 p-3 flex items-center gap-2 text-xs text-red-700 font-semibold"
        >
          <RevixIcon name="minus-circle" size={16} className="shrink-0 text-red-600" />
          <span>{t("form.validationSummary")}</span>
        </div>
      ) : null}

      {/* Section 1: Company & Representative */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-3.5 sm:p-4 space-y-3">
        <div className="flex items-center gap-2 border-b border-slate-200/60 pb-2.5">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
            <RevixIcon name="briefcase" size={14} />
          </div>
          <h4 className="text-[13px] font-extrabold text-slate-900">
            {isAr ? "بيانات الشركة وممثل الشراكة" : "Company & Representative"}
          </h4>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Company Name */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
              <span>{t("form.fields.companyName.label")}</span>
            </label>
            <div className="relative flex items-center group">
              <span className="absolute start-3 text-slate-400 group-focus-within:text-emerald-700 pointer-events-none">
                <RevixIcon name="briefcase" size={15} />
              </span>
              <input
                type="text"
                name="companyName"
                autoComplete="organization"
                required
                value={values.companyName}
                onChange={(e) => handleChange("companyName", e.target.value)}
                placeholder={t("form.fields.companyName.placeholder")}
                className={`h-9.5 w-full rounded-xl border bg-white ps-9 pe-3 text-[13px] font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:outline-none transition-all shadow-2xs ${
                  errors.companyName
                    ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    : "border-slate-200 hover:border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10"
                }`}
              />
            </div>
            {errors.companyName ? (
              <span className="text-[10px] font-bold text-red-600">
                {errors.companyName}
              </span>
            ) : null}
          </div>

          {/* Contact Name */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
              <span>{t("form.fields.contactName.label")}</span>
            </label>
            <div className="relative flex items-center group">
              <span className="absolute start-3 text-slate-400 group-focus-within:text-emerald-700 pointer-events-none">
                <RevixIcon name="user" size={15} />
              </span>
              <input
                type="text"
                name="contactName"
                autoComplete="name"
                required
                value={values.contactName}
                onChange={(e) => handleChange("contactName", e.target.value)}
                placeholder={t("form.fields.contactName.placeholder")}
                className={`h-9.5 w-full rounded-xl border bg-white ps-9 pe-3 text-[13px] font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:outline-none transition-all shadow-2xs ${
                  errors.contactName
                    ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    : "border-slate-200 hover:border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10"
                }`}
              />
            </div>
            {errors.contactName ? (
              <span className="text-[10px] font-bold text-red-600">
                {errors.contactName}
              </span>
            ) : null}
          </div>

          {/* Business Email */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
              <span>{t("form.fields.businessEmail.label")}</span>
            </label>
            <div className="relative flex items-center group">
              <span className="absolute start-3 text-slate-400 group-focus-within:text-emerald-700 pointer-events-none">
                <RevixIcon name="file-text" size={15} />
              </span>
              <input
                type="email"
                name="businessEmail"
                autoComplete="email"
                dir="ltr"
                required
                value={values.businessEmail}
                onChange={(e) => handleChange("businessEmail", e.target.value)}
                placeholder={t("form.fields.businessEmail.placeholder")}
                className={`h-9.5 w-full rounded-xl border bg-white ps-9 pe-3 text-[13px] font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:outline-none transition-all shadow-2xs ${
                  errors.businessEmail
                    ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    : "border-slate-200 hover:border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10"
                }`}
              />
            </div>
            {errors.businessEmail ? (
              <span className="text-[10px] font-bold text-red-600">
                {errors.businessEmail}
              </span>
            ) : null}
          </div>

          {/* Phone Number */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
              <span>{t("form.fields.phoneNumber.label")}</span>
            </label>
            <div className="relative flex items-center group">
              <span className="absolute start-3 text-slate-400 group-focus-within:text-emerald-700 pointer-events-none">
                <RevixIcon name="globe-2" size={15} />
              </span>
              <input
                type="tel"
                name="phoneNumber"
                autoComplete="tel"
                dir="ltr"
                required
                value={values.phoneNumber}
                onChange={(e) => handleChange("phoneNumber", e.target.value)}
                placeholder={t("form.fields.phoneNumber.placeholder")}
                className={`h-9.5 w-full rounded-xl border bg-white ps-9 pe-3 text-[13px] font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:outline-none transition-all shadow-2xs ${
                  errors.phoneNumber
                    ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    : "border-slate-200 hover:border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10"
                }`}
              />
            </div>
            {errors.phoneNumber ? (
              <span className="text-[10px] font-bold text-red-600">
                {errors.phoneNumber}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Section 2: Fleet Scope & Operations */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-3.5 sm:p-4 space-y-3">
        <div className="flex items-center gap-2 border-b border-slate-200/60 pb-2.5">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
            <RevixIcon name="car-front" size={14} />
          </div>
          <h4 className="text-[13px] font-extrabold text-slate-900">
            {isAr ? "نطاق الأسطول ومحطات التشغيل" : "Fleet Scale & Operational Hubs"}
          </h4>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Country / City */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
              <span>{t("form.fields.countryCity.label")}</span>
            </label>
            <div className="relative flex items-center group">
              <span className="absolute start-3 text-slate-400 group-focus-within:text-emerald-700 pointer-events-none">
                <RevixIcon name="map-pin" size={15} />
              </span>
              <input
                type="text"
                name="countryCity"
                autoComplete="address-level2"
                required
                value={values.countryCity}
                onChange={(e) => handleChange("countryCity", e.target.value)}
                placeholder={t("form.fields.countryCity.placeholder")}
                className={`h-9.5 w-full rounded-xl border bg-white ps-9 pe-3 text-[13px] font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:outline-none transition-all shadow-2xs ${
                  errors.countryCity
                    ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    : "border-slate-200 hover:border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10"
                }`}
              />
            </div>
            {errors.countryCity ? (
              <span className="text-[10px] font-bold text-red-600">
                {errors.countryCity}
              </span>
            ) : null}
          </div>

          {/* Fleet Size Range */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
              <span>{t("form.fields.fleetSizeRange.label")}</span>
            </label>
            <Select
              value={values.fleetSizeRange}
              onChange={(val) => handleChange("fleetSizeRange", val)}
              options={fleetOptions}
              placeholder={t("form.fields.fleetSizeRange.placeholder")}
              leadIcon="car-front"
              error={errors.fleetSizeRange}
              clearable={false}
              searchable={false}
              direction="auto"
              triggerClassName="!h-9.5 !min-h-0 text-[13px] rounded-xl"
            />
            {errors.fleetSizeRange ? (
              <span className="text-[10px] font-bold text-red-600">
                {errors.fleetSizeRange}
              </span>
            ) : (
              <span className="text-[10px] text-slate-400">
                {t("form.fields.fleetSizeRange.helper")}
              </span>
            )}
          </div>

          {/* Airport / Pickup Locations */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
              <span>{t("form.fields.pickupLocations.label")}</span>
            </label>
            <div className="relative flex items-center group">
              <span className="absolute start-3 text-slate-400 group-focus-within:text-emerald-700 pointer-events-none">
                <RevixIcon name="plane" size={15} />
              </span>
              <input
                type="text"
                name="pickupLocations"
                required
                value={values.pickupLocations}
                onChange={(e) => handleChange("pickupLocations", e.target.value)}
                placeholder={t("form.fields.pickupLocations.placeholder")}
                className={`h-9.5 w-full rounded-xl border bg-white ps-9 pe-3 text-[13px] font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:outline-none transition-all shadow-2xs ${
                  errors.pickupLocations
                    ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    : "border-slate-200 hover:border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10"
                }`}
              />
            </div>
            {errors.pickupLocations ? (
              <span className="text-[10px] font-bold text-red-600">
                {errors.pickupLocations}
              </span>
            ) : null}
          </div>

          {/* Current System */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
              <span>{t("form.fields.currentSystem.label")}</span>
            </label>
            <div className="relative flex items-center group">
              <span className="absolute start-3 text-slate-400 group-focus-within:text-emerald-700 pointer-events-none">
                <RevixIcon name="settings" size={15} />
              </span>
              <input
                type="text"
                name="currentSystem"
                value={values.currentSystem}
                onChange={(e) => handleChange("currentSystem", e.target.value)}
                placeholder={t("form.fields.currentSystem.placeholder")}
                className="h-9.5 w-full rounded-xl border border-slate-200 bg-white ps-9 pe-3 text-[13px] font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal hover:border-slate-300 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-all shadow-2xs"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Optional Message */}
      <div className="flex flex-col gap-1">
        <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
          <RevixIcon name="messages-square" size={14} className="text-emerald-700" />
          <span>{t("form.fields.message.label")}</span>
        </label>
        <textarea
          name="message"
          rows={2}
          value={values.message}
          onChange={(e) => handleChange("message", e.target.value)}
          placeholder={t("form.fields.message.placeholder")}
          className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 text-[12px] font-medium text-slate-900 placeholder:text-slate-400 placeholder:font-normal hover:border-slate-300 focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-all shadow-2xs resize-y"
        />
      </div>

      {/* Trust & Guarantee Badges Strip */}
      <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 py-2 px-3 flex flex-wrap items-center justify-around gap-2 text-[10px] sm:text-[11px] font-semibold text-emerald-950">
        <span className="flex items-center gap-1.5">
          <RevixIcon name="shield-check" size={13} className="text-emerald-700" />
          {isAr ? "بدون رسوم مسبقة أو شروط مقيدة" : "Zero upfront franchise fees"}
        </span>
        <span className="hidden sm:inline text-emerald-300">•</span>
        <span className="flex items-center gap-1.5">
          <RevixIcon name="clock" size={13} className="text-emerald-700" />
          {isAr ? "رد رسمي خلال 24 ساعة" : "Response within 24h"}
        </span>
        <span className="hidden sm:inline text-emerald-300">•</span>
        <span className="flex items-center gap-1.5">
          <RevixIcon name="badge-check" size={13} className="text-emerald-700" />
          {isAr ? "أسطولك ملكك 100%" : "100% fleet ownership"}
        </span>
      </div>

      {/* Submit Error Alert */}
      {submitError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs font-semibold text-red-700 flex items-center gap-2">
          <RevixIcon name="alert-circle" size={14} className="shrink-0 text-red-600" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Submit Action */}
      <div className="pt-0.5">
        <button
          type="submit"
          disabled={isSubmitting}
          className="group relative flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-800 hover:from-emerald-700 hover:to-emerald-600 text-white text-[14px] font-bold shadow-md shadow-emerald-950/20 transition-all duration-200 hover:shadow-lg active:scale-[0.99] disabled:opacity-70 cursor-pointer animate-shimmer-sweep"
        >
          {isSubmitting ? (
            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <>
              <span>{t("form.submit")}</span>
              <RevixIcon
                name={isAr ? "arrow-left" : "arrow-right"}
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
              />
            </>
          )}
        </button>
      </div>

      {/* Privacy Notice */}
      <p className="text-center text-[10px] text-slate-400 leading-normal">
        {t("form.privacyNotice")}
      </p>
    </form>
  );
}
