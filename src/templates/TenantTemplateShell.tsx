"use client";

import {
  Suspense,
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import type {
  PublicStorefrontBundle,
  TenantSiteSetting,
  TenantTemplateId,
} from "@/types/cms.types";
import { getTemplateById, type TemplateDefinition } from "./registry";
import {
  StorefrontMobileNav,
  StorefrontNewsletterForm,
} from "./StorefrontClientParts";

const PREVIEW_STORAGE_KEY = "shikhai_preview_template";
const SHELL_CACHE_PREFIX = "shikhai_shell_cache_v1:";

interface CachedShellData {
  settings: TenantSiteSetting;
  academyName: string;
  academySlug: string;
  logoUrl: string;
}

const memoryShellCache = new Map<string, CachedShellData>();

function readCachedShell(): CachedShellData | null {
  if (typeof window === "undefined") return null;
  const host = window.location.host;
  const inMem = memoryShellCache.get(host);
  if (inMem) return inMem;
  try {
    const raw = window.sessionStorage.getItem(`${SHELL_CACHE_PREFIX}${host}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedShellData;
    if (parsed?.settings) {
      memoryShellCache.set(host, parsed);
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeCachedShell(data: CachedShellData) {
  if (typeof window === "undefined") return;
  const host = window.location.host;
  memoryShellCache.set(host, data);
  try {
    window.sessionStorage.setItem(
      `${SHELL_CACHE_PREFIX}${host}`,
      JSON.stringify(data)
    );
  } catch {
    // ignore storage errors
  }
}

interface TenantTemplateContextValue {
  template: TemplateDefinition;
  settings: TenantSiteSetting | null;
  siteName: string;
  academySlug?: string;
  previewTemplateId: string | null;
}

const TenantTemplateContext = createContext<TenantTemplateContextValue>({
  template: getTemplateById("editorial-emerald"),
  settings: null,
  siteName: "Academy",
  previewTemplateId: null,
});

export function useTenantTemplate() {
  return useContext(TenantTemplateContext);
}

interface TenantTemplateShellProps {
  initialSettings?: TenantSiteSetting | null;
  initialAcademyName?: string;
  initialAcademySlug?: string;
  initialLogoUrl?: string;
  initialPreviewTemplateId?: string | null;
  children: ReactNode;
}

function PreviewParamSync({
  onPreviewParam,
}: {
  onPreviewParam: (qp: string) => void;
}) {
  const searchParams = useSearchParams();
  const qp = searchParams.get("previewTemplate");

  useEffect(() => {
    if (!qp || typeof window === "undefined") return;
    try {
      window.sessionStorage.setItem(PREVIEW_STORAGE_KEY, qp);
    } catch {
      // ignore storage errors
    }
    onPreviewParam(qp);
  }, [qp, onPreviewParam]);

  return null;
}

export default function TenantTemplateShell({
  initialSettings = null,
  initialAcademyName,
  initialAcademySlug,
  initialLogoUrl,
  initialPreviewTemplateId = null,
  children,
}: TenantTemplateShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const cached = !initialSettings ? readCachedShell() : null;

  const [settings, setSettings] = useState<TenantSiteSetting | null>(
    initialSettings || cached?.settings || null
  );
  const [academyName, setAcademyName] = useState(
    initialAcademyName ||
      initialSettings?.siteName ||
      cached?.academyName ||
      ""
  );
  const [academySlug, setAcademySlug] = useState(
    initialAcademySlug || cached?.academySlug || ""
  );
  const [logoUrl, setLogoUrl] = useState(
    initialLogoUrl || initialSettings?.logoUrl || cached?.logoUrl || ""
  );
  const [previewId, setPreviewId] = useState<string | null>(() => {
    if (initialPreviewTemplateId) return initialPreviewTemplateId;
    if (typeof window !== "undefined") {
      try {
        return window.sessionStorage.getItem(PREVIEW_STORAGE_KEY);
      } catch {
        return null;
      }
    }
    return null;
  });

  // Immediately persist server-provided initialSettings into cache so client sub-pages render with 0ms flash!
  useEffect(() => {
    if (!initialSettings) return;
    writeCachedShell({
      settings: initialSettings,
      academyName: initialAcademyName || initialSettings.siteName || "",
      academySlug: initialAcademySlug || "",
      logoUrl: initialLogoUrl || initialSettings.logoUrl || "",
    });
  }, [initialSettings, initialAcademyName, initialAcademySlug, initialLogoUrl]);

  // If rendered inside a client sub-page without initialSettings, fetch tenant settings by current host
  useEffect(() => {
    if (initialSettings || typeof window === "undefined") return;
    let active = true;
    const load = async () => {
      try {
        const res = await api.get<PublicStorefrontBundle>(
          `/cms/public/storefront?host=${encodeURIComponent(window.location.host)}`
        );
        if (active && res.data) {
          const resolvedName =
            res.data.settings.siteName ||
            res.data.academy.academyName ||
            res.data.academy.name;
          const resolvedSlug = res.data.academy.academySlug || "";
          const resolvedLogo =
            res.data.settings.logoUrl ||
            res.data.academy.academyBrand?.logoUrl ||
            "";
          setSettings(res.data.settings);
          setAcademyName(resolvedName);
          setAcademySlug(resolvedSlug);
          setLogoUrl(resolvedLogo);
          writeCachedShell({
            settings: res.data.settings,
            academyName: resolvedName,
            academySlug: resolvedSlug,
            logoUrl: resolvedLogo,
          });
        }
      } catch {
        // Silently keep default theme if not on a tenant host
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [initialSettings]);

  // Keep browser tab favicon strictly white-labeled to this academy (faviconUrl -> logoUrl fallback)
  useEffect(() => {
    if (typeof document === "undefined") return;
    const iconHref = settings?.faviconUrl?.trim() || logoUrl?.trim();
    if (!iconHref) return;

    const existingLinks = document.querySelectorAll<HTMLLinkElement>(
      'link[rel="icon"], link[rel="shortcut icon"]'
    );
    if (existingLinks.length > 0) {
      existingLinks.forEach((link) => {
        link.href = iconHref;
        link.removeAttribute("type");
      });
    } else {
      const link = document.createElement("link");
      link.rel = "icon";
      link.href = iconHref;
      document.head.appendChild(link);
    }
  }, [settings?.faviconUrl, logoUrl]);

  const handleExitPreview = () => {
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.removeItem(PREVIEW_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
      if (window.location.search.includes("previewTemplate=")) {
        router.replace(pathname || "/");
      }
    }
    setPreviewId(null);
  };

  const activeTemplateId = (previewId ||
    settings?.templateId ||
    "editorial-emerald") as TenantTemplateId;
  const tpl = getTemplateById(activeTemplateId);
  const s = tpl.styles;
  const isDarkHeader = tpl.isDark || tpl.id === "classic-institution";

  const siteName = academyName || settings?.siteName || "Academy";
  const tagline =
    settings?.siteTagline ||
    `Master practical skills with structured courses at ${siteName}.`;

  const navLinks =
    settings?.headerNavLinks && settings.headerNavLinks.length > 0
      ? settings.headerNavLinks
      : [
          { label: "Home", href: "/" },
          { label: "Courses", href: "/courses" },
          { label: "Blog", href: "/blog" },
          { label: "Docs", href: "/docs" },
          { label: "About", href: "/about" },
          { label: "Contact", href: "/contact" },
        ];

  return (
    <TenantTemplateContext.Provider
      value={{
        template: tpl,
        settings,
        siteName,
        academySlug,
        previewTemplateId: previewId,
      }}
    >
      <Suspense fallback={null}>
        <PreviewParamSync onPreviewParam={setPreviewId} />
      </Suspense>
      <div className={`min-h-screen flex flex-col overflow-x-hidden ${s.pageBg} ${s.textPrimary}`}>
        {/* Persistent Preview Mode Banner with Exit Button */}
        {previewId && (
          <div className="flex flex-wrap items-center justify-center gap-3 bg-amber-500 px-4 py-2 text-center text-xs font-bold text-slate-950">
            <span>
              Live Template Preview:{" "}
              <span className="underline">{tpl.name}</span> — Browse any page
              (Courses, Blog, Docs, Contact) to inspect this theme before
              activating.
            </span>
            <button
              type="button"
              onClick={handleExitPreview}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-950 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-3 w-3" /> Exit Preview
            </button>
          </div>
        )}

        {/* HEADER / NAVBAR */}
        <header
          className={`sticky top-0 z-40 border-b ${s.navBg} ${s.navBorder}`}
        >
          <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
            <Link href="/" className="flex items-center gap-2.5">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt={siteName}
                  className="h-9 w-9 rounded-lg object-cover"
                />
              ) : (
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg font-bold ${s.primaryBtn}`}
                >
                  <GraduationCap className="h-5 w-5" />
                </div>
              )}
              <span
                className={`text-base font-bold tracking-tight sm:text-lg ${
                  isDarkHeader ? "text-white" : s.textPrimary
                }`}
              >
                {siteName}
              </span>
            </Link>

            <nav
              aria-label="Main navigation"
              className="hidden items-center gap-1 md:flex"
            >
              {navLinks.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/" || pathname?.startsWith("/academy/")
                    : pathname === item.href ||
                      pathname?.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={`${item.label}-${item.href}`}
                    href={item.href}
                    target={item.isExternal ? "_blank" : undefined}
                    rel={item.isExternal ? "noopener noreferrer" : undefined}
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? isDarkHeader
                          ? "bg-white/15 text-white font-semibold"
                          : "bg-black/5 text-slate-950 font-semibold"
                        : isDarkHeader
                        ? "text-white/80 hover:bg-white/10 hover:text-white"
                        : "text-slate-700 hover:bg-black/5 hover:text-slate-950"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden items-center gap-2.5 md:flex">
              <Link
                href="/login"
                target="_blank"
                rel="noopener noreferrer"
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                  isDarkHeader
                    ? "text-white/90 hover:bg-white/10"
                    : "text-slate-700 hover:bg-black/5"
                }`}
              >
                Sign In
              </Link>
              <Link
                href="/register"
                target="_blank"
                rel="noopener noreferrer"
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${s.primaryBtn}`}
              >
                Sign Up
              </Link>
            </div>

            <StorefrontMobileNav
              links={navLinks}
              isDarkHeader={isDarkHeader}
              primaryBtnClass={s.primaryBtn}
            />
          </div>
        </header>

        <main className="flex-1">{children}</main>

        {/* FOOTER */}
        <footer className={`border-t ${s.footerBg} ${s.footerBorder}`}>
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
            <div className="grid gap-10 md:grid-cols-4">
              <div className="md:col-span-2">
                <div className="flex items-center gap-2.5">
                  {logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logoUrl}
                      alt={siteName}
                      className="h-9 w-9 rounded-lg object-cover"
                    />
                  ) : (
                    <GraduationCap className="h-6 w-6" />
                  )}
                  <span className="text-lg font-bold text-white">
                    {siteName}
                  </span>
                </div>
                <p className="mt-3 max-w-md text-sm leading-relaxed opacity-80">
                  {settings?.footerDescription || tagline}
                </p>

                <div className="mt-5">
                  <StorefrontNewsletterForm
                    academySlug={academySlug}
                    primaryBtnClass={s.primaryBtn}
                  />
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                  Quick Links
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm opacity-80">
                  {(settings?.footerQuickLinks?.length
                    ? settings.footerQuickLinks
                    : [
                        { label: "Courses", href: "/courses" },
                        { label: "Blog", href: "/blog" },
                        { label: "Docs", href: "/docs" },
                        { label: "About Us", href: "/about" },
                      ]
                  ).map((item) => (
                    <li key={`${item.label}-${item.href}`}>
                      <Link href={item.href} className="hover:underline">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                  Resources &amp; Contact
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm opacity-80">
                  {(settings?.footerResourceLinks?.length
                    ? settings.footerResourceLinks
                    : [
                        { label: "How It Works", href: "/how-it-works" },
                        { label: "Privacy Policy", href: "/privacy-policy" },
                        { label: "Terms & Conditions", href: "/terms" },
                        { label: "Refund Policy", href: "/refund-policy" },
                        { label: "Contact", href: "/contact" },
                      ]
                  ).map((item) => (
                    <li key={`${item.label}-${item.href}`}>
                      <Link href={item.href} className="hover:underline">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                  {settings?.supportEmail && (
                    <li className="flex items-center gap-2 pt-2">
                      <Mail className="h-4 w-4 shrink-0" />
                      <span>{settings.supportEmail}</span>
                    </li>
                  )}
                  {settings?.phoneNumber && (
                    <li className="flex items-center gap-2">
                      <Phone className="h-4 w-4 shrink-0" />
                      <span>{settings.phoneNumber}</span>
                    </li>
                  )}
                  {settings?.whatsappNumber && (
                    <li className="flex items-center gap-2">
                      <MessageCircle className="h-4 w-4 shrink-0" />
                      <span>WhatsApp: {settings.whatsappNumber}</span>
                    </li>
                  )}
                  {settings?.address && (
                    <li className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{settings.address}</span>
                    </li>
                  )}
                </ul>
              </div>
            </div>

            <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs opacity-70 sm:flex-row">
              <p>
                {settings?.footerCopyright ||
                  `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`}
              </p>
              <div className="flex items-center gap-4">
                {settings?.socialLinks?.facebook && (
                  <a
                    href={settings.socialLinks.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    Facebook
                  </a>
                )}
                {settings?.socialLinks?.youtube && (
                  <a
                    href={settings.socialLinks.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    YouTube
                  </a>
                )}
                {settings?.socialLinks?.linkedin && (
                  <a
                    href={settings.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    LinkedIn
                  </a>
                )}
              </div>
            </div>
          </div>
        </footer>
      </div>
    </TenantTemplateContext.Provider>
  );
}
