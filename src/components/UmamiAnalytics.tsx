import Script from "next/script";

const WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim();
const SRC =
  process.env.NEXT_PUBLIC_UMAMI_SRC?.trim() || "https://cloud.umami.is/script.js";

/**
 * Pageviews only on the public site layout (not admin / sign-in).
 * No custom events from forms — Umami never receives field values.
 */
export function UmamiAnalytics() {
  if (!WEBSITE_ID) return null;

  return (
    <Script
      src={SRC}
      strategy="afterInteractive"
      data-website-id={WEBSITE_ID}
      data-domains="nuttyfelt.com,www.nuttyfelt.com"
      data-exclude-search="true"
      data-exclude-hash="true"
      data-do-not-track="true"
    />
  );
}
