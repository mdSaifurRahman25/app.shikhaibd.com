"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ClipboardCheck, ShieldCheck, Sparkles } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    id: "free",
    name: "Free Forever",
    badge: "Start Free",
    subtitle: "Launch risk-free with zero upfront cost",
    monthly: 0,
    yearlyMonthly: 0,
    introNote: "Free forever • No card required",
    yearlyNote: "Free forever • No card required",
    limits: "1 course • 30 students • 30 AI msgs/mo",
    ctaLabel: "Start Free Academy",
    href: "/register?role=instructor&plan=free",
    features: [
      "Instant subdomain (xyz.shikhaibd.com)",
      "1 default storefront template",
      "YouTube / Vimeo video embed",
      "Automated bKash, Nagad & card payments",
      "Student portal + 30 AI Study Tutor msgs/mo",
      "“Powered by ShikhaiBD” footer badge",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    badge: "৳790/mo first 3 mos!",
    subtitle: "For solo online teachers & growing batches",
    monthly: 1990,
    yearlyMonthly: 1658,
    introNote: "৳790/mo for first 3 months (60% OFF), then ৳1,990/mo",
    yearlyNote: "2 months free (৳19,900 / year)",
    limits: "5 courses • 250 students • 300 AI msgs/mo",
    ctaLabel: "Start Starter Plan",
    href: "/checkout/plan/starter",
    features: [
      "Own .com custom domain & 100% white-label",
      "Anti-piracy direct video hosting (20 GB + 100 GB/mo)",
      "Dynamic ghost watermark (phone + email)",
      "All 5 SEO storefront templates",
      "SEO Blog, Docs & Contact Lead CRM",
      "0% sales commission on your own gateway",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    badge: "Most Popular",
    highlight: true,
    subtitle: "For coaching centers & scaling academies",
    monthly: 3990,
    yearlyMonthly: 3325,
    introNote: "৳1,290/mo for first 3 months (68% OFF), then ৳3,990/mo",
    yearlyNote: "2 months free (৳39,900 / year)",
    limits: "25 courses • 800 students • 3 staff",
    ctaLabel: "Start Growth Plan",
    href: "/checkout/plan/growth",
    features: [
      "Everything in Starter + Visual Homepage Builder",
      "Expanded anti-piracy video (60 GB + 400 GB/mo)",
      "1,500 AI Study Tutor msgs/mo (text + photo)",
      "Custom SMTP branded academy emails",
      "3 team & staff accounts with role permissions",
      "Course announcements & verified PDF certificates",
    ],
  },
  {
    id: "scale",
    name: "Scale",
    badge: "Institution",
    subtitle: "For large coaching centers, schools & madrasas",
    monthly: 6990,
    yearlyMonthly: 5825,
    introNote: "৳2,490/mo for first 3 months (64% OFF), then ৳6,990/mo",
    yearlyNote: "2 months free (৳69,900 / year)",
    limits: "Unlimited courses • 2,500 students • 10 staff",
    ctaLabel: "Start Scale Plan",
    href: "/checkout/plan/scale",
    features: [
      "Everything in Growth + Unlimited courses",
      "High-volume anti-piracy video (200 GB + 1.5 TB/mo)",
      "5,000 AI Study Tutor msgs/mo",
      "10 teachers, moderators & support staff",
      "Priority support & dedicated onboarding",
      "Optional Enterprise quotas & Multi-DRM add-on",
    ],
  },
];

