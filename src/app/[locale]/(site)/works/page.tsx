import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PageLoading } from "@/components/PageLoading";
import { WorkFigure } from "@/components/WorkFigure";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getLiveOfferingFacts } from "@/lib/admin/offering";
import { getLiveWorksContent } from "@/lib/admin/page-content";
import { listVisibleWorks, presentWork } from "@/lib/admin/works";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  const worksData = await getLiveWorksContent();
  return pageMetadata({
    locale,
    pathname: "/works",
    title: locale === "en" ? worksData.titleEn : worksData.titleZh,
    description: locale === "en" ? worksData.ledeEn : worksData.ledeZh,
  });
}

export default function WorksPage({ params }: Props) {
  return (
    <Suspense fallback={<PageLoading />}>
      <WorksContent params={params} />
    </Suspense>
  );
}

async function WorksContent({ params }: Props) {
  await connection();
  const { locale: raw } = await params;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  setRequestLocale(locale);
  const isEn = locale === "en";

  const rows = await listVisibleWorks();
  const items = rows.map((row) => presentWork(row, locale));
  const facts = await getLiveOfferingFacts();
  const worksData = await getLiveWorksContent();
  const title = isEn ? worksData.titleEn : worksData.titleZh;
  const lede = isEn ? worksData.ledeEn : worksData.ledeZh;

  return (
    <section className="section-pad">
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: title, pathname: "/works" },
        ])}
      />
      <div className="measure-wide">
        <p className="eyebrow">Works</p>
        <h1 className="page-title mt-3">{title}</h1>
        <p className="lede">{lede}</p>
      </div>

      {items.length === 0 ? (
        <div className="mx-auto mt-12 grid max-w-6xl gap-12 md:grid-cols-2">
          <WorkFigure
            title={locale === "en" ? "Chestnut" : "栗子"}
            caption={
              locale === "en"
                ? `Short-hair cat on ${facts.haloCm.shortHair} cm brass halo`
                : `短毛貓 · ${facts.haloCm.shortHair} cm 銅金光環`
            }
            imageUrl="/images/works-chestnut.jpg"
          />
          <WorkFigure
            title={locale === "en" ? "Yat Yat" : "壹壹"}
            caption={
              locale === "en"
                ? `Long-hair cat on ${facts.haloCm.longHair} cm brass halo`
                : `長毛貓 · ${facts.haloCm.longHair} cm 銅金光環`
            }
            imageUrl="/images/works-yiyi.jpg"
          />
        </div>
      ) : (
        <div className="mx-auto mt-12 grid max-w-6xl gap-12 md:grid-cols-2">
          {items.map((item) => (
            <WorkFigure
              key={item.id}
              workId={item.id}
              title={item.title}
              caption={item.caption}
              imageUrl={item.imageUrl}
            />
          ))}
        </div>
      )}

      <div className="mt-16 flex justify-center">
        <Link
          href="/commission"
          className="btn-primary"
          data-umami-event="cta-commission"
          data-umami-event-placement="works"
        >
          {isEn ? "Book a commission" : "預約訂製"}
        </Link>
      </div>
    </section>
  );
}
