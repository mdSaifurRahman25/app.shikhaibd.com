"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import AcademyStorefront from "@/components/academy/AcademyStorefront";

function CustomDomainContent() {
  const params = useParams<{ host: string }>();
  return <AcademyStorefront mode="host" identifier={params?.host || ""} />;
}

export default function CustomDomainPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-black text-zinc-400">
          Loading academy...
        </div>
      }
    >
      <CustomDomainContent />
    </Suspense>
  );
}
