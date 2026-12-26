"use client";

import { Suspense } from "react";
import TenantTemplateShell from "@/templates/TenantTemplateShell";
import AcademyAboutSection from "@/components/academy/AcademyAboutSection";

export default function TenantAboutPage() {
  return (
    <Suspense fallback={null}>
      <TenantTemplateShell>
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <AcademyAboutSection />
        </div>
      </TenantTemplateShell>
    </Suspense>
  );
}
