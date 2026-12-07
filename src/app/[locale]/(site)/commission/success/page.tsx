import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { PageLoading } from "@/components/PageLoading";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ref?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  const t = await getTranslations({ locale, namespace: "commission" });

  return pageMetadata({
    locale,
    pathname: "/commission/success",
    title: t("successTitle"),
    description: t("successBody"),
  });
}

export default function CommissionSuccessPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<PageLoading />}>
      <CommissionSuccessContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CommissionSuccessContent({ params, searchParams }: Props) {
  const { locale: raw } = await params;
  const { ref } = await searchParams;
  const locale = (raw === "en" ? "en" : "zh-Hant") as AppLocale;
  setRequestLocale(locale);
  const t = await getTranslations("commission");

  return (
    <section className="section-pad">
      <div className="measure mx-auto">
        <div className="rounded-[20px] border border-line bg-paper p-8 shadow-xs sm:p-12">
          <p className="eyebrow">Commission</p>
          <h1 className="page-title mt-3 text-2xl md:text-3xl">
            {t("successTitle")}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">
            {t("successBody")}
          </p>

          {ref ? (
            <div className="mt-8 rounded-[12px] border border-line/80 bg-wool p-5">
              <span className="font-ui text-xs font-medium text-ink-muted">
                {t("successRef")}
              </span>
              <span className="mt-1 block font-mono text-xl font-semibold tracking-wider text-ink sm:text-2xl">
                {ref}
              </span>
            </div>
          ) : null}

          <p className="mt-6 font-ui text-sm text-ink-muted">
            {t("successNote")}
          </p>

          <div className="mt-8">
            <Link href="/" className="btn-primary">
              {t("backHome")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
