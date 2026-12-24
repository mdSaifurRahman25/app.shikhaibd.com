"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ProfileEditorCard from "@/components/dashboard/ProfileEditorCard";
import { getDashboardPathByRole, useAuth } from "@/context/AuthContext";
import { useTenantBrand } from "@/hooks/useTenantBrand";

function ProfilePageContent() {
  const { user } = useAuth();
  const { isTenant } = useTenantBrand();
  const backPath = user
    ? getDashboardPathByRole(user.role, { isTenant })
    : "/portal";

  return (
    <div className="relative flex min-h-screen flex-col bg-black text-white">
      <SoftBackdrop />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href={backPath}
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-zinc-400 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <ProfileEditorCard />
      </main>

      <Footer />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute
      allowedRoles={["student", "instructor", "moderator", "support", "admin"]}
    >
      <ProfilePageContent />
    </ProtectedRoute>
  );
}
