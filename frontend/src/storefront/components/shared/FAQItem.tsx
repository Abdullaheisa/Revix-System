"use client";

import { useId, useState } from "react";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";

export interface FAQItemProps {
  question: string;
  answer: string;
  defaultExpanded?: boolean;
  className?: string;
}

/**
 * Figma 02 — Shared Components: `FAQItem`
 * - Radius: 8px
 * - Padding: 16px
 * - Gap: 8px
 * - Border: 1px solid #E5E7EB, Background: #FFFFFF
 */
export function FAQItem({
  question,
  answer,
  defaultExpanded = false,
  className = "",
}: FAQItemProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const contentId = useId();

  return (
    <div
      className={`flex flex-col gap-2 rounded-[8px] border border-revix-border bg-revix-white p-4 ${className}`.trim()}
    >
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={contentId}
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[4px] text-start focus-visible:outline-3 focus-visible:outline-revix-primary focus-visible:outline-offset-2"
      >
        <span className="text-[16px] font-semibold leading-[1.55] text-revix-dark">
          {question}
        </span>
        <span className="flex h-5 w-5 shrink-0 items-center justify-center text-revix-dark">
          <RevixIcon
            name={expanded ? "chevron-up" : "chevron-down"}
            size={18}
            className="text-revix-dark"
          />
        </span>
      </button>
      {expanded ? (
        <div id={contentId} className="revix-body-md text-revix-secondary">
          {answer}
        </div>
      ) : null}
    </div>
  );
}
