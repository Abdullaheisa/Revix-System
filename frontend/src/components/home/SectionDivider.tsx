import { ResponsiveContainer } from "@/components/shared/ResponsiveContainer";

export interface SectionDividerProps {
  number: string;
  label: string;
}

/**
 * Architectural section separator using only Revix palette tokens
 * (#EDF1EE, #CBD7CF, #2E9E63, #14532D, #FFFFFF).
 */
export function SectionDivider({ number, label }: SectionDividerProps) {
  return (
    <div
      aria-hidden="true"
      className="relative bg-[#EDF1EE]/55 py-2.5 sm:py-3"
    >
      <ResponsiveContainer>
        <div className="relative flex items-center justify-center">
          <div className="h-px w-full bg-[#CBD7CF]" />
          <div className="absolute inline-flex items-center gap-2 rounded-full border border-[#CBD7CF] bg-white px-4 py-1 shadow-2xs">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2E9E63]" />
            <span className="font-mono text-[11px] font-bold text-[#14532D]">
              {number}
            </span>
            <span className="h-3 w-px bg-[#E1E8E3]" />
            <span className="text-[11.5px] font-semibold text-[#3A463F]">
              {label}
            </span>
          </div>
        </div>
      </ResponsiveContainer>
    </div>
  );
}
