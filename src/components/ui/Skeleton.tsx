import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("shimmer-skeleton rounded-lg", className)}
    />
  );
}

function SidebarSkeletonBar({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-xl bg-white/[0.07]", className)}
    />
  );
}

/** Full SaaS Workspace Skeleton (Exact #16181D Sidebar + White Topbar + #F7F5F0 Warm Cream Canvas) */
export function StorefrontSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#16181D]">
      <header className="border-b border-[#E6E2D8] bg-[#FAF9F5]/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-9 w-9 rounded-lg" />
            <Skeleton className="h-5 w-36" />
          </div>
          <div className="hidden items-center gap-5 md:flex">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-4 w-14" />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-20 rounded-xl" />
            <Skeleton className="h-9 w-20 rounded-xl" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl space-y-4 text-center">
          <Skeleton className="mx-auto h-6 w-44 rounded-full" />
          <Skeleton className="mx-auto h-12 w-full max-w-xl" />
          <Skeleton className="mx-auto h-5 w-4/5" />
          <div className="flex justify-center gap-3 pt-4">
            <Skeleton className="h-11 w-40 rounded-xl" />
            <Skeleton className="h-11 w-36 rounded-xl" />
          </div>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-[#E6E2D8] bg-white"
            >
              <Skeleton className="aspect-video w-full rounded-none" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-5/6" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

/** Full SaaS Workspace Skeleton (Exact #16181D Sidebar + White Topbar + #F7F5F0 Warm Cream Canvas) */
export function WorkspaceSkeleton() {
  return (
    <div className="flex min-h-screen bg-[#F7F5F0] text-[#16181D]">
      {/* Exact 244px Deep Charcoal Sidebar Skeleton */}
      <aside className="hidden h-screen w-[244px] shrink-0 flex-col border-r border-white/[0.07] bg-[#16181D] lg:flex">
        <div className="flex h-14 items-center gap-2.5 border-b border-white/[0.07] px-4">
          <SidebarSkeletonBar className="h-7 w-7 rounded-lg" />
          <SidebarSkeletonBar className="h-4 w-28" />
        </div>
        <div className="px-3 pt-3 pb-1">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#1F2229] px-3 py-2.5">
            <SidebarSkeletonBar className="h-7 w-7 shrink-0 rounded-lg" />
            <div className="flex-1 space-y-1.5">
              <SidebarSkeletonBar className="h-2.5 w-14" />
              <SidebarSkeletonBar className="h-3 w-28" />
            </div>
          </div>
        </div>
        <div className="flex-1 space-y-2 px-3 py-4">
          <SidebarSkeletonBar className="mb-2 h-2.5 w-16" />
          {Array.from({ length: 7 }).map((_, i) => (
            <SidebarSkeletonBar key={i} className="h-9 w-full rounded-xl" />
          ))}
        </div>
        <div className="border-t border-white/[0.07] p-3">
          <SidebarSkeletonBar className="h-9 w-full rounded-xl" />
        </div>
      </aside>

      {/* Main Column Skeleton */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-[#E8E4DC] bg-white/95 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="flex items-center gap-2.5">
            <Skeleton className="hidden h-8 w-24 rounded-lg sm:block" />
            <Skeleton className="h-8 w-28 rounded-full" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <DashboardContentSkeleton />
        </main>
      </div>
    </div>
  );
}

/** Inner Dashboard Content Skeleton (Crisp White Cards on Warm Cream — Zero Eye Strain) */
export function DashboardContentSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-5 w-36 rounded-full" />
        <Skeleton className="h-8 w-56 sm:w-72" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-2xl border border-[#E8E4DC] bg-white p-5 shadow-[0_1px_3px_rgba(22,24,29,0.03)]"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-8 w-8 rounded-xl" />
            </div>
            <Skeleton className="h-7 w-20" />
            <Skeleton className="h-3 w-28" />
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-2xl border border-[#E8E4DC] bg-white p-5 shadow-[0_1px_3px_rgba(22,24,29,0.03)]"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-8 w-8 rounded-xl" />
            </div>
            <Skeleton className="h-7 w-24" />
            <Skeleton className="h-3 w-36" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E8E4DC] bg-white p-6 shadow-[0_1px_3px_rgba(22,24,29,0.03)]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <Skeleton className="h-3 w-36" />
            <Skeleton className="h-5 w-60" />
            <Skeleton className="h-3.5 w-80 max-w-full" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-9 w-24 rounded-xl" />
            <Skeleton className="h-9 w-32 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Square-proportioned Course Card Skeleton */
export function CourseCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E8E4DC] bg-white shadow-[0_1px_3px_rgba(22,24,29,0.03)]">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3.5 w-36" />
        <div className="flex gap-2 border-t border-[#EFECE6] pt-3">
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-16" />
        </div>
      </div>
    </div>
  );
}

/** Video Lesson Player Skeleton (16:9 Video + Syllabus Sidebar) */
export function LessonPlayerSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="mb-6 h-5 w-40" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Skeleton className="aspect-video w-full rounded-2xl" />
          <div className="space-y-2.5">
            <Skeleton className="h-7 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <Skeleton className="h-44 w-full rounded-2xl" />
        </div>
        <div className="space-y-3 rounded-2xl border border-[#E8E4DC] bg-white p-5">
          <Skeleton className="h-5 w-40" />
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Table / List Rows Skeleton */
export function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 rounded-2xl border border-[#E8E4DC] bg-white p-5">
      <div className="flex items-center justify-between border-b border-[#EFECE6] pb-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-24" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-4 py-2">
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-8 w-24" />
        </div>
      ))}
    </div>
  );
}
