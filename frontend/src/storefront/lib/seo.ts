import type { Metadata } from "next";
import type { BlogPost } from "@storefront/types/admin";
import { CONTACT_CONFIG } from "@storefront/lib/constants/contactConfig";

export const SITE_URL =
  (process.env.NEXT_PUBLIC_SITE_URL || "https://revixmobility.com").replace(/\/$/, "");
export const SITE_NAME = "Revix";
export const SITE_TWITTER_HANDLE = "@RevixMobility";
export const DEFAULT_OG_IMAGE = "/images/revix/01_Logo_Revix_442f380b.png";

/**
 * Returns an absolute canonical URL without trailing slashes
 */
export function canonicalUrl(path: string = ""): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${cleanPath}`.replace(/\/$/, "");
}

export function localizedUrl(path: string, locale: string) {
  return canonicalUrl(`${locale === "ar" ? "/ar" : ""}${path}`);
}

export function languageUrls(path: string) {
  const en = localizedUrl(path, "en");
  return { en, ar: localizedUrl(path, "ar"), "x-default": en };
}

export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildLandingMetadata(page: "booking" | "partner", locale: string): Metadata {
  const ar = locale === "ar";
  const partner = page === "partner";
  const path = partner ? "/partner" : "";
  const title = partner
    ? (ar ? "انضم كشريك لتأجير السيارات | ريفيكس" : "Car Rental Partnerships | Revix Mobility")
    : (ar ? "احجز سيارة للإيجار أونلاين | ريفيكس" : "Book a Rental Car Online | Revix Mobility");
  const description = partner
    ? (ar ? "اعرض أسطول شركتك على شبكة ريفيكس. تعرّف على شروط الشراكة وقدّم طلب انضمام لشركتك."
      : "List your rental fleet on the Revix network. Learn about the partnership terms and apply to become a fleet partner.")
    : (ar ? "ابحث عن سيارات الإيجار حسب مكان الاستلام وتواريخ رحلتك، وقارن السيارات المتاحة والأسعار واحجز عبر ريفيكس."
      : "Search rental cars by pickup location and dates, compare available vehicles and prices, and book online with Revix Mobility.");
  const url = localizedUrl(path, locale);
  const image = canonicalUrl(DEFAULT_OG_IMAGE);
  return {
    title, description,
    alternates: { canonical: url, languages: languageUrls(path) },
    openGraph: { title, description, url, siteName: SITE_NAME, type: "website", locale: ar ? "ar_EG" : "en_US", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/**
 * Builds metadata for the public blog listing page
 */
export function buildBlogListingMetadata(locale: string = "en"): Metadata {
  const isAr = locale === "ar";
  const title = isAr
    ? "مدونة ريفيكس — نصائح السفر واستئجار السيارات وأحدث الوجهات"
    : "Revix Blog — Travel Tips, Destination Guides & Car Rental Insights";

  const description = isAr
    ? "اكتشف أحدث نصائح السفر، وأدلة تأجير السيارات الموثوقة، ومقارنات الأسعار الذكية لرحلة لا تُنسى في مصر والشرق الأوسط."
    : "Discover travel tips, destination guides, and car rental insights to make your next journey unforgettable across Europe and the Middle East.";

  const url = localizedUrl("/blog", locale);

  return {
    title,
    description,
    keywords: [
      "Car Rental Blog",
      "Travel Guides",
      "Car Rental Egypt",
      "Driving in Turkey",
      "Dubai Rental Rates",
      "Fleet Advice",
      "مدونة تأجير السيارات",
      "نصائح السفر",
    ],
    alternates: {
      canonical: url,
      languages: languageUrls("/blog"),
    },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: isAr ? "ar_EG" : "en_US",
      type: "website",
      images: [
        {
          url: canonicalUrl(DEFAULT_OG_IMAGE),
          width: 1200,
          height: 630,
          alt: "Revix Blog & Travel Guides",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: SITE_TWITTER_HANDLE,
      images: [canonicalUrl(DEFAULT_OG_IMAGE)],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

/**
 * Builds rich metadata for a single blog post
 */
export function buildArticleMetadata(
  post: BlogPost,
  locale: string = "en"
): Metadata {
  const isAr = locale === "ar";
  const title = isAr ? post.titleAr || post.titleEn : post.titleEn;
  const description =
    post.metaDescription ||
    (isAr ? post.excerptAr || post.excerptEn : post.excerptEn);
  const path = `/blog/${encodeURIComponent(post.slug)}`;
  const articleUrl = localizedUrl(path, locale);
  const imageUrl = post.coverImageUrl?.startsWith("http")
    ? post.coverImageUrl
    : canonicalUrl(post.coverImageUrl || DEFAULT_OG_IMAGE);

  const keywords = post.tags && post.tags.length > 0 ? post.tags : [post.category];

  return {
    title: `${title} | ${SITE_NAME} Blog`,
    description,
    keywords,
    authors: [{ name: post.author || "Revix Editorial Team", url: post.authorLinkedinUrl }],
    alternates: {
      canonical: articleUrl,
      languages: languageUrls(path),
    },
    openGraph: {
      title,
      description,
      url: articleUrl,
      siteName: SITE_NAME,
      locale: isAr ? "ar_EG" : "en_US",
      type: "article",
      publishedTime: post.publishedAt || post.updatedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author || "Revix Editorial Team"],
      section: post.category,
      tags: post.tags,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: post.imageAltText || title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: SITE_TWITTER_HANDLE,
      images: [imageUrl],
    },
    robots: {
      index: post.isPublished,
      follow: post.isPublished,
    },
  };
}

/**
 * Schema.org Blog JSON-LD
 */
export function generateBlogJsonLd(posts: BlogPost[], locale: string = "en") {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": localizedUrl("/blog#blog", locale),
    name: locale === "ar" ? "مدونة ريفيكس" : "Revix Blog",
    description: buildBlogListingMetadata(locale).description,
    url: localizedUrl("/blog", locale),
    inLanguage: locale,
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: canonicalUrl(DEFAULT_OG_IMAGE),
      },
    },
    blogPost: posts.slice(0, 10).map((p) => ({
      "@type": "BlogPosting",
      headline: locale === "ar" ? p.titleAr || p.titleEn : p.titleEn,
      url: localizedUrl(`/blog/${encodeURIComponent(p.slug)}`, locale),
      datePublished: p.publishedAt || p.updatedAt,
      dateModified: p.updatedAt,
      image: p.coverImageUrl?.startsWith("http")
        ? p.coverImageUrl
        : canonicalUrl(p.coverImageUrl || DEFAULT_OG_IMAGE),
      author: {
        "@type": "Person",
        name: p.author,
      },
    })),
  };
}

/**
 * Schema.org BlogPosting / Article JSON-LD
 */
export function generateArticleJsonLd(post: BlogPost, locale: string = "en") {
  const isAr = locale === "ar";
  const title = isAr ? post.titleAr || post.titleEn : post.titleEn;
  const description =
    post.metaDescription ||
    (isAr ? post.excerptAr || post.excerptEn : post.excerptEn);
  const articleUrl = localizedUrl(`/blog/${encodeURIComponent(post.slug)}`, locale);
  const imageUrl = post.coverImageUrl?.startsWith("http")
    ? post.coverImageUrl
    : canonicalUrl(post.coverImageUrl || DEFAULT_OG_IMAGE);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${articleUrl}#article`,
    headline: title,
    description: description,
    url: articleUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    datePublished: post.publishedAt || post.updatedAt,
    dateModified: post.updatedAt,
    image: imageUrl,
    keywords: post.tags?.join(", ") || post.category,
    articleSection: post.category,
    inLanguage: isAr ? "ar" : "en",
    author: {
      "@type": "Person",
      name: post.author || "Revix Editorial Team",
      url: post.authorLinkedinUrl || undefined,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: canonicalUrl(DEFAULT_OG_IMAGE),
      },
    },
  };
}

