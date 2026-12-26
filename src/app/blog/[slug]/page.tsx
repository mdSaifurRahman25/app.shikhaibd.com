import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { ArrowLeft, Calendar, Clock, HelpCircle, User } from "lucide-react";
import type { TenantBlogPost, TenantSiteSetting } from "@/types/cms.types";
import { getTemplateById } from "@/templates/registry";
import TenantTemplateShell from "@/templates/TenantTemplateShell";

const SERVER_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface BlogDetailPayload {
  academy: {
    name: string;
    academyName?: string;
    academySlug?: string;
    academyBrand?: { logoUrl?: string };
  };
  settings: TenantSiteSetting;
  post: TenantBlogPost;
}

async function fetchPublicBlog(slug: string): Promise<{
  data: BlogDetailPayload | null;
  origin: string;
}> {
  const hdrs = await headers();
  const host = (hdrs.get("host") || "").toLowerCase().split(":")[0];
  const proto = hdrs.get("x-forwarded-proto") || "https";
  const origin = host ? `${proto}://${host}` : "https://app.shikhaibd.com";

  if (!host) return { data: null, origin };
  try {
    const res = await fetch(
      `${SERVER_API_BASE}/cms/public/blogs/${encodeURIComponent(
        slug
      )}?host=${encodeURIComponent(host)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return { data: null, origin };
    const json = (await res.json()) as {
      success?: boolean;
      data?: BlogDetailPayload;
    };
    return { data: json.success && json.data ? json.data : null, origin };
  } catch {
    return { data: null, origin };
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { data, origin } = await fetchPublicBlog(slug);
  if (!data) {
    return {
      title: "Article Not Found",
      robots: { index: false, follow: false },
    };
  }
  const { post, settings, academy } = data;
  const siteName = settings.siteName || academy.academyName || academy.name;
  const allowIndex = Boolean(settings.allowIndexing && !post.noIndex);
  const allowFollow = Boolean(settings.allowFollow && !post.noFollow);

  return {
    title: post.seoTitle || `${post.title} | ${siteName}`,
    description: post.seoDescription || post.excerpt,
    keywords: post.keywords?.length
      ? post.keywords
      : post.targetKeyword
      ? [post.targetKeyword]
      : undefined,
    alternates: {
      canonical: post.canonicalUrl || `${origin}/blog/${post.slug}`,
    },
    openGraph: {
      type: "article",
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      publishedTime: post.publishedAt,
      images: post.featuredImage?.url
        ? [{ url: post.featuredImage.url, alt: post.featuredImage.alt || post.title }]
        : undefined,
    },
    robots: { index: allowIndex, follow: allowFollow },
  };
}

export default async function TenantBlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { data, origin } = await fetchPublicBlog(slug);

  if (!data) {
    return (
      <TenantTemplateShell>
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <h1 className="font-serif text-3xl font-bold">Article Not Found</h1>
          <p className="mt-2 text-sm opacity-75">
            The article you are looking for does not exist or has not been
            published yet.
          </p>
          <Link
            href="/blog"
            className="mt-6 inline-flex rounded-xl bg-[#1B6B44] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Browse All Articles
          </Link>
        </div>
      </TenantTemplateShell>
    );
  }

  const { academy, settings, post } = data;
  const tpl = getTemplateById(settings.templateId);
  const s = tpl.styles;
  const siteName = settings.siteName || academy.academyName || academy.name;

  // Article + FAQPage + BreadcrumbList JSON-LD
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Article",
      headline: post.title,
      description: post.seoDescription || post.excerpt,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt || post.publishedAt,
      author: {
        "@type": "Person",
        name: post.authorName || academy.name,
      },
      publisher: {
        "@type": "Organization",
        name: siteName,
        url: origin,
      },
      ...(post.featuredImage?.url ? { image: post.featuredImage.url } : {}),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${origin}/blog` },
        {
          "@type": "ListItem",
          position: 3,
          name: post.title,
          item: `${origin}/blog/${post.slug}`,
        },
      ],
    },
  ];

  if (post.faqs && post.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: post.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": graph,
          }).replace(/</g, "\\u003c"),
        }}
      />
      <TenantTemplateShell
        initialSettings={settings}
        initialAcademyName={siteName}
        initialAcademySlug={academy.academySlug}
        initialLogoUrl={settings.logoUrl || academy.academyBrand?.logoUrl || ""}
      >
        <article className="mx-auto max-w-3xl px-5 py-8 sm:px-6 sm:py-10">
          <Link
            href="/blog"
            className={`inline-flex items-center gap-1.5 text-xs font-semibold sm:text-sm ${s.accentText} hover:underline`}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to All Articles
          </Link>

          <div className="mt-5">
            <span
              className={`inline-flex rounded-full px-3 py-0.5 text-[11px] font-semibold ${s.badgeBg} ${s.badgeText}`}
            >
              {post.category}
            </span>

            <h1
              className={`mt-3 text-2xl font-bold leading-snug tracking-tight sm:text-3xl ${s.headingFont}`}
            >
              {post.title}
            </h1>

            <p className={`mt-3 text-sm leading-relaxed sm:text-base ${s.textMuted}`}>
              {post.excerpt}
            </p>

            <div
              className={`mt-4 flex flex-wrap items-center gap-4 border-y border-current/10 py-3 text-xs ${s.textMuted}`}
            >
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <User className="h-3.5 w-3.5" />
                {post.authorName}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(post.publishedAt).toLocaleDateString()}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {post.readingTimeMinutes || 5} min read
              </span>
            </div>
          </div>

          {post.featuredImage?.url && (
            <figure className="mx-auto mt-6 max-w-2xl overflow-hidden rounded-2xl border border-current/10 shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.featuredImage.url}
                alt={post.featuredImage.alt || post.title}
                className="aspect-video max-h-[360px] w-full object-cover"
              />
            </figure>
          )}

          {post.keyTakeaways && post.keyTakeaways.length > 0 && (
            <div
              className={`mt-7 rounded-2xl border p-5 ${s.cardBg} ${s.cardBorder}`}
            >
              <h2 className="text-sm font-bold uppercase tracking-wide">
                Key Takeaways
              </h2>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
                {post.keyTakeaways.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 space-y-8">
            {(post.sections || []).map((sec, idx) => (
              <section key={sec.id || idx} className="space-y-3">
                <h2 className={`text-xl font-bold leading-snug sm:text-[22px] ${s.headingFont}`}>
                  {sec.heading}
                </h2>
                {(sec.paragraphs || []).map((para, pIdx) => (
                  <p key={pIdx} className="text-[15px] leading-7 opacity-90">
                    {para}
                  </p>
                ))}
                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="list-disc space-y-1.5 pl-5 text-[15px] leading-7 opacity-90">
                    {sec.bullets.map((b, bIdx) => (
                      <li key={bIdx}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {post.faqs && post.faqs.length > 0 && (
            <section className="mt-10 border-t border-current/10 pt-8">
              <h2 className={`mb-4 text-xl font-bold ${s.headingFont}`}>
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {post.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl border p-4 sm:p-5 ${s.cardBg} ${s.cardBorder}`}
                  >
                    <h3 className="flex items-start gap-2 text-[15px] font-bold">
                      <HelpCircle
                        className={`mt-0.5 h-4 w-4 shrink-0 ${s.accentText}`}
                      />
                      <span>{faq.question}</span>
                    </h3>
                    <p className={`mt-1.5 pl-6 text-sm leading-relaxed ${s.textMuted}`}>
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </article>
      </TenantTemplateShell>
    </>
  );
}
