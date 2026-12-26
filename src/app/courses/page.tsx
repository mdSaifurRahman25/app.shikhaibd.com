"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
} from "lucide-react";
import TenantTemplateShell, {
  useTenantTemplate,
} from "@/templates/TenantTemplateShell";
import { Skeleton, StorefrontSkeleton } from "@/components/ui/Skeleton";
import { MotionReveal } from "@/components/ui/MotionReveal";
import CourseCard from "@/components/courses/CourseCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { detectTenantHost, type TenantHostInfo } from "@/lib/tenant";
import type { CourseItem, CoursesMeta } from "@/types/course.types";

const emptySubscribe = () => () => {};

function CoursesMarketplaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { template } = useTenantTemplate();
  const s = template.styles;

  const tenantReady = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const tenantInfo = useMemo<TenantHostInfo>(
    () => (tenantReady ? detectTenantHost() : { isTenant: false }),
    [tenantReady]
  );

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [level, setLevel] = useState(searchParams.get("level") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [meta, setMeta] = useState<CoursesMeta>({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
    categories: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = useCallback(
    (overrides?: { page?: number }) => {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (category && category !== "all") params.set("category", category);
      if (level) params.set("level", level);
      if (sort && sort !== "newest") params.set("sort", sort);
      if (minPrice.trim()) params.set("minPrice", minPrice.trim());
      if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
      const targetPage = overrides?.page ?? page;
      if (targetPage > 1) params.set("page", String(targetPage));
      params.set("limit", "9");
      return params.toString();
    },
    [q, category, level, sort, minPrice, maxPrice, page]
  );

  const fetchCourses = useCallback(async () => {
    if (!tenantInfo.isTenant) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams(buildQueryString());
      if (tenantInfo.tenantSlug) {
        params.set("academySlug", tenantInfo.tenantSlug);
      } else if (tenantInfo.tenantHost) {
        params.set("tenantHost", tenantInfo.tenantHost);
      }
      const res = await api.get<CourseItem[]>(`/courses?${params.toString()}`);
      setCourses(res.data ?? []);
      if (res.meta) {
        setMeta(res.meta as unknown as CoursesMeta);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load courses. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [buildQueryString, tenantInfo]);

  // Debounce search & sync filters to URL searchParams (only inside tenant academies)
  useEffect(() => {
    if (!tenantReady || !tenantInfo.isTenant) return;
    const timer = setTimeout(() => {
      const qs = buildQueryString();
      const urlParams = new URLSearchParams(qs);
      urlParams.delete("limit");
      const cleanUrl = urlParams.toString()
        ? `/courses?${urlParams.toString()}`
        : "/courses";
      router.replace(cleanUrl, { scroll: false });
      void fetchCourses();
    }, 250);

    return () => clearTimeout(timer);
  }, [buildQueryString, fetchCourses, router, tenantReady, tenantInfo.isTenant]);

  const handleReset = () => {
    setQ("");
    setCategory("all");
    setLevel("");
    setSort("newest");
    setMinPrice("");
    setMaxPrice("");
    setPage(1);
  };

  if (!tenantReady) {
    return (
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <div className="h-44 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]" />
      </main>
    );
  }

  // Central SaaS domain (app.shikhaibd.com) does NOT expose a global cross-tenant marketplace.
  if (!tenantInfo.isTenant) {
    return (
      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 items-center px-4 py-16 sm:px-6">
        <div className="w-full rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400">
            <Building2 className="h-7 w-7" />
          </div>
          <Badge variant="cyan" className="mt-4">
            White-Label Multi-Tenant SaaS
          </Badge>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Courses Live Inside Each Academy Portal
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            ShikhaiBD is a white-label LMS platform — every academy hosts its own
            isolated course catalog, search, filters, and checkout on its dedicated
            subdomain or custom domain.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/login"
              className={cn(buttonVariants({ variant: "animated" }), "gap-2")}
            >
              Sign In to Workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pricing"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              View BDT Pricing Plans
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const academyTitle = meta.academyName || "Academy";

  const fieldClass = template.isDark
    ? "h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white outline-none focus:border-white/40"
    : "h-10 w-full rounded-xl border border-[#D8D3C8] bg-white px-3 text-sm text-[#16181D] outline-none focus:border-[#1B6B44]";

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pt-10 pb-14 sm:px-8">
      <div className="mb-8">
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${s.badgeBg} ${s.badgeText}`}
        >
          {academyTitle} Catalog
        </span>
        <h1
          className={`mt-3 text-3xl font-bold tracking-tight sm:text-4xl ${s.headingFont} ${s.textPrimary}`}
        >
          Explore {academyTitle} Courses
        </h1>
        <p className={`mt-2 text-sm sm:text-base ${s.textMuted}`}>
          Search, filter by category, level, or price, and enroll with instant
          seat confirmation.
        </p>
      </div>

      {/* Filter & Search Toolbar (100% Mobile-First & Theme-Aware) */}
      <div className={`mb-8 rounded-2xl border p-4 sm:p-5 ${s.cardBg} ${s.cardBorder}`}>
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative sm:col-span-2">
            <Search
              className={`pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 ${s.textMuted}`}
            />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search courses by title or topic..."
              className={`${fieldClass} pl-10`}
            />
          </div>

          <select
            aria-label="Category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className={fieldClass}
          >
            <option value="all" className="text-slate-900">
              All Categories
            </option>
            {meta.categories.map((cat) => (
              <option key={cat} value={cat} className="text-slate-900">
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Level"
            value={level}
            onChange={(e) => {
              setLevel(e.target.value);
              setPage(1);
            }}
            className={fieldClass}
          >
            <option value="" className="text-slate-900">
              All Levels
            </option>
            <option value="beginner" className="text-slate-900">
              Beginner
            </option>
            <option value="intermediate" className="text-slate-900">
              Intermediate
            </option>
            <option value="advanced" className="text-slate-900">
              Advanced
            </option>
          </select>

          <select
            aria-label="Sort by"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className={fieldClass}
          >
            <option value="newest" className="text-slate-900">
              Newest First
            </option>
            <option value="popular" className="text-slate-900">
              Most Popular
            </option>
            <option value="price_asc" className="text-slate-900">
              Price: Low to High
            </option>
            <option value="price_desc" className="text-slate-900">
              Price: High to Low
            </option>
          </select>

          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Min ৳"
              className={fieldClass}
            />
            <input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Max ৳"
              className={fieldClass}
            />
          </div>
        </div>

        <div
          className={`mt-3 flex flex-wrap items-center justify-between gap-2 text-xs ${s.textMuted}`}
        >
          <span>
            Showing{" "}
            <strong className={s.textPrimary}>{courses.length}</strong> of{" "}
            <strong className={s.textPrimary}>{meta.total}</strong> courses
          </span>
          <button
            type="button"
            onClick={handleReset}
            className={`inline-flex items-center gap-1 font-semibold cursor-pointer hover:underline ${s.accentText}`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>
      </div>

      {/* Loading State (Shimmer Skeletons) */}
      {loading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className={`overflow-hidden rounded-2xl border ${s.cardBg} ${s.cardBorder}`}
            >
              <Skeleton className="aspect-video w-full rounded-none" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-5 w-4/5" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-8 w-28 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-rose-500" />
          <h2 className={`mt-3 text-lg font-semibold ${s.textPrimary}`}>
            Could not load courses
          </h2>
          <p className="mt-1 text-sm text-rose-600">{error}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => void fetchCourses()}
          >
            Try Again
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && courses.length === 0 && (
        <div
          className={`rounded-2xl border p-12 text-center ${s.cardBg} ${s.cardBorder}`}
        >
          <BookOpen className={`mx-auto h-10 w-10 ${s.accentText}`} />
          <h2 className={`mt-3 text-lg font-semibold ${s.textPrimary}`}>
            No courses found
          </h2>
          <p className={`mt-1 text-sm ${s.textMuted}`}>
            Try adjusting your search query or clearing your active filters.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={handleReset}
          >
            Clear All Filters
          </Button>
        </div>
      )}

      {/* Course Grid */}
      {!loading && !error && courses.length > 0 && (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course, idx) => (
              <MotionReveal
                key={course._id}
                delay={(idx % 3) * 80}
                className="h-full"
              >
                <CourseCard course={course} />
              </MotionReveal>
            ))}
          </div>

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <span className={`text-sm ${s.textMuted}`}>
                Page <strong className={s.textPrimary}>{meta.page}</strong> of{" "}
                <strong className={s.textPrimary}>{meta.totalPages}</strong>
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function CoursesPage() {
  return (
    <TenantTemplateShell>
      <Suspense fallback={<StorefrontSkeleton />}>
        <CoursesMarketplaceContent />
      </Suspense>
    </TenantTemplateShell>
  );
}
