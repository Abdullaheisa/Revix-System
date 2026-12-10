"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { ResponsiveContainer } from "@/components/shared/ResponsiveContainer";
import { IconButton } from "@/components/ui/IconButton";
import { RevixIcon } from "@/components/ui/RevixIcons";
import type { HomeNavCopy } from "@/components/home/types";

export interface HomeNavbarProps {
  nav: HomeNavCopy;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector =
    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (element) => !element.hasAttribute("hidden") && element.offsetParent !== null,
  );
}

export function RevixWordmark({
  alt = "Revix System",
  descriptor = "System",
  className = "",
  descriptorClassName = "",
  inverted = false,
}: {
  alt?: string;
  descriptor?: string;
  className?: string;
  descriptorClassName?: string;
  inverted?: boolean;
}) {
  return (
    <span className="inline-flex items-baseline gap-1.5 select-none">
      <Image
        src="/revix-wordmark.png"
        alt={alt}
        width={250}
        height={53}
        priority={!inverted}
        className={`h-[22px] w-auto object-contain ${
          inverted ? "brightness-0 invert" : ""
        } ${className}`.trim()}
      />
      {descriptor ? (
        <span
          aria-hidden="true"
          className={`text-[12px] font-semibold tracking-tight ${
            inverted ? "text-white/80" : "text-revix-primary/85"
          } ${descriptorClassName}`.trim()}
        >
          {descriptor}
        </span>
      ) : null}
    </span>
  );
}

export function HomeNavbar({ nav }: HomeNavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const drawerId = useId();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  const navItems = [
    { key: "platform", label: nav.platform, href: "#platform" },
    { key: "networks", label: nav.networks, href: "#networks" },
    { key: "integrations", label: nav.integrations, href: "#integrations" },
    { key: "plans", label: nav.plans, href: "#plans" },
    { key: "faq", label: nav.faq, href: "#faq" },
  ] as const;

  useEffect(() => {
    if (isMobileMenuOpen) {
      wasOpenRef.current = true;
      closeButtonRef.current?.focus();

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          setIsMobileMenuOpen(false);
          return;
        }

        if (event.key === "Tab" && drawerRef.current) {
          const focusable = getFocusableElements(drawerRef.current);
          if (focusable.length === 0) return;

          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          const active = document.activeElement;

          if (
            event.shiftKey &&
            (active === first || !drawerRef.current.contains(active))
          ) {
            event.preventDefault();
            last.focus();
          } else if (
            !event.shiftKey &&
            (active === last || !drawerRef.current.contains(active))
          ) {
            event.preventDefault();
            first.focus();
          }
        }
      };

      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("keydown", handleKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      menuButtonRef.current?.focus();
    }
  }, [isMobileMenuOpen]);

  return (
    <header className="pointer-events-auto w-full border-b border-[#E1E8E3] bg-white/95 text-[#12351F] backdrop-blur-md">
      <ResponsiveContainer>
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex min-w-0 shrink-0 items-center">
            <a
              href="#top"
              aria-label={nav.brandAriaLabel}
              className="inline-flex items-center rounded-md py-1 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] whitespace-nowrap"
            >
              <RevixWordmark
                alt={nav.brandName}
                descriptor={nav.brandDescriptor}
                className="h-[20px] sm:h-[22px]"
              />
            </a>
          </div>

          <nav
            aria-label={nav.primaryNavLabel}
            className="hidden lg:flex items-center gap-1"
          >
            {navItems.map((item) => (
              <a
                key={item.key}
                href={item.href}
                className="inline-flex h-9 items-center whitespace-nowrap rounded-lg px-3.5 text-[13.5px] font-medium text-[#3A463F] transition-colors hover:bg-[#EDF1EE]/70 hover:text-[#0E3B20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            <LanguageSwitcher className="shrink-0" />

            <div className="hidden lg:flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-full px-3.5 text-[13.5px] font-medium text-[#3A463F] transition-colors hover:bg-[#EDF1EE]/70 hover:text-[#0E3B20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
              >
                {nav.login}
              </Link>
              <Link
                href="/signup"
                className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full bg-[#14532D] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0E3B20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
              >
                {nav.createAccount}
              </Link>
            </div>

            <IconButton
              ref={menuButtonRef}
              aria-label={isMobileMenuOpen ? nav.closeMenu : nav.openMenu}
              aria-expanded={isMobileMenuOpen}
              aria-controls={drawerId}
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="lg:hidden rounded-lg text-gray-700 hover:bg-gray-100"
            >
              <RevixIcon
                name={isMobileMenuOpen ? "close" : "menu"}
                size={20}
              />
            </IconButton>
          </div>
        </div>
      </ResponsiveContainer>

      {isMobileMenuOpen ? (
        <>
          <div
            aria-hidden="true"
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-gray-950/30 backdrop-blur-xs lg:hidden"
          />

          <div
            ref={drawerRef}
            id={drawerId}
            role="dialog"
            aria-modal="true"
            aria-label={nav.mobileDrawerLabel}
            className="fixed inset-x-3 top-3 z-50 mx-auto max-w-[460px] rounded-xl border border-gray-200 bg-white p-4 shadow-xl sm:inset-x-6 lg:hidden"
          >
            <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3">
              <RevixWordmark
                alt={nav.brandName}
                descriptor={nav.brandDescriptor}
                className="h-[20px]"
              />
              <IconButton
                ref={closeButtonRef}
                aria-label={nav.closeMenu}
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-lg"
              >
                <RevixIcon name="close" size={20} />
              </IconButton>
            </div>

            <nav aria-label={nav.primaryNavLabel} className="mt-3 flex flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 py-2 text-start text-[15px] font-medium text-gray-800 transition-colors hover:bg-gray-50"
                >
                  <span>{item.label}</span>
                  <RevixIcon
                    name="chevron-down"
                    size={16}
                    className="-rotate-90 rtl:rotate-90 text-gray-400"
                  />
                </a>
              ))}
            </nav>

            <div className="mt-4 flex flex-col gap-2.5 border-t border-gray-100 pt-4">
              <Link
                href="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-gray-200 px-4 text-[14px] font-semibold text-gray-800 transition-colors hover:bg-gray-50"
              >
                {nav.login}
              </Link>
              <Link
                href="/signup"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#14532D] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#0F3F22]"
              >
                {nav.createAccount}
              </Link>
            </div>
          </div>
        </>
      ) : null}
    </header>
  );
}
