"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import {
  ALL_CURRENCIES,
  TOP_CURRENCY_CODES,
  DEFAULT_EXCHANGE_RATES,
  type CurrencyItem,
} from "./currencies";

interface CurrencyContextValue {
  selectedCurrency: string;
  currencyInfo: CurrencyItem;
  setCurrency: (code: string) => void;
  rates: Record<string, number>;
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  convertPrice: (amount: number, fromCurrency?: string) => number;
  formatPrice: (amount: number, fromCurrency?: string) => string;
  topCurrencies: CurrencyItem[];
  allCurrencies: CurrencyItem[];
}

const STORAGE_KEY = "dryyve_preferred_currency";

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  // Default to USD as prioritized by the user ("وكمان اهم عملة عملة الدولار")
  const [selectedCurrency, setSelectedCurrencyState] = useState<string>("USD");
  const [rates, setRates] = useState<Record<string, number>>(DEFAULT_EXCHANGE_RATES);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Initialize from localStorage safely on client mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && ALL_CURRENCIES.some((c) => c.code === saved.toUpperCase())) {
        setSelectedCurrencyState(saved.toUpperCase());
      }
    }
  }, []);

  // Fetch fresh live market exchange rates and keep synced with the global market
  useEffect(() => {
    let isMounted = true;
    const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1";

    async function loadRates() {
      const nextRates: Record<string, number> = {};
      let hasAnyLiveRate = false;

      // 1. Try our Next.js internal server-side proxy route first (same origin /api/currencies/rates -> ZERO CORS)
      try {
        const res = await fetch("/api/currencies/rates?base=USD", {
          cache: "no-store",
          signal: AbortSignal.timeout(5000),
        });
        if (res.ok) {
          const json = await res.json();
          const incomingRates = json?.data?.rates || json?.rates;
          if (incomingRates && typeof incomingRates === "object") {
            Object.assign(nextRates, incomingRates);
            hasAnyLiveRate = true;
          }
        }
      } catch {
        // Fallback to backend API below
      }

      // 2. Try backend API proxy if internal route failed
      if (!hasAnyLiveRate) {
        try {
          const res = await fetch(`${apiBase}/currencies/rates?base=USD`, {
            cache: "no-store",
            signal: AbortSignal.timeout(5000),
          });
          if (res.ok) {
            const json = await res.json();
            const incomingRates = json?.data?.rates || json?.rates;
            if (incomingRates && typeof incomingRates === "object") {
              Object.assign(nextRates, incomingRates);
              hasAnyLiveRate = true;
            }
          }
        } catch {
          // Fallback to direct public feeds below
        }
      }

      // 3. Direct public market feeds (open.er-api & Frankfurter ECB both support CORS with Access-Control-Allow-Origin: *)
      if (!hasAnyLiveRate) {
        const [openErRes, frankfurterRes] = await Promise.allSettled([
          fetch("https://open.er-api.com/v6/latest/USD", {
            cache: "no-store",
            signal: AbortSignal.timeout(6000),
          }),
          fetch("https://api.frankfurter.dev/v1/latest?base=USD", {
            cache: "no-store",
            signal: AbortSignal.timeout(6000),
          }),
        ]);

        if (openErRes.status === "fulfilled" && openErRes.value.ok) {
          const json = await openErRes.value.json();
          if (json?.rates) {
            Object.assign(nextRates, json.rates);
            hasAnyLiveRate = true;
          }
        }

        if (frankfurterRes.status === "fulfilled" && frankfurterRes.value.ok) {
          const fJson = await frankfurterRes.value.json();
          if (fJson?.rates) {
            Object.assign(nextRates, fJson.rates);
            hasAnyLiveRate = true;
          }
        }
      }

      if (hasAnyLiveRate && isMounted) {
        nextRates.USD = 1;
        setRates((prev) => ({ ...prev, ...nextRates }));
      }
    }

    loadRates();

    // Auto-refresh every 2 minutes + whenever the user focuses the window/tab
    const intervalId = window.setInterval(loadRates, 2 * 60 * 1000);
    const handleFocus = () => loadRates();
    const handleVisibility = () => {
      if (document.visibilityState === "visible") loadRates();
    };
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const setCurrency = useCallback((code: string) => {
    const upper = code.toUpperCase();
    if (ALL_CURRENCIES.some((c) => c.code === upper)) {
      setSelectedCurrencyState(upper);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(STORAGE_KEY, upper);
        } catch {
          // ignore storage errors
        }
      }
    }
  }, []);

  const openModal = useCallback(() => setIsModalOpen(true), []);
  const closeModal = useCallback(() => setIsModalOpen(false), []);

  const currencyInfo = useMemo(() => {
    return (
      ALL_CURRENCIES.find((c) => c.code === selectedCurrency) ||
      ALL_CURRENCIES[0]
    );
  }, [selectedCurrency]);

  const topCurrencies = useMemo(() => {
    return ALL_CURRENCIES.filter((c) => TOP_CURRENCY_CODES.includes(c.code));
  }, []);

  /**
   * Converts money from one currency to the currently selected currency.
   * If fromCurrency is missing or equal to selectedCurrency, returns the original amount.
   */
  const convertPrice = useCallback(
    (amount: number, fromCurrency?: string): number => {
      if (typeof amount !== "number" || isNaN(amount) || amount <= 0) {
        return 0;
      }
      const sourceCode = (fromCurrency || "USD").toUpperCase();
      const targetCode = selectedCurrency.toUpperCase();

      if (sourceCode === targetCode) {
        return Math.round(amount * 100) / 100;
      }

      // Rates are base USD: amountInUSD = amount / rateSource
      const rateSource = rates[sourceCode] || DEFAULT_EXCHANGE_RATES[sourceCode] || 1;
      const rateTarget = rates[targetCode] || DEFAULT_EXCHANGE_RATES[targetCode] || 1;

      const amountInUSD = amount / rateSource;
      const converted = amountInUSD * rateTarget;

      // Round cleanly to 2 decimal places (avoid .00 via Math.round)
      return Math.round(converted * 100) / 100;
    },
    [selectedCurrency, rates]
  );

  /**
   * Formats a price with thousands separators and the currency code.
   */
  const formatPrice = useCallback(
    (amount: number, fromCurrency?: string): string => {
      const converted = convertPrice(amount, fromCurrency);
      const formattedNumber = new Intl.NumberFormat("en-US", {
        maximumFractionDigits: converted >= 100 ? 0 : 2,
      }).format(converted);

      return `${selectedCurrency} ${formattedNumber}`;
    },
    [convertPrice, selectedCurrency]
  );

  const value = useMemo(
    () => ({
      selectedCurrency,
      currencyInfo,
      setCurrency,
      rates,
      isModalOpen,
      openModal,
      closeModal,
      convertPrice,
      formatPrice,
      topCurrencies,
      allCurrencies: ALL_CURRENCIES,
    }),
    [
      selectedCurrency,
      currencyInfo,
      setCurrency,
      rates,
      isModalOpen,
      openModal,
      closeModal,
      convertPrice,
      formatPrice,
      topCurrencies,
    ]
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): CurrencyContextValue {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
}
