"use client";

import { useState, useEffect, Suspense, type FormEvent } from "react";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link, useRouter } from "@storefront/i18n/navigation";
import { FormInput } from "@storefront/components/ui/FormField";
import { Button } from "@storefront/components/ui/Button";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { RevixLogo } from "@storefront/components/shared/RevixLogo";
import {
  useVerifyResetTokenMutation,
  useResetPasswordMutation,
} from "@storefront/lib/redux/services/authApi";

function ResetPasswordForm() {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token") || "";
  const email = searchParams.get("email") || "";

  const [verifyTokenMutation] = useVerifyResetTokenMutation();
  const [resetPasswordMutation] = useResetPasswordMutation();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [isVerifying, setIsVerifying] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function verify() {
      if (!token || !email) {
        if (isMounted) {
          setError(
            isAr
              ? "رابط إعادة التعيين غير صالح أو مفقود. يرجى طلب رابط جديد."
              : "Invalid or missing reset link. Please request a new one."
          );
          setIsVerifying(false);
        }
        return;
      }

      try {
        const res = await verifyTokenMutation({ token, email }).unwrap();
        if (isMounted) {
          if (res.success && res.data?.valid) {
            setTokenValid(true);
          } else {
            setError(
              isAr
                ? "انتهت صلاحية هذا الرابط (صلاحيته 15 دقيقة) أو تم استخدامه مسبقاً. يرجى طلب رابط جديد."
                : "This reset link has expired (15-minute validity) or has already been used. Please request a new one."
            );
          }
        }
      } catch {
        if (isMounted) {
          setError(
            isAr
              ? "انتهت صلاحية هذا الرابط (صلاحيته 15 دقيقة) أو تم استخدامه مسبقاً. يرجى طلب رابط جديد."
              : "This reset link has expired (15-minute validity) or has already been used. Please request a new one."
          );
        }
      } finally {
        if (isMounted) setIsVerifying(false);
      }
    }

    verify();
    return () => {
      isMounted = false;
    };
  }, [token, email, verifyTokenMutation, isAr]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!newPassword || newPassword.length < 6) {
      setError(
        isAr
          ? "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل."
          : "Password must be at least 6 characters long."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(isAr ? "كلمتا المرور غير متطابقتين." : "Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await resetPasswordMutation({
        token,
        email,
        newPassword,
      }).unwrap();

      if (res.success) {
        setIsSuccess(true);
      }
    } catch (err: unknown) {
      const apiErr = err as { data?: { error?: { message?: string } } };
      setError(
        apiErr?.data?.error?.message ||
          (isAr
            ? "تعذر تغيير كلمة المرور. قد يكون الرابط منتهي الصلاحية."
            : "Failed to reset password. The link may have expired.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-140px)] flex flex-col justify-center py-10 sm:py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#F0F6F2]/60 via-white to-slate-50">
      <div className="mx-auto w-full max-w-[460px]">
        {/* Header Branding */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="mb-4 flex justify-center">
            <RevixLogo width={160} height={48} />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mb-2">
            {isAr ? "تعيين كلمة مرور جديدة" : "Set New Password"}
          </h1>
          <p className="text-[14px] text-slate-600 leading-relaxed max-w-sm">
            {isAr
              ? "أنشئ كلمة مرور قوية لحماية حسابك والدخول به مستقبلاً."
              : "Create a strong new password to secure and access your Revix account."}
          </p>
        </div>

        {/* Card */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
          <div className="absolute top-0 inset-x-0 h-1 bg-[#14532D]" />

          {isVerifying ? (
            <div className="text-center py-10 space-y-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#14532D] border-t-transparent mx-auto" />
              <p className="text-sm font-semibold text-slate-600">
                {isAr ? "جاري التحقق من صلاحية الرابط..." : "Verifying reset token..."}
              </p>
            </div>
          ) : isSuccess ? (
            <div className="text-center py-4 space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 shadow-2xs">
                <RevixIcon name="check-circle-2" size={28} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900 mb-1">
                  {isAr ? "تم تحديث كلمة المرور بنجاح!" : "Password Reset Successfully!"}
                </h2>
                <p className="text-[13.5px] text-slate-600 leading-relaxed">
                  {isAr
                    ? "يمكنك الآن تسجيل الدخول إلى حسابك باستخدام كلمة المرور الجديدة."
                    : "You can now log in to your Revix account with your new credentials."}
                </p>
              </div>

              <div className="pt-2">
                <Button
                  type="button"
                  variant="primary"
                  fullWidth
                  onClick={() => router.replace("/login")}
                  className="h-11 text-[14px] font-bold shadow-xs"
                >
                  {isAr ? "الانتقال لتسجيل الدخول" : "Proceed to Sign In"}
                </Button>
              </div>
            </div>
          ) : !tokenValid ? (
            <div className="text-center py-4 space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-700 border border-rose-200/60 shadow-2xs">
                <RevixIcon name="info" size={28} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900 mb-1">
                  {isAr ? "رابط غير صالح أو منتهي" : "Invalid or Expired Link"}
                </h2>
                <p className="text-[13.5px] text-slate-600 leading-relaxed">
                  {error ||
                    (isAr
                      ? "رابط استعادة كلمة المرور هذا غير صالح أو انتهت صلاحيته."
                      : "This password reset link is invalid or has expired.")}
                </p>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <Button
                  type="button"
                  variant="primary"
                  fullWidth
                  onClick={() => router.replace("/forgot-password")}
                  className="h-11 text-[14px] font-bold shadow-xs"
                >
                  {isAr ? "طلب رابط استعادة جديد" : "Request New Reset Link"}
                </Button>

                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-1.5 text-[13px] font-bold text-slate-600 hover:text-[#14532D] hover:underline pt-2"
                >
                  <RevixIcon name="arrow-left" size={13} className="rtl:rotate-180" />
                  <span>{isAr ? "العودة لتسجيل الدخول" : "Back to Sign In"}</span>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl p-3.5 text-[13px] border border-rose-200 bg-rose-50 text-rose-900"
                >
                  <RevixIcon name="info" size={16} className="mt-0.5 shrink-0 text-rose-600" />
                  <span className="font-medium">{error}</span>
                </div>
              )}

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 text-xs text-slate-600 flex items-center gap-2">
                <RevixIcon name="user" size={15} className="text-[#14532D] shrink-0" />
                <span className="truncate">
                  {isAr ? "الحساب المستهدف:" : "Resetting for:"}{" "}
                  <strong className="text-slate-900">{email}</strong>
                </span>
              </div>

              <FormInput
                label={isAr ? "كلمة المرور الجديدة" : "New Password"}
                name="newPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (error) setError(null);
                }}
                required
                disabled={isSubmitting}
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
                label={isAr ? "تأكيد كلمة المرور الجديدة" : "Confirm New Password"}
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError(null);
                }}
                required
                disabled={isSubmitting}
              />

              <Button
                type="submit"
                variant="primary"
                fullWidth
                isLoading={isSubmitting}
                className="mt-2 h-11 text-[14px] font-bold shadow-xs active:scale-[0.99] transition-all"
              >
                {isSubmitting
                  ? isAr
                    ? "جاري الحفظ..."
                    : "Saving..."
                  : isAr
                  ? "حفظ كلمة المرور الجديدة"
                  : "Save New Password"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#14532D] border-t-transparent" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
