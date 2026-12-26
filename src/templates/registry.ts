import type { TenantTemplateId } from "@/types/cms.types";

export interface TemplateDefinition {
  id: TenantTemplateId;
  name: string;
  tagline: string;
  category: "Academic" | "Tech & SaaS" | "Creator" | "Institution" | "Coaching";
  bestFor: string;
  isDark: boolean;
  swatches: {
    bg: string;
    surface: string;
    primary: string;
    accent: string;
    text: string;
  };
  styles: {
    pageBg: string;
    textPrimary: string;
    textMuted: string;
    navBg: string;
    navBorder: string;
    heroBg: string;
    cardBg: string;
    cardBorder: string;
    badgeBg: string;
    badgeText: string;
    primaryBtn: string;
    secondaryBtn: string;
    accentText: string;
    footerBg: string;
    footerBorder: string;
    headingFont: string;
  };
}

export const TENANT_TEMPLATES: TemplateDefinition[] = [
  {
    id: "editorial-emerald",
    name: "Editorial Emerald",
    tagline: "Warm cream editorial canvas with deep forest emerald accents",
    category: "Academic",
    bestFor: "English/IELTS, Academic & Structured Learning Portals",
    isDark: false,
    swatches: {
      bg: "#FAF9F5",
      surface: "#FFFFFF",
      primary: "#1B6B44",
      accent: "#D97706",
      text: "#16181D",
    },
    styles: {
      pageBg: "bg-[#FAF9F5]",
      textPrimary: "text-[#16181D]",
      textMuted: "text-[#57534E]",
      navBg: "bg-[#FAF9F5]/90 backdrop-blur-md",
      navBorder: "border-[#E6E2D8]",
      heroBg: "bg-gradient-to-b from-[#F2EFE8] to-[#FAF9F5]",
      cardBg: "bg-white",
      cardBorder: "border-[#E6E2D8]",
      badgeBg: "bg-[#1B6B44]/10 border border-[#1B6B44]/20",
      badgeText: "text-[#1B6B44]",
      primaryBtn: "bg-[#1B6B44] hover:bg-[#145334] text-white",
      secondaryBtn:
        "bg-white hover:bg-[#F2EFE8] text-[#16181D] border border-[#D8D3C8]",
      accentText: "text-[#1B6B44]",
      footerBg: "bg-[#14171C] text-[#F5F3EE]",
      footerBorder: "border-[#262A33]",
      headingFont: "font-serif",
    },
  },
  {
    id: "indigo-horizon",
    name: "Indigo Horizon",
    tagline: "Sleek dark midnight slate with electric indigo & cyan highlights",
    category: "Tech & SaaS",
    bestFor: "Programming, Web Dev, Freelancing & Tech Academies",
    isDark: true,
    swatches: {
      bg: "#0B1120",
      surface: "#111827",
      primary: "#6366F1",
      accent: "#06B6D4",
      text: "#F8FAFC",
    },
    styles: {
      pageBg: "bg-[#0B1120]",
      textPrimary: "text-slate-50",
      textMuted: "text-slate-400",
      navBg: "bg-[#0B1120]/90 backdrop-blur-md",
      navBorder: "border-slate-800/80",
      heroBg:
        "bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.22),_transparent_60%)]",
      cardBg: "bg-slate-900/80",
      cardBorder: "border-slate-800",
      badgeBg: "bg-indigo-500/15 border border-indigo-400/30",
      badgeText: "text-cyan-300",
      primaryBtn:
        "bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white",
      secondaryBtn:
        "bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700",
      accentText: "text-cyan-400",
      footerBg: "bg-[#070B14] text-slate-300",
      footerBorder: "border-slate-800/80",
      headingFont: "font-sans",
    },
  },
  {
    id: "creator-pulse",
    name: "Creator Pulse",
    tagline: "High-conversion obsidian dark theme with neon pink & purple glow",
    category: "Creator",
    bestFor: "Solo Creators, YouTubers, Digital Marketing & High-Ticket Coaches",
    isDark: true,
    swatches: {
      bg: "#050817",
      surface: "#0F1226",
      primary: "#EC4899",
      accent: "#9333EA",
      text: "#FFFFFF",
    },
    styles: {
      pageBg: "bg-[#050817]",
      textPrimary: "text-white",
      textMuted: "text-zinc-400",
      navBg: "bg-[#050817]/85 backdrop-blur-md",
      navBorder: "border-white/10",
      heroBg:
        "bg-[radial-gradient(ellipse_at_top,_rgba(236,72,153,0.22),_rgba(147,51,234,0.12)_40%,_transparent_70%)]",
      cardBg: "bg-white/[0.04]",
      cardBorder: "border-white/10",
      badgeBg: "bg-pink-500/15 border border-pink-400/30",
      badgeText: "text-pink-300",
      primaryBtn:
        "bg-gradient-to-r from-pink-600 via-fuchsia-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white shadow-lg shadow-pink-600/20",
      secondaryBtn:
        "bg-white/5 hover:bg-white/10 text-white border border-white/15",
      accentText: "text-pink-400",
      footerBg: "bg-black text-zinc-300",
      footerBorder: "border-white/10",
      headingFont: "font-sans",
    },
  },
  {
    id: "classic-institution",
    name: "Classic Institution",
    tagline: "Dignified royal navy & heritage gold academic institutional layout",
    category: "Institution",
    bestFor: "Schools, Colleges, Madrasas & Formal Educational Institutions",
    isDark: false,
    swatches: {
      bg: "#FCFBFA",
      surface: "#FFFFFF",
      primary: "#0F2544",
      accent: "#C89B3C",
      text: "#0F172A",
    },
    styles: {
      pageBg: "bg-[#FCFBFA]",
      textPrimary: "text-[#0F172A]",
      textMuted: "text-slate-600",
      navBg: "bg-[#0F2544] text-white",
      navBorder: "border-[#1E3A5F]",
      heroBg: "bg-gradient-to-b from-[#0F2544] to-[#16345E] text-white",
      cardBg: "bg-white",
      cardBorder: "border-slate-200",
      badgeBg: "bg-[#C89B3C]/20 border border-[#C89B3C]/40",
      badgeText: "text-[#E6C16C]",
      primaryBtn: "bg-[#C89B3C] hover:bg-[#B2872D] text-[#0F2544] font-bold",
      secondaryBtn:
        "bg-white/10 hover:bg-white/20 text-white border border-white/25",
      accentText: "text-[#0F2544]",
      footerBg: "bg-[#0B1B33] text-slate-200",
      footerBorder: "border-[#1E3A5F]",
      headingFont: "font-serif",
    },
  },
  {
    id: "coaching-hub",
    name: "Coaching Hub",
    tagline: "Energetic cobalt blue & amber batch-focused conversion layout",
    category: "Coaching",
    bestFor: "Admission Coaching, BCS/Job Prep & Batch-Based Centers",
    isDark: false,
    swatches: {
      bg: "#F8FAFC",
      surface: "#FFFFFF",
      primary: "#1D4ED8",
      accent: "#F59E0B",
      text: "#0F172A",
    },
    styles: {
      pageBg: "bg-[#F8FAFC]",
      textPrimary: "text-slate-900",
      textMuted: "text-slate-600",
      navBg: "bg-white/95 backdrop-blur-md",
      navBorder: "border-slate-200",
      heroBg: "bg-gradient-to-br from-blue-50 via-white to-amber-50/60",
      cardBg: "bg-white",
      cardBorder: "border-slate-200",
      badgeBg: "bg-amber-100 border border-amber-300/70",
      badgeText: "text-amber-800",
      primaryBtn: "bg-[#1D4ED8] hover:bg-[#1E40AF] text-white",
      secondaryBtn:
        "bg-white hover:bg-slate-50 text-slate-900 border border-slate-300",
      accentText: "text-[#1D4ED8]",
      footerBg: "bg-slate-950 text-slate-300",
      footerBorder: "border-slate-800",
      headingFont: "font-sans",
    },
  },
];

export function getTemplateById(id?: string | null): TemplateDefinition {
  return (
    TENANT_TEMPLATES.find((t) => t.id === id) || TENANT_TEMPLATES[0]
  );
}
