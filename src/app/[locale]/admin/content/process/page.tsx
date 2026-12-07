import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProcessEditorForm } from "@/components/admin/ProcessEditorForm";
import { Link } from "@/i18n/navigation";
import { getLiveOfferingFacts } from "@/lib/admin/offering";
import { getLiveProcessContent } from "@/lib/admin/page-content";

export const metadata: Metadata = {
  title: "Process page · Admin",
};

async function ProcessEditorContent() {
  await connection();
  const { data, photoUrls } = await getLiveProcessContent();
  const facts = await getLiveOfferingFacts();
  return (
    <ProcessEditorForm
      initialData={data}
      initialPhotoUrls={photoUrls}
      initialFacts={facts}
    />
  );
}

export default async function AdminProcessPage() {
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
          / {t("processTitle")}
        </p>
        <h1 className="mt-2 font-display text-2xl text-ink md:text-3xl">
          {t("processTitle")}
        </h1>
        <p className="mt-2 font-ui text-sm text-ink-muted">{t("processDesc")}</p>
      </div>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="p-8 text-center font-ui text-sm text-ink-muted">
              {t("loading")}
            </div>
          }
        >
          <ProcessEditorContent />
        </Suspense>
      </div>
    </div>
  );
}
