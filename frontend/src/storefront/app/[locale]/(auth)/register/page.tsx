"use client";

import { useState, type FormEvent } from "react";
import { useLocale } from "next-intl";
import { Link, useRouter } from "@storefront/i18n/navigation";
import { FormInput } from "@storefront/components/ui/FormField";
import { Button } from "@storefront/components/ui/Button";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { RevixLogo } from "@storefront/components/shared/RevixLogo";
import { useRegisterCustomerMutation } from "@storefront/lib/redux/services/authApi";
import { useAppDispatch } from "@storefront/lib/redux/hooks";
import { setCredentials, type AppUser } from "@storefront/lib/redux/slices/authSlice";

export default function CustomerRegisterPage() {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [registerMutation] = useRegisterCustomerMutation();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) {
      newErrors.fullName = isAr ? "يرجى كتابة الاسم بالكامل" : "Please enter your full name.";
    }

    if (!email.trim()) {
      newErrors.email = isAr ? "يرجى كتابة البريد الإلكتروني" : "Please enter your email address.";
    } else if (!validateEmail(email.trim())) {
      newErrors.email = isAr ? "يرجى إدخال بريد إلكتروني صالح" : "Please enter a valid email address.";
    }

    if (!phone.trim()) {
      newErrors.phone = isAr ? "يرجى كتابة رقم الهاتف" : "Please enter your phone number.";
    } else if (phone.trim().length < 8) {
      newErrors.phone = isAr ? "رقم الهاتف غير مكتمل" : "Please enter a valid phone number.";
    }

    if (!password) {
      newErrors.password = isAr ? "يرجى تحديد كلمة المرور" : "Please enter a password.";
    } else if (password.length < 6) {
      newErrors.password = isAr ? "يجب أن تكون كلمة المرور 6 أحرف على الأقل" : "Password must be at least 6 characters.";
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = isAr ? "كلمتا المرور غير متطابقتين" : "Passwords do not match.";
    }

    if (!agreeTerms) {
      newErrors.terms = isAr ? "يجب الموافقة على شروط الاستخدام" : "Please accept terms & privacy policy.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      const response = await registerMutation({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
      }).unwrap();

      if (response.success && response.data) {
        const userObj: AppUser = response.data.user || response.data.admin || {
          id: "usr-" + Date.now(),
          email: email.trim().toLowerCase(),
          fullName: fullName.trim(),
          role: "CUSTOMER",
          status: "ACTIVE",
          createdAt: new Date().toISOString(),
        };

        const accessToken = response.data.tokens.accessToken;

        if (typeof window !== "undefined") {
          try {
            localStorage.setItem("revix_access_token", accessToken);
            localStorage.setItem("revix_user", JSON.stringify(userObj));
            window.dispatchEvent(
              new CustomEvent("revix_auth_updated", {
                detail: { accessToken, user: userObj },
              })
            );
          } catch {
            // ignore
          }
        }

        dispatch(
          setCredentials({
            user: userObj,
            accessToken,
          })
        );

        setStatusMessage({
          type: "success",
          text: isAr ? "تم إنشاء الحساب بنجاح! جاري التوجيه..." : "Account created successfully! Redirecting...",
        });

        setTimeout(() => {
          router.replace("/manage-booking");
        }, 600);
        return;
      }
    } catch (err: unknown) {
      const apiErr = err as {
        data?: {
          error?: {
            message?: string;
          };
        };
      };
      const backendMessage = apiErr?.data?.error?.message;
      setStatusMessage({
        type: "error",
        text:
          backendMessage ||
          (isAr ? "تعذر إنشاء الحساب، قد يكون البريد مسجلاً مسبقاً." : "Registration failed. This email may already exist."),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-140px)] flex flex-col justify-center py-10 sm:py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#F0F6F2]/60 via-white to-slate-50">
      <div className="mx-auto w-full max-w-[480px]">
        {/* Header Branding */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="mb-4 flex justify-center">
            <RevixLogo width={160} height={48} />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mb-2">
            {isAr ? "إنشاء حساب عميل جديد" : "Create Customer Account"}
          </h1>
          <p className="text-[14px] text-slate-600 leading-relaxed max-w-sm">
            {isAr
              ? "أنشئ حسابك الشخصي لحجز وإدارة سياراتك ومتابعة رحلاتك بكل سهولة."
              : "Sign up for a personal account to book and manage car rentals seamlessly."}
          </p>
        </div>

        {/* Card Form */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
          <div className="absolute top-0 inset-x-0 h-1 bg-[#14532D]" />

          {statusMessage && (
            <div
              role="alert"
              className={`mb-6 flex items-start gap-3 rounded-xl p-3.5 text-[13.5px] leading-relaxed transition-all duration-200 ${
                statusMessage.type === "success"
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border border-rose-200 bg-rose-50 text-rose-900"
              }`}
            >
              <RevixIcon
                name={statusMessage.type === "success" ? "check-circle-2" : "info"}
                size={18}
                className={`mt-0.5 shrink-0 ${
                  statusMessage.type === "success" ? "text-emerald-700" : "text-rose-600"
                }`}
              />
              <span className="font-medium">{statusMessage.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <FormInput
              label={isAr ? "الاسم الكامل" : "Full Name"}
              name="fullName"
              type="text"
              autoComplete="name"
              placeholder={isAr ? "مثال: أحمد محمد" : "e.g. John Doe"}
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: "" }));
              }}
              error={errors.fullName}
              required
              disabled={isLoading}
            />

            <FormInput
              label={isAr ? "البريد الإلكتروني" : "Email Address"}
              name="email"
              type="email"
              autoComplete="email"
              placeholder={isAr ? "name@example.com" : "e.g. name@example.com"}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
              }}
              error={errors.email}
              required
              disabled={isLoading}
            />

            <FormInput
              label={isAr ? "رقم الهاتف / الجوال" : "Phone Number"}
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder={isAr ? "+966 50 123 4567" : "+1 555 123 4567"}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
              }}
              error={errors.phone}
              required
              disabled={isLoading}
            />

            <FormInput
              label={isAr ? "كلمة المرور" : "Password"}
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: "" }));
              }}
              error={errors.password}
              required
              disabled={isLoading}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-slate-400 hover:text-slate-600 focus:outline-none p-1 cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <RevixIcon name={showPassword ? "eye-off" : "eye"} size={16} />
                </button>
              }
            />

            <FormInput
              label={isAr ? "تأكيد كلمة المرور" : "Confirm Password"}
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: "" }));
              }}
              error={errors.confirmPassword}
              required
              disabled={isLoading}
            />

            <div className="pt-1">
              <label className="flex items-start gap-2.5 cursor-pointer select-none text-[12.5px] text-slate-600 leading-snug">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#14532D] focus:ring-[#14532D] cursor-pointer"
                />
                <span>
                  {isAr
                    ? "أوافق على شروط وأحكام منصة ريفيكس وسياسة الخصوصية"
                    : "I agree to the Revix Terms of Service and Privacy Policy."}
                </span>
              </label>
              {errors.terms && (
                <p className="mt-1 text-xs text-rose-600 font-medium">{errors.terms}</p>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              fullWidth
              isLoading={isLoading}
              className="mt-3 h-11 text-[14px] font-bold shadow-xs active:scale-[0.99] transition-all"
            >
              {isLoading
                ? isAr
                  ? "جاري إنشاء الحساب..."
                  : "Creating account..."
                : isAr
                ? "إنشاء الحساب والمتابعة"
                : "Create Account & Continue"}
            </Button>
          </form>

          {/* Partner Disclaimer & Already Have Account */}
          <div className="mt-6 pt-4 border-t border-slate-100 space-y-2 text-center text-[13px] text-slate-600">
            <div>
              <span>{isAr ? "لديك حساب بالفعل؟ " : "Already have an account? "}</span>
              <Link
                href="/login"
                className="font-bold text-[#14532D] hover:underline inline-flex items-center gap-1"
              >
                <span>{isAr ? "تسجيل الدخول" : "Sign In"}</span>
                <RevixIcon name="arrow-right" size={13} className="rtl:rotate-180" />
              </Link>
            </div>

            <div className="pt-2 text-[12px] text-slate-500">
              <span>{isAr ? "هل أنت شركة تأجير سيارات وترغب في الشراكة؟ " : "Are you a car rental business? "}</span>
              <Link href="/partner" className="font-semibold text-slate-700 hover:text-[#14532D] underline">
                {isAr ? "سجل كشريك أسطول" : "Join as Fleet Partner"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
