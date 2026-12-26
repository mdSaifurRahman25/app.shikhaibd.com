"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  Plus,
  Rocket,
  Save,
  Search,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type { NavLinkItem, TenantSiteSetting } from "@/types/cms.types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  academyPortalUrl: string;
}

export default function AcademyWebsiteSettingsPanel({
  academyPortalUrl,
}: Props) {
  const [form, setForm] = useState<TenantSiteSetting | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pinging, setPinging] = useState(false);
  const [keywordsText, setKeywordsText] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get<TenantSiteSetting>("/cms/manage/settings");
        if (active && res.data) {
          setForm(res.data);
          setKeywordsText((res.data.defaultKeywords || []).join(", "));
        }
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Could not load website settings."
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

  const handleSave = async () => {
    if (!form) return;
    setSaving(true);
    try {
      const payload = {
        siteName: form.siteName,
        siteTagline: form.siteTagline,
        logoUrl: form.logoUrl,
        faviconUrl: form.faviconUrl,
        defaultTitle: form.defaultTitle,
        titleTemplate: form.titleTemplate,
        defaultDescription: form.defaultDescription,
        defaultKeywords: keywordsText
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
        defaultOgImageUrl: form.defaultOgImageUrl,
        allowIndexing: Boolean(form.allowIndexing),
        allowFollow: Boolean(form.allowFollow),
        gtmId: form.gtmId || "",
        facebookPixelId: form.facebookPixelId || "",
        supportEmail: form.supportEmail || "",
        whatsappNumber: form.whatsappNumber || "",
        phoneNumber: form.phoneNumber || "",
        address: form.address || "",
        headerNavLinks: form.headerNavLinks || [],
        footerDescription: form.footerDescription || "",
        footerCopyright: form.footerCopyright || "",
        footerQuickLinks: form.footerQuickLinks || [],
        footerResourceLinks: form.footerResourceLinks || [],
        socialLinks: form.socialLinks || {},
      };
      const res = await api.patch<TenantSiteSetting>(
        "/cms/manage/settings",
        payload
      );
      if (res.data) setForm(res.data);
      toast.success("Website SEO, Header, Footer & Social settings saved!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save website settings."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePingIndexNow = async () => {
    if (!academyPortalUrl) {
      toast.error("Please set your academy subdomain first.");
      return;
    }
    setPinging(true);
    try {
      await api.post("/cms/manage/indexnow", {
        urls: [
          `${academyPortalUrl}/`,
          `${academyPortalUrl}/courses`,
          `${academyPortalUrl}/blog`,
          `${academyPortalUrl}/docs`,
        ],
      });
      toast.success("IndexNow ping sent to search engines!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not send IndexNow ping."
      );
    } finally {
      setPinging(false);
    }
  };

  const updateLinkList = (
    field: "headerNavLinks" | "footerQuickLinks" | "footerResourceLinks",
    index: number,
    key: keyof NavLinkItem,
    value: string
  ) => {
    if (!form) return;
    const list = [...(form[field] || [])];
    list[index] = { ...list[index], [key]: value };
    setForm({ ...form, [field]: list });
  };

  const addLink = (
    field: "headerNavLinks" | "footerQuickLinks" | "footerResourceLinks"
  ) => {
    if (!form) return;
    setForm({
      ...form,
      [field]: [...(form[field] || []), { label: "New Link", href: "/" }],
    });
  };

  const removeLink = (
    field: "headerNavLinks" | "footerQuickLinks" | "footerResourceLinks",
    index: number
  ) => {
    if (!form) return;
    setForm({
      ...form,
      [field]: (form[field] || []).filter((_, i) => i !== index),
    });
  };

  if (loading || !form) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-[#57534E]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading Website &amp; SEO Settings...
      </div>
    );
  }

  const robotsPreview = `${form.allowIndexing ? "index" : "noindex"}, ${
    form.allowFollow ? "follow" : "nofollow"
  }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#16181D]">
            Website SEO, Header &amp; Footer Settings
          </h2>
          <p className="mt-1 text-sm text-[#57534E]">
            Control Google indexing (Index / No-Index &amp; Follow / No-Follow),
            meta tags, navigation menus, tracking, and social links.
          </p>
        </div>
        <Button
          type="button"
          disabled={saving}
          onClick={() => void handleSave()}
          className="bg-[#1B6B44] text-white hover:bg-[#145334]"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save All Settings
        </Button>
      </div>

      {/* 1. SEARCH ENGINE INDEXING & NO-FOLLOW PROTECTION CARD */}
      <Card
        className={`border-2 p-6 ${
          form.allowIndexing
            ? "border-[#1B6B44]/40 bg-emerald-50/40"
            : "border-amber-300 bg-amber-50/50"
        }`}
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                form.allowIndexing
                  ? "bg-[#1B6B44] text-white"
                  : "bg-amber-500 text-white"
              }`}
            >
              {form.allowIndexing ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <ShieldAlert className="h-5 w-5" />
              )}
            </div>
            <div>
              <h3 className="text-base font-bold text-[#16181D]">
                Search Engine Indexing Control (Google / Bing)
              </h3>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#57534E]">
                Keep <strong>No-Index &amp; No-Follow</strong> enabled while
                setting up your courses, logo, and SEO content so Google does
                not crawl an unfinished site. Turn them ON once your website is
                100% ready for public search traffic.
              </p>
              <div className="mt-2.5 inline-flex items-center gap-2 rounded-lg border border-black/10 bg-white px-3 py-1 font-mono text-xs font-semibold text-[#16181D]">
                &lt;meta name=&quot;robots&quot; content=&quot;{robotsPreview}
                &quot; /&gt;
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {academyPortalUrl && (
              <>
                <a
                  href={`${academyPortalUrl}/robots.txt`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-semibold text-[#16181D] hover:bg-[#F7F5F0]"
                >
                  robots.txt <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={`${academyPortalUrl}/sitemap.xml`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-semibold text-[#16181D] hover:bg-[#F7F5F0]"
                >
                  sitemap.xml <ExternalLink className="h-3 w-3" />
                </a>
              </>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={pinging || !form.allowIndexing}
              onClick={() => void handlePingIndexNow()}
            >
              {pinging ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Rocket className="h-3.5 w-3.5" />
              )}
              Ping IndexNow
            </Button>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#D8D3C8] bg-white p-4">
            <input
              type="checkbox"
              checked={Boolean(form.allowIndexing)}
              onChange={(e) =>
                setForm({ ...form, allowIndexing: e.target.checked })
              }
              className="mt-1 h-4 w-4 accent-[#1B6B44]"
            />
            <div>
              <div className="text-sm font-bold text-[#16181D]">
                Allow Search Engine Indexing (Index / No-Index)
              </div>
              <p className="mt-0.5 text-xs text-[#57534E]">
                {form.allowIndexing
                  ? "Enabled (index): Google can index your homepage, courses, blogs & sitemap."
                  : "Disabled (noindex): Search engines are blocked from indexing this website."}
              </p>
            </div>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#D8D3C8] bg-white p-4">
            <input
              type="checkbox"
              checked={Boolean(form.allowFollow)}
              onChange={(e) =>
                setForm({ ...form, allowFollow: e.target.checked })
              }
              className="mt-1 h-4 w-4 accent-[#1B6B44]"
            />
            <div>
              <div className="text-sm font-bold text-[#16181D]">
                Allow Crawler Link Following (Follow / No-Follow)
              </div>
              <p className="mt-0.5 text-xs text-[#57534E]">
                {form.allowFollow
                  ? "Enabled (follow): Search crawlers may follow links on your homepage & pages."
                  : "Disabled (nofollow): Search crawlers will not follow links from your site."}
              </p>
            </div>
          </label>
        </div>

        {!form.allowIndexing && (
          <div className="mt-3 flex items-center gap-2 text-xs font-medium text-amber-800">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            Remember to click &ldquo;Save All Settings&rdquo; after changing
            your indexing preference.
          </div>
        )}
      </Card>

      {/* 2. GLOBAL SEO METADATA & TRACKING */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-[#E6E2D8] bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <Search className="h-4 w-4 text-[#1B6B44]" />
            <h3 className="text-base font-bold text-[#16181D]">
              Global SEO Metadata
            </h3>
          </div>
          <div className="space-y-4">
            <div>
              <Label>Site Name</Label>
              <Input
                value={form.siteName || ""}
                onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              />
            </div>
            <div>
              <Label>Default Homepage SEO Title (50–60 chars ideal)</Label>
              <Input
                value={form.defaultTitle || ""}
                onChange={(e) =>
                  setForm({ ...form, defaultTitle: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Title Template (e.g., %s | Academy Name)</Label>
              <Input
                value={form.titleTemplate || ""}
                onChange={(e) =>
                  setForm({ ...form, titleTemplate: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Default Meta Description (140–160 chars ideal)</Label>
              <textarea
                rows={3}
                value={form.defaultDescription || ""}
                onChange={(e) =>
                  setForm({ ...form, defaultDescription: e.target.value })
                }
                className="w-full rounded-xl border border-[#D8D3C8] bg-white px-3 py-2 text-sm text-[#16181D] focus:border-[#1B6B44] focus:outline-none"
              />
            </div>
            <div>
              <Label>Target Keywords (comma-separated)</Label>
              <Input
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                placeholder="spoken english, ielts bangladesh, online academy"
              />
            </div>
            <div>
              <Label>Default Social Share (OG) Image URL</Label>
              <Input
                value={form.defaultOgImageUrl || ""}
                onChange={(e) =>
                  setForm({ ...form, defaultOgImageUrl: e.target.value })
                }
                placeholder="https://..."
              />
            </div>
          </div>
        </Card>

        <Card className="border-[#E6E2D8] bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <Globe className="h-4 w-4 text-[#1B6B44]" />
            <h3 className="text-base font-bold text-[#16181D]">
              Tracking, Contact &amp; Social Profiles
            </h3>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Google Tag Manager ID</Label>
                <Input
                  value={form.gtmId || ""}
                  onChange={(e) => setForm({ ...form, gtmId: e.target.value })}
                  placeholder="GTM-XXXXXXX"
                />
              </div>
              <div>
                <Label>Facebook Pixel ID</Label>
                <Input
                  value={form.facebookPixelId || ""}
                  onChange={(e) =>
                    setForm({ ...form, facebookPixelId: e.target.value })
                  }
                  placeholder="1234567890"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Support Email</Label>
                <Input
                  value={form.supportEmail || ""}
                  onChange={(e) =>
                    setForm({ ...form, supportEmail: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>WhatsApp Number</Label>
                <Input
                  value={form.whatsappNumber || ""}
                  onChange={(e) =>
                    setForm({ ...form, whatsappNumber: e.target.value })
                  }
                  placeholder="+8801XXXXXXXXX"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Facebook Page URL</Label>
                <Input
                  value={form.socialLinks?.facebook || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socialLinks: {
                        ...form.socialLinks,
                        facebook: e.target.value,
                      },
                    })
                  }
                  placeholder="https://facebook.com/..."
                />
              </div>
              <div>
                <Label>YouTube Channel URL</Label>
                <Input
                  value={form.socialLinks?.youtube || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socialLinks: {
                        ...form.socialLinks,
                        youtube: e.target.value,
                      },
                    })
                  }
                  placeholder="https://youtube.com/..."
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>LinkedIn URL</Label>
                <Input
                  value={form.socialLinks?.linkedin || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socialLinks: {
                        ...form.socialLinks,
                        linkedin: e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div>
                <Label>Instagram URL</Label>
                <Input
                  value={form.socialLinks?.instagram || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socialLinks: {
                        ...form.socialLinks,
                        instagram: e.target.value,
                      },
                    })
                  }
                />
              </div>
            </div>
            <div>
              <Label>Office / Academy Address</Label>
              <Input
                value={form.address || ""}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Dhaka, Bangladesh"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* 3. HEADER NAVIGATION & FOOTER BUILDER */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-[#E6E2D8] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-[#16181D]">
              Header Navigation Links
            </h3>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => addLink("headerNavLinks")}
            >
              <Plus className="h-3.5 w-3.5" /> Add Link
            </Button>
          </div>
          <div className="space-y-2.5">
            {(form.headerNavLinks || []).map((link, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <Input
                  value={link.label}
                  onChange={(e) =>
                    updateLinkList("headerNavLinks", idx, "label", e.target.value)
                  }
                  placeholder="Label"
                  className="flex-1"
                />
                <Input
                  value={link.href}
                  onChange={(e) =>
                    updateLinkList("headerNavLinks", idx, "href", e.target.value)
                  }
                  placeholder="/courses"
                  className="flex-1"
                />
                <button
                  type="button"
                  onClick={() => removeLink("headerNavLinks", idx)}
                  className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  aria-label="Remove link"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </Card>

        <Card className="border-[#E6E2D8] bg-white p-6">
          <h3 className="mb-4 text-base font-bold text-[#16181D]">
            Footer Description &amp; Links
          </h3>
          <div className="space-y-4">
            <div>
              <Label>Footer Description</Label>
              <textarea
                rows={2}
                value={form.footerDescription || ""}
                onChange={(e) =>
                  setForm({ ...form, footerDescription: e.target.value })
                }
                className="w-full rounded-xl border border-[#D8D3C8] bg-white px-3 py-2 text-sm text-[#16181D] focus:border-[#1B6B44] focus:outline-none"
              />
            </div>
            <div>
              <Label>Copyright Text</Label>
              <Input
                value={form.footerCopyright || ""}
                onChange={(e) =>
                  setForm({ ...form, footerCopyright: e.target.value })
                }
              />
            </div>
            <div className="flex items-center justify-between pt-1">
              <Label>Footer Quick Links</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => addLink("footerQuickLinks")}
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </Button>
            </div>
            <div className="space-y-2">
              {(form.footerQuickLinks || []).map((link, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    value={link.label}
                    onChange={(e) =>
                      updateLinkList(
                        "footerQuickLinks",
                        idx,
                        "label",
                        e.target.value
                      )
                    }
                    className="flex-1"
                  />
                  <Input
                    value={link.href}
                    onChange={(e) =>
                      updateLinkList(
                        "footerQuickLinks",
                        idx,
                        "href",
                        e.target.value
                      )
                    }
                    className="flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => removeLink("footerQuickLinks", idx)}
                    className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
