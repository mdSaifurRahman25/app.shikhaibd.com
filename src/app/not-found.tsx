"use client";

import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Compass } from "lucide-react";
import TenantTemplateShell, {
  useTenantTemplate,
} from "@/templates/TenantTemplateShell";

function NotFoundContent() {
  const { template, siteName } = useTenantTemplate();
  const s = template.styles;

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-5 py-24 text-center sm:px-8">
      <div
        className={`flex h-16 w-16 items-center justify-center rounded-2xl ${s.badgeBg} ${s.badgeText}`}
      >
        <Compass className="h-8 w-8" />
      </div>
      <span
        className={`mt-5 inline-flex rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider ${s.badgeBg} ${s.badgeText}`}
      >
        Error 404
      </span>
      <h1 className={`mt-3 text-3xl font-bold sm:text-4xl ${s.headingFont}`}>
        Page Not Found
      </h1>
      <p className={`mt-3 max-w-md text-sm leading-relaxed sm:text-base ${s.textMuted}`}>
        The page you are looking for does not exist or may have been moved.
        Return to {siteName} homepage or explore our courses.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-all ${s.primaryBtn}`}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          href="/courses"
          className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-all ${s.secondaryBtn}`}
        >
          <BookOpen className="h-4 w-4" />
          Browse Courses
        </Link>
      </div>
    </div>
  );
}

export default function GlobalNotFoundPage() {
  return (
    <Suspense fallback={null}>
      <TenantTemplateShell>
        <NotFoundContent />
      </TenantTemplateShell>
    </Suspense>
  );
}