export default function PricingPage() {
  const [billing, setBilling] = useState<"yearly" | "monthly">("monthly");

  return (
    <div className="editorial-canvas relative flex min-h-screen flex-col bg-[#F7F5F0] text-[#16181D]">
      <SoftBackdrop />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="cyan" className="mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            Start Free Forever • 3-Month Launch Offer
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Simple, Transparent Pricing in BDT
          </h1>
          <p className="mt-3 text-sm text-zinc-400 sm:text-base">
            Start on <strong className="text-emerald-700">Free Forever</strong>{" "}
            and upgrade in 1 click as your students grow. Instant activation via
            SSLCommerz or EPS with 0% sales commission on your own gateway.
          </p>

          {/* Billing Toggle */}
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#DDD8CE] bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={cn(
                "cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition",
                billing === "monthly"
                  ? "btn-solid bg-[#1B6B44] text-white"
                  : "text-[#57534E] hover:text-[#16181D]"
              )}
            >
              Monthly (3-Mo Intro Offer)
            </button>
            <button
              type="button"
              onClick={() => setBilling("yearly")}
              className={cn(
                "cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition",
                billing === "yearly"
                  ? "btn-solid bg-[#1B6B44] text-white"
                  : "text-[#57534E] hover:text-[#16181D]"
              )}
            >
              Yearly (2 Months Free)
            </button>
          </div>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan) => {
            const activePrice =
              billing === "yearly" ? plan.yearlyMonthly : plan.monthly;
            return (
              <Card
                key={plan.id}
                className={cn(
                  "flex flex-col justify-between p-6",
                  plan.highlight &&
                    "border-[#1B6B44] ring-1 ring-[#1B6B44]/20 shadow-lg"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold">{plan.name}</h2>
                    {plan.badge && (
                      <Badge variant={plan.highlight ? "default" : "cyan"}>
                        {plan.badge}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{plan.subtitle}</p>

                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-3xl font-bold">
                      ৳{activePrice.toLocaleString("en-BD")}
                    </span>
                    <span className="text-xs text-zinc-400">/month</span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#166534]">
                    {billing === "yearly" ? plan.yearlyNote : plan.introNote}
                  </p>
                  <p className="mt-3 rounded-lg border border-[#E8E4DC] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#292524]">
                    {plan.limits}
                  </p>

                  <ul className="mt-5 space-y-2.5 text-xs text-zinc-300">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1B6B44]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 space-y-2 border-t border-[#E8E4DC] pt-4">
                  <Link
                    href={plan.href}
                    className={cn(
                      buttonVariants({
                        variant: plan.highlight ? "animated" : "outline",
                      }),
                      "w-full"
                    )}
                  >
                    {plan.ctaLabel}
                  </Link>
                  <p className="flex items-center justify-center gap-1 text-[11px] text-zinc-500">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#1B6B44]" />
                    Self-Serve Setup ৳0 • Cancel Anytime
                  </p>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Dedicated Exam Pro Standalone Banner (For Coaching Centers & BCS/HSC/Admission Exam Portals) */}
        <Card className="mt-8 border-[#1B6B44]/40 bg-gradient-to-br from-[#F3FAF6] via-white to-[#FAF8F5] p-6 sm:p-7">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default" className="gap-1">
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Exam-Only Plan
                </Badge>
                <Badge variant="cyan">৳490/mo first 3 mos!</Badge>
              </div>
              <h2 className="font-serif text-xl font-bold text-[#16181D] sm:text-2xl">
                Exam Pro — Dedicated Online MCQ &amp; Model Test Portal
              </h2>
              <p className="text-sm text-[#57534E]">
                Built specifically for BCS, Bank Job, University Admission, SSC
                &amp; HSC coaching centers that only need a white-label online
                exam portal (without video hosting costs).
              </p>
              <div className="grid gap-2 pt-1 text-xs text-[#292524] sm:grid-cols-2">
                <span className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#1B6B44]" />
                  Own .com custom domain &amp; 100% white-label
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#1B6B44]" />
                  Up to 1,000 active examinees &amp; unlimited MCQ tests
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#1B6B44]" />
                  BCS / DU / HSC negative marking (-0.25 / -0.50) &amp; timer
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#1B6B44]" />
                  Anti-cheat tab-switch lock, Merit List &amp; 500 AI feedbacks/mo
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-start gap-2 rounded-2xl border border-[#DDD8CE] bg-white p-5 sm:min-w-[260px]">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold text-[#16181D]">
                  ৳{(billing === "yearly" ? 825 : 990).toLocaleString("en-BD")}
                </span>
                <span className="text-xs text-[#57534E]">/month</span>
              </div>
              <p className="text-xs font-medium text-[#166534]">
                {billing === "yearly"
                  ? "2 months free (৳9,900 / year)"
                  : "৳490/mo first 3 mos (50% OFF), then ৳990/mo"}
              </p>
              <Link
                href="/checkout/plan/exam_pro"
                className={cn(
                  buttonVariants({ variant: "animated" }),
                  "mt-2 w-full"
                )}
              >
                Start Exam Pro
              </Link>
              <p className="w-full text-center text-[11px] text-[#78716C]">
                Add Branded Android App anytime (৳19,990 one-time)
              </p>
            </div>
          </div>
        </Card>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-2xl border border-[#E8E4DC] bg-white px-5 py-3.5 text-center text-xs text-[#44403C]">
          <span>
            <strong>Self-Serve Setup:</strong> ৳0
          </span>
          <span>•</span>
          <span>
            <strong>VIP Done-For-You Setup:</strong> ৳7,990 (one-time)
          </span>
          <span>•</span>
          <span>
            <strong>Own Branded Android App:</strong> ৳19,990 (one-time) + $25
            Google Play Console fee
          </span>
          <span>•</span>
          <span>
            Your own <code>.com</code> domain (~৳1,200/yr) is your permanent
            personal digital asset.
          </span>
        </div>
      </main>

      <Footer />
    </div>
  );
}
