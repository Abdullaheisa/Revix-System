"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  ReactNode,
  useEffect,
} from "react";
import { RevixIcon, RevixIconName } from "@storefront/components/ui/RevixIcons";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastOptions {
  id?: string;
  title?: string;
  duration?: number; // ms, default 5000
}

export interface ToastItem {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration: number;
}

interface ToastContextValue {
  toasts: ToastItem[];
  addToast: (type: ToastType, message: string, options?: ToastOptions) => string;
  removeToast: (id: string) => void;
  success: (message: string, options?: ToastOptions) => string;
  error: (message: string, options?: ToastOptions) => string;
  warning: (message: string, options?: ToastOptions) => string;
  info: (message: string, options?: ToastOptions) => string;
  fromBackend: (
    res: { success?: boolean; message?: string; error?: string; status?: number | string },
    fallbackSuccess?: string,
    fallbackError?: string
  ) => string;
}

const ToastContext = createContext<ToastContextValue | null>(null);

// Global event bus for calling toast outside React tree if needed
let globalAddToast: ((type: ToastType, message: string, options?: ToastOptions) => string) | null = null;

export const toast = {
  success: (message: string, options?: ToastOptions) =>
    globalAddToast ? globalAddToast("success", message, options) : "",
  error: (message: string, options?: ToastOptions) =>
    globalAddToast ? globalAddToast("error", message, options) : "",
  warning: (message: string, options?: ToastOptions) =>
    globalAddToast ? globalAddToast("warning", message, options) : "",
  info: (message: string, options?: ToastOptions) =>
    globalAddToast ? globalAddToast("info", message, options) : "",
  fromBackend: (
    res: { success?: boolean; message?: string; error?: string; status?: number | string },
    fallbackSuccess = "Operation completed successfully",
    fallbackError = "An unexpected error occurred"
  ) => {
    if (!globalAddToast) return "";
    const isError =
      res.success === false ||
      Boolean(res.error) ||
      (typeof res.status === "number" && res.status >= 400);

    if (isError) {
      const msg = res.error || res.message || fallbackError;
      return globalAddToast("error", msg, { title: "Error" });
    }
    const msg = res.message || fallbackSuccess;
    return globalAddToast("success", msg, { title: "Success" });
  },
};

const toastConfig: Record<
  ToastType,
  {
    bg: string;
    border: string;
    text: string;
    iconBg: string;
    iconColor: string;
    iconName: RevixIconName;
    progressBg: string;
    defaultTitle: string;
  }
> = {
  success: {
    bg: "bg-white",
    border: "border-emerald-200/90",
    text: "text-slate-900",
    iconBg: "bg-emerald-100 text-[#14532D]",
    iconColor: "text-[#14532D]",
    iconName: "check-circle-2",
    progressBg: "bg-[#14532D]",
    defaultTitle: "Success",
  },
  error: {
    bg: "bg-white",
    border: "border-rose-200/90",
    text: "text-slate-900",
    iconBg: "bg-rose-100 text-rose-700",
    iconColor: "text-rose-600",
    iconName: "close",
    progressBg: "bg-rose-500",
    defaultTitle: "Failed",
  },
  warning: {
    bg: "bg-white",
    border: "border-amber-200/90",
    text: "text-slate-900",
    iconBg: "bg-amber-100 text-amber-800",
    iconColor: "text-amber-600",
    iconName: "zap",
    progressBg: "bg-amber-500",
    defaultTitle: "Notice",
  },
  info: {
    bg: "bg-white",
    border: "border-sky-200/90",
    text: "text-slate-900",
    iconBg: "bg-sky-100 text-sky-800",
    iconColor: "text-sky-600",
    iconName: "info",
    progressBg: "bg-sky-500",
    defaultTitle: "Information",
  },
};

