import { NextResponse, type NextRequest } from "next/server";

const ROOT_DOMAIN = (
  process.env.NEXT_PUBLIC_ROOT_DOMAIN || "shikhaibd.com"
).toLowerCase();

const PLATFORM_HOSTS = new Set([
  ROOT_DOMAIN,
  `www.${ROOT_DOMAIN}`,
  `app.${ROOT_DOMAIN}`,
  `api.${ROOT_DOMAIN}`,
  `webbackend.${ROOT_DOMAIN}`,
  "localhost",
  "127.0.0.1",
]);

/**
 * Multi-Tenant Host Resolver (Next.js 16 Proxy):
 * - Subdomain (e.g. jahangirkabir.shikhaibd.com) -> internally rewrites `/` to `/academy/jahangirkabir`
 * - White-label Custom Domain (e.g. jahangirkabir.com) -> internally rewrites `/` to `/academy/_domain/jahangirkabir.com`
 * Browser URL stays 100% unchanged (rewrite, NOT redirect!).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip Next internals, API proxy, static files, and already-rewritten paths
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/academy") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const rawHost = (request.headers.get("host") || "").toLowerCase().split(":")[0];
  if (!rawHost || PLATFORM_HOSTS.has(rawHost)) {
    return NextResponse.next();
  }

  // Only rewrite root `/` to the tenant storefront; allow shared routes (/courses/[slug], /login, /dashboard/*) to work seamlessly on tenant hosts!
  if (pathname !== "/") {
    return NextResponse.next();
  }

  // 1. Check *.shikhaibd.com or *.localhost
  const rootSuffix = `.${ROOT_DOMAIN}`;
  if (rawHost.endsWith(rootSuffix)) {
    const slug = rawHost.slice(0, -rootSuffix.length);
    if (slug && !slug.includes(".")) {
      const url = request.nextUrl.clone();
      url.pathname = `/academy/${slug}`;
      return NextResponse.rewrite(url);
    }
  }

  if (rawHost.endsWith(".localhost")) {
    const slug = rawHost.slice(0, -".localhost".length);
    if (slug && !slug.includes(".")) {
      const url = request.nextUrl.clone();
      url.pathname = `/academy/${slug}`;
      return NextResponse.rewrite(url);
    }
  }

  // 2. White-label Custom Domain (e.g. jahangirkabir.com)
  const url = request.nextUrl.clone();
  url.pathname = `/academy/domain/${rawHost}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt).*)"],
};
