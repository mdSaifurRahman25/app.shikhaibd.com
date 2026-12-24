"use client";

import { Suspense } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import AcademyWorkspace from "@/components/dashboard/AcademyWorkspace";
import { WorkspaceSkeleton } from "@/components/ui/Skeleton";

export default function AcademyOwnerDashboardPage() {
  return (
    <Suspense fallback={<WorkspaceSkeleton />}>
      <ProtectedRoute
        allowedRoles={["instructor", "moderator", "support", "admin"]}
      >
        <AcademyWorkspace mode="owner" />
      </ProtectedRoute>
    </Suspense>
  );
}
