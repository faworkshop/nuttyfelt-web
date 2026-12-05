import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export const metadata: Metadata = {
  title: "Page content · Admin",
};

export default async function AdminContentHubPage() {
  const t = await getTranslations("admin.content");
  const tNav = await getTranslations("admin.nav");

  const pages = [
    {
      href: "/admin/content/home" as const,
      title: t("homeTitle"),
      desc: t("homeDesc"),
      publicHref: "/" as const,
    },
    {
      href: "/admin/content/works" as const,
      title: t("worksTitle"),
      desc: t("worksDesc"),
      publicHref: "/works" as const,
    },
    {
      href: "/admin/content/about" as const,
      title: t("aboutTitle"),
      desc: t("aboutDesc"),
      publicHref: "/about" as const,
    },
    {
      href: "/admin/content/process" as const,
      title: t("processTitle"),
      desc: t("processDesc"),
      publicHref: "/process" as const,
    },
    {
      href: "/admin/content/faq" as const,
      title: t("faqTitle"),
      desc: t("faqDesc"),
      publicHref: "/faq" as const,
    },
    {
      href: "/admin/content/halo" as const,
      title: t("haloTitle"),
      desc: t("haloDesc"),
      publicHref: "/halo" as const,
    },
  ];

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
          / {t("title")}
        </p>
        <h1 className="mt-2 font-display text-2xl text-ink md:text-3xl">
          {t("title")}
        </h1>
        <p className="mt-2 font-ui text-sm text-ink-muted">{t("subtitle")}</p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {pages.map((p) => (
          <div
            key={p.href}
            className="flex flex-col justify-between rounded-md border border-line bg-paper p-5 transition hover:border-brass"
          >
            <div>
              <h2 className="font-display text-lg text-ink">{p.title}</h2>
              <p className="mt-2 font-ui text-sm text-ink-muted">{p.desc}</p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-line/60 pt-4">
              <Link
                href={p.href}
                className="font-ui text-sm font-medium text-brass-deep hover:underline"
              >
                {t("save")} / 編輯
              </Link>
              <Link
                href={p.publicHref}
                className="font-ui text-xs text-ink-muted hover:text-ink hover:underline"
              >
                {t("preview")} ↗
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