/**
 * Breadcrumbs JSON-LD
 */
export function generateBreadcrumbsJsonLd(
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * Complete Schema.org JSON-LD graph for the homepage covering WebSite,
 * Organization / AutoRental (with sameAs + ContactPoint), Service, and FAQPage.
 */
export function buildHomepageJsonLd(locale: string = "en") {
  const isAr = locale === "ar";
  const siteUrl = canonicalUrl();
  const phone = `${CONTACT_CONFIG.phone.countryCode}${CONTACT_CONFIG.phone.raw.replace(/^0+/, "")}`;
  const sameAs = CONTACT_CONFIG.socialLinks.map((s) => s.href);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: "Revix Mobility",
        url: siteUrl,
        inLanguage: isAr ? "ar" : "en",
        publisher: { "@id": `${siteUrl}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${localizedUrl("/booking/results", locale)}?pickup={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": ["Organization", "AutoRental"],
        "@id": `${siteUrl}/#organization`,
        name: "Revix Mobility",
        alternateName: "Revix Car Rental",
        url: siteUrl,
        logo: {
          "@type": "ImageObject",
          url: canonicalUrl(DEFAULT_OG_IMAGE),
        },
        email: CONTACT_CONFIG.email,
        telephone: phone,
        address: {
          "@type": "PostalAddress",
          addressCountry: "KW",
          addressLocality: "Kuwait City",
        },
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: phone,
            email: CONTACT_CONFIG.email,
            contactType: "customer service",
            availableLanguage: ["English", "Arabic"],
          },
        ],
        sameAs,
      },
      {
        "@type": "Service",
        "@id": `${siteUrl}/#rental-service`,
        name: isAr
          ? "تأجير السيارات والاستلام من المطارات أونلاين"
          : "Online Car Rental & Airport Pickup",
        serviceType: "Car Rental Marketplace",
        provider: { "@id": `${siteUrl}/#organization` },
        areaServed: [
          "Egypt",
          "Kuwait",
          "United Arab Emirates",
          "Saudi Arabia",
          "Qatar",
          "Oman",
          "Jordan",
          "Morocco",
        ],
        url: localizedUrl("/booking/results", locale),
      },
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}/#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: isAr
              ? "كيف أحجز سيارة عبر منصة ريفيكس؟"
              : "How do I book a rental car on Revix Mobility?",
            acceptedAnswer: {
              "@type": "Answer",
              text: isAr
                ? "اختر موقع الاستلام أو المطار وتواريخ الرحلة، ثم قارن السيارات المتاحة والأسعار الشفافة وأكمل الحجز أونلاين فوراً."
                : "Select your pickup airport or city and rental dates, compare available vehicles and transparent pricing, and complete your reservation online.",
            },
          },
          {
            "@type": "Question",
            name: isAr
              ? "هل تتوفر خدمة الاستلام من المطارات؟"
              : "Is airport pickup available across supported countries?",
            acceptedAnswer: {
              "@type": "Answer",
              text: isAr
                ? "نعم، توفر ريفيكس الاستلام من المطارات الدولية الرئيسية في مصر والكويت وعُمان والإمارات والسعودية وقطر والأردن والمغرب."
                : "Yes, Revix Mobility supports airport pickup at major international airports across Egypt, Kuwait, Oman, UAE, Saudi Arabia, Qatar, Jordan, and Morocco.",
            },
          },
          {
            "@type": "Question",
            name: isAr
              ? "كيف يمكن لشركات التأجير الانضمام إلى شبكة ريفيكس؟"
              : "How can car rental companies join the Revix Mobility network?",
            acceptedAnswer: {
              "@type": "Answer",
              text: isAr
                ? "يمكن لشركات التأجير التقديم عبر صفحة الشراكة ليتم تفعيل حسابها وإدارة فروعها وأسطولها عبر لوحة الشريك."
                : "Rental companies can apply via the Partner page to get onboarded and manage their branches, pricing tiers, and fleet from the partner portal.",
            },
          },
        ],
      },
    ],
  };
}
