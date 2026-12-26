"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  LayoutTemplate,
  Loader2,
  PanelRight,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { TENANT_TEMPLATES } from "@/templates/registry";
import { getTemplateBlueprint } from "@/templates/blueprints";
import type {
  HomepageBlockItem,
  HomepageBlockType,
  HomepageSidebarConfig,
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

const BLOCK_CATALOG: Array<{
  type: HomepageBlockType;
  label: string;
  desc: string;
}> = [
  { type: "hero", label: "Hero Banner", desc: "Centered, Split Image, or Countdown" },
  { type: "stats", label: "Stats Counter", desc: "Courses, learners & completion bar" },
  { type: "courses", label: "Courses Grid", desc: "Published course cards showcase" },
  { type: "media_split", label: "Image + Text Split", desc: "Visual banner with description & CTA" },
  { type: "notice_board", label: "Notice Board / Routine", desc: "Academic notices & batch schedule" },
  { type: "features", label: "Why Choose Us", desc: "4 key academy benefits" },
  { type: "testimonials", label: "Testimonials / Reviews", desc: "Student reviews & achievers" },
  { type: "blog", label: "Latest Blog Posts", desc: "Auto-pulls published SEO articles" },
  { type: "faq", label: "FAQ Accordion", desc: "Expandable Q&A block" },
  { type: "rich_text", label: "Custom Text / Tag", desc: "Announcement, mission or promo text" },
  { type: "cta", label: "CTA Banner", desc: "Bottom sign-up conversion block" },
];

const DEFAULT_SIDEBAR: HomepageSidebarConfig = {
  enabled: false,
  position: "right",
  showNoticeBoard: true,
  showRecentPosts: true,
  showQuickContact: true,
  notices: [],
};

export default function AcademyTemplateLibraryPanel({
  academyPortalUrl,
}: Props) {
  const [settings, setSettings] = useState<TenantSiteSetting | null>(null);
  const [loading, setLoading] = useState(true);
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const [savingBuilder, setSavingBuilder] = useState(false);

  const [blocks, setBlocks] = useState<HomepageBlockItem[]>([]);
  const [sidebar, setSidebar] = useState<HomepageSidebarConfig>(DEFAULT_SIDEBAR);
  const [expandedBlockId, setExpandedBlockId] = useState<string | null>(null);
  const [uploadingBlockId, setUploadingBlockId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get<TenantSiteSetting>("/cms/manage/settings");
        if (active && res.data) {
          setSettings(res.data);
          const tplId = (res.data.templateId ||
            "editorial-emerald") as TenantTemplateId;
          const bp = getTemplateBlueprint(
            tplId,
            res.data.siteName || "My Academy"
          );
          setBlocks(
            res.data.homepageBlocks && res.data.homepageBlocks.length > 0
              ? res.data.homepageBlocks
              : bp.blocks
          );
          setSidebar(res.data.sidebarConfig || bp.sidebar);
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
      const bp = getTemplateBlueprint(
        templateId,
        settings?.siteName || "My Academy"
      );
      const res = await api.patch<TenantSiteSetting>("/cms/manage/settings", {
        templateId,
        homepageBlocks: bp.blocks,
        sidebarConfig: bp.sidebar,
      });
      if (res.data) {
        setSettings(res.data);
        setBlocks(bp.blocks);
        setSidebar(bp.sidebar);
      }
      const chosen = TENANT_TEMPLATES.find((t) => t.id === templateId);
      toast.success(
        `Activated "${chosen?.name || templateId}" with its signature layout!`
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not activate template."
      );
    } finally {
      setActivatingId(null);
    }
  };

  const handleAddBlock = (type: HomepageBlockType) => {
    const newBlock: HomepageBlockItem = {
      id: `${type}-${Date.now()}`,
      type,
      visible: true,
      variant: type === "hero" ? "centered" : type === "media_split" ? "image-right" : undefined,
      title:
        type === "media_split"
          ? "Learn With Visual Mentorship"
          : type === "notice_board"
          ? "Academy Notice Board"
          : type === "rich_text"
          ? "Special Announcement"
          : undefined,
      body:
        type === "rich_text" || type === "media_split"
          ? "Add your custom academy highlights, batch details, or story here."
          : undefined,
      imageUrl: type === "media_split" ? "/media/courses/chemistry-cover.svg" : undefined,
      ctaLabel: type === "media_split" ? "Explore Courses" : undefined,
      ctaHref: type === "media_split" ? "/courses" : undefined,
    };
    setBlocks((prev) => [...prev, newBlock]);
    setExpandedBlockId(newBlock.id);
    toast.success(`Added "${type.replace("_", " ")}" block — click Save Layout to publish.`);
  };

  const handleMoveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setBlocks(next);
  };

  const handleUpdateBlock = (id: string, patch: Partial<HomepageBlockItem>) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...patch } : b))
    );
  };

  const handleBlockImageUpload = async (
    blockId: string,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBlockId(blockId);
    try {
      const uploaded = await api.uploadCmsMedia(file);
      handleUpdateBlock(blockId, { imageUrl: uploaded.url });
      toast.success("Image hosted on your domain (/media/)!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingBlockId(null);
      e.target.value = "";
    }
  };

  const handleSaveBuilder = async () => {
    setSavingBuilder(true);
    try {
      const res = await api.patch<TenantSiteSetting>("/cms/manage/settings", {
        homepageBlocks: blocks,
        sidebarConfig: sidebar,
      });
      if (res.data) setSettings(res.data);
      toast.success("Homepage builder blocks & sidebar saved!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save homepage builder."
      );
    } finally {
      setSavingBuilder(false);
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

  const activeId = (settings?.templateId ||
    "editorial-emerald") as TenantTemplateId;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#16181D]">
            Templates &amp; Homepage Builder
          </h2>
          <p className="mt-1 text-sm text-[#57534E]">
            Choose a signature template, then add, reorder, or customize
            homepage blocks &amp; optional sidebar — zero coding required.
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

      {/* 1. 5 SIGNATURE TEMPLATES */}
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
              <div
                className="relative h-36 p-4"
                style={{ backgroundColor: tpl.swatches.bg }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                    style={{ backgroundColor: tpl.swatches.primary }}
                  >
                    {tpl.category}
                  </span>
                  {isActive && (
                    <Badge className="bg-[#1B6B44] text-white">
                      <Check className="mr-1 h-3 w-3" /> Active
                    </Badge>
                  )}
                </div>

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

      {/* 2. VISUAL HOMEPAGE SECTION BUILDER + SIDEBAR CONTROLS */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 cols: Active Blocks Stack */}
        <Card className="border-[#E6E2D8] bg-white p-6 lg:col-span-2">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <LayoutTemplate className="h-5 w-5 text-[#1B6B44]" />
              <div>
                <h3 className="text-base font-bold text-[#16181D]">
                  Homepage Section Builder ({blocks.length} Blocks)
                </h3>
                <p className="text-xs text-[#57534E]">
                  Reorder, edit, hide, or add modular sections to make your
                  homepage unique.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  const bp = getTemplateBlueprint(
                    activeId,
                    settings?.siteName || "My Academy"
                  );
                  setBlocks(bp.blocks);
                  setSidebar(bp.sidebar);
                  toast.success("Reset to template default blocks (click Save Layout).");
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Default
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={savingBuilder}
                onClick={() => void handleSaveBuilder()}
                className="bg-[#1B6B44] text-white hover:bg-[#145334]"
              >
                {savingBuilder ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Save Layout
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            {blocks.map((block, index) => {
              const isExpanded = expandedBlockId === block.id;
              const catalogMeta = BLOCK_CATALOG.find(
                (c) => c.type === block.type
              );
              return (
                <div
                  key={block.id}
                  className="rounded-2xl border border-[#E6E2D8] bg-[#FAF9F5]/60"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={block.visible}
                        onChange={(e) =>
                          handleUpdateBlock(block.id, {
                            visible: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-[#1B6B44]"
                        title="Show/Hide block"
                      />
                      <div>
                        <div className="text-sm font-bold text-[#16181D]">
                          {catalogMeta?.label || block.type}
                          {block.variant ? (
                            <span className="ml-2 rounded-full bg-[#1B6B44]/10 px-2 py-0.5 text-[10px] font-semibold text-[#1B6B44]">
                              {block.variant}
                            </span>
                          ) : null}
                        </div>
                        {block.title && (
                          <div className="line-clamp-1 text-xs text-[#57534E]">
                            {block.title}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMoveBlock(index, -1)}
                        className="rounded-lg p-1.5 text-[#57534E] hover:bg-white disabled:opacity-30 cursor-pointer"
                        title="Move up"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={index === blocks.length - 1}
                        onClick={() => handleMoveBlock(index, 1)}
                        className="rounded-lg p-1.5 text-[#57534E] hover:bg-white disabled:opacity-30 cursor-pointer"
                        title="Move down"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedBlockId(isExpanded ? null : block.id)
                        }
                        className="rounded-lg p-1.5 text-[#1B6B44] hover:bg-white cursor-pointer"
                        title="Edit block"
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setBlocks((prev) =>
                            prev.filter((b) => b.id !== block.id)
                          )
                        }
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Delete block"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="space-y-3 border-t border-[#E6E2D8] bg-white p-4">
                      {block.type === "hero" && (
                        <div>
                          <Label>Hero Style Variant</Label>
                          <select
                            value={block.variant || "centered"}
                            onChange={(e) =>
                              handleUpdateBlock(block.id, {
                                variant: e.target.value,
                              })
                            }
                            className="h-10 w-full rounded-xl border border-[#D8D3C8] bg-white px-3 text-sm"
                          >
                            <option value="centered">Centered Editorial</option>
                            <option value="split">Split (Text + Right Image)</option>
                            <option value="countdown">Admission Countdown Banner</option>
                          </select>
                        </div>
                      )}

                      {block.type === "media_split" && (
                        <div>
                          <Label>Image Position</Label>
                          <select
                            value={block.variant || "image-right"}
                            onChange={(e) =>
                              handleUpdateBlock(block.id, {
                                variant: e.target.value,
                              })
                            }
                            className="h-10 w-full rounded-xl border border-[#D8D3C8] bg-white px-3 text-sm"
                          >
                            <option value="image-right">Image on Right</option>
                            <option value="image-left">Image on Left</option>
                          </select>
                        </div>
                      )}

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <Label>Heading / Title</Label>
                          <Input
                            value={block.title || ""}
                            onChange={(e) =>
                              handleUpdateBlock(block.id, {
                                title: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <Label>Badge / Tag (optional)</Label>
                          <Input
                            value={block.badge || ""}
                            onChange={(e) =>
                              handleUpdateBlock(block.id, {
                                badge: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>

                      {(block.type === "hero" ||
                        block.type === "media_split" ||
                        block.type === "rich_text" ||
                        block.type === "cta") && (
                        <div>
                          <Label>Description / Body Text</Label>
                          <textarea
                            rows={3}
                            value={block.body || block.subtitle || ""}
                            onChange={(e) =>
                              handleUpdateBlock(block.id, {
                                body: e.target.value,
                                subtitle: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-[#D8D3C8] bg-white px-3 py-2 text-sm"
                          />
                        </div>
                      )}

                      {(block.type === "hero" || block.type === "media_split") && (
                        <div>
                          <Label>Section Image (First-Party /media/ Hosting)</Label>
                          <div className="flex gap-2">
                            <Input
                              value={block.imageUrl || ""}
                              onChange={(e) =>
                                handleUpdateBlock(block.id, {
                                  imageUrl: e.target.value,
                                })
                              }
                              placeholder="/media/..."
                            />
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D8D3C8] bg-[#FAF9F5] px-3 text-xs font-semibold hover:bg-[#F2EFE8]">
                              {uploadingBlockId === block.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <UploadCloud className="h-4 w-4" />
                              )}
                              Upload
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) =>
                                  void handleBlockImageUpload(block.id, e)
                                }
                              />
                            </label>
                          </div>
                        </div>
                      )}

                      {(block.type === "hero" ||
                        block.type === "media_split" ||
                        block.type === "cta") && (
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <Label>Button Label</Label>
                            <Input
                              value={block.ctaLabel || ""}
                              onChange={(e) =>
                                handleUpdateBlock(block.id, {
                                  ctaLabel: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div>
                            <Label>Button Link</Label>
                            <Input
                              value={block.ctaHref || ""}
                              onChange={(e) =>
                                handleUpdateBlock(block.id, {
                                  ctaHref: e.target.value,
                                })
                              }
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Right Col: + Add Block Palette + Sidebar Toggle */}
        <div className="space-y-6">
          <Card className="border-[#E6E2D8] bg-white p-5">
            <h3 className="mb-3 text-sm font-bold text-[#16181D]">
              + Add Section Block
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {BLOCK_CATALOG.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => handleAddBlock(item.type)}
                  className="flex items-center justify-between rounded-xl border border-[#E6E2D8] px-3 py-2 text-left transition-colors hover:border-[#1B6B44] hover:bg-[#FAF9F5] cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-bold text-[#16181D]">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-[#57534E]">{item.desc}</div>
                  </div>
                  <Plus className="h-4 w-4 shrink-0 text-[#1B6B44]" />
                </button>
              ))}
            </div>
          </Card>

          <Card className="border-[#E6E2D8] bg-white p-5">
            <div className="mb-3 flex items-center gap-2">
              <PanelRight className="h-4 w-4 text-[#1B6B44]" />
              <h3 className="text-sm font-bold text-[#16181D]">
                Homepage Sidebar Settings
              </h3>
            </div>
            <div className="space-y-3 text-xs">
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E6E2D8] p-3 font-semibold">
                <span>Enable Homepage Sidebar</span>
                <input
                  type="checkbox"
                  checked={sidebar.enabled}
                  onChange={(e) =>
                    setSidebar({ ...sidebar, enabled: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#1B6B44]"
                />
              </label>

              {sidebar.enabled && (
                <>
                  <div>
                    <Label>Sidebar Position</Label>
                    <select
                      value={sidebar.position}
                      onChange={(e) =>
                        setSidebar({
                          ...sidebar,
                          position: e.target.value as "left" | "right",
                        })
                      }
                      className="h-9 w-full rounded-xl border border-[#D8D3C8] bg-white px-2.5 text-xs"
                    >
                      <option value="right">Right Sidebar</option>
                      <option value="left">Left Sidebar</option>
                    </select>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={sidebar.showNoticeBoard}
                      onChange={(e) =>
                        setSidebar({
                          ...sidebar,
                          showNoticeBoard: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-[#1B6B44]"
                    />
                    Show Notice Board widget
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={sidebar.showRecentPosts}
                      onChange={(e) =>
                        setSidebar({
                          ...sidebar,
                          showRecentPosts: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-[#1B6B44]"
                    />
                    Show Recent Blog Posts widget
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={sidebar.showQuickContact}
                      onChange={(e) =>
                        setSidebar({
                          ...sidebar,
                          showQuickContact: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-[#1B6B44]"
                    />
                    Show Quick Contact widget
                  </label>
                </>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
