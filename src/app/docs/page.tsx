"use client";

import Link from "next/link";
import { BookMarked, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useTenantBrand } from "@/hooks/useTenantBrand";
import { getTenantDocSections } from "@/data/tenantContent";

export default function TenantDocsPage() {
  const { displayName } = useTenantBrand();
  const sections = getTenantDocSections(displayName);

  return (
    <div className="editorial-canvas relative flex min-h-screen flex-col bg-[#F7F5F0] text-[#16181D]">
      <SoftBackdrop />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <Badge variant="default" className="mb-3">
            <BookMarked className="mr-1 h-3.5 w-3.5" />
            {displayName} Documentation
          </Badge>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-[#16181D] sm:text-4xl">
            How to Use {displayName}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
            Step-by-step student documentation covering account setup, course
            enrollment, payments, video lessons, AI Study Tutor, and
            certificates.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-4">
          {/* Left Sticky Table of Contents */}
          <aside className="hidden lg:block">
            <Card className="sticky top-24 p-4">
              <p className="mb-2.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                On This Page
              </p>
              <nav className="space-y-1">
                {sections.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="block cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#57534E] transition hover:bg-[#E7F3EC] hover:text-[#166534]"
                  >
                    {sec.title}
                  </a>
                ))}
              </nav>
            </Card>
          </aside>

          {/* Documentation Content */}
          <div className="space-y-5 lg:col-span-3">
            {sections.map((sec) => (
              <Card
                key={sec.id}
                id={sec.id}
                className="scroll-mt-24 space-y-3 p-6"
              >
                <h2 className="font-serif text-xl font-bold text-[#16181D]">
                  {sec.title}
                </h2>
                <p className="text-sm text-[#57534E]">{sec.summary}</p>
                <ul className="space-y-2.5 pt-1">
                  {sec.steps.map((step) => (
                    <li
                      key={step}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#292524]"
                    >
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#1B6B44]" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}

            <Card className="flex flex-col justify-between gap-4 border-[#C8E2D2] bg-[#EDF6F0] p-6 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#16181D]">
                  Still have questions?
                </h3>
                <p className="mt-0.5 text-xs text-[#44403C]">
                  Reach out to the {displayName} team directly or sign in to
                  open a support ticket.
                </p>
              </div>
              <Link
                href="/contact"
                className={cn(
                  buttonVariants({ variant: "default", size: "sm" }),
                  "shrink-0"
                )}
              >
                Contact Support →
              </Link>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
