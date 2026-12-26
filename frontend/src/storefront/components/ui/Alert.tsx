"use client";

import React, { ReactNode } from "react";
import { RevixIcon, RevixIconName } from "@storefront/components/ui/RevixIcons";

export type AlertVariant = "success" | "error" | "warning" | "info";

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  message: string | ReactNode;
  onClose?: () => void;
  action?: ReactNode;
  className?: string;
}

const variantStyles: Record<
  AlertVariant,
  {
    container: string;
    iconBg: string;
    iconColor: string;
    iconName: RevixIconName;
    titleColor: string;
    messageColor: string;
    borderColor: string;
  }
> = {
  success: {
    container: "bg-emerald-50/90 border-emerald-200/90 text-emerald-950",
    iconBg: "bg-emerald-100 text-[#14532D]",
    iconColor: "text-[#14532D]",
    iconName: "check-circle-2",
    titleColor: "text-emerald-950",
    messageColor: "text-emerald-800",
    borderColor: "border-emerald-300",
  },
  error: {
    container: "bg-rose-50/90 border-rose-200/90 text-rose-950",
    iconBg: "bg-rose-100 text-rose-700",
    iconColor: "text-rose-600",
    iconName: "close",
    titleColor: "text-rose-950",
    messageColor: "text-rose-800",
    borderColor: "border-rose-300",
  },
  warning: {
    container: "bg-amber-50/90 border-amber-200/90 text-amber-950",
    iconBg: "bg-amber-100 text-amber-800",
    iconColor: "text-amber-600",
    iconName: "zap",
    titleColor: "text-amber-950",
    messageColor: "text-amber-800",
    borderColor: "border-amber-300",
  },
  info: {
    container: "bg-sky-50/90 border-sky-200/90 text-sky-950",
    iconBg: "bg-sky-100 text-sky-800",
    iconColor: "text-sky-600",
    iconName: "info",
    titleColor: "text-sky-950",
    messageColor: "text-sky-800",
    borderColor: "border-sky-300",
  },
};

export function Alert({
  variant = "info",
  title,
  message,
  onClose,
  action,
  className = "",
}: AlertProps) {
  const current = variantStyles[variant];

  return (
    <div
      role="alert"
      className={`relative w-full rounded-2xl border p-4 shadow-xs transition-all flex items-start gap-3.5 ${current.container} ${className}`}
    >
      {/* Icon Badge */}
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${current.iconBg}`}
      >
        <RevixIcon name={current.iconName} size={18} className={current.iconColor} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pt-0.5">
        {title && <h5 className={`text-sm font-bold tracking-tight mb-0.5 ${current.titleColor}`}>{title}</h5>}
        <div className={`text-xs font-medium leading-relaxed ${current.messageColor}`}>{message}</div>
      </div>

      {/* Optional Action / Close */}
      <div className="flex items-center gap-2 shrink-0 ms-2">
        {action && <div>{action}</div>}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close alert"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-black/5 transition-colors"
          >
            <RevixIcon name="close" size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

export default Alert;
