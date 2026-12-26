"use client";

import { useState, type FormEvent } from "react";
import { useLocale } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { useScrollReveal } from "./useScrollReveal";

export interface SubscribeSectionProps {
  className?: string;
}

const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1"
).replace(/\/$/, "");

export function SubscribeSection({ className = "" }: SubscribeSectionProps) {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");

  const { sectionRef, isVisible } = useScrollReveal({
    threshold: 0.14,
    rootMargin: "0px 0px -30px 0px",
  });

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      setFeedback(
        isAr ? "يرجى إدخال بريد إلكتروني صحيح." : "Please enter a valid email address."
      );
      return;
    }

    setSubmitting(true);
    setStatus("idle");
    setFeedback("");

    try {
      const res = await fetch(`${apiBaseUrl}/subscriptions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          json?.error?.message ||
            json?.message ||
            (isAr ? "تعذر إتمام الاشتراك حالياً." : "Unable to subscribe right now.")
        );
      }

      setStatus("success");
      setFeedback(
        isAr
          ? "تم تسجيل بريدك بنجاح! ستصلك أحدث العروض والإعلانات."
          : "You’re subscribed! You will receive our latest offers and updates."
      );
      setEmail("");
    } catch (err) {
      setStatus("error");
      setFeedback(
        err instanceof Error
          ? err.message
          : isAr
          ? "حدث خطأ أثناء الاشتراك، يرجى المحاولة مرة أخرى."
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="subscribe-section"
      ref={sectionRef}
      aria-labelledby="subscribe-section-title"
      dir={isAr ? "rtl" : "ltr"}
      className={`bg-white border-t border-slate-200/80 py-12 sm:py-14 md:py-16 ${className}`.trim()}
    >
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8">
        <div
          className={`mx-auto max-w-xl text-center transition-all duration-700 ease-out ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          <h2
            id="subscribe-section-title"
            className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-slate-900 leading-tight"
          >
            {isAr ? "اشترك في العروض" : "SUBSCRIBE FOR OFFERS"}
          </h2>

          <p className="mt-2.5 text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
            {isAr
              ? "أدخل بريدك الإلكتروني لتصلك أحدث عروض التأجير والخصومات الحصرية."
              : "Get seasonal rental offers, new destination launches, and exclusive updates."}
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-6 mx-auto flex max-w-md items-center rounded-full border border-slate-300 bg-white p-1.5 shadow-2xs focus-within:border-[#14532D] focus-within:ring-2 focus-within:ring-[#14532D]/15 transition-all"
          >
            <label htmlFor="newsletter-subscribe-email" className="sr-only">
              {isAr ? "البريد الإلكتروني" : "Email address"}
            </label>
            <input
              id="newsletter-subscribe-email"
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status !== "idle") {
                  setStatus("idle");
                  setFeedback("");
                }
              }}
              placeholder={isAr ? "name@example.com" : "Enter your email address"}
              className="h-10 min-w-0 flex-1 bg-transparent px-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-hidden"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#14532D] px-6 text-sm font-bold text-white transition-colors duration-200 hover:bg-[#0D3B1F] disabled:opacity-60 cursor-pointer"
            >
              <span>
                {submitting
                  ? isAr
                    ? "جاري الإرسال..."
                    : "Sending..."
                  : isAr
                  ? "إرسال"
                  : "Subscribe"}
              </span>
            </button>
          </form>

          {feedback && (
            <p
              role="status"
              className={`mt-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold ${
                status === "success" ? "text-emerald-700" : "text-rose-600"
              }`}
            >
              <RevixIcon
                name={status === "success" ? "check-circle-2" : "alert-circle"}
                size={14}
                className="shrink-0"
              />
              <span>{feedback}</span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default SubscribeSection;
