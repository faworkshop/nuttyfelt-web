import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PageLoading } from "@/components/PageLoading";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getLiveOfferingFacts } from "@/lib/admin/offering";
import {
  chineseNumber,
  englishNumber,
  formatPrice,
} from "@/lib/offering";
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
  const facts = await getLiveOfferingFacts();

  return (
    <section className="section-pad">
      <JsonLd data={commissionOfferJsonLd(locale, facts)} />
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
                ? `Regular price ${formatPrice(facts.regularPrice, facts.currency)} (same for long- and short-hair)`
                : `常規價 ${formatPrice(facts.regularPrice, facts.currency)}（長短毛同價）`}
            </li>
            <li>
              {isEn
                ? `Early-bird ${formatPrice(facts.earlyBirdPrice, facts.currency)} for the first ${facts.earlyBirdLimit} clients (${facts.earlyBirdRequirements.en})`
                : `早鳥 ${formatPrice(facts.earlyBirdPrice, facts.currency)}（首 ${facts.earlyBirdLimit} 位；${facts.earlyBirdRequirements["zh-Hant"]}）`}
            </li>
            <li>
              {isEn
                ? `Includes: ${facts.included.en.join(", ")}`
                : `包含：${facts.included["zh-Hant"].join("、")}`}
            </li>
            <li>
              {isEn
                ? `Halo size: short-hair about ${facts.haloCm.shortHair} cm, long-hair about ${facts.haloCm.longHair} cm. To maintain the realism and quality of each work, ${facts.notOffered.en.slice(0, -1).join(", ")}, and ${facts.notOffered.en[facts.notOffered.en.length - 1]} cannot be taken.`
                : `光環的尺寸：短毛貓約 ${facts.haloCm.shortHair} cm，長毛貓約 ${facts.haloCm.longHair} cm。為保持作品的擬真度與質素，暫不接${facts.notOffered["zh-Hant"].join("、")}。`}
            </li>
          </ul>
        </section>
        <section>
          <h2 className="font-display text-xl text-ink">{isEn ? "Timing" : "檔期"}</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>
              {isEn
                ? `To maintain quality, ${facts.makingTime.en.toLowerCase()}.`
                : `為保持質素，${facts.makingTime["zh-Hant"]}。`}
            </li>
            <li>
              {isEn
                ? `Aim to reply within ${facts.replyAimDays} days regarding reference photos and schedule`
                : `目標三日內回覆照片與檔期`}
            </li>
            <li>
              {isEn
                ? `${facts.depositPercent}% deposit within ${facts.depositDueDays} days of confirmation`
                : `確認後三日內付 ${facts.depositPercent}% 訂金`}
            </li>
          </ul>
        </section>
        <section>
          <h2 className="font-display text-xl text-ink">
            {isEn ? "Revisions and handover" : "修改與交收"}
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>
              {isEn
                ? `Up to ${englishNumber(facts.minorRevisions)} minor revisions upon completion.`
                : `完成後可作最多${chineseNumber(facts.minorRevisions)}次小修改。`}
            </li>
            <li>
              {isEn ? facts.delivery.en : facts.delivery["zh-Hant"]}
            </li>
            <li>
              {isEn ? facts.payment.en : facts.payment["zh-Hant"]}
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
