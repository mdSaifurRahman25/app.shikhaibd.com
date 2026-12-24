"use client";

import { Suspense } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import AcademyWorkspace from "@/components/dashboard/AcademyWorkspace";

export default function TeacherStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-black text-zinc-400">
          Loading teacher studio...
        </div>
      }
    >
      <ProtectedRoute allowedRoles={["instructor", "admin"]}>
        <AcademyWorkspace mode="teacher" />
      </ProtectedRoute>
    </Suspense>
  );
}
