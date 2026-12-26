import { Suspense } from "react";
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
      <Suspense fallback={null}>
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
      </Suspense>
    );
  }

  const { academy, settings, doc } = data;
  const tpl = getTemplateById(settings.templateId);
  const s = tpl.styles;
  const siteName = settings.siteName || academy.academyName || academy.name;

  return (
    <Suspense fallback={null}>
      <TenantTemplateShell
        initialSettings={settings}
        initialAcademyName={siteName}
        initialAcademySlug={academy.academySlug}
        initialLogoUrl={settings.logoUrl || academy.academyBrand?.logoUrl || ""}
      >
        <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            href="/docs"
            className={`inline-flex items-center gap-1.5 text-sm font-semibold ${s.accentText} hover:underline`}
          >
            <ArrowLeft className="h-4 w-4" /> All Documentation
          </Link>

          <div
            className={`mt-6 rounded-3xl border p-6 sm:p-10 ${s.cardBg} ${s.cardBorder}`}
          >
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${s.badgeBg} ${s.badgeText}`}
            >
              {doc.category}
            </span>
            <h1 className={`mt-3 text-3xl font-bold sm:text-4xl ${s.headingFont}`}>
              {doc.title}
            </h1>
            <p className={`mt-3 text-base ${s.textMuted}`}>{doc.summary}</p>

            <div className="mt-8 space-y-6">
              {(doc.sections || []).map((sec, i) => (
                <div key={sec.id || i} className="space-y-2">
                  {sec.heading && sec.heading !== doc.title && (
                    <h2 className="text-xl font-bold">{sec.heading}</h2>
                  )}
                  <div className="whitespace-pre-line text-base leading-relaxed opacity-90">
                    {sec.body}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>
      </TenantTemplateShell>
    </Suspense>
  );
}
