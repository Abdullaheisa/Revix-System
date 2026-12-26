"use client";

import React, { useState, useRef, useEffect, useId, ReactNode } from "react";
import { RevixIcon, RevixIconName } from "@storefront/components/ui/RevixIcons";
import { CountryFlag } from "@storefront/components/shared/CountryFlag";

export interface SelectOption {
  id?: string | number;
  value?: string | number;
  name?: string;
  label?: string;
  sublabel?: string;
  selectedLabel?: string;
  searchText?: string;
  countryCode?: string;
  icon?: RevixIconName | ReactNode;
  badge?: string;
  disabled?: boolean;
}

export interface SelectProps {
  label?: string;
  value: string | number;
  onChange: (val: string) => void;
  options: (SelectOption | string)[];
  placeholder?: string;
  searchPlaceholder?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
  align?: "start" | "end";
  size?: "sm" | "md" | "lg";
  leadIcon?: RevixIconName | ReactNode;
  direction?: "down" | "up" | "auto";
}

const normalizeArabic = (text: string) =>
  (text || '')
    .replace(/[\u064B-\u065F\u0670]/g, '') // remove tashkeel (diacritics)
    .replace(/[أإآٱ]/g, 'ا')               // normalize alef variants
    .replace(/ة/g, 'ه')                   // normalize taa marbuta
    .replace(/ى/g, 'ي');                  // normalize alef maqsura / yaa

