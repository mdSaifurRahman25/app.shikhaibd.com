"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { XCircle, RotateCcw } from "lucide-react";
import AuthenticatedMinimalHeader from "@/components/layout/AuthenticatedMinimalHeader";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function PaymentFailedContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId");
  const reason = searchParams.get("reason");

  return (
    <div className="editorial-canvas relative flex min-h-screen flex-col bg-[#F7F5F0] text-[#16181D]">
      <SoftBackdrop />
      <AuthenticatedMinimalHeader badgeLabel="Payment Status" />

      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-14 sm:px-6">
        <Card className="w-full border-rose-500/30 p-6 text-center sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/15 text-rose-400">
            <XCircle className="h-8 w-8" />
          </div>

          <h1 className="mt-4 text-2xl font-bold">Payment Failed</h1>
          <p className="mt-2 text-sm text-zinc-400">
            {reason === "verification_failed"
              ? "We could not verify this transaction with the payment gateway. No seat was charged."
              : "Your payment could not be completed. Please try again or choose another payment method."}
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
              <RotateCcw className="h-4 w-4" />
              Try Again
            </Link>
            <Link
              href="/dashboard/student"
              className={buttonVariants({ variant: "outline" })}
            >
              My Dashboard
            </Link>
          </div>
        </Card>
      </main>

      <Footer />
    </div>
  );
}

export default function PaymentFailedPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0] text-[#57534E]">
          Loading...
        </div>
      }
    >
      <PaymentFailedContent />
    </Suspense>
  );
}
