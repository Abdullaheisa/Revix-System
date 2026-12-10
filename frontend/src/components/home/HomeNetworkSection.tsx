import { ResponsiveContainer } from "@/components/shared/ResponsiveContainer";
import { ScrollReveal } from "@/components/home/ScrollReveal";
import { RevixIcon } from "@/components/ui/RevixIcons";
import type { HomeNetworksCopy } from "@/components/home/types";

export interface HomeNetworkSectionProps {
  isRtl: boolean;
  networks?: HomeNetworksCopy;
}

export function HomeNetworkSection({ isRtl }: HomeNetworkSectionProps) {
  const headlineLineOne = isRtl
    ? "شركة أم تحتها شركات محلية."
    : "A parent company with local companies under it.";
  const headlineLineTwo = isRtl ? "كلها شركة واحدة." : "One company.";
  const lead = isRtl
    ? "كل شركة محلية لها فروعها وموظفوها وصلاحياتها المستقلة، وتعمل تحت مظلة الشركة الأم."
    : "Each local company keeps its own branches, its own staff and its own permissions, under the parent.";

  const parentTitle = isRtl ? "الشركة الأم (الإدارة الرئيسية)" : "Parent Company (Hub)";
  const parentNote = isRtl
    ? "تتابع أساطيل الشركات المحلية وتوزّعها على قنوات الحجز"
    : "Oversees local fleets & distributes availability";

  const localCompanies = isRtl
    ? [
        {
          name: "شركة محلية أ",
          city: "الرياض",
          bullets: ["فروعها وعملتها (SAR)", "موظفوها وصلاحياتهم"],
          endpoint: "api/v1/co-riyadh",
        },
        {
          name: "شركة محلية ب",
          city: "جدة",
          bullets: ["فروعها وعملتها (SAR)", "موظفوها وصلاحياتهم"],
          endpoint: "api/v1/co-jeddah",
        },
        {
          name: "شركة محلية ج",
          city: "عمّان",
          bullets: ["فروعها وعملتها (JOD)", "موظفوها وصلاحياتهم"],
          endpoint: "api/v1/co-amman",
        },
      ]
    : [
        {
          name: "Local Company A",
          city: "Riyadh",
          bullets: ["Branches & currency (SAR)", "Own staff & permissions"],
          endpoint: "api/v1/co-riyadh",
        },
        {
          name: "Local Company B",
          city: "Jeddah",
          bullets: ["Branches & currency (SAR)", "Own staff & permissions"],
          endpoint: "api/v1/co-jeddah",
        },
        {
          name: "Local Company C",
          city: "Amman",
          bullets: ["Branches & currency (JOD)", "Own staff & permissions"],
          endpoint: "api/v1/co-amman",
        },
      ];

  const globalSiteTitle = isRtl
    ? "مواقع الحجز العالمية + موقع الشركة الأم"
    : "Global Booking Sites & Parent Website";
  const globalSiteDesc = isRtl
    ? "تظهر سيارات كل شركة بصورها وأسعارها وإتاحتها اللحظية وتُحجز مباشرة."
    : "Each company's cars appear with live availability, prices & photos and are booked directly.";

  const bottomFacts = isRtl
    ? [
        "الشركة الشريكة بالطريقة نفسها: موقعها وعملاؤها على النظام نفسه.",
        "الصلاحيات تُضبط على مستوى الشركة أو الفرع دون تداخل.",
      ]
    : [
        "A partner company works the same way: its own website, its own customers, the same system.",
        "Permissions are set company-wide or per branch with zero overlap.",
      ];

  return (
    <section
      id="networks"
      className="border-y border-[#DCE4DF] bg-[#EDF1EE]/75 py-12 sm:py-16 scroll-mt-16"
    >
      <ResponsiveContainer>
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Narrative + 2 Key Facts */}
          <ScrollReveal className="lg:col-span-5">
            <h2
              className={`text-[26px] font-semibold leading-[1.14] text-[#0E3B20] sm:text-[34px] lg:text-[38px] ${
                isRtl ? "" : "tracking-[-0.03em]"
              }`}
            >
              <span className="block">{headlineLineOne}</span>
              <span className="block text-[#14532D]">{headlineLineTwo}</span>
            </h2>

            <p className="mt-3 text-[15px] leading-[1.6] text-[#5A6A61] sm:text-[16px]">
              {lead}
            </p>

            <ul className="mt-5 space-y-2.5 border-t border-[#DCE4DF] pt-4">
              {bottomFacts.map((fact) => (
                <li
                  key={fact}
                  className="flex items-start gap-2.5 text-[13.5px] leading-[1.55] text-[#3A463F]"
                >
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#14532D] text-white">
                    <RevixIcon name="check" size={10} />
                  </span>
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </ScrollReveal>

          {/* Clear Tree Topology Figure */}
          <ScrollReveal delay={120} variant="scale" className="lg:col-span-7">
            <div className="rounded-[14px] border border-[#DCE4DF] bg-white p-4 shadow-[0_14px_34px_-22px_rgba(14,59,32,0.16)] sm:p-6">
              {/* 1. Parent Company Hub */}
              <div className="flex flex-col justify-between gap-1 rounded-[10px] bg-[#14532D] px-4 py-3 text-white sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <RevixIcon name="building-2" size={16} className="text-[#7FC79C]" />
                  <span className="text-[14.5px] font-semibold">
                    {parentTitle}
                  </span>
                </div>
                <span className="text-[11.5px] text-white/85">{parentNote}</span>
              </div>

              {/* 2. Tree Connector (Parent -> 3 Local Companies) */}
              <div aria-hidden="true" className="hidden sm:block">
                <div className="mx-auto h-3.5 w-px bg-[#CBD7CF]" />
                <div className="mx-auto grid w-[68%] grid-cols-2">
                  <div className="h-3.5 border-t border-s border-[#CBD7CF]" />
                  <div className="h-3.5 border-t border-e border-[#CBD7CF]" />
                </div>
              </div>
              <div aria-hidden="true" className="mx-auto h-3 w-px bg-[#CBD7CF] sm:hidden" />

              {/* 3. Three Distinct Local Companies */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {localCompanies.map((co) => (
                  <div
                    key={co.name}
                    className="flex flex-col justify-between rounded-[10px] border border-[#DCE4DF] bg-[#EDF1EE]/35 p-3.5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5">
                        <h3 className="text-[13px] font-semibold text-[#12351F]">
                          {co.name}
                        </h3>
                        <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#14532D] ring-1 ring-[#DCE4DF]">
                          {co.city}
                        </span>
                      </div>
                      <ul className="mt-2 space-y-1">
                        {co.bullets.map((item) => (
                          <li
                            key={item}
                            className="flex items-center gap-1.5 text-[11.5px] text-[#5A6A61]"
                          >
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#2E9E63]"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-2.5 border-t border-[#DCE4DF] pt-2">
                      <span
                        dir="ltr"
                        className="block truncate font-mono text-[10px] font-medium text-[#175B31]"
                      >
                        {co.endpoint}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* 4. Merging Endpoint Arrows -> Global Sites */}
              <div aria-hidden="true" className="hidden sm:block">
                <div className="mx-auto grid w-[68%] grid-cols-2">
                  <div className="h-3.5 border-b border-s border-dashed border-[#CBD7CF]" />
                  <div className="h-3.5 border-b border-e border-dashed border-[#CBD7CF]" />
                </div>
                <div className="mx-auto h-3 w-px border-s border-dashed border-[#CBD7CF]" />
              </div>
              <div className="my-2 text-center sm:my-0 sm:mb-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4DF] bg-[#EDF1EE]/60 px-3 py-0.5 text-[10.5px] font-semibold text-[#175B31]">
                  <RevixIcon name="globe-2" size={11} />
                  <span>
                    {isRtl
                      ? "مفتاح واندبوينت مستقل لكل شركة"
                      : "Dedicated API key & endpoint per company"}
                  </span>
                </span>
              </div>

              {/* 5. Global Distribution Layer */}
              <div className="rounded-[10px] border border-[#14532D]/30 bg-white px-4 py-3 text-center transition-colors duration-300 hover:border-[#14532D]">
                <h3 className="text-[14px] font-semibold text-[#0E3B20]">
                  {globalSiteTitle}
                </h3>
                <p className="mt-0.5 text-[12px] text-[#5A6A61]">
                  {globalSiteDesc}
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </ResponsiveContainer>
    </section>
  );
}
