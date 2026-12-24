"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { detectTenantHost } from "@/lib/tenant";
import { getDashboardPathByRole, useAuth } from "@/context/AuthContext";
import type { AuthUser } from "@/types/auth.types";

function GoogleCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const completeBridge = async () => {
      try {
        const tenant = detectTenantHost();
        const res = await api.post<{ user: AuthUser }>(
          "/auth/better-auth/bridge",
          tenant.isTenant
            ? {
                tenantSlug: tenant.tenantSlug,
                tenantHost: tenant.tenantHost,
              }
            : {}
        );
        await refreshUser();

        if (!active) return;
        toast.success("Signed in with Google successfully!");

        const redirectParam = searchParams.get("redirect");
        if (redirectParam && redirectParam.startsWith("/")) {
          router.replace(redirectParam);
          return;
        }

        const role = res.data?.user?.role || "student";
        router.replace(
          getDashboardPathByRole(role, { isTenant: tenant.isTenant })
        );
      } catch (err) {
        // Clear Better Auth session if the backend rejected the Google login (e.g. email/password account conflict)
        void authClient.signOut().catch(() => {});
        if (!active) return;
        const msg =
          err instanceof Error
            ? err.message
            : "Could not complete Google Sign-In.";
        setError(msg);
        toast.error(msg);
      }
    };

    void completeBridge();
    return () => {
      active = false;
    };
  }, [router, searchParams, refreshUser]);

  return (
    <main className="editorial-canvas flex min-h-screen items-center justify-center bg-[#F7F5F0] px-4 text-[#16181D]">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
        {error ? (
          <div className="space-y-4">
            <h1 className="text-lg font-semibold text-rose-400">
              Google Sign-In Failed
            </h1>
            <p className="text-sm text-zinc-400">{error}</p>
            <Link
              href="/login"
              className="inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-500"
            >
              Back to Login
            </Link>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
            <p className="text-sm text-zinc-300">
              Verifying your Google account...
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0] text-[#57534E]">
          Loading...
        </div>
      }
    >
      <GoogleCallbackContent />
    </Suspense>
  );
}
