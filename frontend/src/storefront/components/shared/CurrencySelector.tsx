"use client";

import React, { useState, useRef, useEffect, useMemo, useId } from "react";
import { useLocale } from "next-intl";
import { useCurrency } from "@storefront/lib/currency/CurrencyContext";
import { CountryFlag } from "./CountryFlag";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import type { CurrencyItem } from "@storefront/lib/currency/currencies";

export interface CurrencySelectorProps {
  className?: string;
  triggerClassName?: string;
}

/**
 * CurrencySelector: Dropdown menu (قائمة منسدلة) anchored directly under the trigger button.
 * Matches Image 1 layout & search features, themed in Dryyve brand green without full-screen modal backdrop.
 */
export function CurrencySelector({
  className = "",
  triggerClassName = "",
}: CurrencySelectorProps) {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");

  const {
    selectedCurrency,
    currencyInfo,
    setCurrency,
    topCurrencies,
    allCurrencies,
  } = useCurrency();

  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  const closeWithAnimation = () => {
    if (isClosing || !isOpen) return;
    setIsClosing(true);
    setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
    }, 310);
  };

  // Close dropdown on click outside
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        closeWithAnimation();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, isClosing]);

  // Handle ESC key to close
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeWithAnimation();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isClosing]);

  // Filter currencies based on search query
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredTopCurrencies = useMemo(() => {
    if (!normalizedQuery) return topCurrencies;
    return topCurrencies.filter((c) => {
      return (
        c.code.toLowerCase().includes(normalizedQuery) ||
        c.name.toLowerCase().includes(normalizedQuery) ||
        c.nameAr.includes(normalizedQuery) ||
        c.countryName.toLowerCase().includes(normalizedQuery) ||
        c.countryNameAr.includes(normalizedQuery)
      );
    });
  }, [topCurrencies, normalizedQuery]);

  const filteredAllCurrencies = useMemo(() => {
    if (!normalizedQuery) {
      const topCodes = new Set(topCurrencies.map((t) => t.code));
      return allCurrencies.filter((c) => !topCodes.has(c.code));
    }
    return allCurrencies.filter((c) => {
      return (
        c.code.toLowerCase().includes(normalizedQuery) ||
        c.name.toLowerCase().includes(normalizedQuery) ||
        c.nameAr.includes(normalizedQuery) ||
        c.countryName.toLowerCase().includes(normalizedQuery) ||
        c.countryNameAr.includes(normalizedQuery)
      );
    });
  }, [allCurrencies, topCurrencies, normalizedQuery]);

  const handleSelect = (currency: CurrencyItem) => {
    setCurrency(currency.code);
    setIsClosing(true);
    setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
    }, 310);
  };

  return (
    <div
      ref={containerRef}
      className={`relative inline-block ${className}`.trim()}
      dir={isAr ? "rtl" : "ltr"}
    >
      {/* ========================================================================= */}
      {/* TRIGGER BUTTON (NAVBAR)                                                   */}
      {/* ========================================================================= */}
      <button
        type="button"
        onClick={() => {
          if (isOpen) {
            closeWithAnimation();
          } else {
            setSearchQuery("");
            setIsOpen(true);
          }
        }}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={
          isAr
            ? `تغيير العملة: ${selectedCurrency}`
            : `Change currency: ${selectedCurrency}`
        }
        title={selectedCurrency}
        className={`group inline-flex h-[36px] sm:h-[38px] items-center gap-1 sm:gap-1.5 rounded-lg sm:rounded-xl border border-slate-200 bg-white px-1.5 sm:px-2 py-0.5 text-xs font-bold text-slate-800 shadow-2xs transition-all duration-150 hover:border-[#14532D]/40 hover:bg-slate-50/80 hover:text-[#14532D] focus-visible:outline-2 focus-visible:outline-[#14532D] cursor-pointer ${
          isOpen ? "border-[#14532D] bg-[#F0FDF4] text-[#14532D]" : ""
        } ${triggerClassName}`.trim()}
      >
        <CountryFlag
          countryCode={currencyInfo.countryCode}
          width={22}
          height={15}
          className="shadow-2xs rounded-[2px] shrink-0"
        />
        <RevixIcon
          name="chevron-down"
          size={11}
          className={`text-slate-400 transition-transform duration-200 group-hover:text-[#14532D] ${
            isOpen ? "rotate-180 text-[#14532D]" : ""
          }`}
        />
      </button>

      {/* ========================================================================= */}
      {/* ANCHORED DROPDOWN MENU (FLUID WATER-DROPLET ANIMATION)                    */}
      {/* ========================================================================= */}
      {isOpen && (
        <div
          ref={dropdownRef}
          role="menu"
          aria-labelledby={titleId}
          style={{ transformOrigin: isAr ? "top left" : "top right" }}
          className={`fixed inset-x-3 top-[66px] sm:absolute sm:inset-x-auto sm:top-full sm:mt-2 sm:end-0 z-50 flex flex-col w-auto sm:w-[390px] max-w-[420px] max-h-[75vh] sm:max-h-[500px] rounded-2xl border border-slate-200/90 bg-white shadow-2xl ring-1 ring-black/5 overflow-hidden transition-all duration-200 ${
            isClosing ? "animate-fluid-drop-exit-down" : "animate-fluid-drop-down"
          }`}
        >
          {/* Header: 🌐 SELECT CURRENCY | [143 Available] */}
          <div className="flex items-center justify-between border-b border-slate-100 px-4 pt-3.5 pb-2.5 bg-slate-50/50">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-50 text-[#14532D]">
                <RevixIcon name="globe-2" size={15} className="text-[#14532D]" />
              </span>
              <h3
                id={titleId}
                className="text-[13.5px] font-black uppercase tracking-wider text-slate-900"
              >
                {isAr ? "اختيار العملة" : "SELECT CURRENCY"}
              </h3>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-600">
                {allCurrencies.length} {isAr ? "متوفرة" : "Available"}
              </span>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <RevixIcon name="x" size={16} />
              </button>
            </div>
          </div>

          {/* Search Input Bar */}
          <div className="p-3 pb-2 border-b border-slate-100/80">
            <div className="relative flex items-center">
              <RevixIcon
                name="search"
                size={15}
                className={`absolute ${
                  isAr ? "right-3" : "left-3"
                } text-slate-400 pointer-events-none`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isAr
                    ? "ابحث عن العملة، الدولة، الرمز..."
                    : "Search currency, country, code..."
                }
                className={`w-full h-10 rounded-xl border border-slate-200 bg-slate-50/70 ${
                  isAr ? "pr-9 pl-8" : "pl-9 pr-8"
                } text-base sm:text-[13px] font-medium text-slate-900 placeholder:text-slate-400 transition-all focus:border-[#14532D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14532D]/15`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className={`absolute ${
                    isAr ? "left-2.5" : "right-2.5"
                  } text-slate-400 hover:text-slate-600 cursor-pointer p-0.5`}
                >
                  <RevixIcon name="x" size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Currencies List */}
          <div className="flex-1 overflow-y-auto px-3 py-2 space-y-3.5">
            {/* SECTION 1: TOP CURRENCIES */}
            {filteredTopCurrencies.length > 0 && (
              <div>
                <div className="px-1 pb-1.5 text-[10.5px] font-extrabold tracking-wider uppercase text-slate-400">
                  {isAr ? "العملات الأكثر استخداماً" : "TOP CURRENCIES"}
                </div>

                <div className="space-y-1">
                  {filteredTopCurrencies.map((c) => {
                    const isSelected = c.code === selectedCurrency;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => handleSelect(c)}
                        className={`group flex w-full items-center justify-between rounded-xl px-3 py-2 text-start transition-all cursor-pointer ${
                          isSelected
                            ? "border-2 border-[#14532D] bg-[#F0FDF4] shadow-xs"
                            : "border border-slate-200/60 bg-white hover:border-[#14532D]/30 hover:bg-slate-50/80"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CountryFlag
                            countryCode={c.countryCode}
                            width={24}
                            height={17}
                            className="shadow-2xs rounded-[3px] shrink-0"
                          />
                          <div className="flex items-center gap-2 min-w-0">
                            {/* Currency Code with stylish Dryyve green accent underline */}
                            <div className="relative flex flex-col shrink-0">
                              <span
                                className={`text-[13.5px] font-black tracking-tight ${
                                  isSelected
                                    ? "text-[#14532D]"
                                    : "text-slate-900 group-hover:text-[#14532D]"
                                }`}
                              >
                                {c.code}
                              </span>
                              <span
                                className={`h-[2px] w-full rounded-full transition-colors ${
                                  isSelected
                                    ? "bg-[#14532D]"
                                    : "bg-transparent group-hover:bg-[#14532D]/40"
                                }`}
                              />
                            </div>

                            <span
                              className={`text-[12.5px] truncate ${
                                isSelected
                                  ? "font-bold text-[#14532D]"
                                  : "font-medium text-slate-600 group-hover:text-slate-900"
                              }`}
                            >
                              {isAr ? c.nameAr : c.name}
                            </span>
                          </div>
                        </div>

                        {/* Selected checkmark indicator */}
                        {isSelected && (
                          <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#14532D] text-white ms-2">
                            <RevixIcon name="check" size={13} className="text-white" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SECTION 2: ALL CURRENCIES */}
            {filteredAllCurrencies.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 px-1 pb-1.5 text-[10.5px] font-extrabold tracking-wider uppercase text-slate-400">
                  <RevixIcon name="globe-2" size={12} className="text-slate-400" />
                  <span>{isAr ? "جميع العملات" : "ALL CURRENCIES"}</span>
                </div>

                <div className="space-y-1">
                  {filteredAllCurrencies.map((c) => {
                    const isSelected = c.code === selectedCurrency;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => handleSelect(c)}
                        className={`group flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-start transition-all cursor-pointer ${
                          isSelected
                            ? "border-2 border-[#14532D] bg-[#F0FDF4] shadow-xs"
                            : "border border-transparent hover:border-slate-200 hover:bg-slate-50/80"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CountryFlag
                            countryCode={c.countryCode}
                            width={22}
                            height={15}
                            className="shadow-2xs rounded-[2px] shrink-0"
                          />
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`text-[13px] font-bold tracking-tight ${
                                isSelected
                                  ? "text-[#14532D]"
                                  : "text-slate-800 group-hover:text-[#14532D]"
                              }`}
                            >
                              {c.code}
                            </span>
                            <span
                              className={`text-[12px] truncate ${
                                isSelected
                                  ? "font-bold text-[#14532D]"
                                  : "font-medium text-slate-600 group-hover:text-slate-900"
                              }`}
                            >
                              {isAr ? c.nameAr : c.name}
                            </span>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#14532D] text-white ms-2">
                            <RevixIcon name="check" size={13} className="text-white" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Empty search state */}
            {filteredTopCurrencies.length === 0 && filteredAllCurrencies.length === 0 && (
              <div className="py-6 text-center text-slate-500">
                <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <RevixIcon name="search" size={18} />
                </div>
                <p className="text-xs font-semibold">
                  {isAr ? "لم يتم العثور على أي عملة مطابقة" : "No matching currencies found"}
                </p>
              </div>
            )}
          </div>

          {/* Dropdown Footer */}
          <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-2 flex items-center justify-between text-[11px] text-slate-500">
            <span>
              {isAr
                ? `العملة الحالية: ${selectedCurrency}`
                : `Current: ${selectedCurrency}`}
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="font-bold text-[#14532D] hover:underline cursor-pointer"
            >
              {isAr ? "إغلاق" : "Close"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CurrencySelector;
