export interface TenantBlogPost {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  publishedAt: string;
  excerpt: string;
  sections: {
    heading: string;
    body: string;
    bullets?: string[];
  }[];
}

export const TENANT_STARTER_BLOG_POSTS: TenantBlogPost[] = [
  {
    slug: "how-to-build-a-consistent-daily-study-routine",
    title: "How to Build a Consistent Daily Study Routine That Actually Sticks",
    category: "Study Strategy",
    readTime: "4 min read",
    publishedAt: "2026-12-20",
    excerpt:
      "Discover a practical 3-block study system designed for HSC, university admission, and skill learners to stay consistent without burning out.",
    sections: [
      {
        heading: "1. Focus on Deep 45-Minute Sessions Instead of 6-Hour Marathons",
        body: "Most students fail to stay consistent because they plan unrealistically long study blocks. Instead, divide your daily learning into two or three focused 45-minute sessions with 10-minute breaks in between.",
        bullets: [
          "Watch 1–2 structured course lessons with your notebook open.",
          "Write down 3 key takeaways in your own words right after each lesson.",
          "Avoid switching tabs or checking social media during your 45-minute block.",
        ],
      },
      {
        heading: "2. Review Weak Topics Every Friday",
        body: "Active recall beats passive re-reading every single time. Reserve 30 minutes every Friday to review formulas, vocabulary, or concepts you struggled with during the week.",
        bullets: [
          "Use the built-in AI Study Tutor inside your Student Portal to clarify confusing concepts immediately.",
          "Re-watch tricky lesson segments at 1.25x speed for fast revision.",
        ],
      },
      {
        heading: "3. Track Progress Visibly",
        body: "Seeing your course completion bar move from 20% to 50% to 100% creates natural momentum. Complete each lesson step-by-step and unlock your verified completion certificate at the end of your batch.",
      },
    ],
  },
  {
    slug: "mastering-online-courses-and-live-batches-effectively",
    title: "5 Proven Habits to Get Maximum Results from Online Courses",
    category: "Student Guide",
    readTime: "5 min read",
    publishedAt: "2026-12-22",
    excerpt:
      "Enrolling in a great course is only step one. Learn the five simple habits top-performing students use to turn online lessons into real exam and career results.",
    sections: [
      {
        heading: "1. Treat Online Lessons Like Live Classroom Appointments",
        body: "Pick a fixed time every day—such as 8:00 PM after dinner or 7:00 AM before college—and log into your Student Portal at that exact hour. Treating online learning as a scheduled appointment eliminates procrastination.",
      },
      {
        heading: "2. Download PDF Notes & Practice Worksheets",
        body: "Every module includes curated reading notes and downloadable resources. Keep a dedicated folder or physical notebook for each course so revision before exams takes minutes instead of hours.",
        bullets: [
          "Always complete practice exercises before jumping to the next module.",
          "Post questions in the lesson Q&A or ask the Academy Support team whenever you feel stuck.",
        ],
      },
      {
        heading: "3. Stay Updated with Academy Notices",
        body: "Check the Notices section inside your Student Portal regularly for live class schedules, exam dates, and bonus sessions announced by your instructors.",
      },
    ],
  },
];

export interface TenantDocSection {
  id: string;
  title: string;
  summary: string;
  steps: string[];
}

export const getTenantDocSections = (academyName: string): TenantDocSection[] => [
  {
    id: "getting-started",
    title: "1. Getting Started & Creating Your Account",
    summary: `Everything you need to create your student account on ${academyName} in under 60 seconds.`,
    steps: [
      `Click "Sign Up" in the top navigation bar of ${academyName}.`,
      "Sign up instantly using Google Sign-In or enter your name, email address, phone number, and a strong password.",
      "Verify your email with the 6-digit OTP code sent to your inbox to activate your Student Portal.",
    ],
  },
  {
    id: "enrolling-payments",
    title: "2. Enrolling in Courses & Local Payments",
    summary:
      "Fast, automated course enrollment supporting bKash, Nagad, Rocket, and bank cards.",
    steps: [
      `Browse available courses under the "Courses" page and click "View Details" on your preferred batch.`,
      `Click "Enroll Now" to proceed to checkout and choose your preferred local payment gateway (SSLCommerz or EPS).`,
      "Once payment is verified, your course unlocks automatically and an official invoice copy is emailed to you immediately.",
    ],
  },
  {
    id: "student-portal",
    title: "3. Using Your Student Portal & Video Player",
    summary:
      "Access structured modules, HD streaming lessons, downloadable PDFs, and track your real-time progress.",
    steps: [
      `Sign in to open your Student Portal and navigate to "My Courses".`,
      `Click "Continue Learning" to watch video lessons, read lesson notes, download PDF attachments, and participate in lesson Q&A.`,
      `Check the "Notices" tab anytime for batch announcements and live class updates from your instructors.`,
    ],
  },
  {
    id: "ai-tutor",
    title: "4. Using the Built-in AI Study Tutor",
    summary:
      "Get instant Bangla or English step-by-step explanations whenever you get stuck on a topic.",
    steps: [
      `Open the floating "AI Study Tutor" button at the bottom-right corner of your Student Portal.`,
      "Select the course you are studying and type your question—or upload a clear photo of a math/science problem.",
      "The AI Study Tutor prioritizes your teacher's official study methods and escalates complex queries to your academy team.",
    ],
  },
  {
    id: "invoices-certificates",
    title: "5. Downloading Invoices & Verified Certificates",
    summary:
      "Access official payment receipts and verifiable completion certificates anytime.",
    steps: [
      `Go to "Payments & Receipts" inside your Student Portal to download a PDF invoice for any verified enrollment.`,
      `Once you finish a course and it is marked Completed, visit the "Certificates" tab to download your official PDF Certificate with a unique verification code.`,
    ],
  },
  {
    id: "support-policy",
    title: "6. Contacting Academy Support",
    summary: `Need help with course access, schedules, or billing? ${academyName}'s support team is ready to assist.`,
    steps: [
      `Log into your Student Portal and open "Academy Support" to create a support ticket with optional screenshots.`,
      `You can also reach out directly using the phone, WhatsApp, or address listed on the Contact page.`,
    ],
  },
];
