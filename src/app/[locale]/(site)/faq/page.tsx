import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PageLoading } from "@/components/PageLoading";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getLiveOfferingFacts } from "@/lib/admin/offering";
import { getLiveCustomFaqs } from "@/lib/admin/page-content";
import { createMergedFaqs } from "@/lib/faq-content";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/structured-data";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  const t = await getTranslations({ locale, namespace: "faq" });
  return pageMetadata({
    locale,
    pathname: "/faq",
    title: t("title"),
    description: t("lede"),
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
  const t = await getTranslations("faq");
  const th = await getTranslations("home");
  const facts = await getLiveOfferingFacts();
  const customItems = await getLiveCustomFaqs();
  const merged = createMergedFaqs(facts, customItems);
  const items = merged[locale];

  return (
    <section className="section-pad">
      <JsonLd data={faqPageJsonLd(locale, items)} />
      <JsonLd
        data={breadcrumbJsonLd(locale, [{ name: t("title"), pathname: "/faq" }])}
      />
      <div className="measure">
        <p className="eyebrow">FAQ</p>
        <h1 className="page-title mt-3">{t("title")}</h1>
        <p className="lede">{t("lede")}</p>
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
