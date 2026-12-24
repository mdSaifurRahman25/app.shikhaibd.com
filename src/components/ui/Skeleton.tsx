import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "shimmer-skeleton rounded-xl border border-white/[0.06]",
        className
      )}
    />
  );
}

/** Full SaaS Workspace Skeleton (Sidebar + Header + KPI Cards + Banner) */
export function WorkspaceSkeleton() {
  return (
    <div className="flex min-h-screen bg-black text-white">
      {/* Sidebar Skeleton */}
      <aside className="hidden h-screen w-64 shrink-0 flex-col border-r border-white/10 bg-black/80 p-4 lg:flex">
        <Skeleton className="h-9 w-36" />
        <div className="mt-6 space-y-2 border-t border-white/10 pt-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
        <div className="mt-6 space-y-2.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-xl" />
          ))}
        </div>
        <div className="mt-auto pt-4">
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      </aside>

      {/* Main Column Skeleton */}
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-white/10 px-6">
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-24" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="hidden h-9 w-28 sm:block" />
            <Skeleton className="h-9 w-28" />
            <Skeleton className="h-9 w-9 rounded-full" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-6 lg:p-8">
          <DashboardContentSkeleton />
        </main>
      </div>
    </div>
  );
}

/** Inner Dashboard Content Skeleton (Header + 4 KPI Cards + Banner + Grid) */
export function DashboardContentSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2.5">
        <Skeleton className="h-6 w-40 rounded-full" />
        <Skeleton className="h-9 w-64 sm:w-80" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-4 w-4 rounded-md" />
            </div>
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3 w-28" />
          </div>
        ))}
      </div>

      <Skeleton className="h-24 w-full rounded-2xl" />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <CourseCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

/** Square-proportioned Course Card Skeleton */
export function CourseCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
      <Skeleton className="aspect-[4/3] w-full rounded-none border-0" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3.5 w-36" />
        <div className="flex gap-2 border-t border-white/10 pt-3">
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
        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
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
    <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-24" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-4 py-2">
          <div className="space-y-1.5 flex-1">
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
