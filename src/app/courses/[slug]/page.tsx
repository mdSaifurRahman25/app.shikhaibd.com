"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Clock,
  Lock,
  PlayCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import type { CourseDetails } from "@/types/course.types";

function CourseDetailsContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const [course, setCourse] = useState<CourseDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;

    const loadCourse = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get<CourseDetails>(`/courses/${slug}`);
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
    <div className="relative flex min-h-screen flex-col bg-black text-white">
      <SoftBackdrop />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/courses"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Courses
        </Link>

        {loading && (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="h-96 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03] lg:col-span-2" />
            <div className="h-80 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]" />
          </div>
        )}

        {!loading && error && (
          <Card className="border-rose-500/30 bg-rose-500/10 p-8 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-rose-400" />
            <h1 className="mt-3 text-xl font-semibold">Course not available</h1>
            <p className="mt-1 text-sm text-rose-200">{error}</p>
            <Link
              href="/courses"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-4")}
            >
              Browse All Courses
            </Link>
          </Card>
        )}

        {!loading && !error && course && (
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Left: Overview & Curriculum */}
            <div className="space-y-6 lg:col-span-2">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="aspect-video w-full object-cover"
                />
              </div>

              <div>
                <div className="mb-3 flex flex-wrap gap-2">
                  <Badge variant="default">{course.category}</Badge>
                  <Badge variant="cyan" className="capitalize">
                    {course.level}
                  </Badge>
                </div>

                <h1 className="text-2xl font-bold text-white sm:text-3xl">
                  {course.title}
                </h1>

                {instructor && (
                  <p className="mt-2 text-sm text-zinc-400">
                    Instructor:{" "}
                    <span className="font-medium text-white">
                      {instructor.name}
                    </span>
                    {instructor.academySlug && (
                      <>
                        {" "}
                        &bull;{" "}
                        <Link
                          href={`/academy/${instructor.academySlug}`}
                          className="text-cyan-400 hover:underline"
                        >
                          {instructor.academyName || instructor.academySlug}
                        </Link>
                      </>
                    )}
                  </p>
                )}

                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-zinc-300">
                  {course.description}
                </p>
              </div>

              {/* Curriculum Section */}
              <Card className="p-6">
                <div className="mb-4 flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-indigo-400" />
                  <h2 className="text-lg font-semibold text-white">
                    Course Curriculum
                  </h2>
                </div>

                {course.modules.length === 0 ? (
                  <p className="text-sm text-zinc-400">
                    Curriculum modules will be unlocked inside the student
                    lesson player after enrollment.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {course.modules.map((mod, mIdx) => (
                      <div
                        key={`${mod.title}-${mIdx}`}
                        className="rounded-xl border border-white/10 bg-black/50 p-4"
                      >
                        <h3 className="text-sm font-semibold text-white">
                          Module {mod.order || mIdx + 1}: {mod.title}
                        </h3>
                        <ul className="mt-3 space-y-2">
                          {mod.lessons.map((lesson, lIdx) => (
                            <li
                              key={`${lesson.title}-${lIdx}`}
                              className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.03] px-3 py-2 text-xs text-zinc-300"
                            >
                              <span className="flex items-center gap-2">
                                {lesson.isFreePreview ? (
                                  <PlayCircle className="h-4 w-4 text-cyan-400" />
                                ) : (
                                  <Lock className="h-3.5 w-3.5 text-zinc-500" />
                                )}
                                {lesson.title}
                              </span>
                              <span className="flex shrink-0 items-center gap-1 text-zinc-400">
                                <Clock className="h-3 w-3" />
                                {lesson.durationMinutes}m
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Right: Sticky Enrollment Card */}
            <div>
              <Card className="sticky top-24 p-6">
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-bold text-white">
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
              </Card>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function CourseDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-black text-zinc-400">
          Loading course details...
        </div>
      }
    >
      <CourseDetailsContent />
    </Suspense>
  );
}
