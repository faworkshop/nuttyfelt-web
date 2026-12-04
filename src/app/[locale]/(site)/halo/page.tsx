import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PageLoading } from "@/components/PageLoading";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  const t = await getTranslations({ locale, namespace: "halo" });
  return pageMetadata({
    locale,
    pathname: "/halo",
    title: t("title"),
    description: t("lede"),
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
  const { locale: raw } = await params;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations("halo");

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t("title"), pathname: "/halo" },
        ])}
      />
      <section className="relative min-h-[500px] md:min-h-[580px] overflow-hidden flex items-end">
        <div className="absolute inset-0">
          <div className="photo-frame h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/halo-banner.jpg"
              alt="Halo brass plate"
              className="h-full w-full object-cover object-center"
            />
          </div>
          <div className="absolute inset-0 banner-fade" />
        </div>
        <div className="relative z-10 flex w-full max-w-6xl mx-auto px-5 pb-14 pt-28 md:px-10 lg:px-16">
          <div className="max-w-xl">
            <p className="eyebrow">The halo</p>
            <h1 className="page-title mt-3">{t("title")}</h1>
            <p className="lede">{t("lede")}</p>
          </div>
        </div>
      </section>
      <section className="section-pad">
        <div className="measure space-y-6 text-base leading-relaxed text-ink-muted md:text-lg">
          <p>{t("body1")}</p>
          <p>{t("body2")}</p>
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
        <div className="mx-auto mt-16 max-w-xl overflow-hidden rounded-md shadow-sm aspect-[4/5] photo-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/halo-chestnut-and-yiyi.jpg"
            alt="Chestnut and Yat Yat on easels"
            className="h-full w-full object-cover"
          />
        </div>
      </section>
    </>
  );
}
