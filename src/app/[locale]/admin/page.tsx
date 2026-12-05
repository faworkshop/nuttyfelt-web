import { getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { countCommissionsByStatus } from "@/lib/admin/commissions";

async function OverviewStats() {
  await connection();
  const t = await getTranslations("admin.overview");
  const counts = await countCommissionsByStatus();
  const open =
    (counts.received ?? 0) +
    (counts.photos_reviewed ?? 0) +
    (counts.scheduled ?? 0) +
    (counts.deposit_paid ?? 0) +
    (counts.in_progress ?? 0) +
    (counts.balance_paid ?? 0) +
    (counts.revisions ?? 0);
  const received = counts.received ?? 0;
  const failed = counts.failed ?? 0;

  return (
    <dl className="mt-6 grid gap-3 sm:grid-cols-3">
      <div className="rounded-md border border-line bg-paper px-4 py-3">
        <dt className="font-ui text-xs text-ink-muted">{t("pipeline")}</dt>
        <dd className="mt-1 font-display text-2xl text-ink">{open}</dd>
      </div>
      <div className="rounded-md border border-line bg-paper px-4 py-3">
        <dt className="font-ui text-xs text-ink-muted">{t("newReceived")}</dt>
        <dd className="mt-1 font-display text-2xl text-ink">{received}</dd>
      </div>
      <div className="rounded-md border border-line bg-paper px-4 py-3">
        <dt className="font-ui text-xs text-ink-muted">{t("failedIntake")}</dt>
        <dd className="mt-1 font-display text-2xl text-ink">{failed}</dd>
      </div>
    </dl>
  );
}

export default async function AdminHomePage() {
  const t = await getTranslations("admin.overview");

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl text-ink md:text-4xl">{t("title")}</h1>
      <p className="mt-3 max-w-xl font-body text-ink-muted">
        {t("subtitle")}
      </p>

      <Suspense
        fallback={
          <p className="mt-6 font-ui text-sm text-ink-muted">{t("loading")}</p>
        }
      >
        <OverviewStats />
      </Suspense>

      <ul className="mt-8 space-y-3">
        <li>
          <Link
            href="/admin/commissions"
            className="block rounded-md border border-line bg-paper px-4 py-4 font-ui text-ink hover:border-brass"
          >
            {t("commissionsTitle")}
            <span className="mt-1 block text-sm text-ink-muted">
              {t("commissionsDesc")}
            </span>
          </Link>
        </li>
        <li>
          <Link
            href="/admin/works"
            className="block rounded-md border border-line bg-paper px-4 py-4 font-ui text-ink hover:border-brass"
          >
            {t("worksTitle")}
            <span className="mt-1 block text-sm text-ink-muted">
              {t("worksDesc")}
            </span>
          </Link>
        </li>
        <li>
          <Link
            href="/admin/offering"
            className="block rounded-md border border-line bg-paper px-4 py-4 font-ui text-ink hover:border-brass"
          >
            {t("offeringTitle")}
            <span className="mt-1 block text-sm text-ink-muted">
              {t("offeringDesc")}
            </span>
          </Link>
        </li>
        <li>
          <Link
            href="/admin/content"
            className="block rounded-md border border-line bg-paper px-4 py-4 font-ui text-ink hover:border-brass"
          >
            {t("contentTitle")}
            <span className="mt-1 block text-sm text-ink-muted">
              {t("contentDesc")}
            </span>
          </Link>
        </li>
      </ul>
    </div>
  );
}
