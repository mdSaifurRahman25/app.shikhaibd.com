"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LegacyStudioRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0] text-sm text-[#57534E]">
      Redirecting to Dashboard...
    </div>
  );
}
