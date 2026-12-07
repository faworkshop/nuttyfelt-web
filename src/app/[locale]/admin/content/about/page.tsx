import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { AboutEditorForm } from "@/components/admin/AboutEditorForm";
import { Link } from "@/i18n/navigation";
import { getLiveOfferingFacts } from "@/lib/admin/offering";
import { getLiveAboutContent } from "@/lib/admin/page-content";

export const metadata: Metadata = {
  title: "About page · Admin",
};

async function AboutEditorContent() {
  await connection();
  const { data, imageUrl } = await getLiveAboutContent();
  const facts = await getLiveOfferingFacts();
  return (
    <AboutEditorForm
      initialData={data}
      initialImageUrl={imageUrl}
      initialFacts={facts}
    />
  );
}

export default async function AdminAboutPage() {
  const t = await getTranslations("admin.content");
  const tNav = await getTranslations("admin.nav");

  return (
    <div className="mx-auto max-w-4xl">
      <div className="border-b border-line pb-6">
        <p className="font-ui text-xs uppercase tracking-[0.14em] text-ink-muted">
          <Link
            href="/admin"
            className="text-brass-deep underline-offset-4 hover:underline"
          >
            {tNav("overview")}
          </Link>{" "}
          /{" "}
          <Link
            href="/admin/content"
            className="text-brass-deep underline-offset-4 hover:underline"
          >
            {t("title")}
          </Link>{" "}
          / {t("aboutTitle")}
        </p>
        <h1 className="mt-2 font-display text-2xl text-ink md:text-3xl">
          {t("aboutTitle")}
        </h1>
        <p className="mt-2 font-ui text-sm text-ink-muted">{t("aboutDesc")}</p>
      </div>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="p-8 text-center font-ui text-sm text-ink-muted">
              {t("loading")}
            </div>
          }
        >
          <AboutEditorContent />
        </Suspense>
      </div>
    </div>
  );
}
