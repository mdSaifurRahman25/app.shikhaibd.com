"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  Users,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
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
import type { CourseDetails } from "@/types/course.types";
import type { InitPaymentResponse, PaymentProvider } from "@/types/payment.types";

function CheckoutContent() {
  const params = useParams<{ courseId: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const courseId = params?.courseId;

  const [course, setCourse] = useState<CourseDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [provider, setProvider] = useState<PaymentProvider>("sslcommerz");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("Dhaka, Bangladesh");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!courseId) return;
    let active = true;

    const loadCourse = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get<CourseDetails>(`/courses/${courseId}`);
        if (active) setCourse(res.data ?? null);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load course for checkout."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadCourse();
    return () => {
      active = false;
    };
  }, [courseId]);

  const handleProceedToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course) return;

    if (provider === "eps") {
      setSubmitError(
        "EPS gateway is being activated in the next update. Please select SSLCommerz (bKash, Nagad, Rocket, Cards) to complete checkout now."
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await api.post<InitPaymentResponse>("/payments/sslcommerz/init", {
        paymentType: "course_enrollment",
        courseId: course._id,
        ...(customerPhone.trim() ? { customerPhone: customerPhone.trim() } : {}),
        ...(customerAddress.trim()
          ? { customerAddress: customerAddress.trim() }
          : {}),
      });

      const data = res.data;
      if (data?.freeEnrollment) {
        router.push("/dashboard/student");
        return;
      }

      if (data?.gatewayPageUrl) {
        window.location.href = data.gatewayPageUrl;
        return;
      }

      setSubmitError("Payment gateway did not return a checkout URL.");
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Could not initialize payment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isFull = course ? course.remainingSeats <= 0 : false;
  const instructor =
    course && typeof course.instructorId === "object"
      ? course.instructorId
      : null;

  return (
    <div className="relative flex min-h-screen flex-col bg-black text-white">
      <SoftBackdrop />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href={course ? `/courses/${course.slug}` : "/courses"}
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Course
        </Link>

        <div className="mb-8">
          <Badge variant="default" className="mb-2">
            Secure Checkout
          </Badge>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Complete Your Enrollment
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            All payments are verified server-to-server before your seat is confirmed.
          </p>
        </div>

        {loading && (
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="h-80 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03] lg:col-span-3" />
            <div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03] lg:col-span-2" />
          </div>
        )}

        {!loading && error && (
          <Card className="border-rose-500/30 bg-rose-500/10 p-8 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-rose-400" />
            <h2 className="mt-3 text-lg font-semibold">Unable to start checkout</h2>
            <p className="mt-1 text-sm text-rose-200">{error}</p>
            <Link
              href="/courses"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-4")}
            >
              Browse Courses
            </Link>
          </Card>
        )}

        {!loading && !error && course && (
          <div className="grid gap-6 lg:grid-cols-5">
            {/* Left: Payment Form & Gateway Selector */}
            <form
              onSubmit={handleProceedToPayment}
              className="space-y-6 lg:col-span-3"
            >
              <Card className="p-6">
                <h2 className="text-base font-semibold text-white">
                  1. Student Billing Info
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="studentName">Full Name</Label>
                    <Input
                      id="studentName"
                      value={user?.name || ""}
                      disabled
                      className="mt-1.5 opacity-70"
                    />
                  </div>
                  <div>
                    <Label htmlFor="studentEmail">Email</Label>
                    <Input
                      id="studentEmail"
                      value={user?.email || ""}
                      disabled
                      className="mt-1.5 opacity-70"
                    />
                  </div>
                  <div>
                    <Label htmlFor="customerPhone">Phone Number (BD)</Label>
                    <Input
                      id="customerPhone"
                      type="tel"
                      placeholder="017XXXXXXXX"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="customerAddress">City / Address</Label>
                    <Input
                      id="customerAddress"
                      type="text"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="mt-1.5"
                    />
                  </div>
                </div>
              </Card>

              {course.price > 0 && (
                <Card className="p-6">
                  <h2 className="text-base font-semibold text-white">
                    2. Select Payment Gateway (BDT)
                  </h2>
                  <p className="mt-1 text-xs text-zinc-400">
                    Pay safely using Bangladesh local MFS or Visa/Mastercard.
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        setProvider("sslcommerz");
                        setSubmitError(null);
                      }}
                      className={cn(
                        "flex flex-col items-start rounded-xl border p-4 text-left transition",
                        provider === "sslcommerz"
                          ? "border-indigo-400 bg-indigo-500/15"
                          : "border-white/10 bg-white/[0.02] hover:border-white/25"
                      )}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="inline-flex items-center gap-2 font-semibold text-white">
                          <CreditCard className="h-4 w-4 text-indigo-400" />
                          SSLCommerz
                        </span>
                        {provider === "sslcommerz" && (
                          <CheckCircle2 className="h-4 w-4 text-indigo-400" />
                        )}
                      </div>
                      <span className="mt-1.5 text-xs text-zinc-400">
                        bKash, Nagad, Rocket, Upay, Visa &amp; Mastercard
                      </span>
                      <Badge variant="success" className="mt-2.5 text-[10px]">
                        Sandbox Ready
                      </Badge>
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
                        <span className="inline-flex items-center gap-2 font-semibold text-white">
                          <Smartphone className="h-4 w-4 text-cyan-400" />
                          EPS Pay
                        </span>
                        {provider === "eps" && (
                          <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                        )}
                      </div>
                      <span className="mt-1.5 text-xs text-zinc-400">
                        Easy Payment System — Direct MFS &amp; Bank
                      </span>
                      <Badge variant="muted" className="mt-2.5 text-[10px]">
                        Next Update
                      </Badge>
                    </button>
                  </div>
                </Card>
              )}

              {submitError && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{submitError}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="animated"
                size="lg"
                disabled={submitting || isFull}
                className="w-full"
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Connecting to Payment Gateway...
                  </>
                ) : isFull ? (
                  "Batch Seats Full"
                ) : course.price === 0 ? (
                  "Confirm Free Enrollment"
                ) : (
                  <>
                    <Lock className="mr-2 h-4 w-4" />
                    Pay ৳{course.price.toLocaleString("en-BD")} Securely
                  </>
                )}
              </Button>
            </form>

            {/* Right: Order Summary */}
            <div className="lg:col-span-2">
              <Card className="sticky top-24 p-6">
                <h2 className="text-base font-semibold text-white">
                  Order Summary
                </h2>

                <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-zinc-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="aspect-video w-full object-cover"
                  />
                </div>

                <h3 className="mt-4 text-base font-semibold text-white">
                  {course.title}
                </h3>
                {instructor && (
                  <p className="mt-1 text-xs text-zinc-400">
                    By {instructor.academyName || instructor.name}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    Remaining Seats
                  </span>
                  <Badge variant={isFull ? "destructive" : "success"}>
                    {isFull ? "Full" : `${course.remainingSeats} left`}
                  </Badge>
                </div>

                <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-sm">
                  <div className="flex items-center justify-between text-zinc-400">
                    <span>Course Fee</span>
                    <span>
                      {course.price === 0
                        ? "Free"
                        : `৳${course.price.toLocaleString("en-BD")}`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-400">
                    <span>Gateway Charge</span>
                    <span className="text-emerald-400">৳0</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/10 pt-3 text-base font-bold text-white">
                    <span>Total Payable</span>
                    <span>
                      {course.price === 0
                        ? "৳0"
                        : `৳${course.price.toLocaleString("en-BD")}`}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    Atomic seat reservation &amp; server-side payment validation prevent
                    double-enrollment and overselling.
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

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-black text-zinc-400">
          Loading secure checkout...
        </div>
      }
    >
      <ProtectedRoute>
        <CheckoutContent />
      </ProtectedRoute>
    </Suspense>
  );
}
