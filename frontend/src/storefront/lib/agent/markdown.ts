import { canonicalUrl } from "@storefront/lib/seo";
import { CONTACT_CONFIG } from "@storefront/lib/constants/contactConfig";

const SUPPORTED_MARKETS = [
  "Egypt (CAI, HRG, SSH, HBE, LXR)",
  "Kuwait (KWI)",
  "Oman (MCT, SLL)",
  "United Arab Emirates (DXB, AUH, SHJ)",
  "Saudi Arabia (RUH, JED, DMM)",
  "Qatar (DOH)",
  "Jordan (AMM)",
  "Morocco (CMN, RAK)",
];

export function buildAgentMarkdown(pathname: string): string {
  const cleanPath = pathname.replace(/\/+$/, "") || "/";
  const isAr = cleanPath === "/ar" || cleanPath.startsWith("/ar/");
  const normalizedPath = cleanPath.replace(/^\/ar(?=\/|$)/, "") || "/";
  const siteUrl = canonicalUrl();
  const phone = `${CONTACT_CONFIG.phone.countryCode}${CONTACT_CONFIG.phone.raw.replace(/^0+/, "")}`;

  const commonFooter = [
    "---",
    "## Contact & Machine-Readable Endpoints",
    `- Email: [${CONTACT_CONFIG.email}](mailto:${CONTACT_CONFIG.email})`,
    `- Phone: [${phone}](tel:${phone})`,
    `- Website: ${siteUrl}`,
    `- llms.txt: ${canonicalUrl("/llms.txt")}`,
    `- MCP Server Card: ${canonicalUrl("/.well-known/mcp/server-card.json")}`,
    `- Sitemap: ${canonicalUrl("/sitemap.xml")}`,
  ];

  if (normalizedPath === "/partner") {
    return [
      "# Revix Mobility — Car Rental Fleet Partnerships",
      "",
      "List your rental fleet on the Revix Mobility distribution network across the Middle East and North Africa.",
      "",
      "## Partner Benefits",
      "- Automated fleet & branch management portal (`/company`)",
      "- Support for Standard (3-tier), Granular (5-tier), and Custom day-range pricing models",
      "- Bulk Excel fleet import & export",
      "- Direct airport & city booking demand",
      "",
      `Apply online: ${siteUrl}${isAr ? "/ar" : ""}/partner`,
      "",
      ...commonFooter,
      "",
    ].join("\n");
  }

  if (normalizedPath === "/faq") {
    return [
      "# Revix Mobility — Frequently Asked Questions",
      "",
      "## How do I book a rental car?",
      "Select your pickup airport or city, choose pickup and dropoff dates, compare available vehicles and daily rates, and confirm your booking online.",
      "",
      "## Is airport pickup available?",
      `Yes. Supported markets include: ${SUPPORTED_MARKETS.join(", ")}.`,
      "",
      "## How can I manage my booking?",
      `Visit ${siteUrl}/manage-booking with your booking reference and email.`,
      "",
      ...commonFooter,
      "",
    ].join("\n");
  }

  if (normalizedPath === "/contact") {
    return [
      "# Revix Mobility — Contact Support",
      "",
      `- Email: ${CONTACT_CONFIG.email}`,
      `- Telephone: ${phone}`,
      `- WhatsApp: ${CONTACT_CONFIG.whatsapp.link}`,
      `- Headquarters: ${CONTACT_CONFIG.address.text.en}`,
      `- Support Hours: ${CONTACT_CONFIG.workingHours.text.en}`,
      "",
      ...commonFooter,
      "",
    ].join("\n");
  }

  // Default / Homepage Markdown representation
  return [
    "# Revix Mobility — Online Car Rental Marketplace",
    "",
    isAr
      ? "منصة ريفيكس لتأجير السيارات أونلاين عبر شبكة شركات تأجير معتمدة في مصر والكويت وعُمان والإمارات والسعودية وقطر والأردن والمغرب."
      : "Premium car rental marketplace connecting travelers with vetted regional rental companies across the Middle East and North Africa.",
    "",
    "## Supported Markets & Airport Stations",
    ...SUPPORTED_MARKETS.map((m) => `- ${m}`),
    "",
    "## Core Actions & URLs",
    `- [Search Rental Cars](${siteUrl}/booking/results?pickup=CAI): Query live vehicle availability by airport code and dates.`,
    `- [Manage Booking](${siteUrl}/manage-booking): View or manage an existing reservation.`,
    `- [Partner With Us](${siteUrl}/partner): Onboard a car rental company fleet.`,
    `- [FAQ](${siteUrl}/faq): Rental terms, insurance, and deposit policies.`,
    `- [Blog](${siteUrl}/blog): Travel guides and regional car rental tips.`,
    `- [Contact Us](${siteUrl}/contact): Customer support and partner inquiries.`,
    "",
    ...commonFooter,
    "",
  ].join("\n");
}
