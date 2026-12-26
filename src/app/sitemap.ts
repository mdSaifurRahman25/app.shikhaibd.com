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

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const hdrs = await headers();
  const rawHost = (hdrs.get("host") || "").toLowerCase().split(":")[0];

  if (!rawHost || PLATFORM_HOSTS.has(rawHost)) {
    return [];
  }

  const data = await fetchPublicSitemapData(rawHost);
  if (!data || !data.allowIndexing) {
    return [];
  }

  const proto = hdrs.get("x-forwarded-proto") || "https";
  const origin = `${proto}://${rawHost}`;
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${origin}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${origin}/courses`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${origin}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${origin}/docs`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${origin}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${origin}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];

  const courseEntries: MetadataRoute.Sitemap = data.courses.map((c) => ({
    url: `${origin}/courses/${c.slug}`,
    lastModified: c.updatedAt ? new Date(c.updatedAt) : now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const blogEntries: MetadataRoute.Sitemap = data.blogs.map((b) => ({
    url: `${origin}/blog/${b.slug}`,
    lastModified: b.updatedAt
      ? new Date(b.updatedAt)
      : b.publishedAt
      ? new Date(b.publishedAt)
      : now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const docEntries: MetadataRoute.Sitemap = data.docs.map((d) => ({
    url: `${origin}/docs/${d.slug}`,
    lastModified: d.updatedAt ? new Date(d.updatedAt) : now,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const pageEntries: MetadataRoute.Sitemap = data.pages.map((p) => ({
    url: `${origin}/p/${p.slug}`,
    lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
    changeFrequency: "monthly",
    priority: 0.65,
  }));

  return [
    ...staticEntries,
    ...courseEntries,
    ...blogEntries,
    ...docEntries,
    ...pageEntries,
  ];
}