export function Select({
  label,
  value,
  onChange,
  options,
  placeholder = "Select an option...",
  searchPlaceholder = "Search...",
  error,
  required = false,
  disabled = false,
  searchable,
  clearable = true,
  className = "",
  triggerClassName = "",
  menuClassName = "",
  align = "start",
  size = "md",
  leadIcon,
  direction = "auto",
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [placement, setPlacement] = useState<"down" | "up">("down");
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const id = useId();

  // Normalize options to unified format (supports id/value, name/label, and plain strings)
  const normalizedOptions = options.map((opt) => {
    if (typeof opt === "string" || typeof opt === "number") {
      return { id: String(opt), name: String(opt) };
    }
    const resolvedId = String(opt.id ?? opt.value ?? "");
    const resolvedName = String(opt.name ?? opt.label ?? resolvedId);
    return {
      ...opt,
      id: resolvedId,
      name: resolvedName,
    };
  });

  const shouldSearch = searchable ?? normalizedOptions.length > 5;

  // Auto-detect placement (dropup if near bottom of viewport)
  useEffect(() => {
    if (isOpen && triggerRef.current) {
      if (direction === "up") {
        setPlacement("up");
        return;
      }
      if (direction === "down") {
        setPlacement("down");
        return;
      }
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      if (spaceBelow < 280 && spaceAbove > 280) {
        setPlacement("up");
      } else {
        setPlacement("down");
      }
    }
  }, [isOpen, direction]);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Focus search input when opened
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const selectedOption = normalizedOptions.find(
    (opt) => String(opt.id) === String(value)
  );

  const filteredOptions = normalizedOptions.filter((opt) => {
    const rawTerm = searchTerm.toLowerCase().trim();
    if (!rawTerm) return true;
    const term = normalizeArabic(rawTerm);
    const nameMatch = normalizeArabic(opt.name.toLowerCase()).includes(term);
    const subMatch = opt.sublabel ? normalizeArabic(opt.sublabel.toLowerCase()).includes(term) : false;
    const searchMatch = opt.searchText ? normalizeArabic(opt.searchText.toLowerCase()).includes(term) : false;
    return nameMatch || subMatch || searchMatch;
  });

  const renderIcon = (iconItem?: RevixIconName | ReactNode, countryCode?: string, size = 16) => {
    if (countryCode) {
      return (
        <CountryFlag
          countryCode={countryCode}
          width={24}
          height={17}
          className="rounded-[3px] shadow-2xs shrink-0"
        />
      );
    }
    if (!iconItem) return null;
    if (typeof iconItem === "string") {
      return <RevixIcon name={iconItem as RevixIconName} size={size} />;
    }
    return <>{iconItem}</>;
  };

  const activeIcon = selectedOption?.icon || leadIcon;

  const sizeStyles = {
    sm: "h-9 px-3 rounded-lg text-xs",
    md: "h-[48px] px-3.5 rounded-xl text-xs sm:text-sm",
    lg: "h-14 px-4 rounded-xl text-sm sm:text-base",
  }[size];

  return (
    <div
      className={`flex flex-col gap-1.5 relative ${isOpen ? "z-40" : "z-10"} ${className}`}
      ref={containerRef}
    >
      {/* Label */}
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between"
        >
          <span className="flex items-center gap-1.5">
            <span>{label}</span>
            {required && <span className="text-rose-500">*</span>}
          </span>
        </label>
      )}

      {/* Trigger Button */}
      <button
        id={id}
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) {
            setIsOpen(!isOpen);
            setSearchTerm("");
          }
        }}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`${sizeStyles} w-full border text-start flex items-center justify-between transition-all select-none cursor-pointer ${
          disabled
            ? "bg-slate-100 text-slate-400 cursor-not-allowed border-slate-200"
            : isOpen
            ? "border-[#14532D] ring-2 ring-[#14532D]/15 bg-white"
            : error
            ? "border-rose-400 bg-rose-50/20 text-slate-900"
            : "border-slate-200 bg-white hover:border-slate-300 text-slate-900 shadow-2xs"
        } ${triggerClassName}`}
      >
        <div className="flex items-center gap-2.5 min-w-0 truncate">
          {/* Active Icon or Flag */}
          {(selectedOption?.countryCode || activeIcon) && (
            selectedOption?.countryCode ? (
              <div className="shrink-0 flex items-center justify-center">
                {renderIcon(undefined, selectedOption.countryCode)}
              </div>
            ) : typeof activeIcon === "string" ? (
              <div className="w-7 h-7 rounded-lg bg-emerald-50 text-[#14532D] border border-emerald-100/90 flex items-center justify-center shrink-0 overflow-hidden">
                {renderIcon(activeIcon, undefined, 15)}
              </div>
            ) : (
              <div className="shrink-0 flex items-center justify-center">
                {renderIcon(activeIcon)}
              </div>
            )
          )}

          <div className="min-w-0 truncate">
            {selectedOption ? (
              <span className={`font-bold text-slate-900 tracking-tight truncate block ${size === "sm" ? "text-xs" : "text-sm"}`}>
                {selectedOption.selectedLabel ?? selectedOption.name}
              </span>
            ) : (
              <span className={`text-slate-400 font-medium truncate block ${size === "sm" ? "text-xs" : "text-sm"}`}>
                {placeholder}
              </span>
            )}
          </div>
        </div>

        {/* Chevron Icon */}
        <div className="flex items-center gap-1.5 shrink-0 ms-2 text-slate-400">
          <RevixIcon
            name="chevron-down"
            size={16}
            className={`transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#14532D]" : ""
            }`}
          />
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          role="listbox"
          className={`absolute ${align === "end" ? "end-0" : "start-0"} w-full ${size === "sm" ? "min-w-[190px]" : "min-w-[280px]"} bg-white rounded-2xl border border-slate-200 shadow-xl z-50 overflow-hidden animate-in fade-in duration-150 ${
            placement === "up"
              ? "bottom-[calc(100%+6px)] slide-in-from-bottom-2"
              : "top-[calc(100%+6px)] slide-in-from-top-2"
          } ${menuClassName}`}
        >
          {/* Search bar inside dropdown (Revix brand green theme) */}
          {shouldSearch && (
            <div className="p-2.5 pb-2 border-b border-slate-100 bg-white">
              <div className="relative flex items-center">
                <span className="absolute start-3 text-slate-400 pointer-events-none">
                  <RevixIcon name="search" size={14} />
                </span>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full ps-9 pe-8 py-1.5 rounded-lg border-2 border-emerald-600/80 text-xs sm:text-[13px] font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#14532D] placeholder:text-slate-400 shadow-2xs"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    className="absolute end-2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    <RevixIcon name="close" size={12} />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Clear selection option (matching images 5 & 6) */}
          {clearable && value && (
            <div className="px-1.5 pt-1.5">
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setIsOpen(false);
                  setSearchTerm("");
                }}
                className="w-full text-start px-3 py-1.5 text-xs font-bold text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
              >
                Clear selection
              </button>
            </div>
          )}

          {/* Options list */}
          <div className="max-h-64 overflow-y-auto p-1.5 space-y-1">
            {filteredOptions.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400 font-medium">
                No matching options found
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = String(opt.id) === String(value);

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={opt.disabled}
                    onClick={() => {
                      if (!opt.disabled) {
                        onChange(String(opt.id));
                        setIsOpen(false);
                        setSearchTerm("");
                      }
                    }}
                    role="option"
                    aria-selected={isSelected}
                    className={`w-full text-start p-2 rounded-xl text-xs flex items-center justify-between transition-all group ${
                      opt.disabled
                        ? "opacity-40 cursor-not-allowed"
                        : isSelected
                        ? "bg-emerald-50/90 text-[#14532D] font-bold border border-emerald-200/80"
                        : "text-slate-700 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {/* Option Flag or Icon */}
                      {(opt.countryCode || opt.icon) && (
                        opt.countryCode ? (
                          <div className="shrink-0 flex items-center justify-center">
                            {renderIcon(undefined, opt.countryCode)}
                          </div>
                        ) : typeof opt.icon === "string" ? (
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border transition-colors overflow-hidden ${
                              isSelected
                                ? "bg-emerald-100/80 text-[#14532D] border-emerald-200"
                                : "bg-slate-100 text-slate-600 border-slate-200/70 group-hover:bg-emerald-50 group-hover:text-[#14532D] group-hover:border-emerald-200/70"
                            }`}
                          >
                            {renderIcon(opt.icon, undefined, 14)}
                          </div>
                        ) : (
                          <div className="shrink-0 flex items-center justify-center">
                            {renderIcon(opt.icon)}
                          </div>
                        )
                      )}

                      <div className="flex flex-col min-w-0 truncate">
                        <span className={`truncate text-sm ${isSelected ? "font-black text-[#14532D]" : "font-bold text-slate-900"}`}>
                          {opt.name}
                        </span>
                        {opt.sublabel && (
                          <span className="text-[11px] text-slate-400 font-normal truncate mt-0.5">
                            {opt.sublabel}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 ms-2">
                      {opt.badge && (
                        <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200/60">
                          {opt.badge}
                        </span>
                      )}
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-[#14532D] text-white flex items-center justify-center shrink-0 shadow-2xs">
                          <RevixIcon name="check" size={11} className="text-white" />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && <p className="text-[11px] font-semibold text-rose-500 mt-0.5">{error}</p>}
    </div>
  );
}

export default Select;
