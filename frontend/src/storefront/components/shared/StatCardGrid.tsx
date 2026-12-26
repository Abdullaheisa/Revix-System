"use client";

import React, { ReactNode } from "react";
import { RevixIcon, type RevixIconName } from "@storefront/components/ui/RevixIcons";

export interface StatCardItem {
  id: string;
  label: string;
  value: string | number;
  subtext?: string;
  icon?: RevixIconName;
  customIcon?: ReactNode;
  colorClass?: string;
  iconBg?: string;
  badge?: string;
}

interface StatCardGridProps {
  cards: StatCardItem[];
  columns?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

export function StatCardGrid({
  cards,
  columns = 5,
  className = "",
}: StatCardGridProps) {
  const colClasses = {
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
    5: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-5",
    6: "grid-cols-2 md:grid-cols-3 xl:grid-cols-6",
  }[columns];

  return (
    <div className={`grid gap-3.5 ${colClasses} ${className}`.trim()}>
      {cards.map((card) => {
        const rawValue =
          typeof card.value === "string"
            ? card.value.replace(/\$/g, "").trim()
            : card.value;
        const isUsd = typeof rawValue === "string" && /USD$/i.test(rawValue);
        const numericPart = isUsd
          ? (rawValue as string).replace(/\s*USD$/i, "").trim()
          : rawValue;

        return (
          <div
            key={card.id}
            className={`relative overflow-hidden rounded-2xl border p-3.5 sm:p-4 bg-white shadow-2xs transition-all hover:shadow-xs flex flex-col justify-between ${
              card.colorClass || "border-slate-200 text-slate-900"
            }`}
            title={card.label}
          >
            <div className="flex items-start justify-between gap-2.5">
              <div className="space-y-1 min-w-0 flex-1">
                <span className="text-[11.5px] sm:text-[12px] font-bold text-slate-600 line-clamp-2 leading-snug block min-h-[32px] break-words">
                  {card.label}
                </span>
                {isUsd ? (
                  <div className="flex items-baseline gap-1.5 whitespace-nowrap pt-0.5">
                    <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-slate-900">
                      {numericPart}
                    </span>
                    <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                      USD
                    </span>
                  </div>
                ) : (
                  <div className="text-xl sm:text-2xl font-black font-mono tracking-tight text-slate-900 pt-0.5">
                    {numericPart}
                  </div>
                )}
              </div>

              <div
                className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl shadow-2xs ${
                  card.iconBg || "bg-slate-100 text-slate-700"
                }`}
              >
                {card.customIcon || (card.icon && <RevixIcon name={card.icon} size={18} />)}
              </div>
            </div>

            {(card.subtext || card.badge) && (
              <div className="mt-2.5 pt-2 border-t border-slate-100/80 flex items-center justify-between gap-2 text-[10.5px] sm:text-[11px] font-medium text-slate-500">
                {card.subtext && <span className="line-clamp-1">{card.subtext}</span>}
                {card.badge && (
                  <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                    {card.badge}
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
