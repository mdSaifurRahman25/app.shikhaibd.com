"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  GraduationCap,
  LogOut,
  Menu,
  Settings,
  User as UserIcon,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export interface WorkspaceNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  href?: string;
  badge?: string | number;
  dividerBefore?: boolean;
  sectionLabel?: string;
}

interface WorkspaceShellProps {
  brandTitle: string;
  brandSubtitle?: string;
  brandLogoUrl?: string;
  isWhiteLabel?: boolean;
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
  brandLogoUrl,
  isWhiteLabel = false,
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
    router.replace(isWhiteLabel ? "/" : "/login");
  };

  const userInitial = (user?.name || user?.email || "U")
    .trim()
    .charAt(0)
    .toUpperCase();

  const activeItem = navItems.find((item) => item.id === activeId);

  const renderWorkspaceCard = () => (
    <div className="px-3 pt-3 pb-1">
      <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#1F2229] px-3 py-2.5">
        {isWhiteLabel && brandLogoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={brandLogoUrl}
            alt={brandTitle}
            className="h-7 w-7 shrink-0 rounded-lg border border-white/15 object-cover"
          />
        ) : (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1B6B44] text-white">
            <GraduationCap className="h-3.5 w-3.5" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            {isWhiteLabel ? "Academy" : "Platform"}
          </p>
          <p className="truncate text-xs font-semibold text-white">
            {brandSubtitle || brandTitle}
          </p>
        </div>
      </div>
    </div>
  );

  const renderNavList = () => (
    <nav className="sidebar-scroll flex-1 space-y-0.5 overflow-y-auto px-2.5 py-2.5">
      {navItems.map((item) => {
        const isActive = item.id === activeId;
        const baseClasses = cn(
          "group relative flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-all duration-150",
          isActive
            ? "bg-[#252A30] text-white font-semibold shadow-xs before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[3px] before:rounded-r-full before:bg-[#22C55E]"
            : "text-zinc-400 hover:scale-[1.015] hover:bg-white/[0.06] hover:text-zinc-100"
        );

        const iconClasses = cn(
          "flex h-4 w-4 shrink-0 items-center justify-center transition-transform duration-150 group-hover:scale-110",
          isActive ? "text-[#22C55E]" : "text-zinc-400 group-hover:text-zinc-100"
        );

        const content = (
          <>
            <span className="flex items-center gap-2.5 truncate">
              <span className={iconClasses}>{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </span>
          </>
        );

        return (
          <div key={item.id}>
            {item.sectionLabel ? (
              <div className="mt-4 mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                {item.sectionLabel}
              </div>
            ) : (
              item.dividerBefore && (
                <div className="my-2.5 border-t border-white/[0.07]" />
              )
            )}
            {item.href ? (
              <Link
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={baseClasses}
              >
                {content}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onSelect?.(item.id);
                  setMobileOpen(false);
                }}
                className={baseClasses}
              >
                {content}
              </button>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="relative flex min-h-screen bg-[#F7F5F0] text-[#16181D]">
      {/* Desktop Sidebar (Editorial Deep Charcoal) */}
      <aside className="sticky top-0 z-30 hidden h-screen w-[244px] shrink-0 flex-col border-r border-white/[0.07] bg-[#16181D] text-white lg:flex">
        <div className="flex h-14 items-center gap-2.5 border-b border-white/[0.07] px-4">
          <button
            type="button"
            onClick={() =>
              onSelect ? onSelect("overview") : router.push("/dashboard")
            }
            className="flex min-w-0 cursor-pointer items-center gap-2.5 focus:outline-none"
            aria-label="Go to workspace overview"
          >
            {isWhiteLabel ? (
              <>
                {brandLogoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={brandLogoUrl}
                    alt={brandTitle}
                    className="h-8 w-8 shrink-0 rounded-lg border border-white/15 object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1B6B44] text-white shadow-sm">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                )}
                <span className="truncate text-sm font-bold tracking-tight text-white">
                  {brandTitle}
                </span>
              </>
            ) : (
              <Image
                src="/brand/logo-dark.svg"
                alt="ShikhaiBD"
                width={124}
                height={34}
                priority
                className="h-7 w-auto"
              />
            )}
          </button>
        </div>

        {renderWorkspaceCard()}
        {renderNavList()}

        <div className="border-t border-white/[0.07] p-3">
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.03] px-3 py-2 text-xs font-medium text-zinc-300 transition-all duration-150 hover:scale-[1.01] hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200 active:scale-[0.98]"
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
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-64 max-w-[85vw] flex-col border-r border-white/[0.08] bg-[#16181D] text-white">
            <div className="flex h-14 items-center justify-between gap-2 border-b border-white/[0.08] px-4">
              {isWhiteLabel ? (
                <div className="flex min-w-0 items-center gap-2">
                  {brandLogoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={brandLogoUrl}
                      alt={brandTitle}
                      className="h-7 w-7 shrink-0 rounded-lg border border-white/15 object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1B6B44] text-white">
                      <GraduationCap className="h-4 w-4" />
                    </span>
                  )}
                  <span className="truncate text-sm font-bold text-white">
                    {brandTitle}
                  </span>
                </div>
              ) : (
                <Image
                  src="/brand/logo-dark.svg"
                  alt="ShikhaiBD"
                  width={120}
                  height={32}
                  className="h-7 w-auto"
                />
              )}
              <button
                type="button"
                aria-label="Close sidebar"
                onClick={() => setMobileOpen(false)}
                className="cursor-pointer rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {renderWorkspaceCard()}
            {renderNavList()}

            <div className="border-t border-white/[0.08] p-3">
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.03] px-3 py-2 text-xs font-medium text-zinc-300 transition-all hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area (Warm Cream Paper Canvas) */}
      <div className="editorial-canvas relative z-10 flex min-w-0 flex-1 flex-col bg-[#F7F5F0] text-[#16181D]">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-[#E8E4DC] bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DDD8CE] bg-white text-[#16181D] hover:bg-[#FAF8F5] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="truncate font-semibold text-[#16181D]">
                {brandTitle}
              </span>
              {activeItem && (
                <>
                  <span className="text-[#C7C1B5]">/</span>
                  <span className="truncate font-medium text-[#57534E]">
                    {activeItem.label}
                  </span>
                </>
              )}
              {brandSubtitle && (
                <span className="hidden rounded-full border border-[#E8E4DC] bg-[#FAF8F5] px-2.5 py-0.5 text-[11px] font-medium text-[#57534E] xl:inline">
                  {brandSubtitle}
                </span>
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
                  className="flex cursor-pointer items-center gap-2 rounded-full border border-[#DDD8CE] bg-white py-1 pl-1 pr-2.5 text-left transition hover:border-[#1B6B44]/50 hover:bg-[#FAF8F5]"
                >
                  {user.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1B6B44] text-xs font-bold text-white">
                      {userInitial}
                    </span>
                  )}
                  <span className="hidden max-w-[115px] truncate text-xs font-semibold text-[#16181D] sm:inline">
                    {user.name}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#78716C]" />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-[#E8E4DC] bg-white p-1.5 shadow-xl shadow-black/10">
                    <div className="border-b border-[#EFECE6] px-3 py-2.5">
                      <p className="truncate text-xs font-semibold text-[#16181D]">
                        {user.name}
                      </p>
                      <p className="truncate text-[11px] text-[#78716C]">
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
                          className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#292524] transition hover:bg-[#F7F5F0] hover:text-[#16181D]"
                        >
                          <UserIcon className="h-3.5 w-3.5 text-[#1B6B44]" />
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
                          className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#292524] transition hover:bg-[#F7F5F0] hover:text-[#16181D]"
                        >
                          <Settings className="h-3.5 w-3.5 text-[#B8581E]" />
                          Academy Settings
                        </button>
                      )}
                    </div>

                    <div className="border-t border-[#EFECE6] pt-1">
                      <button
                        type="button"
                        onClick={() => void handleLogout()}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50 hover:text-rose-700"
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
