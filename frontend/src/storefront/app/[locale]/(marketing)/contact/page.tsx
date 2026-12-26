import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "@storefront/i18n/routing";
import ContactHero from "./_components/ContactHero";
import ContactInfoCards from "./_components/ContactInfoCards";
import ContactForm from "./_components/ContactForm";

interface ContactPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: ContactPageProps): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";

  return {
    title: isAr
      ? "تواصل معنا | درايف - شبكة تأجير السيارات والأساطيل"
      : "Contact Us | Dryyve / Revix Mobility",
    description: isAr
      ? "تواصل مع فريق درايف لخدمة العملاء وحجوزات السيارات والشراكات. البريد الرسمي: info@revixmobility.com، الهاتف المباشر، والدعم عبر واتساب."
      : "Get in touch with the Dryyve & Revix Mobility team. Official info email: info@revixmobility.com, customer support hotline, and WhatsApp.",
    alternates: {
      canonical: `/${locale}/contact`,
      languages: {
        ar: "/ar/contact",
        en: "/en/contact",
      },
    },
    openGraph: {
      title: isAr
        ? "تواصل معنا | درايف للتنقل"
        : "Contact Us | Dryyve Mobility",
      description: isAr
        ? "نسعد باستقبال استفساراتكم ومساعدتكم على مدار الساعة. بريد المعلومات: info@revixmobility.com"
        : "We are available 24/7 to answer your inquiries. Info email: info@revixmobility.com",
    },
  };
}

export default async function ContactPage({ params }: ContactPageProps) {
  const { locale } = await params;
  const resolvedLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(resolvedLocale);

  return (
    <div className="flex flex-col min-h-full bg-slate-50/40">
      {/* Hero Header */}
      <ContactHero />

      {/* Main Content: Info Channels (Left) & Contact Form (Right) */}
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8 xl:px-12 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Direct Contact Channels & Details */}
          <div className="lg:col-span-5 order-2 lg:order-1">
            <ContactInfoCards />
          </div>

          {/* Direct Message Form with Country Code Dropdown */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