function ToastCard({
  item,
  onClose,
}: {
  item: ToastItem;
  onClose: (id: string) => void;
}) {
  const config = toastConfig[item.type];
  const [progress, setProgress] = useState(100);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    if (item.duration <= 0) return;

    const interval = 25; // update every 25ms
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const remaining = Math.max(0, 100 - (elapsed / item.duration) * 100);
      setProgress(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
        onClose(item.id);
      }
    }, interval);

    return () => clearInterval(timer);
  }, [item.id, item.duration, onClose]);

  return (
    <div
      role="alert"
      className={`relative w-full max-w-sm sm:max-w-md bg-white rounded-2xl border ${config.border} shadow-xl shadow-slate-900/10 p-4 overflow-hidden flex items-start gap-3.5 animate-in fade-in slide-in-from-top-4 duration-200 pointer-events-auto`}
    >
      {/* Icon Badge */}
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${config.iconBg}`}
      >
        <RevixIcon name={config.iconName} size={18} className={config.iconColor} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pt-0.5">
        <h5 className="text-xs font-bold text-slate-900 tracking-tight">
          {item.title || config.defaultTitle}
        </h5>
        <p className="text-xs font-medium text-slate-600 mt-0.5 leading-relaxed break-words">
          {item.message}
        </p>
      </div>

      {/* Close Button */}
      <button
        type="button"
        onClick={() => onClose(item.id)}
        className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
        aria-label="Dismiss alert"
      >
        <RevixIcon name="close" size={14} />
      </button>

      {/* Progress Bar (Auto dismiss indicator) */}
      {item.duration > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-100 overflow-hidden">
          <div
            className={`h-full transition-all linear ${config.progressBg}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type: ToastType, message: string, options?: ToastOptions) => {
      const id = options?.id || `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const duration = options?.duration ?? 5000;
      const title = options?.title;

      setToasts((prev) => [...prev, { id, type, title, message, duration }]);
      return id;
    },
    []
  );

  useEffect(() => {
    globalAddToast = addToast;
    return () => {
      globalAddToast = null;
    };
  }, [addToast]);

  const success = useCallback(
    (message: string, options?: ToastOptions) => addToast("success", message, options),
    [addToast]
  );
  const error = useCallback(
    (message: string, options?: ToastOptions) => addToast("error", message, options),
    [addToast]
  );
  const warning = useCallback(
    (message: string, options?: ToastOptions) => addToast("warning", message, options),
    [addToast]
  );
  const info = useCallback(
    (message: string, options?: ToastOptions) => addToast("info", message, options),
    [addToast]
  );

  const fromBackend = useCallback(
    (
      res: { success?: boolean; message?: string; error?: string; status?: number | string },
      fallbackSuccess = "Operation completed successfully",
      fallbackError = "An unexpected error occurred"
    ) => {
      const isError =
        res.success === false ||
        Boolean(res.error) ||
        (typeof res.status === "number" && res.status >= 400);

      if (isError) {
        const msg = res.error || res.message || fallbackError;
        return addToast("error", msg, { title: "Error" });
      }
      const msg = res.message || fallbackSuccess;
      return addToast("success", msg, { title: "Success" });
    },
    [addToast]
  );

  return (
    <ToastContext.Provider
      value={{
        toasts,
        addToast,
        removeToast,
        success,
        error,
        warning,
        info,
        fromBackend,
      }}
    >
      {children}

      {/* Floating Notifications Container (Z-index 9999, top center or top right) */}
      <div
        aria-live="polite"
        className="fixed top-4 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-4 z-[9999] flex flex-col gap-2.5 pointer-events-none p-4 max-w-full w-full sm:w-auto"
      >
        {toasts.map((item) => (
          <ToastCard key={item.id} item={item} onClose={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    // If used outside provider, return static fallback
    return {
      toasts: [],
      addToast: (type: ToastType, message: string, options?: ToastOptions) =>
        toast[type](message, options),
      removeToast: () => {},
      success: (message: string, options?: ToastOptions) => toast.success(message, options),
      error: (message: string, options?: ToastOptions) => toast.error(message, options),
      warning: (message: string, options?: ToastOptions) => toast.warning(message, options),
      info: (message: string, options?: ToastOptions) => toast.info(message, options),
      fromBackend: toast.fromBackend,
    };
  }
  return context;
}
