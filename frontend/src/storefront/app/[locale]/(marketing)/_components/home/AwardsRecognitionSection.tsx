"use client";

import { useTranslations } from "next-intl";

const AWARD_IMAGES = [
  "/images/revix/17_Original_award_artwork_199dbd1d.png",
  "/images/revix/18_Original_award_artwork_f06510a7.png",
  "/images/revix/19_Original_award_artwork_f644f080.png",
  "/images/revix/20_Original_award_artwork_aff2efbb.png",
  "/images/revix/21_Original_award_artwork_00cf6706.png",
  "/images/revix/22_Original_award_artwork_f9e697da.png",
  "/images/revix/23_Original_award_artwork_9bb0f7d8.png",
  "/images/revix/24_Original_award_artwork_e52266fe.png",
];

export default function AwardsRecognitionSection() {
  const t = useTranslations("HomeSections.awardsRecognition");

  const awards = [
    {
      title: t("items.0.title"),
      subtitle: t("items.0.subtitle"),
      image: AWARD_IMAGES[0],
    },
    {
      title: t("items.1.title"),
      subtitle: t("items.1.subtitle"),
      image: AWARD_IMAGES[1],
    },
    {
      title: t("items.2.title"),
      subtitle: t("items.2.subtitle"),
      image: AWARD_IMAGES[2],
    },
    {
      title: t("items.3.title"),
      subtitle: t("items.3.subtitle"),
      image: AWARD_IMAGES[3],
    },
  ];

  return (
    <section className="w-full border-b border-revix-border bg-revix-white py-10 md:py-14 xl:py-16">
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8">
        {/* Header */}
        <div className="mb-8 md:mb-10 flex flex-col gap-2">
          <h2 className="text-[26px] sm:text-[30px] md:text-[34px] font-bold text-revix-dark tracking-tight leading-tight">
            {t("heading")}
          </h2>
          <p className="max-w-[620px] text-[15px] sm:text-[16px] text-revix-secondary leading-relaxed">
            {t("description")}
          </p>
        </div>

        {/* 4 Awards Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 sm:gap-6">
          {awards.map((award, index) => (
            <article
              key={index}
              className="flex flex-col items-center justify-between rounded-[14px] border border-revix-border bg-revix-surface p-5 sm:p-6 text-center transition-all duration-180 hover:border-revix-primary/30 hover:bg-revix-white hover:shadow-2xs"
            >
              <div className="flex h-20 w-20 items-center justify-center mb-3">
                <img
                  src={award.image}
                  alt={award.title}
                  loading="lazy"
                  className="max-h-full max-w-full object-contain filter grayscale transition-all duration-200 hover:grayscale-0"
                />
              </div>

              <div>
                <h3 className="text-[15px] font-semibold text-revix-dark">
                  {award.title}
                </h3>
                <p className="mt-1 text-[12px] text-revix-secondary leading-snug">
                  {award.subtitle}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Partner Strip */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-10 opacity-60">
          {AWARD_IMAGES.slice(4).map((imgSrc, i) => (
            <div key={i} className="flex h-10 w-24 items-center justify-center">
              <img
                src={imgSrc}
                alt="Partner Recognition Logo"
                loading="lazy"
                className="max-h-full max-w-full object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
