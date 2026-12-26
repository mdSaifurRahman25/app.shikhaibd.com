import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import type { PublicStorefrontBundle, TenantTemplateId } from "@/types/cms.types";
import { getTemplateById } from "./registry";
import TenantTemplateShell from "./TenantTemplateShell";

interface StorefrontRendererProps {
  bundle: PublicStorefrontBundle;
  previewTemplateId?: string | null;
}

export default function StorefrontRenderer({
  bundle,
  previewTemplateId,
}: StorefrontRendererProps) {
  const { academy, settings, courses, recentBlogs } = bundle;
  const activeTemplateId = (previewTemplateId ||
    settings.templateId ||
    "editorial-emerald") as TenantTemplateId;
  const tpl = getTemplateById(activeTemplateId);
  const s = tpl.styles;

  const siteName = settings.siteName || academy.academyName || academy.name;
  const tagline =
    settings.siteTagline ||
    `Master in-demand skills with structured courses, live mentorship, and verified certificates at ${siteName}.`;

  const sections = settings.sections || {
    showHero: true,
    showStats: true,
    showCourses: true,
    showFeatures: true,
    showTestimonials: true,
    showBlog: true,
    showFaq: true,
    showCta: true,
  };

  const heroHeadline =
    settings.hero?.headline ||
    (tpl.id === "classic-institution"
      ? `Academic Excellence & Modern Learning at ${siteName}`
      : tpl.id === "coaching-hub"
      ? `Crack Your Next Goal with ${siteName}`
      : tpl.id === "creator-pulse"
      ? `Learn Faster. Build Real Projects with ${siteName}`
      : `Build Career-Ready Skills with ${siteName}`);

  const heroSubheadline = settings.hero?.subheadline || tagline;
  const heroBadge =
    settings.hero?.badge ||
    (tpl.id === "classic-institution"
      ? "Official Academic Portal"
      : tpl.id === "coaching-hub"
      ? "Admissions & New Batches Open"
      : "Official Learning Academy");

  const totalStudents = courses.reduce(
    (sum, c) => sum + (c.enrolledCount || 0),
    0
  );

  const features = [
    {
      icon: BookOpen,
      title: "Structured Curriculum",
      desc: "Step-by-step modules designed to take you from fundamentals to mastery.",
    },
    {
      icon: Sparkles,
      title: "24/7 AI Study Tutor",
      desc: "Ask questions anytime and get instant answers aligned with our course syllabus.",
    },
    {
      icon: Award,
      title: "Verified Certificates",
      desc: "Earn shareable completion certificates upon finishing your enrolled courses.",
    },
    {
      icon: ShieldCheck,
      title: "Instant Local Payments",
      desc: "Enroll securely via bKash, Nagad, Rocket, and local cards with instant access.",
    },
  ];

  const faqs = [
    {
      q: `How do I enroll in a course at ${siteName}?`,
      a: "Browse our course catalog, pick your preferred course, create your student account, and complete checkout using bKash, Nagad, or card for instant access.",
    },
    {
      q: "Do I get lifetime access and a certificate?",
      a: "Yes! Once enrolled, you can learn at your own pace from mobile or desktop and download your verified PDF certificate after completion.",
    },
    {
      q: "Can I ask questions if I get stuck on a lesson?",
      a: "Absolutely. Every enrolled student gets access to our Student Portal, course announcements, support desk, and academy-trained AI Study Tutor.",
    },
  ];

  return (
    <Suspense fallback={null}>
      <TenantTemplateShell
        initialSettings={settings}
        initialAcademyName={siteName}
        initialAcademySlug={academy.academySlug}
        initialLogoUrl={settings.logoUrl || academy.academyBrand?.logoUrl || ""}
        initialPreviewTemplateId={previewTemplateId}
      >
        {/* 1. HERO SECTION (Exactly ONE <h1> per page for SEO) */}
        {sections.showHero && (
          <section
            className={`relative overflow-hidden py-16 sm:py-24 ${s.heroBg}`}
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-3xl text-center">
                <div
                  className={`mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold ${s.badgeBg} ${s.badgeText}`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{heroBadge}</span>
                </div>

                <h1
                  className={`text-3xl font-bold tracking-tight sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12] ${
                    s.headingFont
                  } ${
                    tpl.id === "classic-institution"
                      ? "text-white"
                      : s.textPrimary
                  }`}
                >
                  {heroHeadline}
                </h1>

                <p
                  className={`mx-auto mt-5 max-w-2xl text-base leading-relaxed sm:text-lg ${
                    tpl.id === "classic-institution"
                      ? "text-slate-200"
                      : s.textMuted
                  }`}
                >
                  {heroSubheadline}
                </p>

                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link
                    href={settings.hero?.primaryCtaHref || "/courses"}
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold transition-all sm:w-auto ${s.primaryBtn}`}
                  >
                    {settings.hero?.primaryCtaLabel || "Explore Courses"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={settings.hero?.secondaryCtaHref || "/docs"}
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold transition-all sm:w-auto ${s.secondaryBtn}`}
                  >
                    {settings.hero?.secondaryCtaLabel || "Read Documentation"}
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 2. STATS BAR */}
        {sections.showStats && (
          <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: "Published Courses", value: `${courses.length}+` },
                {
                  label: "Active Learners",
                  value: `${Math.max(totalStudents, 120)}+`,
                },
                { label: "Completion Rate", value: "96%" },
                { label: "Support & AI Tutor", value: "24/7" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className={`rounded-2xl border p-5 text-center transition-all hover:-translate-y-0.5 ${s.cardBg} ${s.cardBorder}`}
                >
                  <div
                    className={`text-2xl font-extrabold sm:text-3xl ${s.accentText}`}
                  >
                    {stat.value}
                  </div>
                  <div
                    className={`mt-1 text-xs font-medium sm:text-sm ${s.textMuted}`}
                  >
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 3. FEATURED COURSES */}
        {sections.showCourses && (
          <section
            id="courses"
            className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
          >
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2
                  className={`text-2xl font-bold sm:text-3xl ${s.headingFont}`}
                >
                  Featured Courses
                </h2>
                <p className={`mt-1.5 text-sm sm:text-base ${s.textMuted}`}>
                  Practical, outcome-driven programs crafted for real growth.
                </p>
              </div>
              <Link
                href="/courses"
                className={`inline-flex items-center gap-1.5 text-sm font-semibold ${s.accentText} hover:underline`}
              >
                View All Courses <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {courses.length === 0 ? (
              <div
                className={`rounded-2xl border p-12 text-center ${s.cardBg} ${s.cardBorder}`}
              >
                <BookOpen className={`mx-auto h-10 w-10 ${s.textMuted}`} />
                <p className={`mt-3 text-sm ${s.textMuted}`}>
                  New courses are being prepared. Check back soon!
                </p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {courses.slice(0, 6).map((course) => (
                  <article
                    key={course._id}
                    className={`group flex flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${s.cardBg} ${s.cardBorder}`}
                  >
                    <Link
                      href={`/courses/${course.slug}`}
                      className="relative aspect-video w-full overflow-hidden bg-slate-800/30"
                    >
                      {course.thumbnail ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <BookOpen className="h-10 w-10 opacity-40" />
                        </div>
                      )}
                      <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                        {course.category || "Course"}
                      </span>
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <div
                        className={`mb-2 flex items-center gap-3 text-xs ${s.textMuted}`}
                      >
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {course.enrolledCount || 0} students
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {course.level || "All Levels"}
                        </span>
                      </div>

                      <h3 className="line-clamp-2 text-lg font-bold leading-snug">
                        <Link
                          href={`/courses/${course.slug}`}
                          className="hover:underline"
                        >
                          {course.title}
                        </Link>
                      </h3>

                      <p
                        className={`mt-2 line-clamp-2 flex-1 text-sm ${s.textMuted}`}
                      >
                        {course.description}
                      </p>

                      <div className="mt-5 flex items-center justify-between border-t border-current/10 pt-4">
                        <span className="text-lg font-extrabold">
                          {course.price === 0
                            ? "Free"
                            : `৳${course.price.toLocaleString()}`}
                        </span>
                        <Link
                          href={`/courses/${course.slug}`}
                          className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${s.primaryBtn}`}
                        >
                          Enroll Now
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 4. WHY LEARN WITH US */}
        {sections.showFeatures && (
          <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <h2 className={`text-2xl font-bold sm:text-3xl ${s.headingFont}`}>
                Why Students Choose {siteName}
              </h2>
              <p className={`mt-2 text-sm sm:text-base ${s.textMuted}`}>
                Everything you need for a focused, modern learning experience.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className={`rounded-2xl border p-6 transition-all hover:-translate-y-0.5 ${s.cardBg} ${s.cardBorder}`}
                  >
                    <div
                      className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl ${s.badgeBg} ${s.badgeText}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-bold">{f.title}</h3>
                    <p
                      className={`mt-2 text-sm leading-relaxed ${s.textMuted}`}
                    >
                      {f.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 5. RECENT BLOG ARTICLES */}
        {sections.showBlog && recentBlogs.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2
                  className={`text-2xl font-bold sm:text-3xl ${s.headingFont}`}
                >
                  Latest Articles &amp; Guides
                </h2>
                <p className={`mt-1.5 text-sm sm:text-base ${s.textMuted}`}>
                  Actionable tutorials, study strategies, and academy updates.
                </p>
              </div>
              <Link
                href="/blog"
                className={`inline-flex items-center gap-1.5 text-sm font-semibold ${s.accentText} hover:underline`}
              >
                All Articles <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recentBlogs.slice(0, 3).map((post) => (
                <article
                  key={post._id}
                  className={`flex flex-col overflow-hidden rounded-2xl border transition-all hover:-translate-y-0.5 ${s.cardBg} ${s.cardBorder}`}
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
                        className="h-full w-full object-cover"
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
                    <h3 className="line-clamp-2 text-lg font-bold">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="hover:underline"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <p
                      className={`mt-2 line-clamp-3 flex-1 text-sm ${s.textMuted}`}
                    >
                      {post.excerpt}
                    </p>
                    <Link
                      href={`/blog/${post.slug}`}
                      className={`mt-4 inline-flex items-center gap-1 text-xs font-semibold ${s.accentText}`}
                    >
                      Read Article <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 6. FAQ SECTION */}
        {sections.showFaq && (
          <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mb-8 text-center">
              <h2 className={`text-2xl font-bold sm:text-3xl ${s.headingFont}`}>
                Frequently Asked Questions
              </h2>
            </div>
            <div className="space-y-3">
              {faqs.map((item) => (
                <div
                  key={item.q}
                  className={`rounded-2xl border p-5 ${s.cardBg} ${s.cardBorder}`}
                >
                  <h3 className="flex items-start gap-2.5 text-base font-bold">
                    <HelpCircle
                      className={`mt-0.5 h-5 w-5 shrink-0 ${s.accentText}`}
                    />
                    <span>{item.q}</span>
                  </h3>
                  <p
                    className={`mt-2 pl-7 text-sm leading-relaxed ${s.textMuted}`}
                  >
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 7. CTA BANNER */}
        {sections.showCta && (
          <section className="mx-auto max-w-7xl px-4 pb-16 pt-4 sm:px-6 lg:px-8">
            <div
              className={`rounded-3xl border p-8 text-center sm:p-12 ${
                tpl.isDark
                  ? "border-white/15 bg-white/[0.04]"
                  : "border-slate-200 bg-slate-900 text-white"
              }`}
            >
              <h2
                className={`text-2xl font-bold text-white sm:text-3xl ${s.headingFont}`}
              >
                Ready to Start Learning with {siteName}?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
                Create your free student account in 30 seconds and unlock
                courses, resources, and progress tracking.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/register"
                  className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold ${s.primaryBtn}`}
                >
                  Get Started Free <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/15"
                >
                  Contact Support
                </Link>
              </div>
            </div>
          </section>
        )}
      </TenantTemplateShell>
    </Suspense>
  );
}
