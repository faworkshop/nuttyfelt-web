import { defineRouting } from "next-intl/routing";

export const pathnames = {
  "/": "/",
  "/works": "/works",
  "/works/[id]": "/works/[id]",
  "/halo": "/halo",
  "/process": "/process",
  "/about": "/about",
  "/faq": "/faq",
  "/commission": "/commission",
  "/commission/success": "/commission/success",
  "/admin": "/admin",
  "/admin/commissions": "/admin/commissions",
  "/admin/commissions/[id]": "/admin/commissions/[id]",
  "/admin/works": "/admin/works",
  "/admin/works/[id]": "/admin/works/[id]",
  "/admin/offering": "/admin/offering",
  "/admin/content": "/admin/content",
  "/admin/content/home": "/admin/content/home",
  "/admin/content/works": "/admin/content/works",
  "/admin/content/about": "/admin/content/about",
  "/admin/content/process": "/admin/content/process",
  "/admin/content/faq": "/admin/content/faq",
  "/admin/content/halo": "/admin/content/halo",
  "/sign-in": "/sign-in",
  "/sign-up": "/sign-up",
} as const;

export const routing = defineRouting({
  locales: ["zh-Hant", "en"],
  defaultLocale: "zh-Hant",
  localePrefix: "as-needed",
  localeDetection: false,
  pathnames,
});

export type AppLocale = (typeof routing.locales)[number];
export type AppPathname = keyof typeof pathnames;
/** Pathnames without dynamic `[param]` segments (safe for bare `Link href`). */
export type StaticAppPathname = Exclude<
  AppPathname,
  "/admin/commissions/[id]" | "/admin/works/[id]" | "/works/[id]"
>;
