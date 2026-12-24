"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, GraduationCap, MailCheck } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { detectTenantHost } from "@/lib/tenant";
import { useTenantBrand } from "@/hooks/useTenantBrand";
import { getDashboardPathByRole, useAuth } from "@/context/AuthContext";
import type { AuthUser } from "@/types/auth.types";

const WEBSITE_URL =
  process.env.NEXT_PUBLIC_WEBSITE_URL || "https://shikhaibd.com";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();
  const { isTenant, brand, displayName } = useTenantBrand();

  const initialEmail = searchParams.get("email") || "";

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(
    initialEmail
      ? `We sent a 6-digit verification code to ${initialEmail}. Please check your inbox (and Spam folder).`
      : null
  );
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setVerifying(true);
    try {
      const tenant = detectTenantHost();
      const res = await api.post<{ user: AuthUser }>("/auth/verify-email", {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
        tenantSlug: tenant.tenantSlug,
        tenantHost: tenant.tenantHost,
      });
      await refreshUser();
      toast.success("Email verified successfully!");
      const role = res.data?.user?.role || (tenant.isTenant ? "student" : "instructor");
      router.replace(getDashboardPathByRole(role, { isTenant: tenant.isTenant }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Verification failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) return;
    setError(null);
    setResending(true);
    try {
      const tenant = detectTenantHost();
      const res = await api.post<{ message: string }>(
        "/auth/resend-verification",
        {
          email: email.trim().toLowerCase(),
          tenantSlug: tenant.tenantSlug,
          tenantHost: tenant.tenantHost,
        }
      );
      const msg =
        res.message || "A new 6-digit verification code has been sent to your email.";
      setInfo(msg);
      toast.success(msg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not resend code";
      setError(msg);
      toast.error(msg);
    } finally {
      setResending(false);
    }
  };

  return (
    <main className="editorial-canvas flex min-h-screen items-center justify-center bg-[#F7F5F0] px-4 py-12 text-[#16181D]">
      <div className="w-full max-w-md rounded-2xl border border-[#E8E4DC] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          {isTenant ? (
            brand?.logoUrl ? (
              <div className="inline-flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={brand.logoUrl}
                  alt={displayName}
                  className="h-12 w-12 rounded-2xl border border-[#E8E4DC] object-cover"
                />
              </div>
            ) : (
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1B6B44] text-white shadow-sm">
                <GraduationCap className="h-6 w-6" />
              </div>
            )
          ) : (
            <div className="inline-flex justify-center rounded-xl bg-[#16181D] px-4 py-2">
              <Image
                src="/brand/logo-dark.svg"
                alt="ShikhaiBD"
                width={156}
                height={42}
                priority
                className="h-8 w-auto"
              />
            </div>
          )}
          <div className="mx-auto mt-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E7F3EC] text-[#166534]">
            <MailCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-3 font-serif text-2xl font-bold tracking-tight text-[#16181D]">
            Verify your email
          </h1>
          <p className="mt-1 text-xs text-[#57534E]">
            Enter the 6-digit verification code sent to your email address to
            activate your {isTenant ? displayName : "ShikhaiBD"} account.
          </p>
        </div>

        {info && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>{info}</span>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label
              htmlFor="verifyEmail"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Email Address
            </label>
            <input
              id="verifyEmail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="verifyOtp"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              6-Digit Verification Code
            </label>
            <input
              id="verifyOtp"
              type="text"
              required
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.4em] text-white outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={verifying || otp.length !== 6}
            className="w-full rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {verifying ? "Verifying..." : "Verify & Activate Account"}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between text-xs text-zinc-400">
          <button
            type="button"
            disabled={resending}
            onClick={() => void handleResend()}
            className="font-medium text-cyan-300 hover:underline disabled:opacity-50"
          >
            {resending ? "Sending..." : "Resend verification code"}
          </button>
          <Link href="/login" className="text-indigo-400 hover:underline">
            Back to Sign In
          </Link>
        </div>

        <div className="mt-5 border-t border-white/10 pt-4 text-center">
          {isTenant ? (
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to {displayName}
            </Link>
          ) : (
            <a
              href={WEBSITE_URL}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Website (shikhaibd.com)
            </a>
          )}
        </div>
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-black text-zinc-400">
          Loading verification...
        </main>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
