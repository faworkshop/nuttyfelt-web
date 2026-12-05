import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PageLoading } from "@/components/PageLoading";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getLiveAboutContent } from "@/lib/admin/page-content";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, organizationJsonLd } from "@/lib/structured-data";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  const { data } = await getLiveAboutContent();
  const title = locale === "en" ? data.titleEn : data.titleZh;
  const description = locale === "en" ? data.ledeEn : data.ledeZh;

  return pageMetadata({
    locale,
    pathname: "/about",
    title,
    description,
  });
}

export default function AboutPage({ params }: Props) {
  return (
    <Suspense fallback={<PageLoading />}>
      <AboutContent params={params} />
    </Suspense>
  );
}

async function AboutContent({ params }: Props) {
  await connection();
  const { locale: raw } = await params;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  setRequestLocale(locale);
  const th = await getTranslations("home");
  const isEn = locale === "en";

  const { data, imageUrl } = await getLiveAboutContent();
  const title = isEn ? data.titleEn : data.titleZh;
  const lede = isEn ? data.ledeEn : data.ledeZh;
  const body = isEn ? data.bodyEn : data.bodyZh;

  return (
    <section className="section-pad">
      <JsonLd data={organizationJsonLd()} />
      <JsonLd
        data={breadcrumbJsonLd(locale, [{ name: title, pathname: "/about" }])}
      />
      <div className="measure-wide grid items-center gap-10 md:grid-cols-2 md:gap-16">
        <div className="photo-frame order-2 aspect-[4/5] overflow-hidden rounded-md shadow-sm md:order-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt="nuttyfelt studio craft"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="order-1 md:order-2">
          <p className="eyebrow">About</p>
          <h1 className="page-title mt-3">{title}</h1>
          <p className="lede">{lede}</p>
          <p className="mt-6 leading-relaxed text-ink-muted whitespace-pre-line">{body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/commission"
              className="btn-primary"
              data-umami-event="cta-commission"
              data-umami-event-placement="about"
            >
              {th("ctaPrimary")}
            </Link>
            <Link href="/works" className="btn-secondary">
              {th("ctaSecondary")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
