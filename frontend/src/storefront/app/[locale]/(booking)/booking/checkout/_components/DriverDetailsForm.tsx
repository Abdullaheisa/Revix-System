"use client";

import { useState, useEffect, useMemo } from "react";
import { useLocale } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { Select } from "@storefront/components/ui/Select";
import type { DriverDetailsData } from "./types";
import {
  ALL_WORLD_COUNTRIES,
  getCountrySelectOptions,
  getPhoneCodeSelectOptions,
  getTitleSelectOptions,
} from "@storefront/lib/constants/countries";

export interface DriverDetailsFormProps {
  initialValues?: Partial<DriverDetailsData>;
  isCustomerLoggedIn?: boolean;
  hasBookedBefore?: boolean;
  isSubmitting?: boolean;
  onSubmit?: (data: DriverDetailsData) => void;
  className?: string;
}

export function DriverDetailsForm({
  initialValues,
  isCustomerLoggedIn = false,
  hasBookedBefore = false,
  isSubmitting = false,
  onSubmit,
  className = "",
}: DriverDetailsFormProps) {
  const locale = useLocale();
  const isRtl = locale === "ar";

  const titleOptions = useMemo(() => getTitleSelectOptions(isRtl), [isRtl]);
  const phoneCodeOptions = useMemo(() => getPhoneCodeSelectOptions(isRtl), [isRtl]);
  const countryOptions = useMemo(() => getCountrySelectOptions(isRtl), [isRtl]);

  const [title, setTitle] = useState<"Mr" | "Mrs" | "Ms" | "Dr">(
    (initialValues?.title as "Mr" | "Mrs" | "Ms" | "Dr") || "Mr"
  );
  const [fullName, setFullName] = useState(
    initialValues?.firstName
      ? `${initialValues.firstName} ${initialValues.lastName || ""}`.trim()
      : ""
  );
  const [phoneCountryCode, setPhoneCountryCode] = useState<string>(() => {
    const rawDial = initialValues?.phoneCode || "+20";
    const found = ALL_WORLD_COUNTRIES.find((c) => c.dialCode === rawDial);
    return found?.code || "EG";
  });
  const [phoneCode, setPhoneCode] = useState(initialValues?.phoneCode || "+20");
  const [phoneNumber, setPhoneNumber] = useState(
    initialValues?.phoneNumber || ""
  );
  const [country, setCountry] = useState(initialValues?.country || "Egypt");
  const [email, setEmail] = useState(initialValues?.email || "");
  const [password, setPassword] = useState("");
  const [flightNumber, setFlightNumber] = useState(initialValues?.flightNumber || "");

  const [localHasBooked, setLocalHasBooked] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const booked =
        localStorage.getItem("revix_has_booked_before") === "true" ||
        localStorage.getItem("revix_customer_has_booked") === "true";
      setLocalHasBooked(booked);
    }
  }, []);

  const isReturningCustomer = Boolean(isCustomerLoggedIn || hasBookedBefore || localHasBooked);

  // Sync when logged-in customer values arrive
  useEffect(() => {
    if (initialValues?.title) {
      setTitle(initialValues.title as "Mr" | "Mrs" | "Ms" | "Dr");
    }
    if (initialValues?.firstName) {
      setFullName(`${initialValues.firstName} ${initialValues.lastName || ""}`.trim());
    }
    if (initialValues?.email) {
      setEmail(initialValues.email);
    }
    if (initialValues?.phoneNumber) {
      setPhoneNumber(initialValues.phoneNumber);
    }
    if (initialValues?.phoneCode) {
      setPhoneCode(initialValues.phoneCode);
      const found = ALL_WORLD_COUNTRIES.find((c) => c.dialCode === initialValues.phoneCode);
      if (found) {
        setPhoneCountryCode(found.code);
      }
    }
    if (initialValues?.country) {
      const rawCountry = initialValues.country.trim();
      const match = ALL_WORLD_COUNTRIES.find(
        (c) =>
          c.name.toLowerCase() === rawCountry.toLowerCase() ||
          c.code.toLowerCase() === rawCountry.toLowerCase() ||
          c.nameAr === rawCountry
      );
      setCountry(match ? match.name : rawCountry);
    }
  }, [
    initialValues?.title,
    initialValues?.firstName,
    initialValues?.lastName,
    initialValues?.email,
    initialValues?.phoneNumber,
    initialValues?.phoneCode,
    initialValues?.country,
  ]);

  const [rememberMe, setRememberMe] = useState(
    initialValues?.rememberMe !== undefined ? initialValues.rememberMe : true
  );
  // Brand new customer: MUST check terms explicitly (false by default).
  // Returning customer: pre-checked (true by default) because they already agreed.
  const [agreeTerms, setAgreeTerms] = useState<boolean>(() => {
    if (initialValues?.agreeTerms !== undefined) return initialValues.agreeTerms;
    return Boolean(isCustomerLoggedIn || hasBookedBefore);
  });
  const [showTermsDetails, setShowTermsDetails] = useState(false);
  const [promoSubscribe, setPromoSubscribe] = useState(
    initialValues?.promoSubscribe !== undefined ? initialValues.promoSubscribe : true
  );

  // Guarantee pre-checked values stay true for returning customers
  useEffect(() => {
    if (isReturningCustomer) {
      setAgreeTerms(true);
      setPromoSubscribe(true);
      setRememberMe(true);
    }
  }, [isReturningCustomer]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (fullName.trim().split(/\s+/u).filter(Boolean).length < 2) {
      errs.fullName = "Please enter your first and last name as on your driving licence.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Please enter a valid email address.";
    }
    if (!phoneNumber.trim()) {
      errs.phoneNumber = "Please enter your phone number.";
    }
    if (!isCustomerLoggedIn && (!password || password.trim().length < 6)) {
      errs.password = "Please enter a password (at least 6 characters) to create or verify your account.";
    }
    if (!agreeTerms) {
      errs.agreeTerms = "You must agree to the Rental Terms and Revix Terms to proceed.";
      if (typeof document !== "undefined") {
        const el = document.getElementById("terms-container");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const parts = fullName.trim().split(/\s+/u).filter(Boolean);
      const firstName = parts[0] || "Customer";
      const lastName = parts.slice(1).join(" ") || "";

      onSubmit?.({
        title,
        firstName,
        lastName,
        email: email.trim().toLowerCase(),
        ...(isCustomerLoggedIn ? {} : { password }),
        phoneCode,
        phoneNumber: phoneNumber.trim(),
        country,
        flightNumber,
        rememberMe,
        agreeTerms,
        promoSubscribe,
      });
    }
  };

  return (
    <form
      id="driver-details-form"
      onSubmit={handleSubmit}
      noValidate
      dir={isRtl ? "rtl" : "ltr"}
      className={`rounded-[20px] border border-slate-200/90 bg-white p-6 sm:p-8 shadow-2xs transition-all ${className}`.trim()}
    >
      <div className="flex flex-col gap-6">
        {isCustomerLoggedIn && (
          <div className="rounded-2xl border border-emerald-200/90 bg-emerald-50/70 p-4 text-[#14532D] flex items-start gap-3 shadow-2xs">
            <div className="h-8 w-8 rounded-xl bg-[#14532D] text-white flex items-center justify-center shrink-0 mt-0.5">
              <RevixIcon name="shield-check" size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-xs sm:text-sm font-black">
                  {isRtl ? "حساب عميل موثّق:" : "Verified Customer Profile:"} {fullName || email}
                </h4>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-200/90 px-2 py-0.5 text-[10px] font-black text-[#14532D]">
                  <RevixIcon name="badge-check" size={11} />
                  <span>{isRtl ? "مسجّل وموثّق" : "Verified"}</span>
                </span>
              </div>
              <p className="mt-1 text-xs text-emerald-950 font-medium leading-relaxed">
                {isRtl
                  ? "تم ملء بياناتك وقفلها تلقائياً من حسابك المسجل لتسريع الحجز وحماية بياناتك. لست بحاجة لإدخال أي بيانات، يمكنك تأكيد الحجز مباشرة بنقرة واحدة."
                  : "Your details have been auto-filled and locked from your verified profile. No typing required — confirm your booking in 1 click."}
              </p>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* ROW 1: TITLE & FULL NAME                                              */}
        {/* ===================================================================== */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          {/* TITLE DROPDOWN */}
          <div className="sm:col-span-3">
            <label
              htmlFor="driver-title"
              className="flex items-center justify-between text-[11px] font-black tracking-wider text-slate-500 uppercase mb-2"
            >
              <span>{isRtl ? "اللقب" : "TITLE"}</span>
              {isCustomerLoggedIn && (
                <span className="text-[10px] font-bold text-slate-400">🔒 {isRtl ? "مقفل" : "Locked"}</span>
              )}
            </label>
            <Select
              value={title}
              disabled={isCustomerLoggedIn}
              onChange={(val) => setTitle(val as "Mr" | "Mrs" | "Ms" | "Dr")}
              options={titleOptions}
              searchable={false}
              clearable={false}
              triggerClassName={`!h-12 !rounded-xl !text-sm font-semibold !border-slate-200 ${
                isCustomerLoggedIn ? "!bg-slate-100 !text-slate-500 !cursor-not-allowed select-none" : ""
              }`}
            />
          </div>

          {/* FULL NAME */}
          <div className="sm:col-span-9">
            <label
              htmlFor="full-name"
              className="flex items-center justify-between text-[11px] font-black tracking-wider text-slate-500 uppercase mb-2"
            >
              <span>{isRtl ? "الاسم بالكامل" : "FULL NAME"}</span>
              {isCustomerLoggedIn && (
                <span className="text-[10px] font-bold text-slate-400">🔒 {isRtl ? "مقفل بحسابك" : "Locked"}</span>
              )}
            </label>
            <div className="relative">
              <div
                className={`pointer-events-none absolute inset-y-0 ${
                  isRtl ? "right-3.5" : "left-3.5"
                } flex items-center text-slate-400`}
              >
                <RevixIcon name={isCustomerLoggedIn ? "lock" : "user"} size={16} />
              </div>
              <input
                id="full-name"
                type="text"
                readOnly={isCustomerLoggedIn}
                tabIndex={isCustomerLoggedIn ? -1 : 0}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={
                  isRtl
                    ? "الاسم بالكامل كما في رخصة القيادة..."
                    : "Full name as on driving licence..."
                }
                className={`w-full h-12 rounded-xl border ${
                  isCustomerLoggedIn
                    ? "bg-slate-100 text-slate-600 font-semibold cursor-not-allowed select-none border-slate-200"
                    : "bg-white text-slate-900 border-slate-200 focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D]"
                } ${
                  isRtl ? "pr-10 pl-3.5" : "pl-10 pr-3.5"
                } text-sm font-medium outline-none transition-all ${
                  errors.fullName
                    ? "border-rose-400 ring-1 ring-rose-400"
                    : ""
                }`}
              />
            </div>
            {errors.fullName && (
              <p className="mt-1 text-xs text-rose-600 font-medium">{errors.fullName}</p>
            )}
          </div>
        </div>

        {/* ===================================================================== */}
        {/* ROW 2: PHONE NUMBER & COUNTRY                                         */}
        {/* ===================================================================== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* PHONE NUMBER */}
          <div>
            <label
              htmlFor="driver-phone"
              className="flex items-center justify-between text-[11px] font-black tracking-wider text-slate-500 uppercase mb-2"
            >
              <span>{isRtl ? "رقم الهاتف" : "PHONE NUMBER"}</span>
              {isCustomerLoggedIn && (
                <span className="text-[10px] font-bold text-slate-400">🔒 {isRtl ? "مقفل" : "Locked"}</span>
              )}
            </label>
            <div className="flex gap-2">
              <div className="w-44 sm:w-48 shrink-0">
                <Select
                  value={phoneCountryCode}
                  disabled={isCustomerLoggedIn}
                  onChange={(val) => {
                    setPhoneCountryCode(val);
                    const found = ALL_WORLD_COUNTRIES.find((c) => c.code === val);
                    if (found) {
                      setPhoneCode(found.dialCode);
                    }
                  }}
                  options={phoneCodeOptions}
                  searchable={true}
                  clearable={false}
                  placeholder="+20"
                  searchPlaceholder={isRtl ? "ابحث بالدولة أو كود الهاتف..." : "Search country or dial code..."}
                  triggerClassName={`!h-12 !rounded-xl !text-xs sm:!text-sm font-semibold !border-slate-200 ${
                    isCustomerLoggedIn ? "!bg-slate-100 !text-slate-500 !cursor-not-allowed select-none" : ""
                  }`}
                />
              </div>
              <input
                id="driver-phone"
                type="tel"
                readOnly={isCustomerLoggedIn}
                tabIndex={isCustomerLoggedIn ? -1 : 0}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder={isRtl ? "رقم الهاتف..." : "Phone number..."}
                className={`flex-1 h-12 rounded-xl border ${
                  isCustomerLoggedIn
                    ? "bg-slate-100 text-slate-600 font-semibold cursor-not-allowed select-none border-slate-200"
                    : "bg-white text-slate-900 border-slate-200 focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D]"
                } px-3.5 text-sm font-medium outline-none transition-all ${
                  errors.phoneNumber
                    ? "border-rose-400 ring-1 ring-rose-400"
                    : ""
                }`}
              />
            </div>
            {errors.phoneNumber && (
              <p className="mt-1 text-xs text-rose-600 font-medium">
                {errors.phoneNumber}
              </p>
            )}
          </div>

          {/* COUNTRY */}
          <div>
            <label
              htmlFor="driver-country"
              className="flex items-center justify-between text-[11px] font-black tracking-wider text-slate-500 uppercase mb-2"
            >
              <span>{isRtl ? "الدولة" : "COUNTRY"}</span>
              {isCustomerLoggedIn && (
                <span className="text-[10px] font-bold text-slate-400">🔒 {isRtl ? "مقفل" : "Locked"}</span>
              )}
            </label>
            <Select
              value={country}
              disabled={isCustomerLoggedIn}
              onChange={(val) => setCountry(val)}
              options={countryOptions}
              searchable={true}
              clearable={false}
              leadIcon="globe-2"
              placeholder={isRtl ? "اختر الدولة..." : "Select country..."}
              searchPlaceholder={isRtl ? "ابحث عن اسم الدولة..." : "Search country name..."}
              triggerClassName={`!h-12 !rounded-xl !text-sm font-semibold !border-slate-200 ${
                isCustomerLoggedIn ? "!bg-slate-100 !text-slate-500 !cursor-not-allowed select-none" : ""
              }`}
            />
          </div>
        </div>

        {/* ===================================================================== */}
        {/* ROW 3: EMAIL & PASSWORD (PASSWORD HIDDEN WHEN CUSTOMER IS LOGGED IN) */}
        {/* ===================================================================== */}
        <div className={`grid grid-cols-1 ${isCustomerLoggedIn ? "sm:grid-cols-1" : "sm:grid-cols-2"} gap-4`}>
          {/* EMAIL */}
          <div>
            <label
              htmlFor="driver-email"
              className="flex items-center justify-between text-[11px] font-black tracking-wider text-slate-500 uppercase mb-2"
            >
              <span>{isRtl ? "البريد الإلكتروني" : "EMAIL"}</span>
              {isCustomerLoggedIn && (
                <span className="text-[10px] font-bold text-slate-400">🔒 {isRtl ? "مقفل بحسابك" : "Locked"}</span>
              )}
            </label>
            <div className="relative">
              <div
                className={`pointer-events-none absolute inset-y-0 ${
                  isRtl ? "right-3.5" : "left-3.5"
                } flex items-center text-slate-400`}
              >
                <RevixIcon name={isCustomerLoggedIn ? "lock" : "mail"} size={16} />
              </div>
              <input
                id="driver-email"
                type="email"
                readOnly={isCustomerLoggedIn}
                tabIndex={isCustomerLoggedIn ? -1 : 0}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="customer@example.com"
                className={`w-full h-12 rounded-xl border ${
                  isCustomerLoggedIn
                    ? "bg-slate-100 text-slate-600 font-semibold cursor-not-allowed select-none border-slate-200"
                    : "bg-white text-slate-900 border-slate-200 focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D]"
                } ${
                  isRtl ? "pr-10 pl-3.5" : "pl-10 pr-3.5"
                } text-sm font-medium outline-none transition-all ${
                  errors.email
                    ? "border-rose-400 ring-1 ring-rose-400"
                    : ""
                }`}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-rose-600 font-medium">{errors.email}</p>
            )}
          </div>

          {/* PASSWORD (ONLY WHEN NOT LOGGED IN) */}
          {!isCustomerLoggedIn && (
            <div>
              <label
                htmlFor="driver-password"
                className="block text-[11px] font-black tracking-wider text-slate-500 uppercase mb-2"
              >
                {isRtl ? "كلمة المرور (لإنشاء أو تأكيد حسابك)" : "PASSWORD (FOR ACCOUNT CREATION / LOGIN)"}
              </label>
              <div className="relative">
                <div
                  className={`pointer-events-none absolute inset-y-0 ${
                    isRtl ? "right-3.5" : "left-3.5"
                  } flex items-center text-slate-400`}
                >
                  <RevixIcon name="lock" size={16} />
                </div>
                <input
                  id="driver-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full h-12 rounded-xl border bg-white ${
                    isRtl ? "pr-10 pl-3.5" : "pl-10 pr-3.5"
                  } text-sm font-medium text-slate-900 outline-none transition-all ${
                    errors.password
                      ? "border-rose-400 ring-1 ring-rose-400"
                      : "border-slate-200 focus:border-[#14532D]"
                  }`}
                />
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-600 font-medium">{errors.password}</p>
              )}
            </div>
          )}
        </div>

        {/* ===================================================================== */}
        {/* ROW 4: FLIGHT DETAILS (WITH OPTIONAL BADGE)                          */}
        {/* ===================================================================== */}
        <div className="pt-2">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-base font-bold text-slate-900">
              {isRtl ? "تفاصيل الرحلة الجوية" : "Flight details"}
            </h4>
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              {isRtl ? "اختياري" : "OPTIONAL"}
            </span>
          </div>

          <label
            htmlFor="flight-number"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2"
          >
            <span>{isRtl ? "رقم الرحلة" : "Flight number"}</span>
            <RevixIcon name="info" size={13} className="text-blue-500" />
          </label>

          <div className="relative">
            <div
              className={`pointer-events-none absolute inset-y-0 ${
                isRtl ? "right-3.5" : "left-3.5"
              } flex items-center text-slate-400`}
            >
              <RevixIcon name="plane" size={16} />
            </div>
            <input
              id="flight-number"
              type="text"
              value={flightNumber}
              onChange={(e) => setFlightNumber(e.target.value)}
              placeholder="EXAMPLE: EK73, UA978, KE17"
              className={`w-full h-12 rounded-xl border border-slate-200 bg-white ${
                isRtl ? "pr-10 pl-3.5" : "pl-10 pr-3.5"
              } text-sm font-medium text-slate-900 uppercase placeholder:normal-case outline-none transition-all focus:border-[#14532D]`}
            />
          </div>
        </div>

        {/* ===================================================================== */}
        {/* ROW 5: TERMS & POLICIES (COLLAPSIBLE FOR RETURNING CUSTOMERS)         */}
        {/* ===================================================================== */}
        <div id="terms-container" className="pt-2">
          {isReturningCustomer ? (
            /* RETURNING CUSTOMER: COMPACT PRE-ACCEPTED CARD WITH TOGGLE BUTTON */
            <div className="rounded-2xl border border-emerald-200/90 bg-emerald-50/50 p-4 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-xl bg-[#14532D] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                    <RevixIcon name="shield-check" size={17} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm font-black text-slate-900">
                        {isRtl
                          ? "شروط التأجير وسياسات ريفيكس"
                          : "Rental Terms & Revix Policies"}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 text-[#14532D] px-2 py-0.5 text-[10px] font-black">
                        <RevixIcon name="check" size={11} />
                        <span>{isRtl ? "تمت الموافقة مسبقاً" : "Previously Accepted"}</span>
                      </span>
                    </div>
                    <p className="text-[11.5px] text-slate-600 mt-0.5">
                      {isRtl
                        ? "نظراً لقيامك بالحجز مسبقاً، تم اعتماد موافقتك على الشروط تلقائياً لتسريع حجزك الحالي."
                        : "Since you have booked before, your agreement has been automatically pre-applied for faster checkout."}
                    </p>
                  </div>
                </div>

                {/* TOGGLE BUTTON */}
                <button
                  type="button"
                  onClick={() => setShowTermsDetails((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14532D] hover:text-[#0f3d20] bg-white border border-emerald-200/90 px-3 py-1.5 rounded-lg shadow-2xs hover:bg-emerald-50 transition-all cursor-pointer whitespace-nowrap self-start sm:self-auto"
                >
                  <span>
                    {showTermsDetails
                      ? (isRtl ? "إخفاء التفاصيل" : "Hide details")
                      : (isRtl ? "عرض الشروط والموافقات" : "View terms & consents")}
                  </span>
                  <RevixIcon name={showTermsDetails ? "chevron-up" : "chevron-down"} size={14} />
                </button>
              </div>

              {/* COLLAPSIBLE DETAILS (CHECKBOXES PRE-CHECKED) */}
              {showTermsDetails && (
                <div className="mt-4 pt-3 border-t border-emerald-200/60 flex flex-col gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
                  {/* Remember Me */}
                  <label className="flex items-start gap-3 p-2.5 rounded-xl transition-colors hover:bg-emerald-100/40 cursor-pointer select-none">
                    <div className="relative flex items-center justify-center shrink-0 mt-0.5">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="peer sr-only"
                      />
                      <div className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center ${
                        rememberMe
                          ? "bg-[#14532D] border-[#14532D] text-white shadow-2xs"
                          : "bg-white border-slate-300 hover:border-slate-400"
                      }`}>
                        {rememberMe && (
                          <svg className="w-3.5 h-3.5 text-white stroke-current stroke-[3] fill-none" viewBox="0 0 24 24">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </div>
                    </div>
                    <span className="text-xs sm:text-[13px] font-medium text-slate-700">
                      {isRtl ? "تذكرني على هذا الجهاز." : "Remember me on this device."}
                    </span>
                  </label>

                  {/* Agree terms */}
                  <label className="flex items-start gap-3 p-2.5 rounded-xl transition-colors hover:bg-emerald-100/40 cursor-pointer select-none">
                    <div className="relative flex items-center justify-center shrink-0 mt-0.5">
                      <input
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={(e) => setAgreeTerms(e.target.checked)}
                        className="peer sr-only"
                      />
                      <div className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center ${
                        agreeTerms
                          ? "bg-[#14532D] border-[#14532D] text-white shadow-2xs"
                          : "bg-white border-slate-300 hover:border-slate-400"
                      }`}>
                        {agreeTerms && (
                          <svg className="w-3.5 h-3.5 text-white stroke-current stroke-[3] fill-none" viewBox="0 0 24 24">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </div>
                    </div>
                    <span className="text-xs sm:text-[13px] font-medium text-slate-700">
                      {isRtl ? (
                        <>
                          أؤكد أنني قرأت وفهمت وأوافق على{" "}
                          <a href="#rental-terms" className="text-emerald-700 font-bold hover:underline">
                            شروط التأجير
                          </a>{" "}
                          و{" "}
                          <a href="#revix-terms" className="text-emerald-700 font-bold hover:underline">
                            شروط ريفيكس Revix
                          </a>
                          .
                        </>
                      ) : (
                        <>
                          I confirm that I have read, understood, and agree with the{" "}
                          <a href="#rental-terms" className="text-emerald-700 font-bold hover:underline">
                            Rental Terms
                          </a>{" "}
                          &amp;{" "}
                          <a href="#revix-terms" className="text-emerald-700 font-bold hover:underline">
                            Revix Terms
                          </a>
                          .
                        </>
                      )}
                    </span>
                  </label>

                  {/* Promo subscribe */}
                  <label className="flex items-start gap-3 p-2.5 rounded-xl transition-colors hover:bg-emerald-100/40 cursor-pointer select-none">
                    <div className="relative flex items-center justify-center shrink-0 mt-0.5">
                      <input
                        type="checkbox"
                        checked={promoSubscribe}
                        onChange={(e) => setPromoSubscribe(e.target.checked)}
                        className="peer sr-only"
                      />
                      <div className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center ${
                        promoSubscribe
                          ? "bg-[#14532D] border-[#14532D] text-white shadow-2xs"
                          : "bg-white border-slate-300 hover:border-slate-400"
                      }`}>
                        {promoSubscribe && (
                          <svg className="w-3.5 h-3.5 text-white stroke-current stroke-[3] fill-none" viewBox="0 0 24 24">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </div>
                    </div>
                    <span className="text-xs sm:text-[13px] font-medium text-slate-700">
                      {isRtl
                        ? "اشترك في النشرة البريدية والعروض الحصرية."
                        : "Subscribe me to promotional emails."}
                    </span>
                  </label>
                </div>
              )}
            </div>
          ) : (
            /* BRAND NEW CUSTOMER: UNIFIED, ELEGANT PREFERENCES & TERMS CARD */
            <div className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4 sm:p-5 space-y-3 shadow-2xs">
              {/* Header */}
              <div className="flex items-center gap-2 pb-1 text-xs font-bold text-slate-600">
                <RevixIcon name="shield-check" size={15} className="text-[#14532D]" />
                <span>{isRtl ? "الموافقات وتفضيلات الحساب" : "Consents & Account Preferences"}</span>
              </div>

              {/* Checkbox 1: Remember Me */}
              <label className="flex items-start gap-3 p-2.5 rounded-xl border border-transparent hover:border-slate-200 hover:bg-white transition-all cursor-pointer select-none">
                <div className="relative flex items-center justify-center shrink-0 mt-0.5">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="peer sr-only"
                  />
                  <div className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center ${
                    rememberMe
                      ? "bg-[#14532D] border-[#14532D] text-white shadow-2xs"
                      : "bg-white border-slate-300 hover:border-slate-400"
                  }`}>
                    {rememberMe && (
                      <svg className="w-3.5 h-3.5 text-white stroke-current stroke-[3] fill-none" viewBox="0 0 24 24">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs sm:text-sm font-semibold text-slate-700">
                    {isRtl ? "تذكرني على هذا الجهاز لتسجيل الدخول السريع." : "Remember me on this device."}
                  </span>
                </div>
              </label>

              {/* Checkbox 2: Agree Terms (MANDATORY, UNCHECKED BY DEFAULT) */}
              <label
                htmlFor="agree-terms-checkbox"
                className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all cursor-pointer select-none ${
                  errors.agreeTerms
                    ? "border-rose-400 bg-rose-50/80 ring-2 ring-rose-400/20"
                    : agreeTerms
                    ? "border-emerald-300 bg-emerald-50/50 shadow-2xs"
                    : "border-slate-300 bg-white hover:border-emerald-400 hover:shadow-2xs"
                }`}
              >
                <div className="relative flex items-center justify-center shrink-0 mt-0.5">
                  <input
                    id="agree-terms-checkbox"
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => {
                      setAgreeTerms(e.target.checked);
                      if (e.target.checked && errors.agreeTerms) {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.agreeTerms;
                          return next;
                        });
                      }
                    }}
                    className="peer sr-only"
                  />
                  <div
                    className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center ${
                      errors.agreeTerms
                        ? "border-rose-400 bg-rose-50"
                        : agreeTerms
                        ? "bg-[#14532D] border-[#14532D] text-white shadow-2xs"
                        : "bg-white border-slate-300 hover:border-[#14532D]"
                    }`}
                  >
                    {agreeTerms && (
                      <svg className="w-3.5 h-3.5 text-white stroke-current stroke-[3] fill-none" viewBox="0 0 24 24">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 leading-relaxed text-xs sm:text-[13px] font-semibold text-slate-800">
                    <span>
                      {isRtl ? "أؤكد أنني قرأت وفهمت وأوافق على" : "I confirm that I have read, understood, and agree with the"}
                    </span>
                    <a
                      href="#rental-terms"
                      onClick={(e) => e.stopPropagation()}
                      className="text-[#14532D] font-bold underline hover:text-[#0f3d20] transition-colors"
                    >
                      {isRtl ? "شروط التأجير" : "Rental Terms"}
                    </a>
                    <span className="text-slate-400">&amp;</span>
                    <a
                      href="#revix-terms"
                      onClick={(e) => e.stopPropagation()}
                      className="text-[#14532D] font-bold underline hover:text-[#0f3d20] transition-colors"
                    >
                      {isRtl ? "شروط ريفيكس Revix" : "Revix Terms"}
                    </a>
                    <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                      agreeTerms
                        ? "text-emerald-700 bg-emerald-100/70 border border-emerald-200"
                        : "text-amber-700 bg-amber-50 border border-amber-200/80"
                    }`}>
                      * {isRtl ? "مطلوب" : "Required"}
                    </span>
                  </div>

                  {errors.agreeTerms && (
                    <p className="mt-2 text-xs font-bold text-rose-600 flex items-center gap-1.5 animate-in fade-in duration-200">
                      <RevixIcon name="info" size={13} className="shrink-0" />
                      <span>{errors.agreeTerms}</span>
                    </p>
                  )}
                </div>
              </label>

              {/* Checkbox 3: Promo Subscribe */}
              <label className="flex items-start gap-3 p-2.5 rounded-xl border border-transparent hover:border-slate-200 hover:bg-white transition-all cursor-pointer select-none">
                <div className="relative flex items-center justify-center shrink-0 mt-0.5">
                  <input
                    type="checkbox"
                    checked={promoSubscribe}
                    onChange={(e) => setPromoSubscribe(e.target.checked)}
                    className="peer sr-only"
                  />
                  <div className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center ${
                    promoSubscribe
                      ? "bg-[#14532D] border-[#14532D] text-white shadow-2xs"
                      : "bg-white border-slate-300 hover:border-slate-400"
                  }`}>
                    {promoSubscribe && (
                      <svg className="w-3.5 h-3.5 text-white stroke-current stroke-[3] fill-none" viewBox="0 0 24 24">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs sm:text-sm font-semibold text-slate-700">
                    {isRtl
                      ? "اشترك في النشرة البريدية والعروض الحصرية والتخفيضات الموسمية."
                      : "Subscribe me to promotional emails and exclusive discounts."}
                  </span>
                </div>
              </label>
            </div>
          )}
        </div>

        {/* ===================================================================== */}
        {/* ROW 6: CONFIRM BOOKING SUBMIT BUTTON                                  */}
        {/* ===================================================================== */}
        <div className="pt-4 border-t border-slate-100">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-14 rounded-xl bg-[#14532D] hover:bg-[#0f3d20] active:scale-[0.99] text-white font-black text-base shadow-md transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                {isRtl ? "جارٍ تأكيد الحجز..." : "Confirming Booking..."}
              </span>
            ) : (
              <>
                <span>{isRtl ? "تأكيد الحجز" : "CONFIRM BOOKING"}</span>
                <span className={isRtl ? "rotate-180" : ""}>
                  <RevixIcon name="arrow-right" size={18} />
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

export default DriverDetailsForm;
