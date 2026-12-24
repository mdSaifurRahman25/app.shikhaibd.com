"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { getDashboardPathByRole, useAuth } from "@/context/AuthContext";
import { WorkspaceSkeleton } from "@/components/ui/Skeleton";
import type { UserRole } from "@/types/common.types";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export default function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      const query = searchParams.toString();
      const intendedPath = query ? `${pathname}?${query}` : pathname;
      router.replace(`/login?redirect=${encodeURIComponent(intendedPath)}`);
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace(getDashboardPathByRole(user.role));
    }
  }, [user, isLoading, allowedRoles, pathname, searchParams, router]);

  if (isLoading || !user) {
    return <WorkspaceSkeleton />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}
