"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Calendar, Clock } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useTenantBrand } from "@/hooks/useTenantBrand";
import { TENANT_STARTER_BLOG_POSTS } from "@/data/tenantContent";

export default function TenantBlogListPage() {
  const { displayName } = useTenantBrand();

  return (
    <div className="editorial-canvas relative flex min-h-screen flex-col bg-[#F7F5F0] text-[#16181D]">
      <SoftBackdrop />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <Badge variant="default" className="mb-3">
            <BookOpen className="mr-1 h-3.5 w-3.5" />
            {displayName} Blog
          </Badge>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-[#16181D] sm:text-4xl">
            Study Guides, Tips &amp; Insights
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
            Practical learning frameworks, exam preparation strategies, and
            student success tips curated by {displayName}.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {TENANT_STARTER_BLOG_POSTS.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group block cursor-pointer"
            >
              <Card className="flex h-full flex-col justify-between p-6 transition-all duration-200 group-hover:-translate-y-1 group-hover:border-[#1B6B44]/50">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C]">
                    <Badge variant="default">{post.category}</Badge>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {post.readTime}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(post.publishedAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <h2 className="mt-4 font-serif text-xl font-bold text-[#16181D] transition group-hover:text-[#1B6B44]">
                    {post.title}
                  </h2>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#57534E]">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#EFECE6] pt-4 text-xs">
                  <span className="font-medium text-[#78716C]">
                    By {displayName} Editorial
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#1B6B44] transition-transform group-hover:translate-x-0.5">
                    Read Article
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
