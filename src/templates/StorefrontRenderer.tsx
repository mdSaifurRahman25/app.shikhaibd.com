import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Calendar,
  Clock,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import type {
  HomepageBlockItem,
  HomepageSidebarConfig,
  PublicStorefrontBundle,
  TenantTemplateId,
} from "@/types/cms.types";
import { resolveCourseCover } from "@/lib/course-cover";
import {
  MotionReveal,
  SmoothFaqAccordion,
} from "@/components/ui/MotionReveal";
import { getTemplateById } from "./registry";
import { getTemplateBlueprint } from "./blueprints";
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

  // Use preview template blueprint when previewing, or owner's custom homepageBlocks if configured
  const blueprint = getTemplateBlueprint(activeTemplateId, siteName);
  const hasCustomBlocks =
    !previewTemplateId &&
    Array.isArray(settings.homepageBlocks) &&
    settings.homepageBlocks.length > 0;

  const blocks: HomepageBlockItem[] = hasCustomBlocks
    ? (settings.homepageBlocks as HomepageBlockItem[])
    : blueprint.blocks;

  const sidebar: HomepageSidebarConfig =
    !previewTemplateId && settings.sidebarConfig
      ? settings.sidebarConfig
      : blueprint.sidebar;

  const totalStudents = courses.reduce(
    (sum, c) => sum + (c.enrolledCount || 0),
    0
  );

  const defaultFeatures = [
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

  const defaultTestimonials = [
    {
      name: "Tanvir Ahmed",
      role: "Enrolled Student",
      quote:
        "The structured modules and weekly practice sheets helped me double my confidence within the first month.",
    },
    {
      name: "Nusrat Jahan",
      role: "Batch Topper",
      quote:
        "Having the AI Study Tutor right inside my student portal meant I could clarify tough concepts even at midnight.",
    },
    {
      name: "Farhan Islam",
      role: "Verified Graduate",
      quote:
        "Clean mobile experience, smooth bKash enrollment, and instant verified certificate upon completion.",
    },
  ];

  const defaultFaqs = [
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

  // Centered, balanced container width across all blocks (max-w-6xl = 1152px)
  const containerClass = "mx-auto max-w-6xl px-5 sm:px-8";

  const renderBlock = (block: HomepageBlockItem, idx: number) => {
    if (!block.visible) return null;

    switch (block.type) {
      case "hero": {
        const headline =
          settings.hero?.headline || block.title || `Learn with ${siteName}`;
        const subheadline =
          settings.hero?.subheadline || block.subtitle || tagline;
        const badge = settings.hero?.badge || block.badge || "Official Academy";
        const primaryLabel =
          settings.hero?.primaryCtaLabel || block.ctaLabel || "Explore Courses";
        const primaryHref =
          settings.hero?.primaryCtaHref || block.ctaHref || "/courses";
        const secondaryLabel =
          settings.hero?.secondaryCtaLabel || "Read Documentation";
        const secondaryHref = settings.hero?.secondaryCtaHref || "/docs";

        if (block.variant === "split") {
          return (
            <section
              key={block.id || idx}
              className={`relative overflow-hidden py-14 sm:py-20 ${s.heroBg}`}
            >
              <div
                className={`${containerClass} grid items-center gap-10 lg:grid-cols-12`}
              >
                <div className="lg:col-span-7">
                  <MotionReveal immediate delay={0}>
                    <div
                      className={`mb-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ${s.badgeBg} ${s.badgeText}`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{badge}</span>
                    </div>
                  </MotionReveal>
                  <MotionReveal immediate delay={70}>
                    <h1
                      className={`text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl lg:leading-[1.12] ${
                        s.headingFont
                      } ${
                        tpl.id === "classic-institution"
                          ? "text-white"
                          : s.textPrimary
                      }`}
                    >
                      {headline}
                    </h1>
                  </MotionReveal>
                  <MotionReveal immediate delay={140}>
                    <p
                      className={`mt-4 max-w-xl text-base leading-relaxed sm:text-lg ${
                        tpl.id === "classic-institution"
                          ? "text-slate-200"
                          : s.textMuted
                      }`}
                    >
                      {subheadline}
                    </p>
                  </MotionReveal>
                  <MotionReveal immediate delay={200}>
                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <Link
                        href={primaryHref}
                        className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 ${s.primaryBtn}`}
                      >
                        {primaryLabel} <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link
                        href={secondaryHref}
                        className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 ${s.secondaryBtn}`}
                      >
                        {secondaryLabel}
                      </Link>
                    </div>
                  </MotionReveal>
                </div>
                <MotionReveal immediate delay={160} className="lg:col-span-5">
                  <div
                    className={`overflow-hidden rounded-3xl border shadow-2xl ${s.cardBg} ${s.cardBorder}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        block.imageUrl ||
                        settings.hero?.heroImageUrl ||
                        "/media/courses/physics-cover.svg"
                      }
                      alt={headline}
                      className="aspect-video w-full object-cover"
                    />
                  </div>
                </MotionReveal>
              </div>
            </section>
          );
        }

        // Centered or Countdown Hero
        return (
          <section
            key={block.id || idx}
            className={`relative overflow-hidden py-14 sm:py-22 ${s.heroBg}`}
          >
            <div className={`${containerClass} text-center`}>
              <div className="mx-auto max-w-3xl">
                <MotionReveal immediate delay={0}>
                  <div
                    className={`mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold ${s.badgeBg} ${s.badgeText}`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{badge}</span>
                  </div>
                </MotionReveal>
                <MotionReveal immediate delay={70}>
                  <h1
                    className={`text-3xl font-bold tracking-tight sm:text-5xl lg:leading-[1.12] ${
                      s.headingFont
                    } ${
                      tpl.id === "classic-institution"
                        ? "text-white"
                        : s.textPrimary
                    }`}
                  >
                    {headline}
                  </h1>
                </MotionReveal>
                <MotionReveal immediate delay={140}>
                  <p
                    className={`mx-auto mt-5 max-w-2xl text-base leading-relaxed sm:text-lg ${
                      tpl.id === "classic-institution"
                        ? "text-slate-200"
                        : s.textMuted
                    }`}
                  >
                    {subheadline}
                  </p>
                </MotionReveal>
                {block.variant === "countdown" && (
                  <MotionReveal immediate delay={180}>
                    <div className="mx-auto mt-6 inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/10 px-5 py-2.5 text-xs font-bold text-amber-600 dark:text-amber-300">
                      <Calendar className="h-4 w-4" />
                      <span>Next Admission Batch Enrolling Now — Instant Seat Confirmation</span>
                    </div>
                  </MotionReveal>
                )}
                <MotionReveal immediate delay={220}>
                  <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <Link
                      href={primaryHref}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 sm:w-auto ${s.primaryBtn}`}
                    >
                      {primaryLabel} <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href={secondaryHref}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 sm:w-auto ${s.secondaryBtn}`}
                    >
                      {secondaryLabel}
                    </Link>
                  </div>
                </MotionReveal>
              </div>
            </div>
          </section>
        );
      }

      case "stats": {
        const statsItems = block.items?.length
          ? block.items.map((it) => ({
              label: it.label || "Metric",
              value: it.value || "0",
            }))
          : [
              { label: "Published Courses", value: `${courses.length}+` },
              {
                label: "Active Learners",
                value: `${Math.max(totalStudents, 120)}+`,
              },
              { label: "Completion Rate", value: "96%" },
              { label: "AI Study Tutor", value: "24/7" },
            ];
        return (
          <section key={block.id || idx} className={`${containerClass} py-8`}>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {statsItems.map((stat, sIdx) => (
                <MotionReveal
                  key={`${stat.label}-${sIdx}`}
                  delay={sIdx * 75}
                  className="h-full"
                >
                  <div
                    className={`h-full rounded-2xl border p-5 text-center transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${s.cardBg} ${s.cardBorder}`}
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
                </MotionReveal>
              ))}
            </div>
          </section>
        );
      }

      case "courses":
        return (
          <section
            key={block.id || idx}
            id="courses"
            className={`${containerClass} py-12`}
          >
            <MotionReveal>
              <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <h2
                    className={`text-2xl font-bold sm:text-3xl ${s.headingFont}`}
                  >
                    {block.title || "Featured Courses"}
                  </h2>
                  <p className={`mt-1.5 text-sm sm:text-base ${s.textMuted}`}>
                    {block.subtitle ||
                      "Practical, outcome-driven programs crafted for real growth."}
                  </p>
                </div>
                <Link
                  href="/courses"
                  className={`inline-flex items-center gap-1.5 text-sm font-semibold ${s.accentText} hover:underline`}
                >
                  View All Courses <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </MotionReveal>

            {courses.length === 0 ? (
              <MotionReveal>
                <div
                  className={`rounded-2xl border p-12 text-center ${s.cardBg} ${s.cardBorder}`}
                >
                  <BookOpen className={`mx-auto h-10 w-10 ${s.textMuted}`} />
                  <p className={`mt-3 text-sm ${s.textMuted}`}>
                    New courses are being prepared. Check back soon!
                  </p>
                </div>
              </MotionReveal>
            ) : (
              <div
                className={`grid gap-6 sm:grid-cols-2 ${
                  sidebar.enabled ? "lg:grid-cols-2" : "lg:grid-cols-3"
                }`}
              >
                {courses.slice(0, 6).map((course, cIdx) => (
                  <MotionReveal
                    key={course._id}
                    delay={(cIdx % 3) * 85}
                    className="h-full"
                  >
                    <article
                      className={`group flex h-full flex-col overflow-hidden rounded-2xl border transition-all duration-500 hover:-translate-y-1 hover:shadow-xl ${s.cardBg} ${s.cardBorder}`}
                    >
                      <Link
                        href={`/courses/${course.slug}`}
                        className="relative aspect-video w-full overflow-hidden bg-slate-900"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolveCourseCover(course)}
                          alt={course.title}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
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
                  </MotionReveal>
                ))}
              </div>
            )}
          </section>
        );

      case "media_split": {
        const isImgLeft = block.variant === "image-left";
        return (
          <section key={block.id || idx} className={`${containerClass} py-12`}>
            <div
              className={`grid items-center gap-8 rounded-3xl border p-6 sm:p-10 lg:grid-cols-2 ${s.cardBg} ${s.cardBorder}`}
            >
              <MotionReveal
                variant={isImgLeft ? "slide-right" : "slide-left"}
                className={isImgLeft ? "lg:order-2" : ""}
              >
                {block.badge && (
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${s.badgeBg} ${s.badgeText}`}
                  >
                    {block.badge}
                  </span>
                )}
                <h2
                  className={`mt-3 text-2xl font-bold sm:text-3xl ${s.headingFont}`}
                >
                  {block.title || `Experience Learning at ${siteName}`}
                </h2>
                <p
                  className={`mt-3 whitespace-pre-line text-sm leading-relaxed sm:text-base ${s.textMuted}`}
                >
                  {block.body ||
                    "Learn through structured video lessons, downloadable notes, and instant AI tutor guidance."}
                </p>
                {block.ctaLabel && (
                  <Link
                    href={block.ctaHref || "/courses"}
                    className={`mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 ${s.primaryBtn}`}
                  >
                    {block.ctaLabel} <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </MotionReveal>
              <MotionReveal
                variant={isImgLeft ? "slide-left" : "slide-right"}
                delay={110}
                className={isImgLeft ? "lg:order-1" : ""}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={block.imageUrl || "/media/courses/chemistry-cover.svg"}
                  alt={block.title || siteName}
                  className="aspect-video w-full rounded-2xl border border-current/10 object-cover shadow-md"
                />
              </MotionReveal>
            </div>
          </section>
        );
      }

      case "notice_board": {
        const notices = block.items?.length
          ? block.items
          : [
              {
                title: "New Session Enrollment & Batch Routine Published",
                meta: "Open Now",
                tag: "Admission",
              },
              {
                title: "Weekly Live Model Test — Every Friday 8:00 PM",
                meta: "Online Portal",
                tag: "Exam",
              },
            ];
        return (
          <section key={block.id || idx} className={`${containerClass} py-12`}>
            <MotionReveal>
              <div
                className={`rounded-3xl border p-6 sm:p-8 ${s.cardBg} ${s.cardBorder}`}
              >
                <div className="mb-6 flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.badgeBg} ${s.badgeText}`}
                  >
                    <Bell className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className={`text-xl font-bold sm:text-2xl ${s.headingFont}`}>
                      {block.title || "Notice Board & Class Schedule"}
                    </h2>
                    {block.subtitle && (
                      <p className={`text-xs sm:text-sm ${s.textMuted}`}>
                        {block.subtitle}
                      </p>
                    )}
                  </div>
                </div>
                <div className="divide-y divide-current/10">
                  {notices.map((n, i) => (
                    <div
                      key={i}
                      className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-2.5">
                        {n.tag && (
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${s.badgeBg} ${s.badgeText}`}
                          >
                            {n.tag}
                          </span>
                        )}
                        <span className="text-sm font-semibold">{n.title}</span>
                      </div>
                      {n.meta && (
                        <span className={`text-xs font-medium ${s.textMuted}`}>
                          {n.meta}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </MotionReveal>
          </section>
        );
      }

      case "features": {
        const featureItems = block.items?.length
          ? block.items.map((it, i) => ({
              icon: defaultFeatures[i % defaultFeatures.length].icon,
              title: it.title || "Feature",
              desc: it.desc || "",
            }))
          : defaultFeatures;
        return (
          <section key={block.id || idx} className={`${containerClass} py-12`}>
            <MotionReveal>
              <div className="mx-auto mb-10 max-w-2xl text-center">
                <h2 className={`text-2xl font-bold sm:text-3xl ${s.headingFont}`}>
                  {block.title || `Why Students Choose ${siteName}`}
                </h2>
                <p className={`mt-2 text-sm sm:text-base ${s.textMuted}`}>
                  {block.subtitle ||
                    "Everything you need for a focused, modern learning experience."}
                </p>
              </div>
            </MotionReveal>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featureItems.map((f, fIdx) => {
                const Icon = f.icon;
                return (
                  <MotionReveal
                    key={`${f.title}-${fIdx}`}
                    delay={(fIdx % 4) * 75}
                    className="h-full"
                  >
                    <div
                      className={`h-full rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${s.cardBg} ${s.cardBorder}`}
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
                  </MotionReveal>
                );
              })}
            </div>
          </section>
        );
      }

      case "testimonials": {
        const testimonialItems = block.items?.length
          ? block.items.map((it) => ({
              name: it.name || "Student",
              role: it.role || "Verified Learner",
              quote: it.quote || "",
            }))
          : defaultTestimonials;
        return (
          <section key={block.id || idx} className={`${containerClass} py-12`}>
            <MotionReveal>
              <div className="mx-auto mb-8 max-w-2xl text-center">
                <h2 className={`text-2xl font-bold sm:text-3xl ${s.headingFont}`}>
                  {block.title || "What Our Students Say"}
                </h2>
              </div>
            </MotionReveal>
            <div className="grid gap-5 sm:grid-cols-3">
              {testimonialItems.map((t, tIdx) => (
                <MotionReveal
                  key={`${t.name}-${tIdx}`}
                  delay={(tIdx % 3) * 85}
                  className="h-full"
                >
                  <div
                    className={`flex h-full flex-col justify-between rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${s.cardBg} ${s.cardBorder}`}
                  >
                    <div>
                      <div className="mb-3 flex gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <p className={`text-sm leading-relaxed ${s.textMuted}`}>
                        &ldquo;{t.quote}&rdquo;
                      </p>
                    </div>
                    <div className="mt-5 border-t border-current/10 pt-3">
                      <div className="text-sm font-bold">{t.name}</div>
                      <div className={`text-xs ${s.textMuted}`}>{t.role}</div>
                    </div>
                  </div>
                </MotionReveal>
              ))}
            </div>
          </section>
        );
      }

      case "blog":
        if (recentBlogs.length === 0) return null;
        return (
          <section key={block.id || idx} className={`${containerClass} py-12`}>
            <MotionReveal>
              <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <h2
                    className={`text-2xl font-bold sm:text-3xl ${s.headingFont}`}
                  >
                    {block.title || "Latest Articles & Guides"}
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
            </MotionReveal>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recentBlogs.slice(0, 3).map((post, pIdx) => (
                <MotionReveal
                  key={post._id}
                  delay={(pIdx % 3) * 85}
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
                </MotionReveal>
              ))}
            </div>
          </section>
        );

      case "faq": {
        const faqItems = block.items?.length
          ? block.items.map((it) => ({
              q: it.question || it.q || "Question",
              a: it.answer || it.a || "",
            }))
          : defaultFaqs;
        return (
          <section
            key={block.id || idx}
            className="mx-auto max-w-4xl px-5 py-12 sm:px-8"
          >
            <MotionReveal>
              <div className="mb-8 text-center">
                <h2 className={`text-2xl font-bold sm:text-3xl ${s.headingFont}`}>
                  {block.title || "Frequently Asked Questions"}
                </h2>
              </div>
            </MotionReveal>
            <SmoothFaqAccordion
              items={faqItems}
              cardBg={s.cardBg}
              cardBorder={s.cardBorder}
              textMuted={s.textMuted}
            />
          </section>
        );
      }

      case "rich_text":
        return (
          <section
            key={block.id || idx}
            className="mx-auto max-w-4xl px-5 py-10 sm:px-8"
          >
            <MotionReveal>
              <div
                className={`rounded-3xl border p-6 sm:p-8 ${s.cardBg} ${s.cardBorder}`}
              >
                {block.badge && (
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${s.badgeBg} ${s.badgeText}`}
                  >
                    {block.badge}
                  </span>
                )}
                {block.title && (
                  <h2
                    className={`mt-2 text-2xl font-bold ${s.headingFont}`}
                  >
                    {block.title}
                  </h2>
                )}
                {block.body && (
                  <div
                    className={`mt-3 whitespace-pre-line text-sm leading-relaxed sm:text-base ${s.textMuted}`}
                  >
                    {block.body}
                  </div>
                )}
              </div>
            </MotionReveal>
          </section>
        );

      case "cta":
        return (
          <section key={block.id || idx} className={`${containerClass} pb-16 pt-4`}>
            <MotionReveal variant="scale-in">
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
                  {block.title || `Ready to Start Learning with ${siteName}?`}
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
                  {block.subtitle ||
                    "Create your free student account in 30 seconds and unlock courses, resources, and progress tracking."}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href={block.ctaHref || "/register"}
                    target={
                      (block.ctaHref || "/register") === "/register"
                        ? "_blank"
                        : undefined
                    }
                    rel={
                      (block.ctaHref || "/register") === "/register"
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 ${s.primaryBtn}`}
                  >
                    {block.ctaLabel || "Get Started Free"}{" "}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/15"
                  >
                    Contact Support
                  </Link>
                </div>
              </div>
            </MotionReveal>
          </section>
        );

      default:
        return null;
    }
  };

  const heroBlocks = blocks.filter((b) => b.type === "hero");
  const bodyBlocks = blocks.filter((b) => b.type !== "hero");

  return (
    <TenantTemplateShell
      initialSettings={settings}
      initialAcademyName={siteName}
      initialAcademySlug={academy.academySlug}
      initialLogoUrl={settings.logoUrl || academy.academyBrand?.logoUrl || ""}
      initialPreviewTemplateId={previewTemplateId}
    >
        {/* Full-bleed Hero always renders first */}
        {heroBlocks.map((b, i) => renderBlock(b, i))}

        {/* Body content: optionally paired with Left or Right Sidebar */}
        {sidebar.enabled ? (
          <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8">
            <div className="grid gap-8 lg:grid-cols-12">
              <div
                className={`lg:col-span-8 ${
                  sidebar.position === "left" ? "lg:order-2" : ""
                }`}
              >
                {bodyBlocks.map((b, i) => renderBlock(b, i))}
              </div>
              <aside
                className={`space-y-5 py-8 lg:col-span-4 ${
                  sidebar.position === "left" ? "lg:order-1" : ""
                }`}
              >
                {sidebar.showNoticeBoard && (
                  <div
                    className={`rounded-2xl border p-5 ${s.cardBg} ${s.cardBorder}`}
                  >
                    <h3 className="flex items-center gap-2 text-sm font-bold">
                      <Bell className={`h-4 w-4 ${s.accentText}`} />
                      Notice Board
                    </h3>
                    <ul className="mt-3 space-y-2.5 text-xs">
                      {(sidebar.notices?.length
                        ? sidebar.notices
                        : [
                            {
                              title: "Admissions Open for Upcoming Batch",
                              date: "Active",
                              href: "/courses",
                            },
                            {
                              title: "Download Student Handbook & Guide",
                              date: "Docs",
                              href: "/docs",
                            },
                          ]
                      ).map((n, idx) => (
                        <li
                          key={idx}
                          className="border-b border-current/10 pb-2 last:border-0 last:pb-0"
                        >
                          <Link
                            href={n.href || "/courses"}
                            className="font-semibold hover:underline"
                          >
                            {n.title}
                          </Link>
                          {n.date && (
                            <div className={`mt-0.5 text-[11px] ${s.textMuted}`}>
                              {n.date}
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {sidebar.showRecentPosts && recentBlogs.length > 0 && (
                  <div
                    className={`rounded-2xl border p-5 ${s.cardBg} ${s.cardBorder}`}
                  >
                    <h3 className="text-sm font-bold">Recent Articles</h3>
                    <ul className="mt-3 space-y-2.5 text-xs">
                      {recentBlogs.slice(0, 4).map((p) => (
                        <li key={p._id}>
                          <Link
                            href={`/blog/${p.slug}`}
                            className="font-semibold hover:underline"
                          >
                            {p.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {sidebar.showQuickContact && (
                  <div
                    className={`rounded-2xl border p-5 ${s.cardBg} ${s.cardBorder}`}
                  >
                    <h3 className="flex items-center gap-2 text-sm font-bold">
                      <MessageCircle className={`h-4 w-4 ${s.accentText}`} />
                      Need Help?
                    </h3>
                    <p className={`mt-2 text-xs leading-relaxed ${s.textMuted}`}>
                      Have questions about enrollment or batch timings? Message
                      our team directly.
                    </p>
                    <Link
                      href="/contact"
                      className={`mt-4 inline-flex w-full items-center justify-center rounded-xl px-4 py-2 text-xs font-semibold ${s.primaryBtn}`}
                    >
                      Contact Academy
                    </Link>
                  </div>
                )}
              </aside>
            </div>
          </div>
        ) : (
          bodyBlocks.map((b, i) => renderBlock(b, i))
        )}
      </TenantTemplateShell>
  );
}
