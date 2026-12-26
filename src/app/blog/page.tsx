"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, FileText, Search } from "lucide-react";
import { api } from "@/lib/api";
import type { TenantBlogPost, TenantSiteSetting } from "@/types/cms.types";
import TenantTemplateShell, {
  useTenantTemplate,
} from "@/templates/TenantTemplateShell";
import { Skeleton } from "@/components/ui/Skeleton";
import { MotionReveal } from "@/components/ui/MotionReveal";

function BlogListContent() {
  const { template, siteName } = useTenantTemplate();
  const s = template.styles;

  const [posts, setPosts] = useState<TenantBlogPost[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const host =
          typeof window !== "undefined" ? window.location.host : "";
        const qs = new URLSearchParams({ host });
        if (selectedCategory !== "all") qs.set("category", selectedCategory);
        if (search.trim()) qs.set("search", search.trim());

        const res = await api.get<{
          settings: TenantSiteSetting;
          posts: TenantBlogPost[];
        }>(`/cms/public/blogs?${qs.toString()}`);

        if (active && res.data) {
          setPosts(res.data.posts || []);
          const fromSettings = res.data.settings?.blogCategories || [];
          const fromPosts = (res.data.posts || []).map((p) => p.category);
          setCategories(
            Array.from(new Set([...fromSettings, ...fromPosts].filter(Boolean)))
          );
        }
      } catch {
        if (active) setPosts([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [selectedCategory, search]);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-10 pb-14 sm:px-8">
      <div className="max-w-2xl">
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${s.badgeBg} ${s.badgeText}`}
        >
          {siteName} Blog
        </span>
        <h1 className={`mt-3 text-3xl font-bold sm:text-4xl ${s.headingFont}`}>
          Articles, Guides &amp; Study Insights
        </h1>
        <p className={`mt-2 text-sm sm:text-base ${s.textMuted}`}>
          Actionable tutorials, tips, and academy announcements written for our
          learners.
        </p>
      </div>

      {/* Search & Category Filter */}
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
            className={`w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm focus:outline-none ${s.cardBg} ${s.cardBorder} ${s.textPrimary}`}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-all ${
              selectedCategory === "all" ? s.primaryBtn : s.secondaryBtn
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-all ${
                selectedCategory === cat ? s.primaryBtn : s.secondaryBtn
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Posts Grid */}
      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className={`overflow-hidden rounded-2xl border ${s.cardBg} ${s.cardBorder}`}
            >
              <Skeleton className="aspect-video w-full rounded-none" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-5 w-5/6" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div
          className={`mt-10 rounded-2xl border p-12 text-center ${s.cardBg} ${s.cardBorder}`}
        >
          <FileText className={`mx-auto h-10 w-10 ${s.textMuted}`} />
          <h2 className="mt-3 text-lg font-bold">No Published Articles Yet</h2>
          <p className={`mt-1 text-sm ${s.textMuted}`}>
            Check back soon for new guides and updates from {siteName}.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, idx) => (
            <MotionReveal
              key={post._id}
              delay={(idx % 3) * 80}
              className="h-full"
            >
              <article
                className={`group flex h-full flex-col overflow-hidden rounded-2xl border transition-all duration-500 hover:-translate-y-1 hover:shadow-lg ${s.cardBg} ${s.cardBorder}`}
              >
                {post.featuredImage?.url && (
                  <Link
                    href={`/blog/${post.slug}`}
                    className="aspect-video w-full overflow-hidden bg-slate-800/20"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.featuredImage.url}
                      alt={post.featuredImage.alt || post.title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </Link>
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div
                    className={`mb-2 flex items-center gap-2 text-xs ${s.textMuted}`}
                  >
                    <span className="font-semibold">{post.category}</span>
                    <span>•</span>
                    <span>{post.readingTimeMinutes || 5} min read</span>
                  </div>
                  <h2 className="line-clamp-2 text-lg font-bold">
                    <Link href={`/blog/${post.slug}`} className="hover:underline">
                      {post.title}
                    </Link>
                  </h2>
                  <p className={`mt-2 line-clamp-3 flex-1 text-sm ${s.textMuted}`}>
                    {post.excerpt}
                  </p>
                  <Link
                    href={`/blog/${post.slug}`}
                    className={`mt-4 inline-flex items-center gap-1.5 text-xs font-semibold ${s.accentText}`}
                  >
                    Read Article <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            </MotionReveal>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TenantBlogPage() {
  return (
    <TenantTemplateShell>
      <BlogListContent />
    </TenantTemplateShell>
  );
}
