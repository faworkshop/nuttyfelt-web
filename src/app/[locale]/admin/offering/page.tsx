import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { OfferingTokensTable } from "@/components/admin/OfferingTokensTable";
import { Link } from "@/i18n/navigation";
import { getLiveOfferingFacts } from "@/lib/admin/offering";

export const metadata: Metadata = {
  title: "Offering & terms · Admin",
};

async function OfferingEditorContent() {
  await connection();
  const facts = await getLiveOfferingFacts();

  return <OfferingTokensTable initialFacts={facts} />;
}

export default async function AdminOfferingPage() {
  const t = await getTranslations("admin.offering");
  const tNav = await getTranslations("admin.nav");

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.14em] text-ink-muted">
            <Link
              href="/admin"
              className="text-brass-deep underline-offset-4 hover:underline"
            >
              {tNav("overview")}
            </Link>{" "}
            / {t("title")}
          </p>
          <h1 className="mt-2 font-display text-2xl text-ink md:text-3xl">
            {t("title")}
          </h1>
          <p className="mt-2 font-ui text-sm text-ink-muted">
            {t("subtitle")}
          </p>
        </div>
      </div>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="p-8 text-center font-ui text-sm text-ink-muted">
              {t("loading")}
            </div>
          }
        >
          <OfferingEditorContent />
        </Suspense>
      </div>
    </div>
  );
}
