import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import {
  buildTenantGraphJsonLd,
  buildTenantMetadata,
  fetchPublicStorefront,
} from "@/lib/cms-server";
import StorefrontRenderer from "@/templates/StorefrontRenderer";

interface PageProps {
  params: Promise<{ academySlug: string }>;
  searchParams: Promise<{ previewTemplate?: string }>;
}

async function resolveOrigin(academySlug: string): Promise<string> {
  const hdrs = await headers();
  const host = hdrs.get("host");
  const proto = hdrs.get("x-forwarded-proto") || "https";
  if (host) return `${proto}://${host}`;
  return `https://${academySlug}.shikhaibd.com`;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { academySlug } = await params;
  const [bundle, originUrl] = await Promise.all([
    fetchPublicStorefront({ academySlug }),
    resolveOrigin(academySlug),
  ]);
  return buildTenantMetadata(bundle, originUrl);
}

export default async function AcademySlugPage({
  params,
  searchParams,
}: PageProps) {
  const [{ academySlug }, query, originUrl] = await Promise.all([
    params,
    searchParams,
    params.then((p) => resolveOrigin(p.academySlug)),
  ]);

  const bundle = await fetchPublicStorefront({ academySlug });

  if (!bundle) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F5] px-4 text-center">
        <h1 className="font-serif text-3xl font-bold text-[#16181D]">
          Academy Not Found
        </h1>
        <p className="mt-2 max-w-md text-sm text-[#57534E]">
          We could not find an active academy for this address.
        </p>
        <Link
          href="/login"
          className="mt-6 rounded-xl bg-[#1B6B44] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  const jsonLd = buildTenantGraphJsonLd(bundle, originUrl);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <StorefrontRenderer
        bundle={bundle}
        previewTemplateId={query.previewTemplate || null}
      />
    </>
  );
}
