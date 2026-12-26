import type {
  HomepageBlockItem,
  HomepageSidebarConfig,
  TenantTemplateId,
} from "@/types/cms.types";

export interface TemplateBlueprint {
  blocks: HomepageBlockItem[];
  sidebar: HomepageSidebarConfig;
}

export function getTemplateBlueprint(
  templateId: TenantTemplateId,
  siteName: string
): TemplateBlueprint {
  const defaultNotices = [
    { title: "New Admission Batch Registration Open — Enroll Early", date: "This Week", href: "/courses" },
    { title: "Weekly Live Q&A & Model Test Schedule Published", date: "Updated", href: "/docs" },
    { title: "Scholarship & Merit Discount Guidelines", date: "Notice", href: "/contact" },
  ];

  if (templateId === "creator-pulse") {
    return {
      blocks: [
        {
          id: "hero-1",
          type: "hero",
          visible: true,
          variant: "split",
          badge: "Creator-Led Practical Courses",
          title: `Learn Faster. Build Real Skills with ${siteName}`,
          subtitle: "Zero fluff. Project-based video lessons, templates, and direct mentorship designed for real-world results.",
          ctaLabel: "Browse Courses",
          ctaHref: "/courses",
          imageUrl: "/media/courses/english-cover.svg",
        },
        { id: "stats-1", type: "stats", visible: true },
        { id: "courses-1", type: "courses", visible: true, title: "Flagship Programs" },
        {
          id: "media-1",
          type: "media_split",
          visible: true,
          variant: "image-right",
          badge: "Inside The Learning Experience",
          title: "Watch, Practice & Get Instant AI Feedback",
          body: "Every lesson comes with downloadable practice sheets, real-world assignments, and 24/7 academy-trained AI Study Tutor support so you never get stuck.",
          imageUrl: "/media/courses/physics-cover.svg",
          ctaLabel: "Start Free Account",
          ctaHref: "/register",
        },
        { id: "testimonials-1", type: "testimonials", visible: true, title: "Student Wins & Reviews" },
        { id: "blog-1", type: "blog", visible: true },
        { id: "faq-1", type: "faq", visible: true },
        { id: "cta-1", type: "cta", visible: true },
      ],
      sidebar: {
        enabled: false,
        position: "right",
        showNoticeBoard: true,
        showRecentPosts: true,
        showQuickContact: true,
        notices: defaultNotices,
      },
    };
  }

  if (templateId === "classic-institution") {
    return {
      blocks: [
        {
          id: "hero-1",
          type: "hero",
          visible: true,
          variant: "centered",
          badge: "Official Academic Portal",
          title: `Academic Excellence & Structured Education at ${siteName}`,
          subtitle: "Dedicated faculty, organized curriculum, regular assessments, and verified certificates for every student.",
          ctaLabel: "Explore Academic Programs",
          ctaHref: "/courses",
        },
        {
          id: "notice-1",
          type: "notice_board",
          visible: true,
          title: "Official Notice Board & Class Routine",
          subtitle: "Latest academic circulars, exam schedules, and batch announcements.",
          items: [
            { title: "New Session Enrollment & Orientation", meta: "Open Now", tag: "Admission" },
            { title: "Monthly Assessment & Model Test Routine", meta: "Every Friday 8:00 PM", tag: "Exam" },
            { title: "Student Portal & Certificate Verification Guide", meta: "24/7 Online", tag: "Guide" },
          ],
        },
        { id: "courses-1", type: "courses", visible: true, title: "Academic Courses & Batches" },
        { id: "features-1", type: "features", visible: true },
        { id: "blog-1", type: "blog", visible: true },
        { id: "faq-1", type: "faq", visible: true },
        { id: "cta-1", type: "cta", visible: true },
      ],
      sidebar: {
        enabled: true,
        position: "right",
        showNoticeBoard: true,
        showRecentPosts: true,
        showQuickContact: true,
        notices: defaultNotices,
      },
    };
  }

  if (templateId === "coaching-hub") {
    return {
      blocks: [
        {
          id: "hero-1",
          type: "hero",
          visible: true,
          variant: "countdown",
          badge: "Admissions Open — Limited Batch Seats",
          title: `Crack Your Target Exam with ${siteName}`,
          subtitle: "Intensive batch coaching, 15-year question bank analysis, weekly model tests, and leaderboard tracking.",
          ctaLabel: "Join Next Batch",
          ctaHref: "/courses",
        },
        { id: "stats-1", type: "stats", visible: true },
        { id: "courses-1", type: "courses", visible: true, title: "Active Admission & Prep Batches" },
        {
          id: "notice-1",
          type: "notice_board",
          visible: true,
          title: "Weekly Batch Routine & Model Tests",
          subtitle: "Stay on track with structured live classes and timed MCQ/CQ practice.",
          items: [
            { title: "Physics & Math Problem Solving Live", meta: "Sat, Mon, Wed — 7:30 PM", tag: "Live Class" },
            { title: "Chemistry & English Intensive", meta: "Sun, Tue, Thu — 8:00 PM", tag: "Live Class" },
            { title: "Full Syllabus Weekly Model Test", meta: "Friday — 10:00 AM", tag: "Exam" },
          ],
        },
        { id: "testimonials-1", type: "testimonials", visible: true, title: "Top Achievers & Student Results" },
        { id: "blog-1", type: "blog", visible: true },
        { id: "faq-1", type: "faq", visible: true },
        { id: "cta-1", type: "cta", visible: true },
      ],
      sidebar: {
        enabled: false,
        position: "right",
        showNoticeBoard: true,
        showRecentPosts: true,
        showQuickContact: true,
        notices: defaultNotices,
      },
    };
  }

  if (templateId === "indigo-horizon") {
    return {
      blocks: [
        {
          id: "hero-1",
          type: "hero",
          visible: true,
          variant: "split",
          badge: "Modern Digital Academy",
          title: `Master High-Demand Skills with ${siteName}`,
          subtitle: "Interactive curriculum, real projects, instant local payments, and a 24/7 AI Study Tutor built for modern learners.",
          ctaLabel: "Explore Courses",
          ctaHref: "/courses",
          imageUrl: "/media/courses/math-cover.svg",
        },
        { id: "stats-1", type: "stats", visible: true },
        { id: "courses-1", type: "courses", visible: true, title: "Featured Courses" },
        { id: "features-1", type: "features", visible: true },
        { id: "testimonials-1", type: "testimonials", visible: true },
        { id: "blog-1", type: "blog", visible: true },
        { id: "faq-1", type: "faq", visible: true },
        { id: "cta-1", type: "cta", visible: true },
      ],
      sidebar: {
        enabled: false,
        position: "right",
        showNoticeBoard: true,
        showRecentPosts: true,
        showQuickContact: true,
        notices: defaultNotices,
      },
    };
  }

  // Default: editorial-emerald
  return {
    blocks: [
      {
        id: "hero-1",
        type: "hero",
        visible: true,
        variant: "centered",
        badge: "Official Learning Academy",
        title: `Build Career-Ready Skills with ${siteName}`,
        subtitle: "Structured courses, expert mentorship, and verified certificates designed for focused learning.",
        ctaLabel: "Explore Courses",
        ctaHref: "/courses",
      },
      { id: "stats-1", type: "stats", visible: true },
      { id: "courses-1", type: "courses", visible: true, title: "Featured Courses" },
      { id: "features-1", type: "features", visible: true },
      { id: "testimonials-1", type: "testimonials", visible: true },
      { id: "blog-1", type: "blog", visible: true },
      { id: "faq-1", type: "faq", visible: true },
      { id: "cta-1", type: "cta", visible: true },
    ],
    sidebar: {
      enabled: false,
      position: "right",
      showNoticeBoard: true,
      showRecentPosts: true,
      showQuickContact: true,
      notices: defaultNotices,
    },
  };
}
