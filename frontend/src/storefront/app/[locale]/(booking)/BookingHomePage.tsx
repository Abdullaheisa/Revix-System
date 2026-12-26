"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useRouter } from "@storefront/i18n/navigation";
import { useLocale } from "next-intl";
import {
  BookingSearchWidget,
  type BookingSearchParams,
  RentalStepsSection,
  OurFleetSection,
  LocationsSection,
  HomePartnersSection,
  CompanyLocationSection,
  SubscribeSection,
  HomeContactSection,
} from "./booking/_components";
import { RevixIntroSplash } from "@storefront/components/shared/RevixIntroSplash";
import { withSitePrefix } from "@storefront/lib/sitePath";
import { useStorefrontBrand } from "@storefront/lib/brand/StorefrontBrandContext";
import { resolveAssetUrl } from "@/store/api/baseApi";

export default function BookingHomePage() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const isAr = locale === "ar";
  const siteConfig = useStorefrontBrand();
  const brandName = siteConfig?.brand?.name || (isAr ? "ريفيكس" : "Revix");
  const heroBgUrl = siteConfig?.hero?.backgroundUrl
    ? resolveAssetUrl(siteConfig.hero.backgroundUrl)
    : "/images/revix/10_ImageCard_a6e1a8a7.png";
  const customHeroTitle = isAr ? siteConfig?.hero?.titleAr : siteConfig?.hero?.titleEn;
  const customHeroSubtitle = isAr ? siteConfig?.hero?.subtitleAr : siteConfig?.hero?.subtitleEn;

  const handleSearch = (params: BookingSearchParams) => {
    const query = new URLSearchParams({
      pickup: params.pickupLocation,
      dropoff: params.dropoffLocation || params.pickupLocation,
      differentDropoff: String(params.differentDropoff),
      pickupDate: params.pickupDate,
      pickupTime: params.pickupTime,
      dropoffDate: params.dropoffDate,
      dropoffTime: params.dropoffTime,
      driverAge: String(params.driverAge),
      country: params.countryOfResidence || "Egypt",
    });
    router.push(withSitePrefix(`/booking/results?${query.toString()}`, pathname));
  };

  return (
    <div className="flex flex-col min-h-screen bg-white" dir={isAr ? "rtl" : "ltr"}>
      <RevixIntroSplash />
      {/* SECTION 1: RENT YOUR CAR TODAY */}
      <section className="relative z-20 bg-[#0F172B] min-h-[78vh] sm:min-h-[82vh] flex flex-col justify-center pt-10 sm:pt-14 pb-14 sm:pb-20">
        {/* Background image & overlay tint */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <Image
            src={heroBgUrl}
            alt={`${brandName} Car Rental Background`}
            fill
            unoptimized={Boolean(siteConfig?.hero?.backgroundUrl)}
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          {/* Tint overlay: rich navy/slate color, less than 0.5 (~0.4) for clear visibility */}
          <div className="absolute inset-0 bg-[#0A1120]/40" />
        </div>

        {/* Hero Content Stack */}
        <div className="relative mx-auto flex w-full max-w-[1240px] flex-col items-center px-4 sm:px-6 md:px-8">
          {/* Header Stack */}
          <div className="flex w-full flex-col items-center text-center max-w-5xl">
            {/* Title - Single line on tablet/desktop, with 'Car Rental' highlighted in vibrant luminous light emerald green (#00D26A) for high contrast on dark hero */}
            <h1 className={`font-black tracking-tight text-white leading-tight drop-shadow-md sm:whitespace-nowrap ${
              isAr
                ? "text-2xl sm:text-3xl md:text-[34px] lg:text-[38px] xl:text-[42px]"
                : "text-2xl sm:text-3xl md:text-4xl lg:text-[42px] xl:text-[46px]"
            }`}>
              {customHeroTitle ? (
                customHeroTitle
              ) : isAr ? (
                <>
                  <span className="text-[#00D26A] font-black">تأجير سيارات</span> متميز، يصلك أينما كنت.
                </>
              ) : (
                <>
                  Premium <span className="text-[#00D26A] font-black">Car Rental</span>, Delivered to You.
                </>
              )}
            </h1>

            {/* Subtitle - Uses company name & custom subtitle from settings */}
            <p className="mt-3 text-sm sm:text-base md:text-lg text-white font-medium drop-shadow-sm max-w-3xl">
              {customHeroSubtitle ? (
                customHeroSubtitle
              ) : isAr ? (
                <>
                  استمتع بتنقل سلس ومريح مع{" "}
                  <span className="text-[#00D26A] font-black">{brandName}</span>.
                </>
              ) : (
                <>
                  Experience seamless mobility with{" "}
                  <span className="text-[#00D26A] font-black">{brandName}</span>.
                </>
              )}
            </p>
          </div>

          {/* Booking Card Widget - Positioned cleanly below header */}
          <div className="w-full flex justify-center mt-7 sm:mt-10 lg:mt-12 relative">
            <BookingSearchWidget onSearch={handleSearch} locale={locale} />
          </div>
        </div>
      </section>

      {/* SECTION 2: OUR FLEET */}
      <div className="relative z-0">
        <OurFleetSection />
      </div>

      {/* SECTION 3: PRESENCE (DESTINATIONS) */}
      <div className="relative z-0">
        <LocationsSection />
      </div>

      {/* SECTION 4: FOUR EASY STEPS */}
      <div className="relative z-0">
        <RentalStepsSection />
      </div>

      {/* SECTION 5: OUR PARTNER NETWORKS & PARTNER WITH US */}
      <div className="relative z-0">
        <HomePartnersSection />
      </div>

      {/* SECTION 6: COMPANY LOCATION (REVIX HEADQUARTERS) */}
      <div className="relative z-0">
        <CompanyLocationSection />
      </div>

      {/* SECTION 7: SUPPORT & INQUIRIES */}
      <div className="relative z-0">
        <HomeContactSection />
      </div>

      {/* SECTION 8: SUBSCRIBE FOR OFFERS */}
      <div className="relative z-0">
        <SubscribeSection />
      </div>
    </div>
  );
}
