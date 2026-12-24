"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, GraduationCap } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTenantBrand } from "@/hooks/useTenantBrand";

const PLATFORM_NAV_LINKS = [{ href: "/pricing", label: "Pricing" }];

const TENANT_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/blog", label: "Blog" },
  { href: "/docs", label: "Docs" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isTenant, brand, displayName } = useTenantBrand();

  const navLinks = isTenant ? TENANT_NAV_LINKS : PLATFORM_NAV_LINKS;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8E4DC] bg-white/95 text-[#16181D] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex cursor-pointer items-center gap-2.5">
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
              <span className="max-w-[180px] truncate text-base font-bold tracking-tight text-[#16181D] sm:max-w-[240px]">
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
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname?.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "cursor-pointer rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200",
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

        {/* Desktop Auth Actions (Public website always shows Sign In + Sign Up, never Dashboard/Logout) */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "cursor-pointer"
            )}
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className={cn(
              buttonVariants({ variant: "default", size: "sm" }),
              "cursor-pointer"
            )}
          >
            Sign Up
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          aria-label="Toggle Menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#DDD8CE] bg-white text-[#16181D] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E8E4DC] bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1.5">
            {navLinks.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname?.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "cursor-pointer rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                    isActive
                      ? "bg-[#E7F3EC] font-semibold text-[#166534]"
                      : "text-[#44403C] hover:bg-[#F7F5F0] hover:text-[#16181D]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-[#EFECE6] pt-4">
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
              className={cn(buttonVariants({ variant: "default" }), "w-full")}
            >
              Sign Up
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
