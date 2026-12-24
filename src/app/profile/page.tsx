"use client";

import {
  BookOpen,
  LayoutDashboard,
  LifeBuoy,
  User as UserIcon,
} from "lucide-react";
import WorkspaceShell, {
  type WorkspaceNavItem,
} from "@/components/layout/WorkspaceShell";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ProfileEditorCard from "@/components/dashboard/ProfileEditorCard";
import { getDashboardPathByRole, useAuth } from "@/context/AuthContext";
import { useTenantBrand } from "@/hooks/useTenantBrand";

function ProfilePageContent() {
  const { user } = useAuth();
  const { isTenant, brand, displayName } = useTenantBrand();
  const backPath = user
    ? getDashboardPathByRole(user.role, { isTenant })
    : "/portal";

  const navItems: WorkspaceNavItem[] = [
    {
      id: "overview",
      label: user?.role === "student" ? "My Learning" : "Dashboard",
      icon: <LayoutDashboard className="h-4 w-4" />,
      href: backPath,
      sectionLabel: user?.role === "student" ? "Learn" : "Workspace",
    },
    ...(user?.role === "student"
      ? [
          {
            id: "courses",
            label: "Browse Courses",
            icon: <BookOpen className="h-4 w-4" />,
            href: "/courses",
          },
        ]
      : []),
    {
      id: "support",
      label: "Help & Support",
      icon: <LifeBuoy className="h-4 w-4" />,
      href: "/dashboard/support",
      sectionLabel: "Help & Account",
    },
    {
      id: "profile",
      label: "Profile",
      icon: <UserIcon className="h-4 w-4" />,
      href: "/profile",
    },
  ];

  return (
    <WorkspaceShell
      brandTitle={isTenant ? displayName : "ShikhaiBD"}
      brandSubtitle="Account Profile"
      brandLogoUrl={brand?.logoUrl}
      isWhiteLabel={isTenant}
      navItems={navItems}
      activeId="profile"
    >
      <div className="mx-auto max-w-4xl">
        <ProfileEditorCard />
      </div>
    </WorkspaceShell>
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
