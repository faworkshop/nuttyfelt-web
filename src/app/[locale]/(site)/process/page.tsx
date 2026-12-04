import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PageLoading } from "@/components/PageLoading";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import {
  breadcrumbJsonLd,
  commissionOfferJsonLd,
} from "@/lib/structured-data";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  const t = await getTranslations({ locale, namespace: "process" });
  return pageMetadata({
    locale,
    pathname: "/process",
    title: t("title"),
    description: t("lede"),
  });
}

export default function ProcessPage({ params }: Props) {
  return (
    <Suspense fallback={<PageLoading />}>
      <ProcessContent params={params} />
    </Suspense>
  );
}

async function ProcessContent({ params }: Props) {
  const { locale: raw } = await params;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations("process");
  const th = await getTranslations("home");
  const isEn = locale === "en";

  return (
    <section className="section-pad">
      <JsonLd data={commissionOfferJsonLd(locale)} />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t("title"), pathname: "/process" },
        ])}
      />
      <div className="measure">
        <p className="eyebrow">Process</p>
        <h1 className="page-title mt-3">{t("title")}</h1>
        <p className="lede">{t("lede")}</p>
      </div>
      <article className="measure mt-12 space-y-12 text-base leading-relaxed text-ink-muted">
        <section>
          <h2 className="font-display text-xl text-ink">
            {isEn ? "Price and inclusions" : "價格與內容"}
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>
              {isEn
                ? "Regular price HK$4,200 (same for long- and short-hair)"
                : "常規價 HK$4,200（長短毛同價）"}
            </li>
            <li>
              {isEn
                ? "Early-bird HK$3,570 for the first 3 clients (Instagram post + written testimonial)"
                : "早鳥 HK$3,570（首 3 位；需同意 IG 發文及文字評價）"}
            </li>
            <li>
              {isEn
                ? "Includes: realistic half-bust, metal halo plate, easel stand, a B&W hand-drawn cat portrait, protective wax"
                : "包含：擬真半身、金屬光環板、畫架、一張黑白手繪貓肖像、護理蠟"}
            </li>
            <li>
              {isEn
                ? "Halo size: short-hair about 13 cm, long-hair about 15 cm. To maintain the realism and quality of each work, open-mouth or special expressions, collar accessories, and rush orders cannot be taken."
                : "光環的尺寸：短毛貓約 13 cm，長毛貓約 15 cm。為保持作品的擬真度與質素，暫不接張口或特殊表情、頸圈配件及加急訂單。"}
            </li>
          </ul>
        </section>
        <section>
          <h2 className="font-display text-xl text-ink">{isEn ? "Timing" : "檔期"}</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>
              {isEn
                ? "To maintain quality, each piece is expected to take about one month to make."
                : "為保持質素，每件作品預計需要一個月的製作時間。"}
            </li>
            <li>
              {isEn
                ? "Aim to reply within 3 days regarding reference photos and schedule"
                : "目標三日內回覆照片與檔期"}
            </li>
            <li>
              {isEn
                ? "50% deposit within 3 days of confirmation"
                : "確認後三日內付 50% 訂金"}
            </li>
          </ul>
        </section>
        <div className="pt-2">
          <Link
            href="/commission"
            className="btn-primary"
            data-umami-event="cta-commission"
            data-umami-event-placement="process"
          >
            {th("ctaPrimary")}
          </Link>
        </div>
      </article>

      <div className="mx-auto mt-16 max-w-6xl">
        <h2 className="sr-only">
          {isEn ? "Studio craftsmanship photos" : "製作過程相片"}
        </h2>
        <div className="grid gap-6 sm:grid-cols-3">
          <div className="photo-frame aspect-[4/5] rounded-md overflow-hidden shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/process-1.jpg"
              alt="Sculpting bald head and photo references"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="photo-frame aspect-[4/5] rounded-md overflow-hidden shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/process-2.jpg"
              alt="Wool carding and blending"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="photo-frame aspect-[4/5] rounded-md overflow-hidden shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/process-3.jpg"
              alt="Wool color matching"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
