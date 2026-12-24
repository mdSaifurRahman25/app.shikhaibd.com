"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LayoutDashboard, LogOut, GraduationCap } from "lucide-react";
import { getDashboardPathByRole, useAuth } from "@/context/AuthContext";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTenantBrand } from "@/hooks/useTenantBrand";

const PLATFORM_NAV_LINKS = [{ href: "/pricing", label: "Pricing" }];

const TENANT_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isTenant, brand, displayName } = useTenantBrand();

  const navLinks = isTenant ? TENANT_NAV_LINKS : PLATFORM_NAV_LINKS;

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8E4DC] bg-white/95 text-[#16181D] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href={isTenant ? "/" : user ? getDashboardPathByRole(user.role, { isTenant }) : "/"}
          className="flex items-center gap-2.5"
        >
          {isTenant ? (
            <>
              {brand?.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={brand.logoUrl}
                  alt={displayName}
                  className="h-9 w-9 rounded-xl border border-[#E8E4DC] object-cover"
                />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B6B44] text-white shadow-xs">
                  <GraduationCap className="h-5 w-5" />
                </span>
              )}
              <span className="max-w-[180px] truncate text-base font-bold tracking-tight text-[#16181D] sm:max-w-[260px]">
                {displayName}
              </span>
            </>
          ) : (
            <span className="inline-flex items-center rounded-lg bg-[#16181D] px-3 py-1.5">
              <Image
                src="/brand/logo-dark.svg"
                alt="ShikhaiBD"
                width={136}
                height={36}
                priority
                className="h-7 w-auto"
              />
            </span>
          )}
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1.5 md:flex">
          {navLinks.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname?.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-[#E7F3EC] font-semibold text-[#166534]"
                    : "text-[#57534E] hover:bg-[#EFECE6] hover:text-[#16181D]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                href={getDashboardPathByRole(user.role, { isTenant })}
                className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className={cn(buttonVariants({ variant: "animated", size: "sm" }))}
              >
                {isTenant ? "Join Academy" : "Get Started"}
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          aria-label="Toggle Menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.03] text-white md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-black/95 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/[0.06]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4">
            {user ? (
              <>
                <Link
                  href={getDashboardPathByRole(user.role, { isTenant })}
                  onClick={() => setMobileOpen(false)}
                  className={cn(buttonVariants({ variant: "default" }), "w-full")}
                >
                  Go to Workspace
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void handleLogout();
                  }}
                  className={cn(buttonVariants({ variant: "outline" }), "w-full")}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className={cn(buttonVariants({ variant: "outline" }), "w-full")}
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className={cn(buttonVariants({ variant: "animated" }), "w-full")}
                >
                  {isTenant ? "Join Academy" : "Get Started"}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
