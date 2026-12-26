"use client";

import Image from "next/image";
import type { AwardItem } from "./types";
import { MOCK_AWARDS } from "./mockData";

export interface AwardsGridProps {
  title?: string;
  awards?: AwardItem[];
  className?: string;
}

export function AwardsGrid({
  title = "AWARDS & INDUSTRY RECOGNITION",
  awards = MOCK_AWARDS,
  className = "",
}: AwardsGridProps) {
  return (
    <section
      aria-labelledby="awards-heading"
      className={`border-b border-revix-border bg-revix-surface py-14 sm:py-18 ${className}`.trim()}
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-[680px] text-center">
          <span className="text-[13px] font-semibold uppercase tracking-wider text-revix-primary">
            Recognized Excellence
          </span>
          <h2
            id="awards-heading"
            className="revix-heading-h2 text-revix-dark mt-1"
          >
            {title}
          </h2>
          <p className="revix-body-md text-revix-secondary mt-2">
            Recognized internationally by leading travel and fleet quality organizations.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-4">
          {awards.map((award) => (
            <div
              key={award.id}
              className="flex flex-col items-center justify-between rounded-[16px] border border-revix-border bg-revix-white p-5 text-center shadow-2xs transition-all duration-[180ms] hover:border-revix-primary hover:shadow-sm"
            >
              <div className="relative flex h-[100px] w-full items-center justify-center">
                <Image
                  src={award.imageSrc}
                  alt={award.title}
                  width={award.dimensions.width}
                  height={award.dimensions.height}
                  className="max-h-[90px] w-auto object-contain"
                />
              </div>

              <div className="mt-4 flex flex-col items-center gap-1">
                <span className="rounded-full bg-revix-surface px-2.5 py-0.5 text-[11px] font-semibold text-revix-primary">
                  {award.badgeText}
                </span>
                <h3 className="text-[14px] font-bold text-revix-dark mt-1 line-clamp-1">
                  {award.title}
                </h3>
                <span className="text-[12px] text-revix-secondary">
                  {award.issuer} · {award.year}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
