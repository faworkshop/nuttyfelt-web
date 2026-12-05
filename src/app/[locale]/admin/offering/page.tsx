import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { OfferingEditorForm } from "@/components/admin/OfferingEditorForm";
import { Link } from "@/i18n/navigation";
import { getLiveOfferingFacts } from "@/lib/admin/offering";

export const metadata: Metadata = {
  title: "Offering & terms · Admin",
};

async function OfferingEditorContent() {
  await connection();
  const facts = await getLiveOfferingFacts();

  return <OfferingEditorForm initialFacts={facts} />;
}

export default function AdminOfferingPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.14em] text-ink-muted">
            <Link
              href="/admin"
              className="text-brass-deep underline-offset-4 hover:underline"
            >
              Overview
            </Link>{" "}
            / Offering
          </p>
          <h1 className="mt-2 font-display text-2xl text-ink md:text-3xl">
            Offering &amp; terms
          </h1>
          <p className="mt-2 font-ui text-sm text-ink-muted">
            Single source of truth for pricing, halo sizes, lead time, exclusions,
            and terms. Saving immediately updates public pages and /llms.txt.
          </p>
        </div>
      </div>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="p-8 text-center font-ui text-sm text-ink-muted">
              Loading offering facts…
            </div>
          }
        >
          <OfferingEditorContent />
        </Suspense>
      </div>
    </div>
  );
}
