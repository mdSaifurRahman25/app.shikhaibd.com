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
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import { cn } from "@/lib/utils";

export interface WorkspaceNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  href?: string;
  badge?: string | number;
  dividerBefore?: boolean;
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
    router.replace("/login");
  };

  const userInitial = (user?.name || user?.email || "U")
    .trim()
    .charAt(0)
    .toUpperCase();

  const activeItem = navItems.find((item) => item.id === activeId);

  const renderNavList = () => (
    <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3">
      {navItems.map((item) => {
        const isActive = item.id === activeId;
        const baseClasses = cn(
          "group flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-2 py-1.5 text-[13px] font-medium transition-all duration-150",
          isActive
            ? "bg-white/[0.07] text-white shadow-sm ring-1 ring-white/[0.08]"
            : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
        );

        const iconTileClasses = cn(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-all duration-150",
          isActive
            ? "bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/35"
            : "border border-white/[0.07] bg-white/[0.03] text-zinc-400 group-hover:border-indigo-500/40 group-hover:bg-indigo-500/15 group-hover:text-indigo-300"
        );

        const content = (
          <>
            <span className="flex items-center gap-2.5 truncate">
              <span className={iconTileClasses}>{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </span>
            {item.badge !== undefined && (
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-zinc-200">
                {item.badge}
              </span>
            )}
          </>
        );

        return (
          <div key={item.id}>
            {item.dividerBefore && (
              <div className="my-2 border-t border-white/[0.07]" />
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
    <div className="relative flex min-h-screen bg-[#05050a] text-white">
      <SoftBackdrop />

      {/* Desktop Sidebar */}
      <aside className="sticky top-0 z-30 hidden h-screen w-60 shrink-0 flex-col border-r border-white/[0.08] bg-[#0a0a12]/95 backdrop-blur-xl lg:flex">
        <div className="flex h-14 items-center gap-2.5 border-b border-white/[0.08] px-4">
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
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm shadow-indigo-500/30">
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

        {renderNavList()}

        <div className="border-t border-white/[0.08] p-2.5">
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.03] px-3 py-2 text-xs font-medium text-zinc-300 transition-all duration-150 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200 active:scale-[0.98]"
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
          <aside className="relative z-10 flex h-full w-64 max-w-[85vw] flex-col border-r border-white/[0.08] bg-[#0a0a12]">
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
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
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

            {renderNavList()}

            <div className="border-t border-white/[0.08] p-2.5">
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

      {/* Main Content Area */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#08080f]/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/[0.03] text-white hover:bg-white/[0.08] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="truncate font-semibold text-white">
                {brandTitle}
              </span>
              {activeItem && (
                <>
                  <span className="text-zinc-600">/</span>
                  <span className="truncate text-zinc-300">
                    {activeItem.label}
                  </span>
                </>
              )}
              {brandSubtitle && (
                <span className="hidden rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] text-zinc-400 xl:inline">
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
