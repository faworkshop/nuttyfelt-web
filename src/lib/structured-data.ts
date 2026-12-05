import type { AppLocale, AppPathname } from "@/i18n/routing";
import { createFaqs, type FaqLocale } from "./faq-content";
import { OFFERING_FACTS, type OfferingFacts } from "./offering";
import {
  SITE_EMAIL,
  SITE_LOGO_PATH,
  SITE_NAME,
  SITE_URL,
  SOCIAL,
  absoluteUrl,
  localizedUrl,
} from "./site";

export function organizationJsonLd() {
  const logoUrl = absoluteUrl(SITE_LOGO_PATH);
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    email: SITE_EMAIL,
    logo: {
      "@type": "ImageObject",
      url: logoUrl,
    },
    image: logoUrl,
    description:
      "Hong Kong studio making handmade realistic needle-felted cat half-bust portraits on a brass/gold halo.",
    areaServed: "HK",
    sameAs: [SOCIAL.instagram, SOCIAL.threads],
    contactPoint: {
      "@type": "ContactPoint",
      email: SITE_EMAIL,
      contactType: "customer support",
      areaServed: "HK",
      availableLanguage: ["zh-Hant", "en"],
    },
  };
}

export function commissionOfferJsonLd(
  locale: AppLocale,
  facts: OfferingFacts = OFFERING_FACTS,
) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name:
      locale === "en"
        ? "Custom needle-felted cat portrait"
        : "訂製羊毛氈貓肖像",
    description:
      locale === "en"
        ? "Handmade realistic needle-felted cat half-bust on a brass/gold halo with easel stand. Each portrait takes about a month to make."
        : "手工擬真羊毛氈貓半身肖像，固定於銅金光環與畫架。每件作品製作需時約一個月。",
    provider: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    areaServed: "HK",
    offers: [
      {
        "@type": "Offer",
        name: locale === "en" ? "Regular commission" : "常規訂製",
        price: facts.regularPrice,
        priceCurrency: facts.currency,
        availability: "https://schema.org/LimitedAvailability",
        url: localizedUrl(locale, "/commission"),
      },
      {
        "@type": "Offer",
        name:
          locale === "en"
            ? `Early-bird (first ${facts.earlyBirdLimit})`
            : `早鳥（首 ${facts.earlyBirdLimit} 位）`,
        price: facts.earlyBirdPrice,
        priceCurrency: facts.currency,
        availability: "https://schema.org/LimitedAvailability",
        url: localizedUrl(locale, "/commission"),
      },
    ],
  };
}

export function faqPageJsonLd(
  locale: AppLocale,
  factsOrItems: OfferingFacts | { q: string; a: string }[] = OFFERING_FACTS,
) {
  const items = Array.isArray(factsOrItems)
    ? factsOrItems
    : createFaqs(factsOrItems)[(locale === "en" ? "en" : "zh-Hant") as FaqLocale];

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

export function breadcrumbJsonLd(
  locale: AppLocale,
  crumbs: { name: string; pathname: AppPathname }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: SITE_NAME,
        item: localizedUrl(locale, "/"),
      },
      ...crumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 2,
        name: crumb.name,
        item: localizedUrl(locale, crumb.pathname),
      })),
    ],
  };
}
