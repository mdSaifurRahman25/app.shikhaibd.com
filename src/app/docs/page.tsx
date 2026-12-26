"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { api } from "@/lib/api";
import type { TenantDocArticle } from "@/types/cms.types";
import TenantTemplateShell, {
  useTenantTemplate,
} from "@/templates/TenantTemplateShell";
import { Skeleton } from "@/components/ui/Skeleton";
import { MotionReveal } from "@/components/ui/MotionReveal";

function DocsListContent() {
  const { template, siteName } = useTenantTemplate();
  const s = template.styles;

  const [docs, setDocs] = useState<TenantDocArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const host =
          typeof window !== "undefined" ? window.location.host : "";
        const res = await api.get<{ docs: TenantDocArticle[] }>(
          `/cms/public/docs?host=${encodeURIComponent(host)}`
        );
        if (active && res.data) {
          setDocs(res.data.docs || []);
        }
      } catch {
        if (active) setDocs([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const grouped = docs.reduce<Record<string, TenantDocArticle[]>>((acc, d) => {
    const key = d.category || "General";
    if (!acc[key]) acc[key] = [];
    acc[key].push(d);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-6xl px-5 pt-10 pb-14 sm:px-8">
      <span
        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${s.badgeBg} ${s.badgeText}`}
      >
        Knowledge Base
      </span>
      <h1 className={`mt-3 text-3xl font-bold sm:text-4xl ${s.headingFont}`}>
        {siteName} Documentation &amp; Guides
      </h1>
      <p className={`mt-2 max-w-2xl text-sm sm:text-base ${s.textMuted}`}>
        Everything you need to know about enrollment, payments, student portal
        access, and academy policies.
      </p>

      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className={`space-y-3 rounded-2xl border p-6 ${s.cardBg} ${s.cardBorder}`}
            >
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </div>
      ) : docs.length === 0 ? (
        <div
          className={`mt-10 rounded-2xl border p-12 text-center ${s.cardBg} ${s.cardBorder}`}
        >
          <BookOpen className={`mx-auto h-10 w-10 ${s.textMuted}`} />
          <h2 className="mt-3 text-lg font-bold">Documentation Coming Soon</h2>
          <p className={`mt-1 text-sm ${s.textMuted}`}>
            Have a question right now? Reach out via our{" "}
            <Link href="/contact" className={`font-semibold underline ${s.accentText}`}>
              Contact Page
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="mt-10 space-y-10">
          {Object.entries(grouped).map(([category, items]) => (
            <section key={category}>
              <h2 className={`mb-4 text-xl font-bold ${s.headingFont}`}>
                {category}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {items.map((doc, idx) => (
                  <MotionReveal
                    key={doc._id}
                    delay={(idx % 2) * 75}
                    className="h-full"
                  >
                    <Link
                      href={`/docs/${doc.slug}`}
                      className={`group flex h-full flex-col justify-between rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${s.cardBg} ${s.cardBorder}`}
                    >
                      <div>
                        <h3 className="text-base font-bold group-hover:underline">
                          {doc.title}
                        </h3>
                        <p className={`mt-1.5 text-sm ${s.textMuted}`}>
                          {doc.summary}
                        </p>
                      </div>
                      <span
                        className={`mt-4 inline-flex items-center gap-1 text-xs font-semibold ${s.accentText}`}
                      >
                        Read Guide <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  </MotionReveal>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TenantDocsPage() {
  return (
    <TenantTemplateShell>
      <DocsListContent />
    </TenantTemplateShell>
  );
}
