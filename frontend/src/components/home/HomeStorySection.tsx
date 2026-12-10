import Image from "next/image";
import { ResponsiveContainer } from "@/components/shared/ResponsiveContainer";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { getHomeStoryContent } from "@/components/home/homeStoryContent";

export interface HomeStorySectionProps {
  isRtl: boolean;
}

export function HomeStorySection({ isRtl }: HomeStorySectionProps) {
  const story = getHomeStoryContent(isRtl);

  return (
    <section
      id="platform"
      className="border-t border-gray-200 bg-[#F7F8F6] py-16 sm:py-24 scroll-mt-20"
    >
      <ResponsiveContainer>
        <div className="flex flex-col justify-between gap-6 border-b border-gray-200 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-[660px]">
            <p className="text-[13.5px] font-semibold text-[#14532D]">
              {story.storyKicker}
            </p>
            <h2 className="mt-2 text-[clamp(1.75rem,3.4vw,2.65rem)] font-extrabold leading-[1.15] tracking-[-0.025em] text-gray-900">
              {story.storyTitle}
            </h2>
            <p className="mt-3 text-[16px] leading-[1.7] text-gray-600">
              {story.storyDescription}
            </p>
          </div>

          {/* Quick Jump Index */}
          <nav
            aria-label={isRtl ? "مراحل رحلة الحجز" : "Booking workflow steps"}
            className="flex flex-wrap gap-2"
          >
            {story.steps.map((step, index) => (
              <a
                key={step.id}
                href={`#story-step-${step.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-[13px] font-medium text-gray-700 transition-colors hover:border-[#14532D] hover:text-[#14532D]"
              >
                <span className="font-mono text-[11.5px] font-bold text-[#14532D]">
                  {index + 1}.
                </span>
                <span>{step.short}</span>
              </a>
            ))}
          </nav>
        </div>

        {/* Clean Alternating Product Walkthroughs */}
        <div className="mt-14 space-y-16 sm:space-y-24">
          {story.steps.map((step, index) => {
            const isReversed = index % 2 === 1;
            return (
              <div
                key={step.id}
                id={`story-step-${step.id}`}
                className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12 scroll-mt-24"
              >
                <div
                  className={`lg:col-span-5 ${
                    isReversed ? "lg:order-2" : "lg:order-1"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#14532D] font-mono text-[12px] font-bold text-white">
                      {index + 1}
                    </span>
                    <span className="text-[13px] font-semibold text-[#14532D]">
                      {step.short}
                    </span>
                    <span className="text-gray-300">/</span>
                    <span className="font-mono text-[12px] text-gray-500">
                      {step.time}
                    </span>
                  </div>

                  <h3 className="mt-3 text-[24px] font-extrabold leading-[1.2] text-gray-900 sm:text-[28px]">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-[15.5px] leading-[1.75] text-gray-600">
                    {step.description}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-gray-200 pt-5">
                    {step.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-[14.5px] text-gray-700"
                      >
                        <RevixIcon
                          name="check"
                          size={16}
                          className="mt-1 shrink-0 text-[#14532D]"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`lg:col-span-7 ${
                    isReversed ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <div className="overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-[0_20px_50px_-24px_rgba(17,24,39,0.16)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_28px_64px_-24px_rgba(20,83,45,0.18)]">
                    <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/90 px-4 py-2">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-2 w-2 rounded-full bg-gray-300" />
                        <span className="h-2 w-2 rounded-full bg-gray-300" />
                        <span className="h-2 w-2 rounded-full bg-gray-300" />
                      </div>
                      <span dir="ltr" className="font-mono text-[11.5px] text-gray-500">
                        revix.app{step.route}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#14532D]">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {story.automaticLabel}
                      </span>
                    </div>
                    <Image
                      src={step.image}
                      alt={step.title}
                      width={1440}
                      height={900}
                      sizes="(min-width: 1280px) 680px, 100vw"
                      className="aspect-[16/10] w-full object-cover object-top"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </ResponsiveContainer>
    </section>
  );
}
