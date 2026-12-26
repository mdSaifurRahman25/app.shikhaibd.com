import type { Metadata } from "next";
import type { PublicStorefrontBundle } from "@/types/cms.types";

const SERVER_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export async function fetchPublicStorefront(params: {
  academySlug?: string;
  host?: string;
}): Promise<PublicStorefrontBundle | null> {
  try {
    const qs = new URLSearchParams();
    if (params.academySlug) qs.set("academySlug", params.academySlug);
    if (params.host) qs.set("host", params.host);

    const res = await fetch(
      `${SERVER_API_BASE}/cms/public/storefront?${qs.toString()}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      success?: boolean;
      data?: PublicStorefrontBundle;
    };
    return json.success && json.data ? json.data : null;
  } catch {
    return null;
  }
}

export interface PublicSitemapPayload {
  allowIndexing: boolean;
  allowFollow: boolean;
  courses: Array<{ _id: string; slug: string; updatedAt?: string }>;
  blogs: Array<{ slug: string; updatedAt?: string; publishedAt?: string }>;
  docs: Array<{ slug: string; updatedAt?: string }>;
  pages: Array<{ slug: string; updatedAt?: string }>;
}

export async function fetchPublicSitemapData(
  host: string
): Promise<PublicSitemapPayload | null> {
  try {
    const res = await fetch(
      `${SERVER_API_BASE}/cms/public/sitemap?host=${encodeURIComponent(host)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      success?: boolean;
      data?: PublicSitemapPayload;
    };
    return json.success && json.data ? json.data : null;
  } catch {
    return null;
  }
}

export function buildTenantMetadata(
  bundle: PublicStorefrontBundle | null,
  originUrl: string
): Metadata {
  if (!bundle) {
    return {
      title: "Academy Not Found",
      robots: { index: false, follow: false },
    };
  }

  const { academy, settings } = bundle;
  const siteName = settings.siteName || academy.academyName || academy.name;
  const title =
    settings.defaultTitle || `${siteName} — Online Courses & Learning Portal`;
  const description =
    settings.defaultDescription ||
    settings.siteTagline ||
    `Explore structured courses and expert mentorship at ${siteName}.`;

  const allowIndex = Boolean(settings.allowIndexing);
  const allowFollow = Boolean(settings.allowFollow);
  const ogImage = settings.defaultOgImageUrl || settings.logoUrl || undefined;
  const resolvedFavicon =
    settings.faviconUrl?.trim() ||
    settings.logoUrl?.trim() ||
    academy.academyBrand?.logoUrl?.trim() ||
    "";

  return {
    title,
    description,
    keywords: settings.defaultKeywords?.length
      ? settings.defaultKeywords
      : [siteName, "online courses", "learning portal", "Bangladesh"],
    alternates: {
      canonical: originUrl,
    },
    icons: resolvedFavicon
      ? {
          icon: [{ url: resolvedFavicon }],
          shortcut: [{ url: resolvedFavicon }],
          apple: [{ url: resolvedFavicon }],
        }
      : undefined,
    openGraph: {
      type: "website",
      url: originUrl,
      siteName,
      title,
      description,
      ...(ogImage ? { images: [{ url: ogImage, alt: siteName }] } : {}),
    },
    robots: {
      index: allowIndex,
      follow: allowFollow,
      googleBot: {
        index: allowIndex,
        follow: allowFollow,
      },
    },
  };
}

export function buildTenantGraphJsonLd(
  bundle: PublicStorefrontBundle,
  originUrl: string
) {
  const { academy, settings, courses } = bundle;
  const siteName = settings.siteName || academy.academyName || academy.name;
  const description =
    settings.defaultDescription ||
    settings.footerDescription ||
    settings.siteTagline ||
    `Online academy and courses by ${siteName}.`;

  const sameAs = Object.values(settings.socialLinks || {}).filter(
    (v): v is string => typeof v === "string" && v.trim().startsWith("http")
  );

  const orgNode: Record<string, unknown> = {
    "@type": "EducationalOrganization",
    "@id": `${originUrl}/#organization`,
    name: siteName,
    url: originUrl,
    description,
    ...(settings.logoUrl ? { logo: settings.logoUrl } : {}),
    ...(settings.supportEmail ? { email: settings.supportEmail } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  const websiteNode = {
    "@type": "WebSite",
    "@id": `${originUrl}/#website`,
    name: siteName,
    url: originUrl,
    description,
    publisher: { "@id": `${originUrl}/#organization` },
  };

  const courseNodes = courses.slice(0, 12).map((course) => ({
    "@type": "Course",
    name: course.title,
    description: course.description?.slice(0, 200),
    url: `${originUrl}/courses/${course.slug}`,
    provider: { "@id": `${originUrl}/#organization` },
    offers: {
      "@type": "Offer",
      price: course.price,
      priceCurrency: "BDT",
      availability: "https://schema.org/InStock",
    },
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [orgNode, websiteNode, ...courseNodes],
  };
}
