import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PageLoading } from "@/components/PageLoading";
import { WorkFigure } from "@/components/WorkFigure";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getHomeHeroImageUrl } from "@/lib/admin/home-hero";
import { getLiveOfferingFacts } from "@/lib/admin/offering";
import { getLiveHomeContent } from "@/lib/admin/page-content";
import { listHomeFeaturedWorks, presentWork } from "@/lib/admin/works";
import { pageMetadata } from "@/lib/seo";
import {
  commissionOfferJsonLd,
  organizationJsonLd,
} from "@/lib/structured-data";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  const homeData = await getLiveHomeContent();
  return pageMetadata({
    locale,
    pathname: "/",
    title: locale === "en" ? homeData.headlineEn : homeData.headlineZh,
    description: locale === "en" ? homeData.ledeEn : homeData.ledeZh,
  });
}

export default function HomePage({ params }: Props) {
  return (
    <Suspense fallback={<PageLoading />}>
      <HomeContent params={params} />
    </Suspense>
  );
}

async function HomeContent({ params }: Props) {
  await connection();
  const { locale: raw } = await params;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const isEn = locale === "en";

  const featured = (await listHomeFeaturedWorks(3)).map((row) =>
    presentWork(row, locale),
  );
  const facts = await getLiveOfferingFacts();
  const homeData = await getLiveHomeContent();

  const heroImage =
    (await getHomeHeroImageUrl()) ??
    featured.find((item) => item.imageUrl)?.imageUrl ??
    "/images/home-hero.jpg";

  const makingTime = isEn
    ? facts.makingTime.en.toLowerCase()
    : facts.makingTime["zh-Hant"];
  const capacityTemplate = isEn
    ? homeData.capacityQuoteEn
    : homeData.capacityQuoteZh;
  const capacityQuote = capacityTemplate.replace("{makingTime}", makingTime);

  const steps = [
    isEn ? homeData.how1En : homeData.how1Zh,
    isEn ? homeData.how2En : homeData.how2Zh,
    isEn ? homeData.how3En : homeData.how3Zh,
  ];

  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <JsonLd data={commissionOfferJsonLd(locale, facts)} />
      <section className="relative min-h-[580px] md:min-h-[720px] overflow-hidden flex items-center">
        <div className="absolute inset-0">
          <div className="photo-frame h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroImage}
              alt="nuttyfelt hero"
              className="h-full w-full object-cover object-right md:object-center"
            />
          </div>
          <div className="absolute inset-0 banner-fade" />
        </div>
        <div className="relative z-10 flex w-full max-w-6xl mx-auto px-5 py-20 md:px-10 lg:px-16">
          <div className="max-w-xl">
            <Image
              src="/images/hero-mark.png"
              alt="nuttyfelt"
              width={400}
              height={102}
              className="h-12 w-auto md:h-14"
              priority
            />
            <h1 className="page-title mt-6 text-2xl md:text-3xl lg:text-[2.25rem]">
              {isEn ? homeData.headlineEn : homeData.headlineZh}
            </h1>
            <p className="lede mt-4 max-w-lg">
              {isEn ? homeData.ledeEn : homeData.ledeZh}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/commission"
                className="btn-primary"
                data-umami-event="cta-commission"
                data-umami-event-placement="home-hero"
              >
                {isEn ? homeData.ctaPrimaryEn : homeData.ctaPrimaryZh}
              </Link>
              <Link href="/works" className="btn-secondary">
                {isEn ? homeData.ctaSecondaryEn : homeData.ctaSecondaryZh}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad border-t border-line/60">
        <div className="measure-wide grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <p className="eyebrow">The halo</p>
            <h2 className="section-title mt-3">{t("haloTitle")}</h2>
            <div className="lede mt-4 space-y-4 whitespace-pre-line text-base leading-relaxed text-ink-muted md:text-lg">
              {t("haloBody")}
            </div>
            <Link
              href="/halo"
              className="mt-6 inline-flex font-ui text-sm text-brass-deep underline-offset-4 hover:underline"
            >
              {t("haloLink")}
            </Link>
          </div>
          <div className="photo-frame aspect-[4/5] rounded-md overflow-hidden shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/halo-chestnut-and-yiyi.jpg"
              alt="Chestnut and Yiyi on easels"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="section-pad border-t border-line/60">
        <div className="measure-wide">
          <p className="eyebrow">Works</p>
          <h2 className="section-title mt-3">{t("worksTitle")}</h2>
          <p className="lede">{t("worksBody")}</p>
          <div className="mx-auto mt-12 grid max-w-6xl gap-12 md:grid-cols-2">
            {featured.length > 0
              ? featured.map((item) => (
                  <WorkFigure
                    key={item.id}
                    workId={item.id}
                    title={item.title}
                    caption={item.caption}
                    imageUrl={item.imageUrl}
                  />
                ))
              : [
                  {
                    title: t("workA"),
                    caption:
                      locale === "en"
                        ? `Short-hair on ${facts.haloCm.shortHair} cm brass halo`
                        : `短毛貓 · ${facts.haloCm.shortHair} cm 銅金光環`,
                    imageUrl: "/images/works-chestnut.jpg",
                  },
                  {
                    title: t("workB"),
                    caption:
                      locale === "en"
                        ? `Long-hair on ${facts.haloCm.longHair} cm brass halo`
                        : `長毛貓 · ${facts.haloCm.longHair} cm 銅金光環`,
                    imageUrl: "/images/works-yiyi.jpg",
                  },
                ].map((item) => (
                  <WorkFigure
                    key={item.title}
                    title={item.title}
                    caption={item.caption}
                    imageUrl={item.imageUrl}
                  />
                ))}
          </div>
          <Link
            href="/works"
            className="mt-10 inline-flex font-ui text-sm text-brass-deep underline-offset-4 hover:underline"
          >
            {t("worksLink")}
          </Link>
        </div>
      </section>

      <section className="section-pad">
        <div className="measure">
          <p className="eyebrow">Process</p>
          <h2 className="section-title mt-3">
            {isEn ? homeData.howTitleEn : homeData.howTitleZh}
          </h2>
          <p className="lede">
            {isEn ? homeData.howBodyEn : homeData.howBodyZh}
          </p>
          <ol className="mt-10 space-y-6 border-t border-line pt-8 font-ui">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-4 text-base">
                <span className="text-brass-deep">0{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <Link
            href="/process"
            className="mt-8 inline-flex font-ui text-sm text-brass-deep underline-offset-4 hover:underline"
          >
            {isEn ? homeData.howLinkEn : homeData.howLinkZh}
          </Link>
        </div>
      </section>

      <section className="section-pad border-t border-line/60 bg-mist/30">
        <div className="measure text-center">
          <p className="quote-title">{capacityQuote}</p>
          <Link
            href="/commission"
            className="btn-primary mt-8"
            data-umami-event="cta-commission"
            data-umami-event-placement="home-capacity"
          >
            {isEn ? homeData.capacityCtaEn : homeData.capacityCtaZh}
          </Link>
        </div>
      </section>
    </>
  );
}
