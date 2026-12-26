"use client";

import { useEffect, useState, Suspense, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link, useRouter } from "@storefront/i18n/navigation";
import { FormInput } from "@storefront/components/ui/FormField";
import { Button } from "@storefront/components/ui/Button";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { RevixLogo } from "@storefront/components/shared/RevixLogo";
import {
  useLoginMutation,
  useVerifyOnboardingMutation,
  useCompleteOnboardingMutation,
} from "@storefront/lib/redux/services/authApi";
import { useAppDispatch } from "@storefront/lib/redux/hooks";
import {
  setCredentials,
  getPortalRouteForRole,
  type AppUser,
} from "@storefront/lib/redux/slices/authSlice";
import { clearSavedSession, isJwtExpired } from "@storefront/lib/api/session";

function UniversalLoginContent() {
  const t = useTranslations("Auth.login");
  const locale = useLocale();
  const isAr = locale.startsWith("ar");
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const [loginMutation] = useLoginMutation();
  const [verifyOnboardingMutation] = useVerifyOnboardingMutation();
  const [completeOnboardingMutation] = useCompleteOnboardingMutation();

  const onboardingToken = searchParams.get("onboarding") || "";
  const prefilledEmail = searchParams.get("email") || "";
  const isOnboardingQuery = Boolean(onboardingToken && prefilledEmail);

  const [email, setEmail] = useState(prefilledEmail);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [isVerifyingOnboarding, setIsVerifyingOnboarding] = useState(isOnboardingQuery);
  const [onboardingCompanyName, setOnboardingCompanyName] = useState("");
  const [isOnboardingMode, setIsOnboardingMode] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Pre-fill email if passed in query string
  useEffect(() => {
    if (prefilledEmail) {
      setEmail(prefilledEmail);
    }
  }, [prefilledEmail]);

  // Verify onboarding link if present
  useEffect(() => {
    let mounted = true;
    if (!isOnboardingQuery) {
      setIsVerifyingOnboarding(false);
      return;
    }

    async function verifyOnboarding() {
      setIsVerifyingOnboarding(true);
      try {
        const res = await verifyOnboardingMutation({
          token: onboardingToken,
          email: prefilledEmail,
        }).unwrap();
        if (!mounted) return;
        if (res.success && res.data?.valid) {
          setEmail(res.data.email);
          setOnboardingCompanyName(res.data.companyName);
          if (res.data.alreadyActivated) {
            setIsOnboardingMode(false);
            setStatusMessage({
              type: "info",
              text: isAr
                ? `تم تفعيل حساب "${res.data.companyName}" مسبقاً — أدخل كلمة المرور لتسجيل الدخول.`
                : `Account for "${res.data.companyName}" is already activated — enter your password to sign in.`,
            });
          } else {
            setIsOnboardingMode(true);
          }
        }
      } catch (err: unknown) {
        if (!mounted) return;
        const apiErr = err as { data?: { error?: { message?: string } } };
        setIsOnboardingMode(false);
        setStatusMessage({
          type: "error",
          text:
            apiErr?.data?.error?.message ||
            (isAr
              ? "رابط التفعيل غير صالح أو منتهي الصلاحية. يمكنك تسجيل الدخول أو استخدام خيار نسيت كلمة المرور."
              : "This activation link is invalid or expired. Please sign in or use Forgot Password."),
        });
      } finally {
        if (mounted) setIsVerifyingOnboarding(false);
      }
    }

    verifyOnboarding();
    return () => {
      mounted = false;
    };
  }, [isOnboardingQuery, onboardingToken, prefilledEmail, verifyOnboardingMutation, isAr]);

  // Auto-redirect authenticated users immediately to their designated portal (unless setting initial password)
  useEffect(() => {
    if (isOnboardingQuery) return;
    try {
      const savedToken = localStorage.getItem("revix_access_token");
      const savedUser = localStorage.getItem("revix_user");
      if (savedToken && savedUser && !savedToken.startsWith("mock-token-")) {
        if (isJwtExpired(savedToken)) {
          clearSavedSession();
          return;
        }
        const parsed = JSON.parse(savedUser) as AppUser;
        const targetRoute = getPortalRouteForRole(parsed.role);
        router.replace(targetRoute as any);
      }
    } catch {
      // Ignore parse or storage errors
    }
  }, [router, isOnboardingQuery]);

  const validateEmail = (val: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  };

  const completeAuthSession = (userObj: AppUser, accessToken: string) => {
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
        // Ignore storage quota
      }
    }

    dispatch(
      setCredentials({
        user: userObj,
        accessToken,
      })
    );

    const targetRoute = getPortalRouteForRole(userObj.role);

    setStatusMessage({
      type: "success",
      text: isOnboardingMode
        ? isAr
          ? "تم تعيين كلمة المرور وتفعيل الحساب بنجاح! جارِ تحويلك إلى لوحة التحكم..."
          : "Password set & account activated! Redirecting to your partner dashboard..."
        : t("successMessage"),
    });

    setTimeout(() => {
      router.replace(targetRoute as any);
    }, 500);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    const newErrors: Record<string, string> = {};

    if (!email.trim()) {
      newErrors.email = t("errorEmpty");
    } else if (!validateEmail(email.trim())) {
      newErrors.email = t("errorInvalidEmail");
    }

    if (!password) {
      newErrors.password = t("errorEmpty");
    } else if (password.length < 6) {
      newErrors.password = isOnboardingMode
        ? isAr
          ? "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل."
          : "Password must be at least 6 characters."
        : t("errorInvalidCredentials");
    }

    if (isOnboardingMode && confirmPassword !== password) {
      newErrors.confirmPassword = isAr
        ? "كلمتا المرور غير متطابقتين."
        : "Passwords do not match.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    const cleanEmail = email.trim().toLowerCase();

    try {
      if (isOnboardingMode) {
        const response = await completeOnboardingMutation({
          token: onboardingToken,
          email: cleanEmail,
          password,
        }).unwrap();

        if (response.success && response.data) {
          const userObj: AppUser = response.data.admin || response.data.user!;
          completeAuthSession(userObj, response.data.tokens.accessToken);
          return;
        }
      } else {
        // 1. Attempt API login
        const response = await loginMutation({
          email: cleanEmail,
          password,
        }).unwrap();

        if (response.success && response.data) {
          const userObj: AppUser = response.data.admin || response.data.user || {
            id: "usr-" + Date.now(),
            email: cleanEmail,
            fullName: cleanEmail.split("@")[0],
            role: cleanEmail.includes("admin") ? "SUPER_ADMIN" : cleanEmail.includes("partner") || cleanEmail.includes("company") ? "COMPANY" : "CUSTOMER",
            status: "ACTIVE",
            createdAt: new Date().toISOString(),
          };

          completeAuthSession(userObj, response.data.tokens.accessToken);
          return;
        }
      }

      setStatusMessage({
        type: "error",
        text: t("errorInvalidCredentials"),
      });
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
        text: backendMessage || t("errorInvalidCredentials"),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-140px)] flex flex-col justify-center py-10 sm:py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#F0F6F2]/60 via-white to-slate-50">
      <div className="mx-auto w-full max-w-[460px]">
        {/* Card Header & Branding */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="mb-4 flex justify-center">
            <RevixLogo width={160} height={48} />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mb-2">
            {isOnboardingMode
              ? isAr
                ? "تفعيل حساب الشريك"
                : "Activate Partner Account"
              : t("title")}
          </h1>
          <p className="text-[14px] text-slate-600 leading-relaxed max-w-sm">
            {isOnboardingMode
              ? isAr
                ? `مرحباً بشركة ${onboardingCompanyName} — سجّل كلمة المرور للدخول إلى لوحة التحكم.`
                : `Welcome ${onboardingCompanyName} — set your password to sign in to your dashboard.`
              : t("subtitle")}
          </p>
        </div>

        {/* Main Card Container */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
          {/* Top Brand Accent Stripe */}
          <div className="absolute top-0 inset-x-0 h-1 bg-[#14532D]" />

          {isVerifyingOnboarding ? (
            <div className="py-10 flex flex-col items-center justify-center space-y-3">
              <span className="inline-block h-7 w-7 animate-spin rounded-full border-3 border-[#14532D] border-t-transparent" />
              <span className="text-xs font-bold text-slate-500">
                {isAr ? "جارِ التحقق من رابط التفعيل..." : "Verifying activation link..."}
              </span>
            </div>
          ) : (
            <>
              {/* Onboarding Welcome Banner */}
              {isOnboardingMode && !statusMessage && (
                <div className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-[13px] text-emerald-950 leading-relaxed">
                  <RevixIcon name="check-circle-2" size={18} className="mt-0.5 shrink-0 text-[#14532D]" />
                  <div>
                    <p className="font-bold">
                      {isAr ? "تم قبول طلب انضمامكم بنجاح!" : "Your partnership application has been approved!"}
                    </p>
                    <p className="text-emerald-800 mt-0.5 text-[12.5px]">
                      {isAr
                        ? "أدخل كلمة المرور الجديدة بالأسفل لتفعيل الحساب والدخول فوراً."
                        : "Choose a password below to activate your account and sign in."}
                    </p>
                  </div>
                </div>
              )}

              {/* Status Feedback Alert */}
              {statusMessage && (
                <div
                  role="alert"
                  className={`mb-6 flex items-start gap-3 rounded-xl p-3.5 text-[13.5px] leading-relaxed transition-all duration-200 ${
                    statusMessage.type === "success" || statusMessage.type === "info"
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border border-rose-200 bg-rose-50 text-rose-900"
                  }`}
                >
                  <RevixIcon
                    name={statusMessage.type === "error" ? "info" : "check-circle-2"}
                    size={18}
                    className={`mt-0.5 shrink-0 ${
                      statusMessage.type === "error" ? "text-rose-600" : "text-emerald-700"
                    }`}
                  />
                  <span className="font-medium">{statusMessage.text}</span>
                </div>
              )}

              {/* Login / Onboarding Form */}
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <FormInput
                  label={t("emailLabel")}
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder={t("emailPlaceholder")}
                  value={email}
                  onChange={(e) => {
                    if (isOnboardingMode) return;
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
                  }}
                  error={errors.email}
                  required
                  readOnly={isOnboardingMode}
                  disabled={isLoading}
                  className={isOnboardingMode ? "bg-slate-50 text-slate-700 cursor-not-allowed" : ""}
                />

                <FormInput
                  label={
                    isOnboardingMode
                      ? isAr
                        ? "كلمة المرور الجديدة"
                        : "New Password"
                      : t("passwordLabel")
                  }
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isOnboardingMode ? "new-password" : "current-password"}
                  placeholder={
                    isOnboardingMode
                      ? isAr
                        ? "أدخل كلمة المرور (6 أحرف على الأقل)"
                        : "Enter password (min. 6 characters)"
                      : t("passwordPlaceholder")
                  }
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
                      aria-label={showPassword ? t("hidePassword") : t("showPassword")}
                    >
                      <RevixIcon name={showPassword ? "eye-off" : "eye"} size={16} />
                    </button>
                  }
                />

                {isOnboardingMode && (
                  <FormInput
                    label={isAr ? "تأكيد كلمة المرور" : "Confirm Password"}
                    name="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder={isAr ? "أعد إدخال كلمة المرور" : "Re-enter your password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errors.confirmPassword)
                        setErrors((prev) => ({ ...prev, confirmPassword: "" }));
                    }}
                    error={errors.confirmPassword}
                    required
                    disabled={isLoading}
                  />
                )}

                {/* Remember Me & Forgot Password (hidden during onboarding) */}
                {!isOnboardingMode && (
                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 cursor-pointer select-none text-[13px] text-slate-600">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-[#14532D] focus:ring-[#14532D] cursor-pointer"
                      />
                      <span>{t("rememberMe")}</span>
                    </label>

                    <Link
                      href="/forgot-password"
                      className="text-[13px] font-semibold text-[#14532D] hover:underline cursor-pointer"
                    >
                      {t("forgotPassword")}
                    </Link>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  isLoading={isLoading}
                  className="mt-2 h-11 text-[14px] font-bold shadow-xs active:scale-[0.99] transition-all"
                >
                  {isOnboardingMode
                    ? isLoading
                      ? isAr
                        ? "جارِ تفعيل الحساب..."
                        : "Activating..."
                      : isAr
                      ? "تسجيل كلمة المرور والدخول"
                      : "Set Password & Sign In"
                    : isLoading
                    ? t("signingIn")
                    : t("signInButton")}
                </Button>
              </form>

              {/* Customer Registration Prompt */}
              {!isOnboardingMode && (
                <div className="mt-5 pt-4 border-t border-slate-100 text-center">
                  <p className="text-[13px] text-slate-600 mb-1">
                    {t("customerSignupPrompt")}
                  </p>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#14532D] hover:underline"
                  >
                    <span>{t("customerSignupLink")}</span>
                    <RevixIcon name="arrow-right" size={13} className="rtl:rotate-180" />
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function UniversalLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100vh-140px)] flex items-center justify-center">
          <span className="inline-block h-8 w-8 animate-spin rounded-full border-3 border-[#14532D] border-t-transparent" />
        </div>
      }
    >
      <UniversalLoginContent />
    </Suspense>
  );
}
