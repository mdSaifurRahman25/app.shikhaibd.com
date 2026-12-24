"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  GraduationCap,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { getDashboardPathByRole, useAuth } from "@/context/AuthContext";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";
import { detectTenantHost, type TenantHostInfo } from "@/lib/tenant";

const WEBSITE_URL =
  process.env.NEXT_PUBLIC_WEBSITE_URL || "https://shikhaibd.com";

interface TenantMeta {
  academyName?: string;
  academyBrand?: {
    logoUrl?: string;
  };
}

export default function RegisterPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [tenant, setTenant] = useState<TenantHostInfo>({ isTenant: false });
  const [tenantMeta, setTenantMeta] = useState<TenantMeta | null>(null);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(
        getDashboardPathByRole(user.role, { isTenant: tenant.isTenant })
      );
    }
  }, [isLoading, user, tenant.isTenant, router]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);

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
        // Fallback silently
      });
  }, []);

  const passwordRules = [
    { label: "At least 8 characters", ok: password.length >= 8 },
    { label: "One uppercase letter (A–Z)", ok: /[A-Z]/.test(password) },
    { label: "One lowercase letter (a–z)", ok: /[a-z]/.test(password) },
    { label: "One number (0–9)", ok: /[0-9]/.test(password) },
    {
      label: "One special character (!@#$...)",
      ok: /[^A-Za-z0-9]/.test(password),
    },
  ];
  const isPasswordStrong = passwordRules.every((r) => r.ok);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!isPasswordStrong) {
      toast.error("Please satisfy all password security requirements.");
      return;
    }

    if (!acceptedTerms) {
      toast.error("Please accept the Terms & Conditions and Privacy Policy.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post<{ requiresEmailVerification?: boolean }>(
        "/auth/register",
        {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          role: tenant.isTenant ? "student" : "instructor",
          tenantSlug: tenant.tenantSlug,
          tenantHost: tenant.tenantHost,
        }
      );

      toast.success(
        "Verification code sent! Please check your email inbox."
      );
      router.replace(
        `/verify-email?email=${encodeURIComponent(email.trim().toLowerCase())}`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Registration failed";
      toast.error(msg);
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
    <main className="editorial-canvas flex min-h-screen items-center justify-center bg-[#F7F5F0] px-4 py-10 text-[#16181D]">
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
          <h1 className="mt-4 font-serif text-2xl font-bold tracking-tight text-[#16181D]">
            Create your account
          </h1>
          <p className="mt-1 text-xs text-[#57534E]">
            {tenant.isTenant
              ? `Sign up to get started with ${academyTitle}`
              : "Launch your branded academy, courses & student portal in minutes"}
          </p>
        </div>

        <GoogleAuthButton label="Sign up with Google" />

        <div className="my-5 flex items-center gap-3 text-xs text-zinc-500">
          <div className="h-px flex-1 bg-white/10" />
          <span>OR</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Full Name <span className="text-rose-400">*</span>
            </label>
            <input
              id="name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Jahangir Kabir"
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Email Address <span className="text-rose-400">*</span>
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
            <label
              htmlFor="phone"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Phone Number <span className="text-rose-400">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              required
              minLength={8}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Password <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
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

            {/* Live Strong Password Checklist */}
            <ul className="mt-2.5 space-y-1 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-[11px]">
              {passwordRules.map((rule) => (
                <li
                  key={rule.label}
                  className={`flex items-center gap-2 ${
                    rule.ok ? "text-emerald-400" : "text-zinc-500"
                  }`}
                >
                  {rule.ok ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{rule.label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Mandatory Terms & Privacy Checkbox */}
          <label className="flex cursor-pointer items-start gap-2.5 text-xs text-zinc-300">
            <input
              type="checkbox"
              required
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-white/20 accent-indigo-500"
            />
            <span className="leading-relaxed">
              I agree to the{" "}
              <a
                href={`${WEBSITE_URL}/terms-and-conditions`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-indigo-400 underline hover:text-indigo-300"
              >
                Terms &amp; Conditions
              </a>{" "}
              and{" "}
              <a
                href={`${WEBSITE_URL}/privacy-policy`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-indigo-400 underline hover:text-indigo-300"
              >
                Privacy Policy
              </a>
              .
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting || !isPasswordStrong || !acceptedTerms}
            className="w-full rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-zinc-400">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-indigo-400 hover:text-indigo-300"
          >
            Sign in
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
