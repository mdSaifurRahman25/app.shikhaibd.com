"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import AcademyStorefront from "@/components/academy/AcademyStorefront";

function AcademySlugContent() {
  const params = useParams<{ academySlug: string }>();
  return (
    <AcademyStorefront mode="slug" identifier={params?.academySlug || ""} />
  );
}

export default function AcademySlugPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0] text-[#57534E]">
          Loading academy...
        </div>
      }
    >
      <AcademySlugContent />
    </Suspense>
  );
}
