"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Ban, ArrowLeft } from "lucide-react";
import AuthenticatedMinimalHeader from "@/components/layout/AuthenticatedMinimalHeader";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function PaymentCancelledContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId");

  return (
    <div className="editorial-canvas relative flex min-h-screen flex-col bg-[#F7F5F0] text-[#16181D]">
      <SoftBackdrop />
      <AuthenticatedMinimalHeader badgeLabel="Payment Status" />

      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-14 sm:px-6">
        <Card className="w-full p-6 text-center sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
            <Ban className="h-8 w-8" />
          </div>

          <h1 className="mt-4 text-2xl font-bold">Payment Cancelled</h1>
          <p className="mt-2 text-sm text-zinc-400">
            You cancelled the payment session before completion. No money was
            deducted.
          </p>

          {tranId && (
            <p className="mt-4 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-xs text-zinc-300">
              Reference: {tranId}
            </p>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/courses"
              className={cn(buttonVariants({ variant: "animated" }), "gap-2")}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Courses
            </Link>
          </div>
        </Card>
      </main>

      <Footer />
    </div>
  );
}

export default function PaymentCancelledPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0] text-[#57534E]">
          Loading...
        </div>
      }
    >
      <PaymentCancelledContent />
    </Suspense>
  );
}
