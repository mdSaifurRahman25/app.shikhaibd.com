"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ShieldCheck, Sparkles } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    id: "essential",
    name: "Essential",
    subtitle: "For small institutions & solo teachers",
    monthly: 1590,
    yearlyMonthly: 1363,
    yearlyNote: "2 months free (৳19,080 / 14 mo)",
    limits: "150 students • 5 staff",
    features: [
      "Instant subdomain (<name>.shikhaibd.com)",
      "Admission, student records & batch management",
      "Digital attendance & SMS alerts",
      "Counter fees & digital receipts",
      "Student & guardian portal included",
    ],
  },
  {
    id: "complete",
    name: "Complete",
    badge: "Most Popular",
    highlight: true,
    subtitle: "Complete school, madrasa & coaching suite",
    monthly: 3890,
    yearlyMonthly: 2918,
    yearlyNote: "4 months free (৳46,680 / 16 mo)",
    limits: "350 students • 15 staff",
    features: [
      "Everything in Essential",
      "Own branded SEO website + Blog",
      "Automated SSLCommerz & EPS fee collection",
      "Staff salary, routine, ID cards & certificates",
      "Dedicated academy moderator & support staff",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    subtitle: "For online classes, courses & exams",
    monthly: 7990,
    yearlyMonthly: 6392,
    yearlyNote: "3 months free (৳95,880 / 15 mo)",
    limits: "Scalable students • Full LMS + EMS",
    features: [
      "Everything in Complete",
      "Video lessons, notes, PDFs & Q&A comments",
      "Live classes & online exams with question bank",
      "Atomic seat limit & double-enrollment guard",
      "Real-time instructor analytics dashboard",
    ],
  },
  {
    id: "scale",
    name: "Scale",
    badge: "Best for Earning",
    subtitle: "Grow income with white-label domain & app",
    monthly: 11990,
    yearlyMonthly: 8993,
    yearlyNote: "4 months free on annual billing",
    limits: "Unlimited scale • White-Label",
    features: [
      "Everything in Growth",
      "White-label custom domain (yourname.com)",
      "Android & iOS Expo companion mobile app",
      "Coupon campaigns & affiliate growth tools",
      "Priority onboarding & dedicated support",
    ],
  },
];

export default function PricingPage() {
  const [billing, setBilling] = useState<"yearly" | "monthly">("yearly");

  return (
    <div className="editorial-canvas relative flex min-h-screen flex-col bg-[#F7F5F0] text-[#16181D]">
      <SoftBackdrop />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="cyan" className="mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            BDT SaaS Subscription Plans
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Simple, Transparent Pricing in BDT
          </h1>
          <p className="mt-3 text-sm text-zinc-400 sm:text-base">
            Every plan includes our{" "}
            <strong className="text-emerald-400">
              2-Month Money-Back Guarantee
            </strong>{" "}
            and instant activation via SSLCommerz or EPS.
          </p>

          {/* Billing Toggle */}
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] p-1">
            <button
              type="button"
              onClick={() => setBilling("yearly")}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-semibold transition",
                billing === "yearly"
                  ? "bg-indigo-600 text-white"
                  : "text-zinc-400 hover:text-white"
              )}
            >
              Yearly (Up to 4 Months Free)
            </button>
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-semibold transition",
                billing === "monthly"
                  ? "bg-indigo-600 text-white"
                  : "text-zinc-400 hover:text-white"
              )}
            >
              Monthly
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
                    "border-indigo-500/60 bg-indigo-500/[0.06] shadow-xl shadow-indigo-500/15"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-white">{plan.name}</h2>
                    {plan.badge && (
                      <Badge variant={plan.highlight ? "default" : "cyan"}>
                        {plan.badge}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{plan.subtitle}</p>

                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-white">
                      ৳{activePrice.toLocaleString("en-BD")}
                    </span>
                    <span className="text-xs text-zinc-400">/month</span>
                  </div>
                  <p className="mt-1 text-xs text-cyan-300">
                    {billing === "yearly"
                      ? plan.yearlyNote
                      : "Billed monthly • No long-term lock-in"}
                  </p>
                  <p className="mt-3 rounded-lg border border-white/10 bg-black/50 px-3 py-1.5 text-xs font-medium text-zinc-200">
                    {plan.limits}
                  </p>

                  <ul className="mt-5 space-y-2.5 text-xs text-zinc-300">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 space-y-2 border-t border-white/10 pt-4">
                  <Link
                    href={`/checkout/plan/${plan.id}`}
                    className={cn(
                      buttonVariants({
                        variant: plan.highlight ? "animated" : "outline",
                      }),
                      "w-full"
                    )}
                  >
                    Start {plan.name}
                  </Link>
                  <p className="flex items-center justify-center gap-1 text-[11px] text-zinc-500">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    2-Month Money-Back Guarantee
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
