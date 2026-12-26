"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Lock,
  PlayCircle,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import TenantTemplateShell, {
  useTenantTemplate,
} from "@/templates/TenantTemplateShell";
import { Skeleton, StorefrontSkeleton } from "@/components/ui/Skeleton";
import { resolveCourseCover } from "@/lib/course-cover";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { detectTenantHost } from "@/lib/tenant";
import { parseVideoEmbed } from "@/lib/videoEmbed";
import type { CourseDetails, CourseLessonPreview } from "@/types/course.types";

function CourseDetailsContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const { template } = useTenantTemplate();
  const s = template.styles;

  const [course, setCourse] = useState<CourseDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [previewLesson, setPreviewLesson] =
    useState<CourseLessonPreview | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;

    const loadCourse = async () => {
      setLoading(true);
      setError(null);
      try {
        const tenant = detectTenantHost();
        const query = new URLSearchParams();
        if (tenant.tenantSlug) query.set("academySlug", tenant.tenantSlug);
        else if (tenant.tenantHost) query.set("tenantHost", tenant.tenantHost);
        const qs = query.toString() ? `?${query.toString()}` : "";
        const res = await api.get<CourseDetails>(`/courses/${slug}${qs}`);
        if (active) setCourse(res.data ?? null);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load course details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadCourse();
    return () => {
      active = false;
    };
  }, [slug]);

  const instructor =
    course && typeof course.instructorId === "object"
      ? course.instructorId
      : null;
  const isFull = course ? course.remainingSeats <= 0 : false;
  const seatPercent = course
    ? Math.min(100, Math.round((course.enrolledCount / course.seatLimit) * 100))
    : 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pt-10 pb-14 sm:px-8">
      <div>
        <Link
          href="/courses"
          className={`mb-6 inline-flex items-center gap-1.5 text-sm font-semibold ${s.accentText} hover:underline`}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Courses
        </Link>

        {loading && (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-40 w-full rounded-2xl" />
            </div>
            <Skeleton className="h-80 w-full rounded-2xl" />
          </div>
        )}

        {!loading && error && (
          <Card className="border-rose-500/30 bg-rose-500/10 p-8 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-rose-500" />
            <h1 className={`mt-3 text-xl font-semibold ${s.textPrimary}`}>
              Course not available
            </h1>
            <p className="mt-1 text-sm text-rose-600">{error}</p>
            <Link
              href="/courses"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "mt-4"
              )}
            >
              Browse All Courses
            </Link>
          </Card>
        )}

        {!loading && !error && course && (
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Left: Overview & Curriculum (Immediately visible above the fold!) */}
            <div className="space-y-6 lg:col-span-2">
              <div
                className={`rounded-3xl border p-6 sm:p-8 ${s.cardBg} ${s.cardBorder}`}
              >
                <div className="mb-3 flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${s.badgeBg} ${s.badgeText}`}
                  >
                    {course.category}
                  </span>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${s.cardBorder} ${s.textMuted}`}
                  >
                    {course.level}
                  </span>
                </div>

                <h1
                  className={`text-2xl font-bold leading-snug sm:text-3xl lg:text-4xl ${s.headingFont} ${s.textPrimary}`}
                >
                  {course.title}
                </h1>

                {instructor && (
                  <p className={`mt-3 text-sm ${s.textMuted}`}>
                    Instructor:{" "}
                    <span className={`font-semibold ${s.textPrimary}`}>
                      {instructor.name}
                    </span>
                    {instructor.academySlug && (
                      <>
                        {" "}
                        &bull;{" "}
                        <Link
                          href="/"
                          className={`font-semibold ${s.accentText} hover:underline`}
                        >
                          {instructor.academyName || instructor.academySlug}
                        </Link>
                      </>
                    )}
                  </p>
                )}

                <p
                  className={`mt-5 whitespace-pre-line text-sm leading-7 sm:text-base ${s.textMuted}`}
                >
                  {course.description}
                </p>
              </div>

              {/* Who Is This Course For? */}
              {(() => {
                const audienceList =
                  course.targetAudience && course.targetAudience.length > 0
                    ? course.targetAudience
                    : [
                        `Learners looking for a structured ${course.level} program in ${course.category}.`,
                        "Students who want clear video explanations, practice notes, and verified certificates.",
                        "Anyone preparing for upcoming exams, career growth, or practical mastery at their own pace.",
                      ];
                return (
                  <Card
                    className={`rounded-3xl border p-6 sm:p-7 ${s.cardBg} ${s.cardBorder}`}
                  >
                    <h2
                      className={`text-lg font-bold sm:text-xl ${s.headingFont} ${s.textPrimary}`}
                    >
                      Who Is This Course For?
                    </h2>
                    <ul className="mt-4 space-y-2.5">
                      {audienceList.map((point, idx) => (
                        <li
                          key={idx}
                          className={`flex items-start gap-2.5 text-sm leading-relaxed ${s.textMuted}`}
                        >
                          <CheckCircle2
                            className={`mt-0.5 h-4 w-4 shrink-0 ${s.accentText}`}
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                );
              })()}

              {/* Curriculum Section (Crisp Contrast for Both Light & Dark Templates) */}
              <Card
                className={`rounded-3xl border p-6 sm:p-7 ${s.cardBg} ${s.cardBorder}`}
              >
                <div className="mb-5 flex items-center gap-2.5">
                  <BookOpen className={`h-5 w-5 ${s.accentText}`} />
                  <h2
                    className={`text-lg font-bold sm:text-xl ${s.headingFont} ${s.textPrimary}`}
                  >
                    Course Curriculum
                  </h2>
                </div>

                {course.modules.length === 0 ? (
                  <p className={`text-sm ${s.textMuted}`}>
                    Curriculum modules will be unlocked inside the student
                    lesson player after enrollment.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {course.modules.map((mod, mIdx) => {
                      const cleanModTitle = /^module\s+\d+/i.test(
                        mod.title.trim()
                      )
                        ? mod.title
                        : `Module ${mod.order || mIdx + 1}: ${mod.title}`;
                      return (
                        <div
                          key={`${mod.title}-${mIdx}`}
                          className={`rounded-2xl border p-4 ${
                            template.isDark
                              ? "border-white/10 bg-white/[0.03]"
                              : "border-[#E6E2D8] bg-[#FAF9F5]"
                          }`}
                        >
                          <h3
                            className={`text-sm font-bold ${s.textPrimary}`}
                          >
                            {cleanModTitle}
                          </h3>
                          <ul className="mt-3 space-y-2">
                            {mod.lessons.map((lesson, lIdx) =>
                              lesson.isFreePreview ? (
                                <li key={`${lesson.title}-${lIdx}`}>
                                  <button
                                    type="button"
                                    onClick={() => setPreviewLesson(lesson)}
                                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                                      template.isDark
                                        ? "border-cyan-500/30 bg-cyan-500/10 text-white hover:border-cyan-400/60"
                                        : "border-[#1B6B44]/25 bg-white text-[#16181D] shadow-xs hover:border-[#1B6B44]/60"
                                    }`}
                                  >
                                    <span className="flex min-w-0 items-center gap-2">
                                      <PlayCircle
                                        className={`h-4 w-4 shrink-0 ${s.accentText}`}
                                      />
                                      <span className="truncate font-semibold">
                                        {lesson.title}
                                      </span>
                                    </span>
                                    <span className="flex shrink-0 items-center gap-2">
                                      <span
                                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${s.badgeBg} ${s.badgeText}`}
                                      >
                                        Free Preview
                                      </span>
                                      <span
                                        className={`flex items-center gap-1 ${s.textMuted}`}
                                      >
                                        <Clock className="h-3 w-3" />
                                        {lesson.durationMinutes}m
                                      </span>
                                    </span>
                                  </button>
                                </li>
                              ) : (
                                <li
                                  key={`${lesson.title}-${lIdx}`}
                                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs ${
                                    template.isDark
                                      ? "border-white/5 bg-white/[0.02] text-slate-400"
                                      : "border-[#E6E2D8]/80 bg-white/70 text-[#57534E]"
                                  }`}
                                >
                                  <span className="flex min-w-0 items-center gap-2">
                                    <Lock className="h-3.5 w-3.5 shrink-0 opacity-60" />
                                    <span className="truncate font-medium">
                                      {lesson.title}
                                    </span>
                                  </span>
                                  <span className="flex shrink-0 items-center gap-1 opacity-70">
                                    <Clock className="h-3 w-3" />
                                    {lesson.durationMinutes}m
                                  </span>
                                </li>
                              )
                            )}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </div>

            {/* Right: Compact Cover + Sticky Enrollment Card (Udemy/Coursera Style) */}
            <div>
              <Card
                className={`sticky top-24 overflow-hidden border ${s.cardBg} ${s.cardBorder}`}
              >
                <div className="aspect-video w-full overflow-hidden bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolveCourseCover(course)}
                    alt={course.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-baseline justify-between">
                    <span className={`text-3xl font-bold ${s.textPrimary}`}>
                      {course.price === 0
                      ? "Free"
                      : `৳${course.price.toLocaleString("en-BD")}`}
                  </span>
                  <Badge variant={isFull ? "destructive" : "success"}>
                    {isFull
                      ? "Batch Full"
                      : `${course.remainingSeats} seats left`}
                  </Badge>
                </div>

                {/* Live Seat Capacity Bar */}
                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      Batch Capacity
                    </span>
                    <span>
                      {course.enrolledCount} / {course.seatLimit} enrolled
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                      style={{ width: `${seatPercent}%` }}
                    />
                  </div>
                </div>

                <div className="mt-6">
                  {isFull ? (
                    <button
                      type="button"
                      disabled
                      className={cn(
                        buttonVariants({ variant: "outline", size: "lg" }),
                        "w-full cursor-not-allowed opacity-60"
                      )}
                    >
                      All Seats Filled
                    </button>
                  ) : (
                    <Link
                      href={`/checkout/${course._id}`}
                      className={cn(
                        buttonVariants({ variant: "animated", size: "lg" }),
                        "w-full"
                      )}
                    >
                      Enroll &amp; Pay Now
                    </Link>
                  )}
                </div>

                <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs text-zinc-400">
                  <p className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    Server-verified SSLCommerz &amp; EPS checkout
                  </p>
                  <p className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-indigo-400" />
                    Video lessons, reading notes, PDFs &amp; Q&amp;A comments
                  </p>
                </div>
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>

      {/* Public Free Preview Modal (No Login Required!) */}
      {previewLesson && (() => {
        const parsedPreview = parseVideoEmbed(previewLesson.videoUrl);
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            onClick={() => setPreviewLesson(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              onContextMenu={(e) => e.preventDefault()}
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 bg-zinc-950 p-5 shadow-2xl sm:p-6"
            >
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <Badge variant="cyan" className="mb-1.5">
                    Free Preview Lesson
                  </Badge>
                  <h3 className="text-lg font-bold text-white">
                    {previewLesson.title}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close preview"
                  onClick={() => setPreviewLesson(null)}
                  className="rounded-lg border border-white/10 p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {parsedPreview && (
                <div className="overflow-hidden rounded-xl border border-white/10 bg-black">
                  {parsedPreview.provider === "direct" ? (
                    <video
                      src={parsedPreview.embedUrl}
                      controls
                      controlsList="nodownload"
                      disablePictureInPicture
                      className="aspect-video w-full"
                    />
                  ) : (
                    <iframe
                      src={parsedPreview.embedUrl}
                      title={previewLesson.title}
                      className="aspect-video w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    />
                  )}
                </div>
              )}

              {previewLesson.textContent && (
                <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
                    <FileText className="h-3.5 w-3.5" />
                    Lesson Notes
                  </p>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                    {previewLesson.textContent}
                  </p>
                </div>
              )}

              {previewLesson.attachments &&
                previewLesson.attachments.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                      <ExternalLink className="h-3.5 w-3.5" />
                      Preview Resources (View-Only)
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {previewLesson.attachments.map((att, idx) => (
                        <a
                          key={`${att.title}-${idx}`}
                          href={att.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs text-white hover:border-cyan-400/50"
                        >
                          <span className="truncate font-medium">
                            {att.title}
                          </span>
                          <Badge variant="muted" className="ml-2">
                            View
                          </Badge>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

              {!parsedPreview &&
                !previewLesson.textContent &&
                (!previewLesson.attachments ||
                  previewLesson.attachments.length === 0) && (
                  <p className="py-8 text-center text-sm text-zinc-400">
                    No preview media has been added to this lesson yet.
                  </p>
                )}

              {course && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <p className="text-xs text-zinc-400">
                    Like what you see? Enroll to unlock all modules &amp;
                    lessons.
                  </p>
                  <Link
                    href={`/checkout/${course._id}`}
                    className={cn(
                      buttonVariants({ variant: "animated", size: "sm" })
                    )}
                  >
                    Enroll &amp; Unlock Full Course
                  </Link>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}

export default function CourseDetailsPage() {
  return (
    <Suspense fallback={<StorefrontSkeleton />}>
      <TenantTemplateShell>
        <CourseDetailsContent />
      </TenantTemplateShell>
    </Suspense>
  );
}

void Navbar;
void Footer;
void SoftBackdrop;
