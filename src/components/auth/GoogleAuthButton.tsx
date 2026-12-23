"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

interface GoogleAuthButtonProps {
  redirectTo?: string;
  label?: string;
}

export default function GoogleAuthButton({
  redirectTo,
  label = "Continue with Google",
}: GoogleAuthButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const origin = window.location.origin;
      const callbackURL = redirectTo
        ? `${origin}/auth/google-callback?redirect=${encodeURIComponent(redirectTo)}`
        : `${origin}/auth/google-callback`;

      await authClient.signIn.social({
        provider: "google",
        callbackURL,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Google Sign-In is not configured yet."
      );
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-2">
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#EA4335"
            d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.6 12 2.6 6.8 2.6 2.6 6.8 2.6 12s4.2 9.4 9.4 9.4c5.4 0 9-3.8 9-9.1 0-.6-.1-1.1-.2-1.6H12z"
          />
        </svg>
        {loading ? "Connecting to Google..." : label}
      </button>
      {error && <p className="text-center text-xs text-rose-400">{error}</p>}
    </div>
  );
}
