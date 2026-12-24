"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  Download,
  Mail,
  ShieldCheck,
  ArrowRight,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { api, API_BASE_URL } from "@/lib/api";
import type { PaymentReceipt } from "@/types/payment.types";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId") || "";
  const providerParam = searchParams.get("provider") || "";
  const isPendingParam = searchParams.get("pending") === "1";

  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);
  const [loading, setLoading] = useState(Boolean(tranId));
  const [polling, setPolling] = useState(isPendingParam);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);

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
  const academyLabel = receipt?.academyName?.trim() || "ShikhaiBD";
  const activeTranId = receipt?.transactionId || tranId;
  const canDownloadInvoice = Boolean(
    activeTranId && receipt?.verified && receipt?.status === "completed"
  );

  const handleDownloadPdf = async () => {
    if (!activeTranId) return;
    setDownloadingPdf(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/payments/${encodeURIComponent(activeTranId)}/invoice.pdf`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!response.ok) {
        let message = "Could not download invoice PDF.";
        try {
          const errData = (await response.json()) as { message?: string };
          if (errData?.message) message = errData.message;
        } catch {
          // ignore non-json body
        }
        throw new Error(message);
      }

      const blob = await response.blob();
      const objectUrl = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `Invoice-${activeTranId}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(objectUrl);
      toast.success("Invoice PDF downloaded.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to download PDF."
      );
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleResendInvoiceEmail = async () => {
    if (!activeTranId) return;
    setSendingEmail(true);
    try {
      const res = await api.post<{ sentTo: string; academyName: string }>(
        `/payments/${encodeURIComponent(activeTranId)}/resend-invoice`
      );
      toast.success(
        res.message ||
          `Invoice PDF emailed to ${res.data?.sentTo || "your email"}.`
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to email invoice PDF."
      );
    } finally {
      setSendingEmail(false);
    }
  };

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
                <span className="truncate">{academyLabel} — Official Receipt</span>
                <span className="shrink-0">
                  {receipt?.paidAt
                    ? new Date(receipt.paidAt).toLocaleDateString("en-GB")
                    : ""}
                </span>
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

          {canDownloadInvoice && receipt?.studentEmail && (
            <p className="mt-4 text-xs text-zinc-400">
              A PDF copy of this invoice has also been emailed to{" "}
              <span className="font-medium text-zinc-200">
                {receipt.studentEmail}
              </span>
              .
            </p>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center print:hidden">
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
              disabled={!canDownloadInvoice || downloadingPdf}
              onClick={() => void handleDownloadPdf()}
              className="gap-2"
            >
              {downloadingPdf ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Download PDF Invoice
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!canDownloadInvoice || sendingEmail}
              onClick={() => void handleResendInvoiceEmail()}
              className="gap-2"
            >
              {sendingEmail ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Mail className="h-4 w-4" />
              )}
              Email Invoice PDF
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
