"use client";

import { useEffect, useState } from "react";
import {
  Check,
  ExternalLink,
  Eye,
  LayoutTemplate,
  Loader2,
  Palette,
  Save,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { TENANT_TEMPLATES } from "@/templates/registry";
import type {
  HomepageHeroConfig,
  HomepageSectionsConfig,
  TenantSiteSetting,
  TenantTemplateId,
} from "@/types/cms.types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/Skeleton";

interface Props {
  academyPortalUrl: string;
}

const DEFAULT_SECTIONS: HomepageSectionsConfig = {
  showHero: true,
  showStats: true,
  showCourses: true,
  showFeatures: true,
  showTestimonials: true,
  showBlog: true,
  showFaq: true,
  showCta: true,
};

const SECTION_LABELS: Array<{
  key: keyof HomepageSectionsConfig;
  label: string;
  desc: string;
}> = [
  { key: "showHero", label: "Hero Banner", desc: "Main H1 headline, tagline & CTA buttons" },
  { key: "showStats", label: "Stats Bar", desc: "Courses count, active learners & completion metrics" },
  { key: "showCourses", label: "Featured Courses", desc: "Published course catalog grid" },
  { key: "showFeatures", label: "Why Choose Us", desc: "4 core academy benefits & highlights" },
  { key: "showBlog", label: "Latest Blog Articles", desc: "Recent published SEO articles from your Blog CMS" },
  { key: "showFaq", label: "FAQ Section", desc: "Common enrollment & student questions" },
  { key: "showCta", label: "Bottom Conversion Banner", desc: "Final sign-up & support call-to-action" },
];

export default function AcademyTemplateLibraryPanel({
  academyPortalUrl,
}: Props) {
  const [settings, setSettings] = useState<TenantSiteSetting | null>(null);
  const [loading, setLoading] = useState(true);
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const [savingLayout, setSavingLayout] = useState(false);

  const [hero, setHero] = useState<HomepageHeroConfig>({});
  const [sections, setSections] =
    useState<HomepageSectionsConfig>(DEFAULT_SECTIONS);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get<TenantSiteSetting>("/cms/manage/settings");
        if (active && res.data) {
          setSettings(res.data);
          setHero(res.data.hero || {});
          setSections({ ...DEFAULT_SECTIONS, ...(res.data.sections || {}) });
        }
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Could not load templates."
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const handleActivateTemplate = async (templateId: TenantTemplateId) => {
    setActivatingId(templateId);
    try {
      const res = await api.patch<TenantSiteSetting>("/cms/manage/settings", {
        templateId,
      });
      if (res.data) setSettings(res.data);
      const chosen = TENANT_TEMPLATES.find((t) => t.id === templateId);
      toast.success(`Template switched to "${chosen?.name || templateId}"!`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not activate template."
      );
    } finally {
      setActivatingId(null);
    }
  };

  const handleSaveHeroAndSections = async () => {
    setSavingLayout(true);
    try {
      const res = await api.patch<TenantSiteSetting>("/cms/manage/settings", {
        hero,
        sections,
      });
      if (res.data) setSettings(res.data);
      toast.success("Homepage hero & section visibility saved!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save homepage layout."
      );
    } finally {
      setSavingLayout(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <Skeleton className="h-7 w-60" />
            <Skeleton className="h-4 w-full max-w-md" />
          </div>
          <Skeleton className="h-9 w-40 rounded-xl" />
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-[#E6E2D8] bg-white"
            >
              <Skeleton className="h-36 w-full rounded-none" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3 w-3/4" />
                <div className="flex gap-2 pt-3">
                  <Skeleton className="h-9 flex-1 rounded-xl" />
                  <Skeleton className="h-9 flex-1 rounded-xl" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const activeId = settings?.templateId || "editorial-emerald";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#16181D]">
            Website Template Library
          </h2>
          <p className="mt-1 text-sm text-[#57534E]">
            Switch your storefront design anytime with 1 click — all courses,
            blogs, docs &amp; SEO settings stay 100% intact.
          </p>
        </div>
        {academyPortalUrl && (
          <a
            href={academyPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[#D8D3C8] bg-white px-4 py-2 text-xs font-semibold text-[#16181D] hover:bg-[#F7F5F0]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open Live Storefront
          </a>
        )}
      </div>

      {/* 5 SEO-Friendly Templates Grid */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {TENANT_TEMPLATES.map((tpl) => {
          const isActive = activeId === tpl.id;
          const isWorking = activatingId === tpl.id;
          const previewHref = academyPortalUrl
            ? `${academyPortalUrl}?previewTemplate=${tpl.id}`
            : "";

          return (
            <Card
              key={tpl.id}
              className={`flex flex-col overflow-hidden border transition-all duration-300 ${
                isActive
                  ? "border-[#1B6B44] ring-2 ring-[#1B6B44]/20"
                  : "border-[#E6E2D8] hover:border-[#1B6B44]/50"
              }`}
            >
              {/* Visual Mini Mockup Header */}
              <div
                className="relative h-36 p-4"
                style={{ backgroundColor: tpl.swatches.bg }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: tpl.swatches.primary,
                      color: tpl.id === "classic-institution" ? "#FFF" : "#FFF",
                    }}
                  >
                    {tpl.category}
                  </span>
                  {isActive && (
                    <Badge className="bg-[#1B6B44] text-white">
                      <Check className="mr-1 h-3 w-3" /> Active
                    </Badge>
                  )}
                </div>

                {/* Mini layout preview bars */}
                <div className="mt-4 space-y-2">
                  <div
                    className="h-3 w-3/4 rounded-full opacity-90"
                    style={{ backgroundColor: tpl.swatches.text }}
                  />
                  <div
                    className="h-2 w-1/2 rounded-full opacity-40"
                    style={{ backgroundColor: tpl.swatches.text }}
                  />
                  <div className="flex items-center gap-2 pt-2">
                    <span
                      className="h-5 w-16 rounded-md"
                      style={{ backgroundColor: tpl.swatches.primary }}
                    />
                    <span
                      className="h-5 w-12 rounded-md opacity-80"
                      style={{ backgroundColor: tpl.swatches.accent }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#16181D]">
                    {tpl.name}
                  </h3>
                  <div className="flex items-center gap-1">
                    {[
                      tpl.swatches.bg,
                      tpl.swatches.primary,
                      tpl.swatches.accent,
                    ].map((hex) => (
                      <span
                        key={hex}
                        title={hex}
                        className="h-3.5 w-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-1.5 text-xs text-[#57534E]">{tpl.tagline}</p>
                <p className="mt-2 text-[11px] font-medium text-[#1B6B44]">
                  Best for: {tpl.bestFor}
                </p>

                <div className="mt-5 flex items-center gap-2 border-t border-[#E6E2D8] pt-4">
                  {previewHref && (
                    <a
                      href={previewHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D8D3C8] bg-white px-3 py-2 text-xs font-semibold text-[#16181D] hover:bg-[#F7F5F0]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </a>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    disabled={isActive || isWorking}
                    onClick={() => void handleActivateTemplate(tpl.id)}
                    className={`flex-1 ${
                      isActive
                        ? "bg-[#1B6B44]/15 text-[#1B6B44] hover:bg-[#1B6B44]/15"
                        : "bg-[#1B6B44] text-white hover:bg-[#145334]"
                    }`}
                  >
                    {isWorking ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : isActive ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Active
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" /> Activate
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Homepage Hero Copy & Section Visibility Controls */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-[#E6E2D8] bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <LayoutTemplate className="h-4 w-4 text-[#1B6B44]" />
            <h3 className="text-base font-bold text-[#16181D]">
              Homepage Hero Content
            </h3>
          </div>
          <div className="space-y-4">
            <div>
              <Label>Top Badge Text</Label>
              <Input
                value={hero.badge || ""}
                onChange={(e) => setHero({ ...hero, badge: e.target.value })}
                placeholder="e.g., Official Learning Academy"
              />
            </div>
            <div>
              <Label>Hero Headline (H1 — SEO Primary Heading)</Label>
              <Input
                value={hero.headline || ""}
                onChange={(e) => setHero({ ...hero, headline: e.target.value })}
                placeholder="e.g., Master Spoken English & IELTS with Jahangir Kabir"
              />
            </div>
            <div>
              <Label>Hero Subheadline</Label>
              <textarea
                rows={3}
                value={hero.subheadline || ""}
                onChange={(e) =>
                  setHero({ ...hero, subheadline: e.target.value })
                }
                placeholder="Short, clear description of what students achieve..."
                className="w-full rounded-xl border border-[#D8D3C8] bg-white px-3 py-2 text-sm text-[#16181D] focus:border-[#1B6B44] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Primary CTA Label</Label>
                <Input
                  value={hero.primaryCtaLabel || ""}
                  onChange={(e) =>
                    setHero({ ...hero, primaryCtaLabel: e.target.value })
                  }
                  placeholder="Explore Courses"
                />
              </div>
              <div>
                <Label>Primary CTA Link</Label>
                <Input
                  value={hero.primaryCtaHref || ""}
                  onChange={(e) =>
                    setHero({ ...hero, primaryCtaHref: e.target.value })
                  }
                  placeholder="/courses"
                />
              </div>
            </div>
          </div>
        </Card>

        <Card className="border-[#E6E2D8] bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <Palette className="h-4 w-4 text-[#1B6B44]" />
            <h3 className="text-base font-bold text-[#16181D]">
              Homepage Sections Visibility
            </h3>
          </div>
          <div className="space-y-3">
            {SECTION_LABELS.map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E6E2D8] px-3.5 py-2.5 hover:bg-[#FAF9F5]"
              >
                <div>
                  <div className="text-sm font-semibold text-[#16181D]">
                    {item.label}
                  </div>
                  <div className="text-xs text-[#57534E]">{item.desc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(sections[item.key])}
                  onChange={(e) =>
                    setSections({ ...sections, [item.key]: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#1B6B44]"
                />
              </label>
            ))}
          </div>

          <div className="mt-5 flex justify-end">
            <Button
              type="button"
              disabled={savingLayout}
              onClick={() => void handleSaveHeroAndSections()}
              className="bg-[#1B6B44] text-white hover:bg-[#145334]"
            >
              {savingLayout ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Homepage Layout
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
