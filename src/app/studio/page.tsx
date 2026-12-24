"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LegacyStudioRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-black text-sm text-zinc-400">
      Redirecting to Dashboard...
    </div>
  );
}
