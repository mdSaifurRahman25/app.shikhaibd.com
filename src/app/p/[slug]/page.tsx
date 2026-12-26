import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { ArrowLeft } from "lucide-react";
import type { TenantPageItem, TenantSiteSetting } from "@/types/cms.types";
import { getTemplateById } from "@/templates/registry";

const SERVER_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

async function loadPublicPage(slug: string): Promise<{
  page: TenantPageItem;
  settings: TenantSiteSetting;
} | null> {
  try {
    const hdrs = await headers();
    const host = (hdrs.get("host") || "").toLowerCase().split(":")[0];
    if (!host) return null;
    const res = await fetch(
      `${SERVER_API_BASE}/cms/public/pages/${encodeURIComponent(
        slug
      )}?host=${encodeURIComponent(host)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      success?: boolean;
      data?: { page: TenantPageItem; settings: TenantSiteSetting };
    };
    return json.success && json.data ? json.data : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadPublicPage(slug);
  if (!data) {
    return { title: "Page Not Found", robots: { index: false, follow: false } };
  }
  const { page, settings } = data;
  const allowIndex = Boolean(settings.allowIndexing && !page.noIndex);
  const allowFollow = Boolean(settings.allowFollow && !page.noFollow);

  return {
    title: page.seoTitle || `${page.title} | ${settings.siteName}`,
    description: page.seoDescription || page.subtitle || settings.defaultDescription,
    alternates: page.canonicalUrl ? { canonical: page.canonicalUrl } : undefined,
    robots: { index: allowIndex, follow: allowFollow },
  };
}

export default async function TenantCustomPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await loadPublicPage(slug);

  if (!data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F5] px-4 text-center">
        <h1 className="font-serif text-3xl font-bold text-[#16181D]">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-[#57534E]">
          This page does not exist or has not been published yet.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-xl bg-[#1B6B44] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const { page, settings } = data;
  const tpl = getTemplateById(settings.templateId);
  const s = tpl.styles;

  return (
    <div className={`min-h-screen ${s.pageBg} ${s.textPrimary}`}>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href="/"
          className={`inline-flex items-center gap-1.5 text-sm font-semibold ${s.accentText} hover:underline`}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {settings.siteName || "Home"}
        </Link>

        <article
          className={`mt-6 rounded-3xl border p-6 sm:p-10 ${s.cardBg} ${s.cardBorder}`}
        >
          <h1 className={`text-3xl font-bold sm:text-4xl ${s.headingFont}`}>
            {page.title}
          </h1>
          {page.subtitle && (
            <p className={`mt-3 text-base ${s.textMuted}`}>{page.subtitle}</p>
          )}
          <div className="mt-8 space-y-4 whitespace-pre-line text-base leading-relaxed">
            {page.content}
          </div>
        </article>
      </div>
    </div>
  );
}
