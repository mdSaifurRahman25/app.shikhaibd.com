"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  Printer,
  ShieldCheck,
  ArrowRight,
  Clock,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import type { PaymentReceipt } from "@/types/payment.types";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId") || "";
  const providerParam = searchParams.get("provider") || "";
  const isPendingParam = searchParams.get("pending") === "1";

  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);
  const [loading, setLoading] = useState(Boolean(tranId));
  const [polling, setPolling] = useState(isPendingParam);

  useEffect(() => {
    if (!tranId) return;
    let active = true;
    let attempts = 0;

    const loadReceipt = async () => {
      try {
        // If EPS returned pending, trigger server-side status check
        if (providerParam === "eps" && isPendingParam) {
          const verifyRes = await api.post<{
            state: string;
            payment?: PaymentReceipt;
          }>(`/payments/eps/verify/${tranId}`);
          if (active && verifyRes.data?.payment) {
            setReceipt(verifyRes.data.payment);
            if (verifyRes.data.state === "completed") {
              setPolling(false);
              setLoading(false);
              return;
            }
          }
        } else {
          const res = await api.get<PaymentReceipt>(`/payments/${tranId}`);
          if (active) {
            setReceipt(res.data ?? null);
            setPolling(res.data?.status === "pending");
          }
        }
      } catch {
        if (active) setPolling(false);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadReceipt();

    // Bounded polling (up to 4 retries x 4s) for pending EPS confirmations
    let timer: ReturnType<typeof setInterval> | null = null;
    if (providerParam === "eps" && isPendingParam) {
      timer = setInterval(() => {
        attempts += 1;
        if (attempts > 4) {
          if (timer) clearInterval(timer);
          if (active) setPolling(false);
          return;
        }
        void loadReceipt();
      }, 4000);
    }

    return () => {
      active = false;
      if (timer) clearInterval(timer);
    };
  }, [tranId, providerParam, isPendingParam]);

  const courseTitle =
    receipt?.courseId && typeof receipt.courseId === "object"
      ? receipt.courseId.title
      : null;

  const isSubscription = receipt?.paymentType === "saas_subscription";

  return (
    <div className="relative flex min-h-screen flex-col bg-black text-white">
      <SoftBackdrop />
      <div className="print:hidden">
        <Navbar />
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-xl flex-1 items-center px-4 py-14 sm:px-6">
        <Card className="w-full p-6 text-center sm:p-8 print:border-zinc-300 print:bg-white print:text-black">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
            {polling ? (
              <Clock className="h-8 w-8 text-amber-400" />
            ) : (
              <CheckCircle2 className="h-8 w-8" />
            )}
          </div>

          <Badge variant={polling ? "warning" : "success"} className="mt-4">
            {polling ? "Confirming with Gateway..." : "Server Verified Invoice"}
          </Badge>
          <h1 className="mt-3 text-2xl font-bold tracking-tight">
            {polling ? "Payment Processing" : "Payment Successful!"}
          </h1>
          <p className="mt-2 text-sm text-zinc-400 print:text-zinc-600">
            {polling
              ? "We are verifying your EPS transaction status with the bank. This takes a few seconds."
              : isSubscription
                ? "Your ShikhaiBD SaaS Academy plan is now active!"
                : "Your payment has been verified server-to-server and your seat is confirmed."}
          </p>

          {loading ? (
            <div className="mt-6 flex items-center justify-center gap-2 text-sm text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading verified invoice receipt...
            </div>
          ) : (
            <div className="mt-6 space-y-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-left text-sm print:border-zinc-300 print:bg-zinc-50">
              <div className="flex items-center justify-between border-b border-white/10 pb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                <span>ShikhaiBD LMS — Official Receipt</span>
                <span>{receipt?.paidAt ? new Date(receipt.paidAt).toLocaleDateString("en-GB") : ""}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Transaction ID</span>
                <span className="font-mono text-xs text-white print:text-black">
                  {receipt?.transactionId || tranId || "Verified"}
                </span>
              </div>
              {courseTitle && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-zinc-400">Course</span>
                  <span className="truncate font-medium text-white print:text-black">
                    {courseTitle}
                  </span>
                </div>
              )}
              {isSubscription && receipt?.subscriptionPlan && (
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">SaaS Plan</span>
                  <span className="font-medium uppercase text-indigo-300 print:text-black">
                    ShikhaiBD {receipt.subscriptionPlan}
                  </span>
                </div>
              )}
              {receipt && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Amount Paid</span>
                    <span className="font-semibold text-emerald-400 print:text-black">
                      ৳{receipt.amount.toLocaleString("en-BD")} {receipt.currency}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Gateway</span>
                    <span className="uppercase text-zinc-200 print:text-black">
                      {receipt.provider}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Status</span>
                    <span className="inline-flex items-center gap-1 text-emerald-400 print:text-black">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {receipt.verified ? "Verified & Paid" : receipt.status}
                    </span>
                  </div>
                </>
              )}
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center print:hidden">
            <Link
              href={isSubscription ? "/dashboard/instructor" : "/dashboard/student"}
              className={cn(buttonVariants({ variant: "animated" }), "gap-2")}
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Button
              type="button"
              variant="outline"
              onClick={() => window.print()}
              className="gap-2"
            >
              <Printer className="h-4 w-4" />
              Print / Save Invoice
            </Button>
          </div>
        </Card>
      </main>

      <div className="print:hidden">
        <Footer />
      </div>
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
