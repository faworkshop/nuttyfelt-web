import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PageLoading } from "@/components/PageLoading";
import { PhotoGuideFaqItem } from "@/components/PhotoGuideFaqItem";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getLiveOfferingFacts } from "@/lib/admin/offering";
import { getLiveFaqPageData } from "@/lib/admin/page-content";
import { resolveOfferingTokens } from "@/lib/offering-tokens";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/structured-data";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  const faqData = await getLiveFaqPageData();
  const title = locale === "en" ? faqData.titleEn : faqData.titleZh;
  const description = locale === "en" ? faqData.ledeEn : faqData.ledeZh;

  return pageMetadata({
    locale,
    pathname: "/faq",
    title,
    description,
  });
}

export default function FaqPage({ params }: Props) {
  return (
    <Suspense fallback={<PageLoading />}>
      <FaqContent params={params} />
    </Suspense>
  );
}

async function FaqContent({ params }: Props) {
  await connection();
  const { locale: raw } = await params;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  setRequestLocale(locale);
  const th = await getTranslations("home");
  const isEn = locale === "en";

  const facts = await getLiveOfferingFacts();
  const faqData = await getLiveFaqPageData();
  const title = isEn ? faqData.titleEn : faqData.titleZh;
  const lede = isEn ? faqData.ledeEn : faqData.ledeZh;

  const items = faqData.items
    .filter((it) => it.visible)
    .map((it) => ({
      q: resolveOfferingTokens(isEn ? it.qEn : it.qZh, facts, locale),
      a: resolveOfferingTokens(isEn ? it.aEn : it.aZh, facts, locale),
    }));

  return (
    <section className="section-pad">
      <JsonLd data={faqPageJsonLd(locale, items)} />
      <JsonLd
        data={breadcrumbJsonLd(locale, [{ name: title, pathname: "/faq" }])}
      />
      <div className="measure">
        <p className="eyebrow">FAQ</p>
        <h1 className="page-title mt-3">{title}</h1>
        <p className="lede">{lede}</p>
        <div className="mt-10 divide-y divide-line">
          {items.map((item) => {
            const isPhotoGuide =
              item.q.includes("相片要怎樣拍") ||
              item.q.includes("photograph my cat") ||
              item.q.includes("照片要怎樣拍");

            return (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-display text-lg text-ink marker:content-none">
                  <span>{item.q}</span>
                  <span className="shrink-0 text-ink-muted transition-transform duration-200 group-open:rotate-180">
                    ▾
                  </span>
                </summary>
                {isPhotoGuide ? (
                  <div className="mt-4">
                    <PhotoGuideFaqItem isEn={isEn} />
                  </div>
                ) : (
                  <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-muted">
                    {item.a}
                  </p>
                )}
              </details>
            );
          })}
        </div>
        <div className="mt-12 flex flex-wrap items-center gap-4">
          <Link
            href="/commission"
            className="btn-primary"
            data-umami-event="cta-commission"
            data-umami-event-placement="faq"
          >
            {th("ctaPrimary")}
          </Link>
          <Link
            href="/process"
            className="btn-secondary"
          >
            {th("howLink")}
          </Link>
        </div>
      </div>
    </section>
  );
}
