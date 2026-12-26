"use client";

import { useState, useRef, useEffect, useId } from "react";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import type { StationOption } from "./types";
import { MOCK_STATIONS } from "./mockData";
import { useSearchStationsQuery } from "@storefront/lib/redux/services/bookingApi";

export interface LocationComboboxProps {
  label: string;
  value?: string;
  placeholder?: string;
  onChange?: (station: StationOption) => void;
  required?: boolean;
  className?: string;
  autoFocus?: boolean;
}

export function LocationCombobox({
  label = "Pick-up Location:",
  value,
  placeholder = "Enter an airport, city or address",
  onChange,
  required = false,
  className = "",
  autoFocus = false,
}: LocationComboboxProps) {
  const [query, setQuery] = useState(value || "");
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const listboxId = useId();

  // Redux RTK Query hook searching stations
  const { data: searchResults = MOCK_STATIONS, isFetching } = useSearchStationsQuery(query);

  const locationsList: StationOption[] = searchResults.length > 0 ? searchResults : MOCK_STATIONS;

  useEffect(() => {
    if (value !== undefined) {
      setQuery(value);
    }
  }, [value]);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (station: StationOption) => {
    setQuery(station.fullLabel);
    setIsOpen(false);
    onChange?.(station);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < locationsList.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (locationsList[highlightedIndex]) {
        handleSelect(locationsList[highlightedIndex]);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={`relative flex flex-col gap-1.5 w-full ${className}`.trim()}>
      {/* Label Row */}
      <label
        htmlFor={inputId}
        className="flex items-center gap-2 text-[13px] font-bold text-slate-800"
      >
        <RevixIcon name="map-pin" size={16} className="text-[#14532D]" />
        <span>{label}</span>
        {required && <span className="text-red-500">*</span>}
      </label>

      {/* Input Row */}
      <div className="relative w-full">
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          value={query}
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls={listboxId}
          placeholder={placeholder}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setHighlightedIndex(0);
          }}
          onKeyDown={handleKeyDown}
          required={required}
          className="h-[46px] w-full rounded-xl border border-slate-300 bg-white pe-10 ps-3.5 text-[14px] font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/20 focus:outline-none transition-all"
        />

        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setIsOpen(true);
              inputRef.current?.focus();
            }}
            aria-label="Clear location input"
            className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
          >
            <RevixIcon name="close" size={16} />
          </button>
        )}
      </div>

      {/* Demo dropdown list matching Figma Location states (54639:26044) */}
      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute z-50 top-full mt-2 w-full min-w-[340px] max-w-[480px] rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl ring-1 ring-black/5 animate-in fade-in zoom-in-95 duration-100"
        >
          {/* Header Banner from Figma */}
          <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
            DEMO · illustrative choices only
          </div>

          {isFetching ? (
            <div className="p-4 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-[13px] text-slate-600">
                <RevixIcon name="clock" size={15} className="animate-spin text-[#14532D]" />
                <span>Loading locations…</span>
              </div>
              <div className="h-4 w-3/4 rounded bg-slate-100 animate-pulse" />
              <div className="h-4 w-1/2 rounded bg-slate-100 animate-pulse" />
            </div>
          ) : locationsList.length === 0 ? (
            <div className="p-4 flex flex-col gap-1 text-left">
              <span className="text-[14px] font-bold text-slate-900">
                No matching locations
              </span>
              <p className="text-[12px] text-slate-500 leading-relaxed">
                Illustrative empty response. Try another airport, city or address. This does not mean that no cars are available.
              </p>
            </div>
          ) : (
            <ul className="max-h-[280px] overflow-y-auto py-1">
              {locationsList.map((station, idx) => {
                const isHighlighted = idx === highlightedIndex;
                const isSelected = query.toLowerCase().includes(station.name.toLowerCase()) ||
                  query.toLowerCase().includes(station.code.toLowerCase());

                return (
                  <li
                    key={station.code}
                    role="option"
                    aria-selected={isHighlighted}
                    onClick={() => handleSelect(station)}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    className={`flex h-[52px] cursor-pointer items-center justify-between rounded-xl px-3 text-[13.5px] transition-colors ${
                      isHighlighted
                        ? "bg-[#F0F6F2] text-[#14532D]"
                        : "text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                        {station.category === "Airport" ? (
                          <RevixIcon name="plane" size={16} className="text-[#14532D]" />
                        ) : station.category === "Train Station" ? (
                          <RevixIcon name="route" size={16} className="text-[#14532D]" />
                        ) : (
                          <RevixIcon name="map-pin" size={16} className="text-[#14532D]" />
                        )}
                      </div>
                      <div className="flex flex-col truncate">
                        <span className="truncate font-semibold text-slate-900">
                          {station.name}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Demo search choice · {station.city}, {station.country}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                        {station.code}
                      </span>
                      {isSelected && (
                        <RevixIcon name="check" size={16} className="text-[#14532D]" />
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
