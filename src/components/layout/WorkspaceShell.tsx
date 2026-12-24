"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import { cn } from "@/lib/utils";

export interface WorkspaceNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  href?: string;
  badge?: string | number;
}

interface WorkspaceShellProps {
  brandTitle: string;
  brandSubtitle?: string;
  navItems: WorkspaceNavItem[];
  activeId: string;
  onSelect?: (id: string) => void;
  headerActions?: ReactNode;
  children: ReactNode;
}

export default function WorkspaceShell({
  brandTitle,
  brandSubtitle,
  navItems,
  activeId,
  onSelect,
  headerActions,
  children,
}: WorkspaceShellProps) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  const renderNavList = () => (
    <nav className="flex-1 space-y-1 px-3 py-4">
      {navItems.map((item) => {
        const isActive = item.id === activeId;
        const baseClasses = cn(
          "flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition",
          isActive
            ? "bg-indigo-500/20 text-white ring-1 ring-indigo-500/40"
            : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
        );

        if (item.href) {
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={baseClasses}
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-zinc-200">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        }

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onSelect?.(item.id);
              setMobileOpen(false);
            }}
            className={baseClasses}
          >
            <span className="flex items-center gap-2.5">
              {item.icon}
              <span>{item.label}</span>
            </span>
            {item.badge !== undefined && (
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-zinc-200">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="relative flex min-h-screen bg-black text-white">
      <SoftBackdrop />

      {/* Desktop Sidebar */}
      <aside className="sticky top-0 z-30 hidden h-screen w-64 shrink-0 flex-col border-r border-white/10 bg-black/80 backdrop-blur-xl lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
          <button
            type="button"
            onClick={() => (onSelect ? onSelect("overview") : router.push("/dashboard"))}
            className="flex items-center focus:outline-none"
            aria-label="Go to workspace overview"
          >
            <Image
              src="/brand/logo-dark.svg"
              alt="ShikhaiBD"
              width={132}
              height={36}
              priority
              className="h-8 w-auto"
            />
          </button>
        </div>

        <div className="border-b border-white/10 px-4 py-3">
          <p className="truncate text-sm font-semibold text-white">
            {brandTitle}
          </p>
          {brandSubtitle && (
            <p className="truncate text-[11px] text-zinc-400">{brandSubtitle}</p>
          )}
        </div>

        {renderNavList()}

        <div className="border-t border-white/10 p-3">
          {user && (
            <div className="mb-2 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2">
              <p className="truncate text-xs font-medium text-white">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-zinc-400">{user.email}</p>
            </div>
          )}
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-white/10 bg-zinc-950">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <Image
                src="/brand/logo-dark.svg"
                alt="ShikhaiBD"
                width={126}
                height={34}
                className="h-8 w-auto"
              />
              <button
                type="button"
                aria-label="Close sidebar"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-white/10 px-4 py-3">
              <p className="truncate text-sm font-semibold text-white">
                {brandTitle}
              </p>
              {brandSubtitle && (
                <p className="truncate text-[11px] text-zinc-400">
                  {brandSubtitle}
                </p>
              )}
            </div>

            {renderNavList()}

            <div className="border-t border-white/10 p-3">
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs font-medium text-zinc-300 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-white/10 bg-black/80 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.03] text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {brandTitle}
              </p>
              {brandSubtitle && (
                <p className="hidden truncate text-xs text-zinc-400 sm:block">
                  {brandSubtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">{headerActions}</div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
