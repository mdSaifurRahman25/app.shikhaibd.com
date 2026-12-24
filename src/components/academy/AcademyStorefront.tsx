"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, BookOpen, Globe, GraduationCap, MessageCircle } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import CourseCard from "@/components/courses/CourseCard";
import AcademyAboutSection from "@/components/academy/AcademyAboutSection";
import AcademyContactSection from "@/components/academy/AcademyContactSection";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { CourseCardSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import type { CourseInstructorSummary, CourseItem } from "@/types/course.types";

interface AcademyData {
  academy: CourseInstructorSummary & {
    customDomain?: string;
    subscriptionPlan?: string;
  };
  courses: CourseItem[];
}

interface AcademyStorefrontProps {
  mode: "slug" | "host";
  identifier: string;
}

export default function AcademyStorefront({
  mode,
  identifier,
}: AcademyStorefrontProps) {
  const [data, setData] = useState<AcademyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!identifier) return;
    let active = true;

    const loadAcademy = async () => {
      setLoading(true);
      setError(null);
      try {
        const endpoint =
          mode === "slug"
            ? `/courses/academy/${encodeURIComponent(identifier)}`
            : `/tenants/resolve?host=${encodeURIComponent(identifier)}`;
        const res = await api.get<AcademyData>(endpoint);
        if (active) setData(res.data ?? null);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Academy storefront could not be found."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadAcademy();
    return () => {
      active = false;
    };
  }, [mode, identifier]);

  return (
    <div className="editorial-canvas relative flex min-h-screen flex-col bg-[#F7F5F0] text-[#16181D]">
      <SoftBackdrop />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        {loading && (
          <div className="space-y-8">
            <Skeleton className="h-52 w-full rounded-2xl" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <CourseCardSkeleton key={idx} />
              ))}
            </div>
          </div>
        )}

        {!loading && error && (
          <Card className="border-rose-500/30 bg-rose-500/10 p-10 text-center">
            <AlertCircle className="mx-auto h-9 w-9 text-rose-400" />
            <h1 className="mt-3 text-xl font-semibold text-white">
              Academy Not Found
            </h1>
            <p className="mt-1 text-sm text-rose-200">{error}</p>
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "mt-5"
              )}
            >
              Go to Sign In
            </Link>
          </Card>
        )}

        {!loading && !error && data && (
          <>
            {/* Branded Multi-Tenant Academy Hero */}
            <section className="dark-banner mb-12 rounded-2xl border border-[#1F3D2E] bg-gradient-to-br from-[#122019] via-[#15281F] to-[#193326] p-6 text-white shadow-sm sm:p-10">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                <div className="max-w-2xl">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <Badge variant="cyan">
                      <Globe className="h-3.5 w-3.5" />
                      {data.academy.customDomain ||
                        `${data.academy.academySlug}.shikhaibd.com`}
                    </Badge>
                    <Badge variant="default">Verified Academy</Badge>
                  </div>

                  <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    {data.academy.academyName || `${data.academy.name} Academy`}
                  </h1>

                  <p className="mt-2 text-sm text-zinc-300">
                    Led by <strong>{data.academy.name}</strong>
                    {data.academy.academyBrand?.tagline
                      ? ` — ${data.academy.academyBrand.tagline}`
                      : ""}
                  </p>

                  {data.academy.academyBrand?.bio && (
                    <p className="mt-3 text-sm leading-6 text-zinc-400">
                      {data.academy.academyBrand.bio}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row md:flex-col">
                  <Link
                    href="/register"
                    className={cn(buttonVariants({ variant: "animated" }))}
                  >
                    <GraduationCap className="h-4 w-4" />
                    Student Sign Up
                  </Link>
                  <Link
                    href="/login"
                    className={cn(buttonVariants({ variant: "outline" }))}
                  >
                    Student / Staff Login
                  </Link>
                </div>
              </div>
            </section>

            {/* Academy Courses */}
            <section>
              <div className="mb-6 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-xl font-semibold text-white">
                  <BookOpen className="h-5 w-5 text-indigo-400" />
                  Published Courses ({data.courses.length})
                </h2>
                <Link
                  href="/dashboard/support"
                  className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Need Help? Contact Support
                </Link>
              </div>

              {data.courses.length === 0 ? (
                <Card className="p-10 text-center text-sm text-zinc-400">
                  No courses published in this academy yet. Check back soon!
                </Card>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {data.courses.map((course) => (
                    <CourseCard key={course._id} course={course} />
                  ))}
                </div>
              )}
            </section>

            <div className="mt-12 border-t border-[#E8E4DC]">
              <AcademyAboutSection compact />
            </div>

            <div className="border-t border-[#E8E4DC]">
              <AcademyContactSection compact />
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
