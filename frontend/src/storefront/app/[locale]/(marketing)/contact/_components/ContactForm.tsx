"use client";

import { useState, useMemo, type FormEvent } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Button } from "@storefront/components/ui/Button";
import { Select, type SelectOption } from "@storefront/components/ui/Select";
import { FormInput } from "@storefront/components/ui/FormField";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { CountryFlag } from "@storefront/components/shared/CountryFlag";
import { ALL_WORLD_COUNTRIES } from "@storefront/lib/constants/countries";
import { submitContactInquiry } from "@storefront/lib/mock/adminRepository";
import { CONTACT_CONFIG } from "@storefront/lib/constants/contactConfig";

export interface ContactFormValues {
  name: string;
  email: string;
  phoneCode: string;
  phone: string;
  subject: string;
  message: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactForm() {
  const t = useTranslations("ContactPage");
  const locale = useLocale();
  const isAr = locale === "ar";

  const initialValues: ContactFormValues = {
    name: "",
    email: "",
    phoneCode: isAr ? "+20" : "+971",
    phone: "",
    subject: "",
    message: "",
  };

  const [values, setValues] = useState<ContactFormValues>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormValues, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Phone code dropdown options with crisp visual flags (solves Windows text-letter emoji bug)
  const phoneCodeOptions: SelectOption[] = useMemo(() => {
    const seen = new Set<string>();
    const opts: SelectOption[] = [];

    for (const c of ALL_WORLD_COUNTRIES) {
      if (!seen.has(c.dialCode)) {
        seen.add(c.dialCode);
        const countryLabel = isAr ? c.nameAr : c.name;
        opts.push({
          id: c.dialCode,
          name: `\u2066${c.dialCode}\u2069 · ${countryLabel}`,
          selectedLabel: c.dialCode,
          searchText: `${c.name} ${c.nameAr}`,
          icon: (
            <CountryFlag
              countryCode={c.code}
              width={22}
              height={16}
              alt={c.name}
              className="rounded-[2px] shadow-2xs object-cover"
            />
          ),
        });
      }
    }
    return opts;
  }, [isAr]);

  // Subject dropdown options using our Select component
  const subjectOptions: SelectOption[] = useMemo(
    () => [
      {
        id: t("form.fields.subject.options.general"),
        name: t("form.fields.subject.options.general"),
        icon: "info",
      },
      {
        id: t("form.fields.subject.options.booking"),
        name: t("form.fields.subject.options.booking"),
        icon: "car-front",
      },
      {
        id: t("form.fields.subject.options.partnership"),
        name: t("form.fields.subject.options.partnership"),
        icon: "building-2",
      },
      {
        id: t("form.fields.subject.options.support"),
        name: t("form.fields.subject.options.support"),
        icon: "shield-check",
      },
      {
        id: t("form.fields.subject.options.feedback"),
        name: t("form.fields.subject.options.feedback"),
        icon: "messages-square",
      },
    ],
    [t],
  );

  const handleChange = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError(null);
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof ContactFormValues, string>> = {};

    if (!values.name.trim() || values.name.trim().length < 2) {
      nextErrors.name = t("form.fields.name.errorRequired");
    }

    if (!values.email.trim() || !EMAIL_REGEX.test(values.email.trim())) {
      nextErrors.email = t("form.fields.email.errorInvalid");
    }

    if (!values.phone.trim() || values.phone.trim().length < 4) {
      nextErrors.phone = t("form.fields.phone.errorRequired");
    }

    if (!values.subject.trim()) {
      nextErrors.subject = t("form.fields.subject.errorRequired");
    }

    if (!values.message.trim() || values.message.trim().length < 10) {
      nextErrors.message = t("form.fields.message.errorMinLength");
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await submitContactInquiry({
        name: values.name.trim(),
        email: values.email.trim(),
        phoneCode: values.phoneCode,
        phone: values.phone.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
      });

      setIsSubmitted(true);
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error
          ? err.message
          : t("form.errorMessage");
      setSubmitError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setValues(initialValues);
    setErrors({});
    setIsSubmitted(false);
    setSubmitError(null);
  };

  if (isSubmitted) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-10 shadow-sm text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-revix-primary shadow-xs">
          <RevixIcon name="check-circle-2" size={32} />
        </div>

        <h3 className="mt-5 text-2xl font-black text-slate-900 tracking-tight">
          {t("form.successTitle")}
        </h3>

        <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-lg mx-auto leading-relaxed">
          {t("form.successMessage")}
        </p>

        {/* Confirmation Details Summary */}
        <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 max-w-md mx-auto text-start text-xs text-slate-600 space-y-1.5">
          <div className="flex justify-between">
            <span className="font-semibold text-slate-500">{isAr ? "المرسل إليه:" : "Recipient:"}</span>
            <span className="font-bold text-revix-primary" dir="ltr">{CONTACT_CONFIG.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold text-slate-500">{isAr ? "الموضوع:" : "Subject:"}</span>
            <span className="font-bold text-slate-900">{values.subject}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold text-slate-500">{isAr ? "رقم الهاتف:" : "Phone:"}</span>
            <span className="font-bold text-slate-900" dir="ltr">{values.phoneCode} {values.phone}</span>
          </div>
        </div>

        <div className="mt-8">
          <Button
            type="button"
            variant="secondary"
            onClick={handleReset}
            className="text-xs sm:text-sm font-bold"
          >
            {t("form.sendAnother")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs">
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          {t("form.title")}
        </h2>
        <p className="mt-1 text-sm text-slate-500 leading-relaxed">
          {t("form.subtitle")}
        </p>
      </div>

      {submitError && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700 flex items-start gap-3">
          <RevixIcon name="alert-circle" size={18} className="shrink-0 text-red-600 mt-0.5" />
          <div className="flex-1">
            <strong className="block text-sm font-bold mb-0.5">{t("form.errorTitle")}</strong>
            <span>{submitError}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {/* Full Name Field using our FormInput */}
        <FormInput
          id="contact-name"
          name="name"
          label={t("form.fields.name.label")}
          placeholder={t("form.fields.name.placeholder")}
          value={values.name}
          onChange={(e) => handleChange("name", e.target.value)}
          error={errors.name}
          required
          autoComplete="name"
          rightElement={<RevixIcon name="user" size={16} className="text-slate-400" />}
        />

        {/* Email Address Field using our FormInput */}
        <FormInput
          id="contact-email"
          name="email"
          type="email"
          dir="ltr"
          label={t("form.fields.email.label")}
          placeholder={t("form.fields.email.placeholder")}
          value={values.email}
          onChange={(e) => handleChange("email", e.target.value)}
          error={errors.email}
          required
          autoComplete="email"
          rightElement={<RevixIcon name="mail" size={16} className="text-slate-400" />}
        />

        {/* Phone Field with Country Code using our Select component */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="contact-phone"
            className="text-[14px] font-semibold leading-[1.4] text-revix-dark flex items-center justify-between"
          >
            <span>{t("form.fields.phone.label")}</span>
          </label>

          <div className="flex items-start gap-2.5">
            {/* Country Dial Code dropdown with Visual Flag */}
            <div className="w-[138px] sm:w-[155px] shrink-0">
              <Select
                value={values.phoneCode}
                onChange={(val) => handleChange("phoneCode", val)}
                options={phoneCodeOptions}
                searchable
                searchPlaceholder={t("form.fields.phoneCode.searchPlaceholder")}
                clearable={false}
                direction="auto"
                triggerClassName="h-[48px] rounded-xl text-xs sm:text-sm font-bold"
              />
            </div>

            {/* Phone Number Input */}
            <div className="flex-1 min-w-0">
              <input
                id="contact-phone"
                name="phone"
                type="tel"
                dir="ltr"
                required
                autoComplete="tel"
                value={values.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder={t("form.fields.phone.placeholder")}
                className={`h-[48px] w-full rounded-xl border px-4 py-3 text-[15px] font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all ${
                  errors.phone
                    ? "border-revix-error ring-2 ring-revix-error/20 bg-white"
                    : "border-slate-200 bg-white hover:border-slate-300 focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/15 shadow-2xs"
                }`}
              />
            </div>
          </div>

          {errors.phone && (
            <p className="text-xs text-revix-error font-medium" role="alert">
              {errors.phone}
            </p>
          )}
        </div>

        {/* Subject / Inquiry Department using our Select component */}
        <Select
          label={t("form.fields.subject.label")}
          required
          value={values.subject}
          onChange={(val) => handleChange("subject", val)}
          options={subjectOptions}
          placeholder={t("form.fields.subject.placeholder")}
          clearable={false}
          error={errors.subject}
          direction="auto"
          triggerClassName="h-[48px] rounded-xl font-medium"
        />

        {/* Message Textarea */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="contact-message"
              className="text-[14px] font-semibold leading-[1.4] text-revix-dark"
            >
              {t("form.fields.message.label")}
            </label>
            <span className="text-[11px] font-medium text-slate-400">
              {values.message.length} / 5000
            </span>
          </div>

          <textarea
            id="contact-message"
            name="message"
            required
            rows={5}
            value={values.message}
            onChange={(e) => handleChange("message", e.target.value)}
            placeholder={t("form.fields.message.placeholder")}
            className={`min-h-[130px] w-full resize-y rounded-xl border p-4 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all ${
              errors.message
                ? "border-revix-error ring-2 ring-revix-error/20 bg-white"
                : "border-slate-200 bg-white hover:border-slate-300 focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/15 shadow-2xs"
            }`}
          />

          {errors.message && (
            <p className="text-xs text-revix-error font-medium" role="alert">
              {errors.message}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            fullWidth
            isLoading={isSubmitting}
            disabled={isSubmitting}
            className="h-[52px] rounded-xl text-base font-bold shadow-md hover:shadow-lg transition-all"
          >
            <span>{isSubmitting ? t("form.submittingButton") : t("form.submitButton")}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
