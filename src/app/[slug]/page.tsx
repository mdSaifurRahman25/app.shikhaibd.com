import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import type { TenantPageItem, TenantSiteSetting } from "@/types/cms.types";
import { getTemplateById } from "@/templates/registry";
import TenantTemplateShell from "@/templates/TenantTemplateShell";

const SERVER_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface PagePayload {
  academy: { name: string; academyName?: string; academySlug?: string; academyBrand?: { logoUrl?: string } };
  page: TenantPageItem;
  settings: TenantSiteSetting;
}

async function loadPublicPage(slug: string): Promise<PagePayload | null> {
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
      data?: PagePayload;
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
    description:
      page.seoDescription || page.subtitle || settings.defaultDescription,
    alternates: page.canonicalUrl ? { canonical: page.canonicalUrl } : undefined,
    robots: { index: allowIndex, follow: allowFollow },
  };
}

export default async function RootTenantCustomPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await loadPublicPage(slug);

  if (!data) {
    notFound();
  }

  const { academy, page, settings } = data;
  const tpl = getTemplateById(settings.templateId);
  const s = tpl.styles;
  const siteName = settings.siteName || academy.academyName || academy.name;

  return (
    <TenantTemplateShell
      initialSettings={settings}
      initialAcademyName={siteName}
      initialAcademySlug={academy.academySlug}
      initialLogoUrl={settings.logoUrl || academy.academyBrand?.logoUrl || ""}
    >
      <div className="mx-auto max-w-3xl px-5 py-8 sm:px-6 sm:py-10">
        <article
          className={`rounded-3xl border p-6 sm:p-8 ${s.cardBg} ${s.cardBorder}`}
        >
          <h1 className={`text-2xl font-bold leading-snug sm:text-3xl ${s.headingFont}`}>
            {page.title}
          </h1>
          {page.subtitle && (
            <p className={`mt-2.5 text-sm sm:text-base ${s.textMuted}`}>{page.subtitle}</p>
          )}
          <div className="mt-7 space-y-4 whitespace-pre-line text-[15px] leading-7 opacity-90">
            {page.content}
          </div>
          <div className="mt-8 border-t border-current/10 pt-5">
            <Link
              href="/"
              className={`text-sm font-semibold ${s.accentText} hover:underline`}
            >
              ← Back to {siteName}
            </Link>
          </div>
        </article>
      </div>
    </TenantTemplateShell>
  );
}
