"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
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
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import CourseCard from "@/components/courses/CourseCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { detectTenantHost, type TenantHostInfo } from "@/lib/tenant";
import type { CourseItem, CoursesMeta } from "@/types/course.types";

function CoursesMarketplaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [tenantReady, setTenantReady] = useState(false);
  const [tenantInfo, setTenantInfo] = useState<TenantHostInfo>({
    isTenant: false,
  });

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

  useEffect(() => {
    setTenantInfo(detectTenantHost());
    setTenantReady(true);
  }, []);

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

  return (
    <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Badge variant="cyan" className="mb-3">
          {academyTitle} Catalog
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Explore {academyTitle} Courses
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Search, filter by category, level, or price, and enroll with instant
          seat confirmation.
        </p>
      </div>

      {/* Filter & Search Toolbar (Mobile-First) */}
      <div className="mb-8 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <Input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search courses by title or topic..."
              className="pl-10"
            />
          </div>

          <select
            aria-label="Category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-white/15 bg-black/70 px-3 text-sm text-white outline-none focus:border-indigo-500"
          >
            <option value="all">All Categories</option>
            {meta.categories.map((cat) => (
              <option key={cat} value={cat}>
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
            className="h-10 rounded-xl border border-white/15 bg-black/70 px-3 text-sm text-white outline-none focus:border-indigo-500"
          >
            <option value="">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          <select
            aria-label="Sort by"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-white/15 bg-black/70 px-3 text-sm text-white outline-none focus:border-indigo-500"
          >
            <option value="newest">Newest First</option>
            <option value="popular">Most Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <div className="flex gap-2">
            <Input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Min ৳"
            />
            <Input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Max ৳"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
          <span>
            Showing{" "}
            <strong className="text-white">{courses.length}</strong> of{" "}
            <strong className="text-white">{meta.total}</strong> courses
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
            />
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-rose-400" />
          <h2 className="mt-3 text-lg font-semibold text-white">
            Could not load courses
          </h2>
          <p className="mt-1 text-sm text-rose-200">{error}</p>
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
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-indigo-400" />
          <h2 className="mt-3 text-lg font-semibold text-white">
            No courses found
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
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
            {courses.map((course) => (
              <CourseCard key={course._id} course={course} />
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
              <span className="text-sm text-zinc-300">
                Page <strong className="text-white">{meta.page}</strong> of{" "}
                <strong className="text-white">{meta.totalPages}</strong>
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
    </main>
  );
}

export default function CoursesPage() {
  return (
    <div className="editorial-canvas relative flex min-h-screen flex-col bg-[#F7F5F0] text-[#16181D]">
      <SoftBackdrop />
      <Navbar />
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center text-[#57534E]">
            Loading courses...
          </div>
        }
      >
        <CoursesMarketplaceContent />
      </Suspense>
      <Footer />
    </div>
  );
}
