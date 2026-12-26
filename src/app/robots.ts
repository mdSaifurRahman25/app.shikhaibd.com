import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { fetchPublicSitemapData } from "@/lib/cms-server";

const ROOT_DOMAIN = (
  process.env.NEXT_PUBLIC_ROOT_DOMAIN || "shikhaibd.com"
).toLowerCase();

const PLATFORM_HOSTS = new Set([
  ROOT_DOMAIN,
  `www.${ROOT_DOMAIN}`,
  `app.${ROOT_DOMAIN}`,
  "localhost",
  "127.0.0.1",
]);

export default async function robots(): Promise<MetadataRoute.Robots> {
  const hdrs = await headers();
  const rawHost = (hdrs.get("host") || "").toLowerCase().split(":")[0];

  // Platform app (app.shikhaibd.com) stays Disallow: / per pre-launch policy
  if (!rawHost || PLATFORM_HOSTS.has(rawHost)) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  const sitemapData = await fetchPublicSitemapData(rawHost);

  // Respect each academy's own Index / No-Index switch!
  if (!sitemapData || !sitemapData.allowIndexing) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  const proto = hdrs.get("x-forwarded-proto") || "https";
  const origin = `${proto}://${rawHost}`;

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/portal", "/admin", "/desk", "/checkout", "/api/"],
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}
