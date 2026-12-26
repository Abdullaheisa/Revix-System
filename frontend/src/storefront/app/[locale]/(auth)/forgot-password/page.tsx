"use client";

import { useState, type FormEvent } from "react";
import { useLocale } from "next-intl";
import { Link } from "@storefront/i18n/navigation";
import { FormInput } from "@storefront/components/ui/FormField";
import { Button } from "@storefront/components/ui/Button";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { RevixLogo } from "@storefront/components/shared/RevixLogo";
import { useForgotPasswordMutation } from "@storefront/lib/redux/services/authApi";

export default function ForgotPasswordPage() {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");
  const [forgotPasswordMutation] = useForgotPasswordMutation();

  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{
    message: string;
  } | null>(null);

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError(isAr ? "يرجى كتابة البريد الإلكتروني" : "Please enter your email address.");
      return;
    }
    if (!validateEmail(cleanEmail)) {
      setError(isAr ? "يرجى كتابة بريد إلكتروني صالح" : "Please enter a valid email address.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await forgotPasswordMutation({ email: cleanEmail }).unwrap();
      if (res.success && res.data) {
        setSuccessData({
          message:
            res.data.message ||
            (isAr
              ? "تم إرسال رابط إعادة تعيين كلمة المرور بنجاح إلى بريدك الإلكتروني."
              : "A password reset link has been sent to your email address."),
        });
      }
    } catch (err: unknown) {
      const apiErr = err as { data?: { error?: { message?: string } } };
      setError(
        apiErr?.data?.error?.message ||
          (isAr
            ? "هذا البريد الإلكتروني غير مسجل لدينا في النظام. يرجى التأكد من كتابة البريد بشكل صحيح أو إنشاء حساب جديد."
            : "No account found with this email address. Please verify your email or create a new account.")
      );
    } finally {
      setIsLoading(false);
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
            {isAr ? "استعادة كلمة المرور" : "Forgot Password?"}
          </h1>
          <p className="text-[14px] text-slate-600 leading-relaxed max-w-sm">
            {isAr
              ? "أدخل بريدك الإلكتروني المسجل وسنرسل لك رابطاً آمناً لإعادة تعيين كلمة المرور."
              : "Enter your registered email address and we'll send you a secure link to reset your password."}
          </p>
        </div>

        {/* Main Card */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
          <div className="absolute top-0 inset-x-0 h-1 bg-[#14532D]" />

          {successData ? (
            <div className="text-center py-2 space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 shadow-2xs">
                <RevixIcon name="check-circle-2" size={28} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900 mb-1">
                  {isAr ? "تحقق من بريدك الإلكتروني الشخصي" : "Check Your Email Inbox"}
                </h2>
                <p className="text-[13.5px] text-slate-600 leading-relaxed">
                  {isAr ? (
                    <>
                      تم إرسال رابط آمن لإعادة تعيين كلمة المرور إلى بريدك الشخصي:{" "}
                      <strong className="text-slate-900">{email}</strong>
                    </>
                  ) : (
                    <>
                      A secure password reset link has been sent to your email:{" "}
                      <strong className="text-slate-900">{email}</strong>
                    </>
                  )}
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 text-start space-y-1.5 text-xs text-slate-600">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <RevixIcon name="globe-2" size={14} className="text-[#14532D]" />
                  <span>{isAr ? "المرسل الرسمي:" : "Sender:"} info@revixmobility.com</span>
                </div>
                <p className="text-[11.5px] text-slate-500 leading-relaxed">
                  {isAr
                    ? "يرجى فحص صندوق الوارد (Inbox) أو مجلد الرسائل غير المرغوب فيها (Spam). الرابط مشفر وصالح للاستخدام مرة واحدة فقط ولمدة 15 دقيقة (ربع ساعة) لضمان أمان حسابك."
                    : "Please check your Inbox or Spam folder. The link is encrypted, valid for one-time use only, and expires in 15 minutes."}
                </p>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <Button
                  type="button"
                  variant="outline"
                  fullWidth
                  onClick={() => {
                    setSuccessData(null);
                    setEmail("");
                  }}
                  className="h-10 text-xs font-bold"
                >
                  {isAr ? "إرسال إلى بريد آخر" : "Try another email"}
                </Button>

                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-1.5 text-[13px] font-bold text-[#14532D] hover:underline pt-2"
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

              <FormInput
                label={isAr ? "البريد الإلكتروني المسجل" : "Registered Email"}
                name="email"
                type="email"
                autoComplete="email"
                placeholder={isAr ? "name@example.com" : "e.g. name@example.com"}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                required
                disabled={isLoading}
              />

              <Button
                type="submit"
                variant="primary"
                fullWidth
                isLoading={isLoading}
                className="mt-2 h-11 text-[14px] font-bold shadow-xs active:scale-[0.99] transition-all"
              >
                {isLoading
                  ? isAr
                    ? "جاري إرسال الرابط..."
                    : "Sending link..."
                  : isAr
                  ? "إرسال رابط إعادة التعيين"
                  : "Send Reset Link"}
              </Button>

              <div className="mt-5 pt-4 border-t border-slate-100 text-center">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-[13px] font-bold text-slate-700 hover:text-[#14532D] hover:underline"
                >
                  <RevixIcon name="arrow-left" size={13} className="rtl:rotate-180" />
                  <span>{isAr ? "تذكرت كلمة المرور؟ تسجيل الدخول" : "Remember your password? Sign In"}</span>
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
