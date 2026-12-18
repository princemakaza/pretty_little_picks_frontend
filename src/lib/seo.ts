import type { SiteSettings } from "./settings-schema";
import { SITE_BRAND_LINE, SITE_DESCRIPTION, SITE_NAME, siteUrl, toWaNumber } from "./site";

/**
 * The founder's first name, or "" when none is set. She is a minor: only a
 * first name ever goes into search results (see src/data/settings.ts).
 */
export function founderFirstName(s: SiteSettings): string {
  return s.founderName.trim().split(/\s+/)[0] ?? "";
}

/** A photo path or full URL, as an absolute URL */
export function absoluteUrl(url: string): string {
  return /^https?:\/\//.test(url) ? url : siteUrl(url);
}

/** Tells search engines who the shop is: shown in Google's business panel and results */
export function organizationJsonLd(s: SiteSettings) {
  const founder = founderFirstName(s);
  const socials = [s.tiktokUrl, s.instagramUrl, s.facebookUrl].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    "@id": siteUrl("/#organization"),
    name: SITE_NAME,
    url: siteUrl("/"),
    logo: siteUrl("/brand/logo.png"),
    image: siteUrl("/og.png"),
    description: SITE_DESCRIPTION,
    slogan: SITE_BRAND_LINE,
    areaServed: { "@type": "Country", name: "South Africa" },
    currenciesAccepted: "ZAR",
    ...(founder ? { founder: { "@type": "Person", name: founder } } : {}),
    ...(socials.length ? { sameAs: socials } : {}),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: `+${toWaNumber(s.whatsappNumber)}`,
      areaServed: "ZA",
      availableLanguage: ["en"],
      ...(s.contactEmail ? { email: s.contactEmail } : {}),
    },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": siteUrl("/#website"),
    name: SITE_NAME,
    url: siteUrl("/"),
    inLanguage: "en-ZA",
    publisher: { "@id": siteUrl("/#organization") },
  };
}

/** For a <script type="application/ld+json">: "<" is escaped so the data can't end the script early */
export function jsonLdHtml(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
