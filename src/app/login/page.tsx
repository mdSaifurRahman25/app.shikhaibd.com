"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, GraduationCap } from "lucide-react";
import toast from "react-hot-toast";
import { getDashboardPathByRole, useAuth } from "@/context/AuthContext";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";
import { detectTenantHost, type TenantHostInfo } from "@/lib/tenant";
import { api } from "@/lib/api";

const WEBSITE_URL =
  process.env.NEXT_PUBLIC_WEBSITE_URL || "https://shikhaibd.com";

interface TenantMeta {
  academyName?: string;
  academySlug?: string;
  academyBrand?: {
    logoUrl?: string;
  };
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading, login } = useAuth();

  const [tenant, setTenant] = useState<TenantHostInfo>({ isTenant: false });
  const [tenantMeta, setTenantMeta] = useState<TenantMeta | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [needsVerify, setNeedsVerify] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = searchParams.get("redirect");

  useEffect(() => {
    if (!isLoading && user) {
      const target =
        redirectTo && redirectTo.startsWith("/")
          ? redirectTo
          : getDashboardPathByRole(user.role, { isTenant: tenant.isTenant });
      router.replace(target);
    }
  }, [isLoading, user, redirectTo, tenant.isTenant, router]);

  useEffect(() => {
    const info = detectTenantHost();
    setTenant(info);
    if (!info.isTenant) return;

    const endpoint = info.tenantSlug
      ? `/courses/academy/${encodeURIComponent(info.tenantSlug)}`
      : info.tenantHost
        ? `/tenants/resolve?host=${encodeURIComponent(info.tenantHost)}`
        : null;

    if (!endpoint) return;
    api
      .get<{ academy?: TenantMeta }>(endpoint)
      .then((res) => {
        if (res.data?.academy) {
          setTenantMeta(res.data.academy);
        }
      })
      .catch(() => {
        // Fallback silently to slug display
      });
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setNeedsVerify(false);
    setSubmitting(true);

    try {
      const user = await login({
        email,
        password,
        tenantSlug: tenant.tenantSlug,
        tenantHost: tenant.tenantHost,
      });
      toast.success(`Welcome back, ${user.name}!`);
      const target =
        redirectTo && redirectTo.startsWith("/")
          ? redirectTo
          : getDashboardPathByRole(user.role, { isTenant: tenant.isTenant });
      router.replace(target);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Login failed";
      toast.error(msg);
      if (msg.toLowerCase().includes("verify your email")) {
        setNeedsVerify(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const academyTitle =
    tenantMeta?.academyName ||
    (tenant.tenantSlug
      ? `${tenant.tenantSlug.replace(/-/g, " ")} Academy`
      : "Academy Portal");

  return (
    <main className="editorial-canvas flex min-h-screen items-center justify-center bg-[#F7F5F0] px-4 py-12 text-[#16181D]">
      <div className="w-full max-w-md rounded-2xl border border-[#E8E4DC] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          {tenant.isTenant ? (
            tenantMeta?.academyBrand?.logoUrl ? (
              <div className="inline-flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tenantMeta.academyBrand.logoUrl}
                  alt={academyTitle}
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
          <h1 className="mt-4 font-serif text-2xl font-bold tracking-tight capitalize text-[#16181D]">
            {tenant.isTenant ? `Sign in to ${academyTitle}` : "Sign in to your account"}
          </h1>
          <p className="mt-1 text-xs text-[#57534E]">
            {tenant.isTenant
              ? `Sign in to continue to ${academyTitle}`
              : "Access your ShikhaiBD workspace & academy dashboard"}
          </p>
        </div>

        <GoogleAuthButton redirectTo={redirectTo || undefined} />

        <div className="my-5 flex items-center gap-3 text-xs text-[#78716C]">
          <div className="h-px flex-1 bg-[#E8E4DC]" />
          <span>OR</span>
          <div className="h-px flex-1 bg-[#E8E4DC]" />
        </div>

        {needsVerify && email && (
          <div className="mb-4 text-center text-xs">
            <Link
              href={`/verify-email?email=${encodeURIComponent(email.trim().toLowerCase())}`}
              className="font-semibold text-cyan-300 underline hover:text-cyan-200"
            >
              Verify your email now →
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-indigo-500"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-xs font-medium text-zinc-300"
              >
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs text-indigo-400 hover:text-indigo-300"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 pr-10 text-sm text-white outline-none transition focus:border-indigo-500"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-zinc-400">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-medium text-indigo-400 hover:text-indigo-300"
          >
            Create an account
          </Link>
        </p>

        <div className="mt-5 border-t border-white/10 pt-4 text-center">
          {tenant.isTenant ? (
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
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

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-black text-zinc-400">
          Loading sign in...
        </main>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
