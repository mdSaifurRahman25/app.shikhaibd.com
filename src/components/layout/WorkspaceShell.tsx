"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  LogOut,
  Menu,
  Settings,
  User as UserIcon,
  X,
} from "lucide-react";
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
  onOpenProfile?: () => void;
  onOpenSettings?: () => void;
  headerActions?: ReactNode;
  children: ReactNode;
}

export default function WorkspaceShell({
  brandTitle,
  brandSubtitle,
  navItems,
  activeId,
  onSelect,
  onOpenProfile,
  onOpenSettings,
  headerActions,
  children,
}: WorkspaceShellProps) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    await logout();
    router.replace("/login");
  };

  const userInitial = (user?.name || user?.email || "U")
    .trim()
    .charAt(0)
    .toUpperCase();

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
            onClick={() =>
              onSelect ? onSelect("overview") : router.push("/dashboard")
            }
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

          <div className="flex shrink-0 items-center gap-2.5">
            {headerActions}

            {/* Top-Right Profile Avatar & Dropdown Menu */}
            {user && (
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] py-1 pl-1 pr-2.5 text-left transition hover:border-indigo-500/50 hover:bg-white/[0.08]"
                >
                  {user.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-xs font-bold text-white">
                      {userInitial}
                    </span>
                  )}
                  <span className="hidden max-w-[110px] truncate text-xs font-medium text-zinc-100 sm:inline">
                    {user.name}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-white/15 bg-zinc-950/95 p-1.5 shadow-2xl backdrop-blur-xl">
                    <div className="border-b border-white/10 px-3 py-2.5">
                      <p className="truncate text-xs font-semibold text-white">
                        {user.name}
                      </p>
                      <p className="truncate text-[11px] text-zinc-400">
                        {user.email}
                      </p>
                    </div>

                    <div className="py-1">
                      {onOpenProfile && (
                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onOpenProfile();
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.07] hover:text-white"
                        >
                          <UserIcon className="h-3.5 w-3.5 text-indigo-400" />
                          My Profile
                        </button>
                      )}
                      {onOpenSettings && (
                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onOpenSettings();
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.07] hover:text-white"
                        >
                          <Settings className="h-3.5 w-3.5 text-cyan-400" />
                          Academy Settings
                        </button>
                      )}
                    </div>

                    <div className="border-t border-white/10 pt-1">
                      <button
                        type="button"
                        onClick={() => void handleLogout()}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/15 hover:text-rose-200"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
