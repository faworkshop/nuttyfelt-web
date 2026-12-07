import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PageLoading } from "@/components/PageLoading";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getLiveHaloContent } from "@/lib/admin/page-content";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  const { data } = await getLiveHaloContent();
  const title = locale === "en" ? data.titleEn : data.titleZh;
  const description = locale === "en" ? data.ledeEn : data.ledeZh;

  return pageMetadata({
    locale,
    pathname: "/halo",
    title,
    description,
  });
}

export default function HaloPage({ params }: Props) {
  return (
    <Suspense fallback={<PageLoading />}>
      <HaloContent params={params} />
    </Suspense>
  );
}

async function HaloContent({ params }: Props) {
  await connection();
  const { locale: raw } = await params;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations("halo");
  const isEn = locale === "en";

  const { data, bannerUrl, displayUrl } = await getLiveHaloContent();
  const title = isEn ? data.titleEn : data.titleZh;
  const lede = isEn ? data.ledeEn : data.ledeZh;
  const body1 = isEn ? data.body1En : data.body1Zh;
  const body2 = isEn ? data.body2En : data.body2Zh;
  const body3 = isEn ? data.body3En : data.body3Zh;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: title, pathname: "/halo" },
        ])}
      />
      <section className="relative min-h-[500px] md:min-h-[580px] overflow-hidden flex items-end">
        <div className="absolute inset-0">
          <div className="h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={bannerUrl}
              alt="Halo brass plate"
              className="h-full w-full object-cover object-center"
            />
          </div>
          <div className="absolute inset-0 banner-fade" />
        </div>
        <div className="relative z-10 flex w-full max-w-6xl mx-auto px-6 pb-14 pt-28 md:px-12 lg:px-16">
          <div className="max-w-xl">
            <p className="eyebrow">The halo</p>
            <h1 className="page-title mt-3">{title}</h1>
            <p className="lede">{lede}</p>
          </div>
        </div>
      </section>
      <section className="section-pad">
        <div className="measure space-y-6 text-base leading-relaxed text-ink-muted md:text-lg">
          <p className="whitespace-pre-line">{body1}</p>
          <p className="whitespace-pre-line">{body2}</p>
          {body3 ? <p className="whitespace-pre-line">{body3}</p> : null}
          <div className="pt-2">
            <Link
              href="/commission"
              className="btn-primary"
              data-umami-event="cta-commission"
              data-umami-event-placement="halo"
            >
              {t("cta")}
            </Link>
          </div>
        </div>
        <div className="mx-auto mt-16 max-w-xl overflow-hidden rounded-[20px] shadow-sm aspect-[4/5] photo-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={displayUrl}
            alt="Chestnut and Yat Yat on easels"
            className="h-full w-full object-cover"
          />
        </div>
      </section>
    </>
  );
}
