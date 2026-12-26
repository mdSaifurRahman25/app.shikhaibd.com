import type { Metadata } from "next";
import Link from "next/link";
import {
  buildTenantGraphJsonLd,
  buildTenantMetadata,
  fetchPublicStorefront,
} from "@/lib/cms-server";
import StorefrontRenderer from "@/templates/StorefrontRenderer";

interface PageProps {
  params: Promise<{ host: string }>;
  searchParams: Promise<{ previewTemplate?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { host } = await params;
  const cleanHost = decodeURIComponent(host);
  const bundle = await fetchPublicStorefront({ host: cleanHost });
  return buildTenantMetadata(bundle, `https://${cleanHost}`);
}

export default async function CustomDomainPage({
  params,
  searchParams,
}: PageProps) {
  const [{ host }, query] = await Promise.all([params, searchParams]);
  const cleanHost = decodeURIComponent(host);
  const bundle = await fetchPublicStorefront({ host: cleanHost });

  if (!bundle) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F5] px-4 text-center">
        <h1 className="font-serif text-3xl font-bold text-[#16181D]">
          Academy Not Found
        </h1>
        <p className="mt-2 max-w-md text-sm text-[#57534E]">
          No academy is connected to this domain yet.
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

  const originUrl = `https://${cleanHost}`;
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
