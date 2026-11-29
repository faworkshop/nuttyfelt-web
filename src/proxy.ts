import { clerkMiddleware } from "@clerk/nextjs/server";
import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { e2eAdminBypassEnabled } from "./lib/admin/auth";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

function handleRequest(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // next-intl must not rewrite API routes — that returns HTML to fetch() callers.
  if (pathname.startsWith("/api")) {
    return NextResponse.next();
  }

  // Metadata files live at the site root (src/app + public), not under [locale].
  if (
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt" ||
    pathname === "/llms.txt"
  ) {
    return NextResponse.next();
  }

  return intlMiddleware(request);
}

/**
 * E2E / CI uses a bypass flag and placeholder Clerk keys. clerkMiddleware
 * validates the publishable key at boot and would crash the webServer, so skip
 * it when bypass is on (never set on Railway).
 */
export default e2eAdminBypassEnabled()
  ? handleRequest
  : clerkMiddleware(async (_auth, request) => handleRequest(request));

export const config = {
  matcher: [
    // Skip static assets + SEO metadata files so next-intl does not rewrite them
    // to /zh-Hant/sitemap.xml (which 404s).
    "/((?!_next|sitemap\\.xml|robots\\.txt|llms\\.txt|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|xml|txt)).*)",
    "/(api|trpc)(.*)",
  ],
};
