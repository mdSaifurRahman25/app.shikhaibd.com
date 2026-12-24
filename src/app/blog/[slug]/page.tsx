"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, CheckCircle2, Clock } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useTenantBrand } from "@/hooks/useTenantBrand";
import { TENANT_STARTER_BLOG_POSTS } from "@/data/tenantContent";

export default function TenantBlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { displayName } = useTenantBrand();
  const post = TENANT_STARTER_BLOG_POSTS.find((p) => p.slug === slug);

  return (
    <div className="editorial-canvas relative flex min-h-screen flex-col bg-[#F7F5F0] text-[#16181D]">
      <SoftBackdrop />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href="/blog"
          className="mb-6 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#57534E] transition hover:text-[#16181D]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Articles
        </Link>

        {!post ? (
          <Card className="p-10 text-center">
            <h1 className="font-serif text-2xl font-bold text-[#16181D]">
              Article Not Found
            </h1>
            <p className="mt-2 text-sm text-[#57534E]">
              The article you are looking for does not exist or was moved.
            </p>
            <Link
              href="/blog"
              className={cn(
                buttonVariants({ variant: "default", size: "sm" }),
                "mt-5"
              )}
            >
              Browse All Articles
            </Link>
          </Card>
        ) : (
          <article className="space-y-8">
            <header className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#78716C]">
                <Badge variant="default">{post.category}</Badge>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {post.readTime}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(post.publishedAt).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>

              <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-[#16181D] sm:text-4xl">
                {post.title}
              </h1>

              <p className="text-base leading-relaxed text-[#57534E]">
                {post.excerpt}
              </p>

              <p className="text-xs font-medium text-[#78716C]">
                Published by{" "}
                <strong className="text-[#16181D]">{displayName}</strong>
              </p>
            </header>

            <Card className="space-y-7 p-6 sm:p-8">
              {post.sections.map((section) => (
                <section key={section.heading} className="space-y-3">
                  <h2 className="font-serif text-xl font-bold text-[#16181D]">
                    {section.heading}
                  </h2>
                  <p className="text-sm leading-7 text-[#44403C]">
                    {section.body}
                  </p>
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="space-y-2 pt-1">
                      {section.bullets.map((b) => (
                        <li
                          key={b}
                          className="flex items-start gap-2 text-sm leading-6 text-[#292524]"
                        >
                          <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#1B6B44]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </Card>

            <Card className="dark-banner flex flex-col justify-between gap-4 border-[#1F3D2E] bg-[#122019] p-6 text-white sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#86EFAC]">
                  Ready to Start Learning?
                </p>
                <p className="mt-1 font-serif text-lg font-bold text-white">
                  Explore Structured Courses at {displayName}
                </p>
              </div>
              <Link
                href="/courses"
                className={cn(
                  buttonVariants({ variant: "default", size: "sm" }),
                  "shrink-0 bg-[#22C55E] font-semibold text-[#0A140F] hover:bg-[#16A34A] hover:text-white"
                )}
              >
                Browse Courses →
              </Link>
            </Card>
          </article>
        )}
      </main>

      <Footer />
    </div>
  );
}
