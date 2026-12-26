"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useTranslations, useLocale } from "next-intl";
import PartnerInquiryForm from "@storefront/app/[locale]/(marketing)/_components/home/PartnerInquiryForm";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";

interface PartnerInquiryModalContextValue {
  isOpen: boolean;
  openPartnerInquiry: () => void;
  closePartnerInquiry: () => void;
}

const PartnerInquiryModalContext =
  createContext<PartnerInquiryModalContextValue>({
    isOpen: false,
    openPartnerInquiry: () => {},
    closePartnerInquiry: () => {},
  });

export function usePartnerInquiryModal(): PartnerInquiryModalContextValue {
  return useContext(PartnerInquiryModalContext);
}

export interface PartnerInquiryProviderProps {
  children: ReactNode;
}

/**
 * Ultra-Fast & Smooth Partner Inquiry Modal
 * - Zero GPU blur bottleneck on scroll (optimized backdrop)
 * - Single isolated scroll container with overscroll-contain & transform-gpu
 * - Fast, silky 60/120fps scrolling
 */
export function PartnerInquiryProvider({
  children,
}: PartnerInquiryProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const triggerElementRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();
  const subtitleId = useId();
  const t = useTranslations("PartnerInquiry.modal");
  const locale = useLocale();
  const isAr = locale === "ar";

  const openPartnerInquiry = useCallback(() => {
    if (typeof document !== "undefined") {
      triggerElementRef.current = document.activeElement as HTMLElement | null;
    }
    setIsClosing(false);
    setIsOpen(true);
  }, []);

  const closePartnerInquiry = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
      const triggerEl = triggerElementRef.current;
      if (triggerEl && typeof triggerEl.focus === "function") {
        window.requestAnimationFrame(() => {
          triggerEl.focus();
        });
      }
    }, 180);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape" && !isClosing) {
        event.preventDefault();
        closePartnerInquiry();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isClosing, closePartnerInquiry]);

  return (
    <PartnerInquiryModalContext.Provider
      value={{ isOpen, openPartnerInquiry, closePartnerInquiry }}
    >
      {children}

      {isOpen ? (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-6 bg-slate-950/75 transition-opacity ${
            isClosing ? "animate-revix-backdrop-out" : "animate-revix-backdrop-in"
          }`}
          onClick={(e) => {
            if (e.target === e.currentTarget && !isClosing) {
              closePartnerInquiry();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={subtitleId}
            className={`relative flex flex-col w-full max-w-[780px] max-h-[92vh] sm:max-h-[88vh] rounded-[24px] bg-white shadow-2xl border border-slate-200/90 overflow-hidden transform-gpu will-change-transform ${
              isClosing ? "animate-revix-modal-out" : "animate-revix-modal-in"
            }`}
          >
            {/* Top Glowing Brand Highlight Strip */}
            <div className="h-1.5 w-full shrink-0 bg-gradient-to-r from-emerald-600 via-teal-400 to-emerald-700" />

            {/* Fixed Modal Header */}
            <div className="shrink-0 flex items-start justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-5 pt-4 pb-3.5 sm:px-7 sm:pt-5 sm:pb-4">
              <div className="flex flex-col">
                <span className="inline-flex items-center gap-1.5 self-start px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-emerald-50 text-emerald-800 border border-emerald-200/70 mb-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {isAr ? "برنامج الشراكة وتوسيع الأسطول" : "Fleet Partnership Program"}
                </span>
                <h2
                  id={titleId}
                  className="text-[19px] sm:text-[22px] md:text-[24px] font-extrabold text-slate-900 tracking-tight leading-tight"
                >
                  {t("title")}
                </h2>
                <p
                  id={subtitleId}
                  className="text-[12px] sm:text-[13px] text-slate-500 leading-normal mt-0.5"
                >
                  {t("subtitle")}
                </p>
              </div>

              {/* Close Button */}
              <button
                ref={closeButtonRef}
                type="button"
                aria-label={t("closeLabel")}
                onClick={closePartnerInquiry}
                className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-full bg-slate-200/70 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-all duration-200 hover:rotate-90 cursor-pointer shadow-2xs"
              >
                <RevixIcon name="close" size={17} />
              </button>
            </div>

            {/* Fast, Isolated Single Scroll Container */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-7 sm:py-5 space-y-4 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:bg-transparent">
              <PartnerInquiryForm onSuccessClose={closePartnerInquiry} />
            </div>
          </div>
        </div>
      ) : null}
    </PartnerInquiryModalContext.Provider>
  );
}
