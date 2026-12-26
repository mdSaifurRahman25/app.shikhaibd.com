import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { ArrowLeft } from "lucide-react";
import type { TenantDocArticle, TenantSiteSetting } from "@/types/cms.types";
import { getTemplateById } from "@/templates/registry";
import TenantTemplateShell from "@/templates/TenantTemplateShell";

const SERVER_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface DocDetailPayload {
  academy: {
    name: string;
    academyName?: string;
    academySlug?: string;
    academyBrand?: { logoUrl?: string };
  };
  settings: TenantSiteSetting;
  doc: TenantDocArticle;
}

async function fetchPublicDoc(slug: string): Promise<DocDetailPayload | null> {
  try {
    const hdrs = await headers();
    const host = (hdrs.get("host") || "").toLowerCase().split(":")[0];
    if (!host) return null;
    const res = await fetch(
      `${SERVER_API_BASE}/cms/public/docs/${encodeURIComponent(
        slug
      )}?host=${encodeURIComponent(host)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      success?: boolean;
      data?: DocDetailPayload;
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
  const data = await fetchPublicDoc(slug);
  if (!data) {
    return { title: "Doc Not Found", robots: { index: false, follow: false } };
  }
  const { doc, settings } = data;
  return {
    title: doc.seoTitle || `${doc.title} | ${settings.siteName}`,
    description: doc.seoDescription || doc.summary,
    robots: {
      index: Boolean(settings.allowIndexing && !doc.noIndex),
      follow: Boolean(settings.allowFollow && !doc.noFollow),
    },
  };
}

export default async function TenantDocDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchPublicDoc(slug);

  if (!data) {
    return (
      <TenantTemplateShell>
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <h1 className="font-serif text-3xl font-bold">Guide Not Found</h1>
          <Link
            href="/docs"
            className="mt-6 inline-flex rounded-xl bg-[#1B6B44] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Back to Documentation
          </Link>
        </div>
      </TenantTemplateShell>
    );
  }

  const { academy, settings, doc } = data;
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
        <article className="mx-auto max-w-3xl px-5 py-8 sm:px-6 sm:py-10">
          <Link
            href="/docs"
            className={`inline-flex items-center gap-1.5 text-xs font-semibold sm:text-sm ${s.accentText} hover:underline`}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Documentation
          </Link>

          <div
            className={`mt-5 rounded-3xl border p-6 sm:p-8 ${s.cardBg} ${s.cardBorder}`}
          >
            <span
              className={`inline-flex rounded-full px-3 py-0.5 text-[11px] font-semibold ${s.badgeBg} ${s.badgeText}`}
            >
              {doc.category}
            </span>
            <h1 className={`mt-3 text-2xl font-bold leading-snug sm:text-3xl ${s.headingFont}`}>
              {doc.title}
            </h1>
            <p className={`mt-2.5 text-sm leading-relaxed sm:text-base ${s.textMuted}`}>
              {doc.summary}
            </p>

            <div className="mt-7 space-y-6">
              {(doc.sections || []).map((sec, i) => (
                <div key={sec.id || i} className="space-y-2">
                  {sec.heading && sec.heading !== doc.title && (
                    <h2 className="text-lg font-bold sm:text-xl">{sec.heading}</h2>
                  )}
                  <div className="whitespace-pre-line text-[15px] leading-7 opacity-90">
                    {sec.body}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>
      </TenantTemplateShell>
  );
}
