"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, GraduationCap, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTenantBrand } from "@/hooks/useTenantBrand";

const resolveWorkspacePath = (role?: string): string => {
  switch (role) {
    case "admin":
      return "/admin";
    case "instructor":
      return "/dashboard";
    case "moderator":
      return "/studio";
    case "support":
      return "/desk";
    case "student":
      return "/portal";
    default:
      return "/";
  }
};

interface AuthenticatedMinimalHeaderProps {
  badgeLabel?: string;
  backHref?: string;
  backLabel?: string;
}

/**
 * Focused, distraction-free header for private Checkout and Payment Result routes.
 * Displays the white-label academy logo (or ShikhaiBD logo on platform) and a direct
 * back-to-workspace button — never public marketing links or Sign In / Sign Up buttons.
 */
export default function AuthenticatedMinimalHeader({
  badgeLabel = "Secure Checkout",
  backHref,
  backLabel,
}: AuthenticatedMinimalHeaderProps) {
  const { user } = useAuth();
  const { isTenant, displayName, brand } = useTenantBrand();

  const resolvedBackHref =
    backHref || (user ? resolveWorkspacePath(user.role) : "/");
  const resolvedBackLabel =
    backLabel ||
    (user?.role === "student"
      ? "Back to Student Portal"
      : user
      ? "Back to Dashboard"
      : "Back to Home");

  return (
    <header className="sticky top-0 z-30 border-b border-[#E8E4DC] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={resolvedBackHref}
            className="flex min-w-0 items-center gap-2.5"
          >
            {isTenant ? (
              <>
                {brand?.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={brand.logoUrl}
                    alt={displayName}
                    className="h-8 w-8 shrink-0 rounded-lg border border-[#E8E4DC] object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1B6B44] text-white">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                )}
                <span className="truncate text-sm font-bold text-[#16181D] sm:text-base">
                  {displayName}
                </span>
              </>
            ) : (
              <Image
                src="/brand/logo-light.svg"
                alt="ShikhaiBD"
                width={126}
                height={34}
                priority
                className="h-7 w-auto"
              />
            )}
          </Link>

          <span className="hidden items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#166534] sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5" />
            {badgeLabel}
          </span>
        </div>

        <Link
          href={resolvedBackHref}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#DDD8CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#16181D] transition hover:bg-[#FAF8F5] sm:text-sm"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{resolvedBackLabel}</span>
        </Link>
      </div>
    </header>
  );
}
