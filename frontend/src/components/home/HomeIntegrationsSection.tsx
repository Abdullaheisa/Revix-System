import { ResponsiveContainer } from "@/components/shared/ResponsiveContainer";
import { RevixIcon, type RevixIconName } from "@/components/ui/RevixIcons";
import type { HomeIntegrationsCopy } from "@/components/home/types";

export interface HomeIntegrationsSectionProps {
  integrations: HomeIntegrationsCopy;
}

export function HomeIntegrationsSection({
  integrations,
}: HomeIntegrationsSectionProps) {
  const cards: { title: string; desc: string; icon: RevixIconName }[] = [
    {
      title: integrations.cards.c1Title,
      desc: integrations.cards.c1Desc,
      icon: "globe-2",
    },
    {
      title: integrations.cards.c2Title,
      desc: integrations.cards.c2Desc,
      icon: "users-round",
    },
    {
      title: integrations.cards.c3Title,
      desc: integrations.cards.c3Desc,
      icon: "shield-check",
    },
  ];

  return (
    <section
      id="integrations"
      className="border-t border-gray-200 bg-[#F8FAF9] py-16 sm:py-24 scroll-mt-20"
    >
      <ResponsiveContainer>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-[660px]">
            <p className="text-[13.5px] font-semibold text-[#14532D]">
              {integrations.eyebrow}
            </p>
            <h2 className="mt-2 text-[clamp(1.75rem,3.4vw,2.6rem)] font-extrabold leading-[1.15] tracking-[-0.025em] text-gray-900">
              {integrations.headline}
            </h2>
          </div>
          <p className="max-w-[460px] text-[15.5px] leading-[1.7] text-gray-600">
            {integrations.description}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {cards.map((card) => (
            <div
              key={card.title}
              className="rounded-xl border border-gray-200 bg-white p-6 transition-colors hover:border-[#14532D]/35"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#14532D]/10 text-[#14532D]">
                  <RevixIcon name={card.icon} size={20} />
                </span>
                <span className="rounded-md bg-gray-100 px-2.5 py-1 text-[11.5px] font-medium text-gray-600">
                  {integrations.plannedBadge}
                </span>
              </div>
              <h3 className="mt-5 text-[18px] font-bold text-gray-900">
                {card.title}
              </h3>
              <p className="mt-2 text-[14.5px] leading-[1.65] text-gray-600">
                {card.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3 rounded-xl border border-gray-200 bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#14532D]/10 text-[#14532D]">
              <RevixIcon name="activity" size={17} />
            </span>
            <p className="text-[14.5px] text-gray-700">
              <span className="font-semibold text-gray-900">
                {integrations.notificationsTitle}:
              </span>{" "}
              {integrations.notificationsNote}
            </p>
          </div>
          <span className="w-fit shrink-0 rounded-md bg-gray-100 px-2.5 py-1 text-[11.5px] font-medium text-gray-600">
            {integrations.plannedBadge}
          </span>
        </div>
      </ResponsiveContainer>
    </section>
  );
}
