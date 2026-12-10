import { Link } from "@/i18n/navigation";
import { ResponsiveContainer } from "@/components/shared/ResponsiveContainer";
import { RevixIcon } from "@/components/ui/RevixIcons";
import type { HomePlansCopy } from "@/components/home/types";

export interface HomePricingSectionProps {
  plans: HomePlansCopy;
}

export function HomePricingSection({ plans }: HomePricingSectionProps) {
  const planColumns = [
    {
      title: plans.cards.independentTitle,
      description: plans.cards.independentDesc,
      icon: "building-2" as const,
      featured: false,
    },
    {
      title: plans.cards.networkTitle,
      description: plans.cards.networkDesc,
      icon: "network" as const,
      featured: true,
    },
  ];

  return (
    <section
      id="plans"
      className="border-t border-gray-200 bg-white py-16 sm:py-24 scroll-mt-20"
    >
      <ResponsiveContainer>
        <div className="max-w-[680px]">
          <p className="text-[13.5px] font-semibold text-[#14532D]">
            {plans.eyebrow}
          </p>
          <h2 className="mt-2 text-[clamp(1.75rem,3.4vw,2.6rem)] font-extrabold leading-[1.15] tracking-[-0.025em] text-gray-900">
            {plans.headline}
          </h2>
          <p className="mt-3 text-[16px] leading-[1.7] text-gray-600">
            {plans.description}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {planColumns.map((plan) => (
            <div
              key={plan.title}
              className={`flex h-full flex-col justify-between rounded-xl border p-6 sm:p-8 ${
                plan.featured
                  ? "border-gray-200 border-t-[3px] border-t-[#14532D] bg-[#F8FAF9]"
                  : "border-gray-200 bg-white"
              }`}
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#14532D]/10 text-[#14532D]">
                    <RevixIcon name={plan.icon} size={20} />
                  </span>
                  <h3 className="text-[20px] font-bold text-gray-900">
                    {plan.title}
                  </h3>
                </div>
                <p className="mt-4 text-[15px] leading-[1.7] text-gray-600">
                  {plan.description}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 pt-5">
                <p className="text-[15px] font-semibold text-[#14532D]">
                  {plans.priceLabel}
                </p>
                <Link
                  href="/signup"
                  className={`inline-flex min-h-[42px] items-center justify-center rounded-lg px-5 text-[14px] font-semibold transition-colors ${
                    plan.featured
                      ? "bg-[#14532D] text-white hover:bg-[#0F3F22]"
                      : "border border-gray-300 bg-white text-gray-800 hover:bg-gray-50"
                  }`}
                >
                  {plan.title}
                </Link>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-[13.5px] text-gray-500">{plans.footnote}</p>
      </ResponsiveContainer>
    </section>
  );
}
