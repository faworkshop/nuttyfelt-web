import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PageLoading } from "@/components/PageLoading";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getLiveOfferingFacts } from "@/lib/admin/offering";
import { getLiveFaqPageData } from "@/lib/admin/page-content";
import { createFaqs } from "@/lib/faq-content";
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

  const coreFaqs = createFaqs(facts)[locale];
  const customItems = faqData.items
    .filter((it) => it.visible && !it.id.startsWith("core-"))
    .map((it) => ({
      q: isEn ? it.qEn : it.qZh,
      a: isEn ? it.aEn : it.aZh,
    }));

  const items = [...coreFaqs, ...customItems];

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
          {items.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="cursor-pointer font-display text-lg text-ink marker:content-none">
                {item.q}
              </summary>
              <p className="mt-3 leading-relaxed text-ink-muted">{item.a}</p>
            </details>
          ))}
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
