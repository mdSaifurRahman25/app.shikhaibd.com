"use client";

import { Suspense, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import AuthenticatedMinimalHeader from "@/components/layout/AuthenticatedMinimalHeader";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { InitPaymentResponse, PaymentProvider } from "@/types/payment.types";

const PLAN_DETAILS: Record<
  string,
  { name: string; price: number; subtitle: string; features: string[] }
> = {
  exam_pro: {
    name: "Exam Pro",
    price: 990,
    subtitle: "Dedicated Online MCQ & Model Test Portal for coaching centers",
    features: [
      "Own .com custom domain & 100% white-label exam portal",
      "Up to 1,000 active examinees & unlimited MCQ model tests",
      "BCS/DU/HSC negative marking, anti-cheat lock, Merit List & 500 AI feedbacks/mo",
    ],
  },
  starter: {
    name: "Starter",
    price: 1990,
    subtitle: "For solo online teachers & growing batches",
    features: [
      "Own .com custom domain & 100% white-label",
      "Anti-piracy direct video hosting (20 GB + 100 GB/mo)",
      "Up to 5 courses, 250 active students & 300 AI Tutor msgs/mo",
    ],
  },
  essential: {
    name: "Starter",
    price: 1990,
    subtitle: "For solo online teachers & growing batches",
    features: [
      "Own .com custom domain & 100% white-label",
      "Anti-piracy direct video hosting (20 GB + 100 GB/mo)",
      "Up to 5 courses, 250 active students & 300 AI Tutor msgs/mo",
    ],
  },
  complete: {
    name: "Growth",
    price: 3990,
    subtitle: "For coaching centers & scaling academies",
    features: [
      "Own .com domain + Visual Homepage Builder + 5 SEO Templates",
      "Anti-piracy video hosting (60 GB + 400 GB/mo) & 1,500 AI msgs/mo",
      "Up to 25 courses, 800 active students & 3 team staff",
    ],
  },
  growth: {
    name: "Growth",
    price: 3990,
    subtitle: "For coaching centers & scaling academies",
    features: [
      "Own .com domain + Visual Homepage Builder + 5 SEO Templates",
      "Anti-piracy video hosting (60 GB + 400 GB/mo) & 1,500 AI msgs/mo",
      "Up to 25 courses, 800 active students & 3 team staff",
    ],
  },
  scale: {
    name: "Scale",
    price: 6990,
    subtitle: "For large coaching centers, schools & madrasas",
    features: [
      "Unlimited courses & up to 2,500 active students",
      "High-volume anti-piracy video (200 GB + 1.5 TB/mo) & 5,000 AI msgs/mo",
      "10 team staff accounts, priority support & dedicated onboarding",
    ],
  },
};

function PlanCheckoutContent() {
  const params = useParams<{ plan: string }>();
  const { user } = useAuth();
  const planKey = (params?.plan || "").toLowerCase();
  const plan = PLAN_DETAILS[planKey];

  const [provider, setProvider] = useState<PaymentProvider>("sslcommerz");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("Dhaka, Bangladesh");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const endpoint =
        provider === "eps" ? "/payments/eps/init" : "/payments/sslcommerz/init";

      const res = await api.post<InitPaymentResponse>(endpoint, {
        paymentType: "saas_subscription",
        subscriptionPlan: planKey,
        ...(customerPhone.trim() ? { customerPhone: customerPhone.trim() } : {}),
        ...(customerAddress.trim()
          ? { customerAddress: customerAddress.trim() }
          : {}),
      });

      if (res.data?.gatewayPageUrl) {
        window.location.href = res.data.gatewayPageUrl;
        return;
      }

      setSubmitError("Payment gateway did not return a checkout URL.");
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Could not start subscription checkout."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="editorial-canvas relative flex min-h-screen flex-col bg-[#F7F5F0] text-[#16181D]">
      <SoftBackdrop />
      <AuthenticatedMinimalHeader badgeLabel="Secure Plan Checkout" />

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/pricing"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Pricing
        </Link>

        {!plan ? (
          <Card className="border-rose-500/30 bg-rose-500/10 p-8 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-rose-400" />
            <h1 className="mt-3 text-xl font-semibold">Invalid Subscription Plan</h1>
            <Link
              href="/pricing"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-4")}
            >
              View Plans
            </Link>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-5">
            <form onSubmit={handleSubscribe} className="space-y-6 lg:col-span-3">
              <div>
                <Badge variant="cyan" className="mb-2">
                  SaaS Academy Activation
                </Badge>
                <h1 className="text-2xl font-bold sm:text-3xl">
                  Activate ShikhaiBD {plan.name} Plan
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Instant academy activation upon server-verified payment.
                </p>
              </div>

              <Card className="p-6">
                <h2 className="text-base font-semibold">1. Academy Owner Details</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="ownerName">Full Name</Label>
                    <Input
                      id="ownerName"
                      value={user?.name || ""}
                      disabled
                      className="mt-1.5 opacity-70"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ownerEmail">Email</Label>
                    <Input
                      id="ownerEmail"
                      value={user?.email || ""}
                      disabled
                      className="mt-1.5 opacity-70"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ownerPhone">Phone Number (BD)</Label>
                    <Input
                      id="ownerPhone"
                      type="tel"
                      placeholder="017XXXXXXXX"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ownerAddress">Institute Address</Label>
                    <Input
                      id="ownerAddress"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="mt-1.5"
                    />
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="text-base font-semibold">
                  2. Select Local Payment Gateway
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setProvider("sslcommerz")}
                    className={cn(
                      "flex flex-col items-start rounded-xl border p-4 text-left transition",
                      provider === "sslcommerz"
                        ? "border-indigo-400 bg-indigo-500/15"
                        : "border-white/10 bg-white/[0.02] hover:border-white/25"
                    )}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-semibold">
                        <CreditCard className="h-4 w-4 text-indigo-400" />
                        SSLCommerz
                      </span>
                      {provider === "sslcommerz" && (
                        <CheckCircle2 className="h-4 w-4 text-indigo-400" />
                      )}
                    </div>
                    <span className="mt-1 text-xs text-zinc-400">
                      bKash, Nagad, Rocket, Cards
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setProvider("eps")}
                    className={cn(
                      "flex flex-col items-start rounded-xl border p-4 text-left transition",
                      provider === "eps"
                        ? "border-cyan-400 bg-cyan-500/15"
                        : "border-white/10 bg-white/[0.02] hover:border-white/25"
                    )}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-semibold">
                        <Smartphone className="h-4 w-4 text-cyan-400" />
                        EPS Pay
                      </span>
                      {provider === "eps" && (
                        <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                      )}
                    </div>
                    <span className="mt-1 text-xs text-zinc-400">
                      Easy Payment System — Direct MFS
                    </span>
                  </button>
                </div>
              </Card>

              {submitError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{submitError}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="animated"
                size="lg"
                disabled={submitting}
                className="w-full"
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Redirecting to {provider.toUpperCase()}...
                  </>
                ) : (
                  <>
                    <Lock className="mr-2 h-4 w-4" />
                    Pay ৳{plan.price.toLocaleString("en-BD")} &amp; Activate Plan
                  </>
                )}
              </Button>
            </form>

            <div className="lg:col-span-2">
              <Card className="sticky top-24 p-6">
                <h2 className="text-base font-semibold">Plan Summary</h2>
                <p className="mt-2 text-xl font-bold text-white">
                  ShikhaiBD {plan.name}
                </p>
                <p className="text-xs text-zinc-400">{plan.subtitle}</p>

                <ul className="mt-4 space-y-2 text-xs text-zinc-300">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-base font-bold">
                  <span>Monthly Total</span>
                  <span>৳{plan.price.toLocaleString("en-BD")}</span>
                </div>

                <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    Backed by our <strong>2-Month Money-Back Guarantee</strong>.
                  </span>
                </div>
              </Card>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function PlanCheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0] text-[#57534E]">
          Loading subscription checkout...
        </div>
      }
    >
      <ProtectedRoute>
        <PlanCheckoutContent />
      </ProtectedRoute>
    </Suspense>
  );
}
