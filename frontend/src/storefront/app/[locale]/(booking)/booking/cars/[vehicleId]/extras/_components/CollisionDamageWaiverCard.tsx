"use client";

import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import type { ProtectionTier, ProtectionOption } from "./types";
import { MOCK_PROTECTION_OPTIONS } from "./mockData";

export interface CollisionDamageWaiverCardProps {
  selectedTier: ProtectionTier;
  onSelectTier: (tier: ProtectionTier) => void;
  options?: ProtectionOption[];
  className?: string;
}

export function CollisionDamageWaiverCard({
  selectedTier,
  onSelectTier,
  options = MOCK_PROTECTION_OPTIONS,
  className = "",
}: CollisionDamageWaiverCardProps) {
  return (
    <section
      aria-labelledby="protection-heading"
      className={`rounded-[18px] border border-revix-border bg-revix-white p-6 shadow-2xs ${className}`.trim()}
    >
      <div className="flex flex-col gap-1">
        <span className="text-[12px] font-bold uppercase tracking-wider text-revix-primary">
          Step 2 — Vehicle Protection
        </span>
        <h3 id="protection-heading" className="revix-heading-h2 text-revix-dark">
          Choose Your Protection Package
        </h3>
        <p className="revix-body-sm text-revix-secondary mt-1">
          Travel with total confidence. Select full zero-excess cover to eliminate any deductible in case of scratches or damage.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {options.map((option) => {
          const isSelected = selectedTier === option.tier;

          return (
            <div
              key={option.tier}
              onClick={() => onSelectTier(option.tier)}
              className={`relative flex cursor-pointer flex-col justify-between rounded-[16px] border-2 p-5 transition-all duration-[180ms] ${
                isSelected
                  ? "border-revix-primary bg-emerald-50/40 shadow-sm"
                  : "border-revix-border bg-revix-surface hover:border-revix-primary/50"
              }`}
            >
              {option.recommended && (
                <span className="absolute -top-3 right-4 rounded-full bg-revix-primary px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-revix-white shadow-xs">
                  Most Popular
                </span>
              )}

              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-[17px] font-bold text-revix-dark">{option.title}</h4>
                    {option.badge && (
                      <span className="text-[12px] text-revix-secondary font-medium">
                        {option.badge}
                      </span>
                    )}
                  </div>
                  <div
                    className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors ${
                      isSelected
                        ? "border-revix-primary bg-revix-primary text-revix-white"
                        : "border-revix-border bg-revix-white"
                    }`}
                  >
                    {isSelected && <RevixIcon name="check" size={14} />}
                  </div>
                </div>

                <div className="rounded-[10px] bg-revix-white border border-revix-border p-3 text-center">
                  <span className="text-[12px] text-revix-secondary">Financial Excess / Deductible:</span>
                  <div className="text-[18px] font-black text-revix-dark">
                    {option.excessAmount === 0 ? (
                      <span className="text-revix-primary">€0 Zero Excess</span>
                    ) : (
                      `€${option.excessAmount}`
                    )}
                  </div>
                </div>

                <ul className="flex flex-col gap-2 text-[13px] text-revix-secondary">
                  {option.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <span className="text-revix-primary font-bold shrink-0">✓</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-revix-border/70 pt-4 text-center">
                <span className="text-[13px] font-medium text-revix-secondary">
                  {option.dailyPrice === 0 ? (
                    <span className="font-bold text-revix-primary">Included</span>
                  ) : (
                    <>
                      <strong className="text-[18px] text-revix-dark font-extrabold">
                        +€{option.dailyPrice}
                      </strong>
                      /day
                    </>
                  )}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
