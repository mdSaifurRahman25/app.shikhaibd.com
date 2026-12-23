"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  Receipt,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import type { PaymentReceipt } from "@/types/payment.types";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId") || "";

  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);
  const [loading, setLoading] = useState(Boolean(tranId));

  useEffect(() => {
    if (!tranId) return;
    let active = true;

    const loadReceipt = async () => {
      try {
        const res = await api.get<PaymentReceipt>(`/payments/${tranId}`);
        if (active) setReceipt(res.data ?? null);
      } catch {
        // User may still see basic confirmation if cookie session expired
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadReceipt();
    return () => {
      active = false;
    };
  }, [tranId]);

  const courseTitle =
    receipt?.courseId && typeof receipt.courseId === "object"
      ? receipt.courseId.title
      : null;

  return (
    <div className="relative flex min-h-screen flex-col bg-black text-white">
      <SoftBackdrop />
      <Navbar />

      <main className="relative z-10 mx-auto flex w-full max-w-xl flex-1 items-center px-4 py-14 sm:px-6">
        <Card className="w-full p-6 text-center sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <Badge variant="success" className="mt-4">
            Server Verified
          </Badge>
          <h1 className="mt-3 text-2xl font-bold tracking-tight">
            Payment Successful!
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Your payment has been verified with the gateway and your seat is now
            confirmed.
          </p>

          {loading ? (
            <div className="mt-6 flex items-center justify-center gap-2 text-sm text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading verified receipt...
            </div>
          ) : (
            <div className="mt-6 space-y-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-left text-sm">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Transaction ID</span>
                <span className="font-mono text-xs text-white">
                  {receipt?.transactionId || tranId || "Verified"}
                </span>
              </div>
              {courseTitle && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-zinc-400">Course</span>
                  <span className="truncate font-medium text-white">
                    {courseTitle}
                  </span>
                </div>
              )}
              {receipt && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Amount Paid</span>
                    <span className="font-semibold text-emerald-400">
                      ৳{receipt.amount.toLocaleString("en-BD")} {receipt.currency}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Gateway</span>
                    <span className="uppercase text-zinc-200">
                      {receipt.provider}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Status</span>
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {receipt.verified ? "Verified & Paid" : receipt.status}
                    </span>
                  </div>
                </>
              )}
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/dashboard/student"
              className={cn(buttonVariants({ variant: "animated" }), "gap-2")}
            >
              Go to My Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/courses"
              className={cn(buttonVariants({ variant: "outline" }), "gap-2")}
            >
              <Receipt className="h-4 w-4" />
              Browse More Courses
            </Link>
          </div>
        </Card>
      </main>

      <Footer />
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-black text-zinc-400">
          Verifying payment...
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
