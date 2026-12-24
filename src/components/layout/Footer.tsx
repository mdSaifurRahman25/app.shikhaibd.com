"use client";

import Link from "next/link";
import Image from "next/image";
import { GraduationCap, ShieldCheck } from "lucide-react";
import { useTenantBrand } from "@/hooks/useTenantBrand";

export default function Footer() {
  const { isTenant, brand, displayName } = useTenantBrand();
  const year = new Date().getFullYear();

  if (isTenant) {
    return (
      <footer className="dark-surface relative z-10 border-t border-white/[0.08] bg-[#16181D] text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-3">
              <Link href="/" className="inline-flex items-center gap-2.5">
                {brand?.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={brand.logoUrl}
                    alt={displayName}
                    className="h-8 w-8 rounded-lg border border-white/15 object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 text-white">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                )}
                <span className="text-base font-bold tracking-tight text-white">
                  {displayName}
                </span>
              </Link>
              <p className="text-sm leading-6 text-zinc-400">
                {brand?.tagline ||
                  brand?.bio ||
                  `Official online learning portal for ${displayName}.`}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white">Quick Links</h4>
              <ul className="mt-3 space-y-2 text-sm text-zinc-400">
                <li>
                  <Link href="/" className="hover:text-white">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/courses" className="hover:text-white">
                    Browse Courses
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white">
                    Student Login
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-white">
                    Create Student Account
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white">
                Secure Local Payments
              </h4>
              <p className="mt-3 text-xs leading-5 text-zinc-400">
                Instant automated enrollment with verified local payment
                methods:
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                  SSLCommerz
                </span>
                <span className="rounded-lg border border-sky-400/30 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300">
                  EPS Payment
                </span>
                <span className="rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-zinc-200">
                  bKash / Nagad / Cards
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-5 text-xs text-zinc-500 sm:flex-row">
            <p>
              &copy; {year} {displayName}. All rights reserved.
            </p>
            <p>Official Student Learning Portal</p>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="dark-surface relative z-10 border-t border-white/[0.08] bg-[#16181D] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/brand/logo-dark.svg"
                alt="ShikhaiBD"
                width={136}
                height={36}
                className="h-8 w-auto"
              />
            </Link>
            <p className="text-sm leading-6 text-zinc-400">
              Multi-tenant LMS SaaS built for Bangladeshi educators, coaching
              centers, and course creators.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              2-Month Money-Back Guarantee
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Platform</h4>
            <ul className="mt-3 space-y-2 text-sm text-zinc-400">
              <li>
                <Link href="/pricing" className="hover:text-white">
                  BDT Pricing Plans
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white">
                  Launch Your Academy
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white">
                  Workspace Login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Solutions</h4>
            <ul className="mt-3 space-y-2 text-sm text-zinc-400">
              <li>Coaching Centers</li>
              <li>Schools &amp; Madrasas</li>
              <li>Online Course Creators</li>
              <li>White-Label Custom Domains</li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">
              Local Payment Partners
            </h4>
            <p className="mt-3 text-xs leading-5 text-zinc-400">
              Server-verified Bangladeshi payment gateways with instant
              automated enrollment:
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-300">
                SSLCommerz
              </span>
              <span className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300">
                EPS Payment
              </span>
              <span className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-300">
                bKash / Nagad / Cards
              </span>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>&copy; {year} ShikhaiBD. All rights reserved.</p>
          <p>Built for Bangladesh &bull; Fast, Mobile-First &amp; Multi-Tenant</p>
        </div>
      </div>
    </footer>
  );
}
