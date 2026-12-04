import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { CopyrightYear } from "@/components/CopyrightYear";
import { Link } from "@/i18n/navigation";
import type { StaticAppPathname } from "@/i18n/routing";
import { SOCIAL } from "@/lib/site";

const navItems: {
  href: StaticAppPathname;
  key: "home" | "works" | "halo" | "process" | "about" | "faq" | "commission";
}[] = [
  { href: "/", key: "home" },
  { href: "/works", key: "works" },
  { href: "/halo", key: "halo" },
  { href: "/process", key: "process" },
  { href: "/about", key: "about" },
  { href: "/faq", key: "faq" },
  { href: "/commission", key: "commission" },
];

export async function SiteFooter() {
  const t = await getTranslations("nav");
  const tRoot = await getTranslations();

  return (
    <footer className="border-t border-line/80">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[1.2fr_1fr_1fr] md:px-10 lg:px-16">
        <div>
          <Link href="/" aria-label="nuttyfelt home">
            <Image
              src="/brand/nuttyfelt-logo.png"
              alt="nuttyfelt"
              width={236}
              height={60}
              className="brand-logo"
              style={{ width: "auto", height: "auto" }}
            />
          </Link>
          <p className="mt-3 font-ui text-sm text-ink-muted">{tRoot("footerTag")}</p>
        </div>
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.16em] text-brass-deep">Nav</p>
          <ul className="mt-4 space-y-2 font-ui text-sm">
            {navItems.map((item) => (
              <li key={item.key}>
                <Link href={item.href} className="text-ink-muted hover:text-ink">
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.16em] text-brass-deep">
            {tRoot("footerSocial")}
          </p>
          <ul className="mt-4 space-y-2 font-ui text-sm">
            <li>
              <a
                className="text-ink-muted hover:text-ink"
                href={SOCIAL.instagram}
                rel="noopener noreferrer"
                target="_blank"
                data-umami-event="social-click"
                data-umami-event-network="instagram"
              >
                {tRoot("instagram")}
              </a>
            </li>
            <li>
              <a
                className="text-ink-muted hover:text-ink"
                href={SOCIAL.threads}
                rel="noopener noreferrer"
                target="_blank"
                data-umami-event="social-click"
                data-umami-event-network="threads"
              >
                {tRoot("threads")}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line/60">
        <p className="mx-auto max-w-6xl px-5 py-5 font-ui text-xs text-ink-muted md:px-10 lg:px-16">
          {tRoot.rich("footerCopyright", {
            year: () => <CopyrightYear />,
          })}
        </p>
      </div>
    </footer>
  );
}
