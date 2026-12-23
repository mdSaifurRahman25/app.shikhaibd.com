import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Globe,
  PlayCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    icon: Globe,
    title: "Instant Subdomain + Custom Domain",
    description:
      "Start on yourname.shikhaibd.com on Day 1 and connect your own white-label custom domain (e.g. yourname.com) anytime.",
  },
  {
    icon: ShieldCheck,
    title: "SSLCommerz & EPS Auto-Verification",
    description:
      "Accept bKash, Nagad, and cards with server-to-server payment verification, zero double enrollment, and atomic seat limits.",
  },
  {
    icon: BookOpen,
    title: "Video Lessons, Notes & Q&A Comments",
    description:
      "Deliver structured modules with video lessons, reading notes, downloadable PDFs, and per-lesson student comment discussions.",
  },
  {
    icon: Users,
    title: "Role-Based Dashboards & Team Support",
    description:
      "Dedicated dashboards for Students, Instructors, Moderators, Support Staff, and Platform Admins through one unified login.",
  },
  {
    icon: Smartphone,
    title: "Native Android & iOS Companion App",
    description:
      "Unlike browser-only competitors, Shikhai includes an Expo React Native mobile app so students learn smoothly on the go.",
  },
  {
    icon: Sparkles,
    title: "Fast-Loading & 100% Mobile-First",
    description:
      "Engineered on Next.js App Router and Express 5 Modular MVC for instant page loads on 4G mobile connections across Bangladesh.",
  },
];

const PRICING_PREVIEW = [
  {
    name: "Essential",
    price: "৳1,590",
    yearly: "৳1,363/mo billed yearly (2 mo free)",
    limit: "150 students • 5 staff",
    highlight: false,
  },
  {
    name: "Complete",
    price: "৳3,890",
    yearly: "৳2,918/mo billed yearly (4 mo free)",
    limit: "350 students • 15 staff • Own Website",
    highlight: true,
    badge: "Most Popular",
  },
  {
    name: "Growth",
    price: "৳7,990",
    yearly: "৳6,392/mo billed yearly (3 mo free)",
    limit: "Live Classes • Online Exams • Analytics",
    highlight: false,
  },
  {
    name: "Scale",
    price: "৳11,990",
    yearly: "৳8,993/mo billed yearly (4 mo free)",
    limit: "Unlimited Scale • Custom Domain • App",
    highlight: false,
    badge: "Best for Earning",
  },
];

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-black text-white">
      <SoftBackdrop />
      <Navbar />

      <main className="relative z-10 flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 sm:pt-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="cyan" className="mb-5">
              <Sparkles className="h-3.5 w-3.5" />
              Bangladesh&apos;s Multi-Tenant LMS SaaS Platform
            </Badge>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Launch Your Own{" "}
              <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                Branded Online Academy
              </span>{" "}
              in Minutes
            </h1>

            <p className="mt-6 text-base leading-7 text-zinc-400 sm:text-lg">
              Sell courses, manage batches &amp; seat limits, collect automated
              SSLCommerz &amp; EPS payments, and give students their own mobile
              app — all from your own subdomain or custom domain.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "animated", size: "lg" }),
                  "w-full sm:w-auto"
                )}
              >
                Start Your Academy Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/courses"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "w-full sm:w-auto"
                )}
              >
                <PlayCircle className="h-4 w-4 text-cyan-400" />
                Explore Courses
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-zinc-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                2-Month Money-Back Guarantee
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                SSLCommerz &amp; EPS Verified
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Free Subdomain + Custom Domain Ready
              </span>
            </div>
          </div>

          {/* Multi-Tenant Preview Strip */}
          <div
            id="multi-tenant"
            className="mx-auto mt-14 max-w-4xl rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-indigo-500/[0.08] via-black to-cyan-500/[0.06] p-6 sm:p-8"
          >
            <div className="grid items-center gap-6 md:grid-cols-2">
              <div>
                <Badge variant="default" className="mb-3">
                  True White-Label Multi-Tenancy
                </Badge>
                <h2 className="text-xl font-semibold text-white sm:text-2xl">
                  Day 1 Subdomain → Day 15 Your Own Domain
                </h2>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  Every instructor instantly gets a live branded site like{" "}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-300">
                    jahangirkabir.shikhaibd.com
                  </code>
                  . Whenever ready, attach{" "}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-indigo-300">
                    jahangirkabir.com
                  </code>{" "}
                  and visitors see 100% your own brand.
                </p>
              </div>
              <div className="space-y-3 rounded-xl border border-white/10 bg-black/70 p-4 text-xs">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-zinc-400">Day 1 (Instant)</span>
                  <span className="font-mono text-cyan-300">
                    https://jahangirkabir.shikhaibd.com
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-zinc-400">Day 15 (Custom Domain)</span>
                  <span className="font-mono text-emerald-300">
                    https://jahangirkabir.com
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Included Portals</span>
                  <span className="text-zinc-200">
                    Landing • Blog • Courses • Student &amp; Support
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section
          id="features"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="default" className="mb-3">
              Built for Real Education Businesses
            </Badge>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Everything You Need to Teach, Manage &amp; Scale
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={feature.title}
                  className="transition hover:border-indigo-500/40"
                >
                  <CardHeader>
                    <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-400">
                      <Icon className="h-5 w-5" />
                    </span>
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-6 text-zinc-400">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* BDT Pricing Preview */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="success" className="mb-3">
              Transparent BDT Subscription Plans
            </Badge>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Simple Pricing with 2-Month Money-Back Guarantee
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Start small and scale smoothly as your coaching center or academy
              grows.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PRICING_PREVIEW.map((plan) => (
              <Card
                key={plan.name}
                className={cn(
                  "flex flex-col justify-between p-6",
                  plan.highlight &&
                    "border-indigo-500/60 bg-indigo-500/[0.06] shadow-xl shadow-indigo-500/10"
                )}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">
                      {plan.name}
                    </h3>
                    {plan.badge && (
                      <Badge variant={plan.highlight ? "default" : "cyan"}>
                        {plan.badge}
                      </Badge>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-white">
                      {plan.price}
                    </span>
                    <span className="text-xs text-zinc-400">/month</span>
                  </div>
                  <p className="mt-1 text-xs text-cyan-300">{plan.yearly}</p>
                  <p className="mt-4 border-t border-white/10 pt-4 text-xs text-zinc-300">
                    {plan.limit}
                  </p>
                </div>

                <Link
                  href="/register"
                  className={cn(
                    buttonVariants({
                      variant: plan.highlight ? "animated" : "outline",
                    }),
                    "mt-6 w-full"
                  )}
                >
                  Get Started
                </Link>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
