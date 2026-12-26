"use client";

import Link from "next/link";
import {
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  MapPin,
  Sparkles,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { cn } from "@/lib/utils";
import { useTenantBrand } from "@/hooks/useTenantBrand";
import { useTenantTemplate } from "@/templates/TenantTemplateShell";

interface AcademyAboutSectionProps {
  compact?: boolean;
}

export default function AcademyAboutSection({
  compact = false,
}: AcademyAboutSectionProps) {
  const { brand, displayName } = useTenantBrand();
  const { template } = useTenantTemplate();
  const s = template.styles;

  const highlights = [
    {
      icon: BookOpen,
      title: "Structured Curriculum",
      desc: "Step-by-step modules with HD video lessons, reading notes, and downloadable PDFs.",
    },
    {
      icon: Sparkles,
      title: "Built-in AI Study Tutor",
      desc: "Instant Bangla & English help with text and photo explanations trained on our teaching method.",
    },
    {
      icon: Award,
      title: "Verified Certificates",
      desc: "Earn official downloadable completion certificates with unique verification IDs.",
    },
  ];

  return (
    <section className={cn(compact ? "py-10" : "py-0")}>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span
            className={`mb-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${s.badgeBg} ${s.badgeText}`}
          >
            About {displayName}
          </span>
          <h1 className={`mt-2 text-3xl font-bold tracking-tight sm:text-4xl ${s.headingFont} ${s.textPrimary}`}>
            Who We Are &amp; How We Teach
          </h1>
          <p className={`mt-2 max-w-2xl text-sm leading-relaxed sm:text-base ${s.textMuted}`}>
            {brand?.bio ||
              brand?.tagline ||
              `${displayName} is committed to delivering structured, practical, and exam-focused online education with dedicated mentorship for learners across Bangladesh.`}
          </p>
        </div>
        {compact && (
          <Link
            href="/about"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "self-start sm:self-auto"
            )}
          >
            Learn More About Us →
          </Link>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {highlights.map((item, idx) => {
          const Icon = item.icon;
          return (
            <MotionReveal
              key={item.title}
              delay={idx * 85}
              className="h-full"
            >
              <Card
                className={`h-full border p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${s.cardBg} ${s.cardBorder}`}
              >
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.badgeBg} ${s.badgeText}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className={`mt-4 text-lg font-bold ${s.headingFont} ${s.textPrimary}`}>
                  {item.title}
                </h3>
                <p className={`mt-1.5 text-sm leading-relaxed ${s.textMuted}`}>
                  {item.desc}
                </p>
              </Card>
            </MotionReveal>
          );
        })}
      </div>

      {!compact && (
        <MotionReveal delay={120}>
          <Card className="mt-6 p-6">
          <div className="grid gap-6 md:grid-cols-2 md:items-center">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#166534]">
                <GraduationCap className="h-4 w-4" />
                Our Teaching Commitment
              </div>
              <h3 className="font-serif text-xl font-bold text-[#16181D]">
                Built for Clarity, Discipline &amp; Real Outcomes
              </h3>
              <p className="text-sm leading-relaxed text-[#57534E]">
                Every batch at {displayName} combines clear concept breakdowns,
                regular instructor announcements, instant digital receipts, and
                dedicated student support so you can focus 100% on learning.
              </p>
            </div>
            <div className="space-y-2.5 rounded-2xl border border-[#E8E4DC] bg-[#FAF8F5] p-5 text-sm text-[#292524]">
              <p className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B6B44]" />
                Instant course access after verified local payment
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B6B44]" />
                Mobile-first learning portal &amp; downloadable notes
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B6B44]" />
                Direct academy support desk &amp; AI Study Tutor
              </p>
              {brand?.address && (
                <p className="flex items-center gap-2 pt-1 text-xs text-[#57534E]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#B8581E]" />
                  {brand.address}
                </p>
              )}
            </div>
          </div>
          </Card>
        </MotionReveal>
      )}
    </section>
  );
}
