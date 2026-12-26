"use client";

import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import {
  ArrowRightLeft,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  Edit3,
  ExternalLink,
  FileText,
  Inbox,
  Loader2,
  Mail,
  Plus,
  Reply,
  Save,
  Send,
  Tag,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type {
  BlogFaqItem,
  BlogPostStatus,
  BlogSectionBlock,
  DocArticleStatus,
  TenantBlogPost,
  TenantDocArticle,
  TenantLeadItem,
  TenantLeadStatus,
  TenantPageItem,
  TenantRedirectItem,
  TenantSiteSetting,
} from "@/types/cms.types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/Skeleton";

type CmsSubTab = "blogs" | "docs" | "pages" | "leads";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

interface BlogFormState {
  _id?: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  status: BlogPostStatus;
  scheduledAt: string;
  targetKeyword: string;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  noIndex: boolean;
  noFollow: boolean;
  featuredImageUrl: string;
  featuredImageAlt: string;
  keyTakeawaysText: string;
  sections: BlogSectionBlock[];
  faqs: BlogFaqItem[];
}

const EMPTY_BLOG_FORM: BlogFormState = {
  title: "",
  slug: "",
  excerpt: "",
  category: "Guides & Tutorials",
  status: "draft",
  scheduledAt: "",
  targetKeyword: "",
  seoTitle: "",
  seoDescription: "",
  canonicalUrl: "",
  noIndex: false,
  noFollow: false,
  featuredImageUrl: "",
  featuredImageAlt: "",
  keyTakeawaysText: "",
  sections: [
    {
      id: "sec-1",
      heading: "Introduction & Key Overview",
      paragraphs: [""],
      bullets: [],
    },
  ],
  faqs: [{ question: "", answer: "" }],
};

export default function AcademyCmsContentPanel({
  academyPortalUrl,
}: {
  academyPortalUrl: string;
}) {
  const [subTab, setSubTab] = useState<CmsSubTab>("blogs");
  const [loading, setLoading] = useState(true);

  const [blogs, setBlogs] = useState<TenantBlogPost[]>([]);
  const [docs, setDocs] = useState<TenantDocArticle[]>([]);
  const [pages, setPages] = useState<TenantPageItem[]>([]);
  const [redirects, setRedirects] = useState<TenantRedirectItem[]>([]);
  const [leads, setLeads] = useState<TenantLeadItem[]>([]);

  // Categories state
  const [blogCategories, setBlogCategories] = useState<string[]>([
    "Guides & Tutorials",
    "Study Tips",
    "Career & Skills",
    "Updates",
  ]);
  const [docCategories, setDocCategories] = useState<string[]>([
    "Getting Started",
    "Enrollment & Payments",
    "Student Guide",
  ]);
  const [newBlogCat, setNewBlogCat] = useState("");
  const [newDocCat, setNewDocCat] = useState("");
  const [savingCat, setSavingCat] = useState(false);

  // Lead direct reply state
  const [replyingLeadId, setReplyingLeadId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  // Blog editor state
  const [editingBlog, setEditingBlog] = useState(false);
  const [blogForm, setBlogForm] = useState<BlogFormState>(EMPTY_BLOG_FORM);
  const [savingBlog, setSavingBlog] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Doc editor state
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [docTitle, setDocTitle] = useState("");
  const [docSlug, setDocSlug] = useState("");
  const [docCategory, setDocCategory] = useState("Getting Started");
  const [docOrder, setDocOrder] = useState("1");
  const [docSummary, setDocSummary] = useState("");
  const [docBody, setDocBody] = useState("");
  const [docStatus, setDocStatus] = useState<DocArticleStatus>("published");
  const [docNoIndex, setDocNoIndex] = useState(false);
  const [savingDoc, setSavingDoc] = useState(false);

  // Page & Redirect state
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [pageTitle, setPageTitle] = useState("");
  const [pageSlug, setPageSlug] = useState("");
  const [pageSubtitle, setPageSubtitle] = useState("");
  const [pageContent, setPageContent] = useState("");
  const [pageStatus, setPageStatus] = useState<"draft" | "published">("published");
  const [pageNoIndex, setPageNoIndex] = useState(false);
  const [savingPage, setSavingPage] = useState(false);

  const [fromPath, setFromPath] = useState("");
  const [toPath, setToPath] = useState("");
  const [savingRedirect, setSavingRedirect] = useState(false);

  const fetchCmsData = async () => {
    const [bRes, dRes, pRes, rRes, lRes, sRes] = await Promise.all([
      api.get<TenantBlogPost[]>("/cms/manage/blogs"),
      api.get<TenantDocArticle[]>("/cms/manage/docs"),
      api.get<TenantPageItem[]>("/cms/manage/pages"),
      api.get<TenantRedirectItem[]>("/cms/manage/redirects"),
      api.get<TenantLeadItem[]>("/cms/manage/leads"),
      api.get<TenantSiteSetting>("/cms/manage/settings"),
    ]);
    setBlogs(bRes.data || []);
    setDocs(dRes.data || []);
    setPages(pRes.data || []);
    setRedirects(rRes.data || []);
    setLeads(lRes.data || []);
    if (sRes.data?.blogCategories?.length) {
      setBlogCategories(sRes.data.blogCategories);
    }
    if (sRes.data?.docCategories?.length) {
      setDocCategories(sRes.data.docCategories);
    }
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      await fetchCmsData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load CMS content."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        await fetchCmsData();
      } catch (err) {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : "Could not load CMS content."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  // Live On-Page SEO Score Checklist (TubersPlanet Protocol)
  const seoChecks = useMemo(() => {
    const kw = blogForm.targetKeyword.trim().toLowerCase();
    const firstSectionText = (blogForm.sections[0]?.paragraphs || [])
      .join(" ")
      .toLowerCase();
    const totalWords = blogForm.sections
      .map((s) =>
        [s.heading, ...(s.paragraphs || []), ...(s.bullets || [])].join(" ")
      )
      .join(" ")
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;

    const checks = [
      {
        label: "Primary keyword in H1 Title",
        ok: Boolean(kw && blogForm.title.toLowerCase().includes(kw)),
      },
      {
        label: "Primary keyword in opening paragraph",
        ok: Boolean(kw && firstSectionText.includes(kw)),
      },
      {
        label: "Clean keyword-based slug (no spaces)",
        ok: /^[a-z0-9-]{3,}$/.test(blogForm.slug),
      },
      {
        label: "SEO Meta Description (80–160 chars)",
        ok:
          (blogForm.seoDescription || blogForm.excerpt).length >= 80 &&
          (blogForm.seoDescription || blogForm.excerpt).length <= 165,
      },
      {
        label: "Featured image + descriptive Alt Text",
        ok: Boolean(
          blogForm.featuredImageUrl.trim() && blogForm.featuredImageAlt.trim()
        ),
      },
      {
        label: "Structured with 2+ H2 sections",
        ok: blogForm.sections.filter((s) => s.heading.trim().length > 2).length >= 2,
      },
      {
        label: "FAQ block included (for FAQPage JSON-LD)",
        ok: blogForm.faqs.some(
          (f) => f.question.trim().length > 4 && f.answer.trim().length > 4
        ),
      },
      {
        label: `Content depth (${totalWords} words — 800+ recommended)`,
        ok: totalWords >= 300,
      },
    ];
    const passed = checks.filter((c) => c.ok).length;
    const score = Math.round((passed / checks.length) * 100);
    return { checks, score, totalWords };
  }, [blogForm]);

  const handleFeaturedImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const uploaded = await api.uploadCmsMedia(file);
      setBlogForm((prev) => ({
        ...prev,
        featuredImageUrl: uploaded.url,
        featuredImageAlt: prev.featuredImageAlt || prev.title,
      }));
      toast.success("Featured image uploaded to your domain (/media/)!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSaveBlog = async () => {
    if (!blogForm.title.trim() || !blogForm.slug.trim()) {
      toast.error("Title and URL slug are required.");
      return;
    }
    setSavingBlog(true);
    try {
      const payload = {
        title: blogForm.title.trim(),
        slug: slugify(blogForm.slug),
        excerpt:
          blogForm.excerpt.trim() ||
          blogForm.title.trim().concat(" — comprehensive guide."),
        category: blogForm.category.trim() || "Guides & Tutorials",
        status: blogForm.status,
        scheduledAt:
          blogForm.status === "scheduled" && blogForm.scheduledAt
            ? new Date(blogForm.scheduledAt).toISOString()
            : null,
        targetKeyword: blogForm.targetKeyword.trim(),
        seoTitle: blogForm.seoTitle.trim(),
        seoDescription: blogForm.seoDescription.trim(),
        canonicalUrl: blogForm.canonicalUrl.trim(),
        noIndex: blogForm.noIndex,
        noFollow: blogForm.noFollow,
        featuredImage: {
          url: blogForm.featuredImageUrl.trim(),
          alt: blogForm.featuredImageAlt.trim(),
        },
        keyTakeaways: blogForm.keyTakeawaysText
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        sections: blogForm.sections.filter((s) => s.heading.trim()),
        faqs: blogForm.faqs.filter(
          (f) => f.question.trim() && f.answer.trim()
        ),
      };

      if (blogForm._id) {
        await api.patch(`/cms/manage/blogs/${blogForm._id}`, payload);
        toast.success("Blog article updated!");
      } else {
        await api.post("/cms/manage/blogs", payload);
        toast.success("Blog article created!");
      }
      setEditingBlog(false);
      setBlogForm(EMPTY_BLOG_FORM);
      await loadAll();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save blog article."
      );
    } finally {
      setSavingBlog(false);
    }
  };

  const startEditBlog = (post: TenantBlogPost) => {
    setBlogForm({
      _id: post._id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      category: post.category,
      status: post.status,
      scheduledAt: post.scheduledAt
        ? new Date(post.scheduledAt).toISOString().slice(0, 16)
        : "",
      targetKeyword: post.targetKeyword || "",
      seoTitle: post.seoTitle || "",
      seoDescription: post.seoDescription || "",
      canonicalUrl: post.canonicalUrl || "",
      noIndex: Boolean(post.noIndex),
      noFollow: Boolean(post.noFollow),
      featuredImageUrl: post.featuredImage?.url || "",
      featuredImageAlt: post.featuredImage?.alt || "",
      keyTakeawaysText: (post.keyTakeaways || []).join("\n"),
      sections:
        post.sections && post.sections.length > 0
          ? post.sections
          : EMPTY_BLOG_FORM.sections,
      faqs:
        post.faqs && post.faqs.length > 0 ? post.faqs : EMPTY_BLOG_FORM.faqs,
    });
    setEditingBlog(true);
  };

  const handleDeleteBlog = async (id: string) => {
    try {
      await api.delete(`/cms/manage/blogs/${id}`);
      toast.success("Blog post deleted.");
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const handleSaveDoc = async () => {
    if (!docTitle.trim() || !docSlug.trim()) {
      toast.error("Doc title and slug are required.");
      return;
    }
    setSavingDoc(true);
    try {
      const payload = {
        title: docTitle.trim(),
        slug: slugify(docSlug),
        category: docCategory.trim() || "Getting Started",
        order: Number(docOrder) || 1,
        summary: docSummary.trim() || docTitle.trim(),
        status: docStatus,
        noIndex: docNoIndex,
        sections: [
          {
            id: "doc-main",
            heading: docTitle.trim(),
            body: docBody.trim(),
          },
        ],
      };
      if (editingDocId) {
        await api.patch(`/cms/manage/docs/${editingDocId}`, payload);
        toast.success("Doc article updated!");
      } else {
        await api.post("/cms/manage/docs", payload);
        toast.success("Doc article created!");
      }
      setEditingDocId(null);
      setDocTitle("");
      setDocSlug("");
      setDocSummary("");
      setDocBody("");
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save doc.");
    } finally {
      setSavingDoc(false);
    }
  };

  const handleDeleteDoc = async (id: string) => {
    try {
      await api.delete(`/cms/manage/docs/${id}`);
      toast.success("Doc deleted.");
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const handleSavePage = async () => {
    if (!pageTitle.trim() || !pageSlug.trim() || !pageContent.trim()) {
      toast.error("Title, slug, and content are required.");
      return;
    }
    setSavingPage(true);
    try {
      const payload = {
        title: pageTitle.trim(),
        slug: slugify(pageSlug),
        subtitle: pageSubtitle.trim(),
        content: pageContent,
        status: pageStatus,
        noIndex: pageNoIndex,
      };
      if (editingPageId) {
        await api.patch(`/cms/manage/pages/${editingPageId}`, payload);
        toast.success("Page updated!");
      } else {
        await api.post("/cms/manage/pages", payload);
        toast.success("Page created! Live at /" + slugify(pageSlug));
      }
      setEditingPageId(null);
      setPageTitle("");
      setPageSlug("");
      setPageSubtitle("");
      setPageContent("");
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save page.");
    } finally {
      setSavingPage(false);
    }
  };

  const handleAddRedirect = async () => {
    if (!fromPath.startsWith("/") || !toPath.trim()) {
      toast.error("From path must start with / and destination is required.");
      return;
    }
    setSavingRedirect(true);
    try {
      await api.post("/cms/manage/redirects", {
        fromPath: fromPath.trim(),
        toPath: toPath.trim(),
        statusCode: 301,
      });
      setFromPath("");
      setToPath("");
      toast.success("301 Redirect added!");
      await loadAll();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not add redirect."
      );
    } finally {
      setSavingRedirect(false);
    }
  };

  const handleUpdateLeadStatus = async (id: string, status: TenantLeadStatus) => {
    try {
      await api.patch(`/cms/manage/leads/${id}`, { status });
      toast.success(`Marked as ${status}.`);
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    }
  };

  const handleSaveCategories = async (
    kind: "blog" | "doc",
    nextList: string[]
  ) => {
    setSavingCat(true);
    try {
      await api.patch("/cms/manage/settings", {
        ...(kind === "blog"
          ? { blogCategories: nextList }
          : { docCategories: nextList }),
      });
      if (kind === "blog") setBlogCategories(nextList);
      else setDocCategories(nextList);
      toast.success("Categories updated!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update categories."
      );
    } finally {
      setSavingCat(false);
    }
  };

  const handleSendLeadReply = async (leadId: string) => {
    if (!replyText.trim()) {
      toast.error("Please write a reply message.");
      return;
    }
    setSendingReply(true);
    try {
      await api.post(`/cms/manage/leads/${leadId}/reply`, {
        replyMessage: replyText.trim(),
      });
      toast.success("Reply email sent to visitor!");
      setReplyingLeadId(null);
      setReplyText("");
      await loadAll();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not send reply email."
      );
    } finally {
      setSendingReply(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-7 w-72" />
          <Skeleton className="h-4 w-full max-w-lg" />
        </div>
        <div className="flex flex-wrap gap-2 border-b border-[#E6E2D8] pb-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-36 rounded-xl" />
          ))}
        </div>
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 rounded-2xl border border-[#E6E2D8] bg-white p-5"
            >
              <div className="flex-1 space-y-2">
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-28" />
                </div>
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-3.5 w-1/2" />
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-8 w-16 rounded-lg" />
                <Skeleton className="h-8 w-9 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#16181D]">
            Website Content, SEO Blog &amp; Leads
          </h2>
          <p className="mt-1 text-sm text-[#57534E]">
            Publish SEO-optimized blog posts (Draft / Scheduled / Published),
            docs, custom pages, 301 redirects &amp; capture leads.
          </p>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E6E2D8] pb-3">
        {(
          [
            { id: "blogs", label: `Blog Articles (${blogs.length})`, icon: FileText },
            { id: "docs", label: `Docs (${docs.length})`, icon: BookOpen },
            {
              id: "pages",
              label: `Pages & Redirects (${pages.length})`,
              icon: ArrowRightLeft,
            },
            { id: "leads", label: `Leads & Newsletter (${leads.length})`, icon: Inbox },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? "btn-solid bg-[#1B6B44] text-white shadow-sm"
                  : "border border-[#D8D3C8] bg-white text-[#57534E] hover:bg-[#FAF9F5] hover:text-[#16181D]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* TAB 1: BLOG ARTICLES + LIVE SEO SCORE CHECKLIST                   */}
      {/* ================================================================= */}
      {subTab === "blogs" && (
        <div className="space-y-5">
          {!editingBlog ? (
            <>
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                {/* Custom Blog Category Manager */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#57534E]">
                    <Tag className="h-3.5 w-3.5" /> Categories:
                  </span>
                  {blogCategories.map((cat) => (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-1 rounded-full border border-[#D8D3C8] bg-white px-2.5 py-1 text-xs font-medium text-[#16181D]"
                    >
                      {cat}
                      {blogCategories.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            void handleSaveCategories(
                              "blog",
                              blogCategories.filter((c) => c !== cat)
                            )
                          }
                          className="ml-0.5 text-rose-500 hover:text-rose-700 cursor-pointer"
                          aria-label={`Remove ${cat}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </span>
                  ))}
                  <div className="flex items-center gap-1.5">
                    <Input
                      value={newBlogCat}
                      onChange={(e) => setNewBlogCat(e.target.value)}
                      placeholder="New category..."
                      className="h-8 w-36 text-xs"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={savingCat || !newBlogCat.trim()}
                      onClick={() => {
                        const clean = newBlogCat.trim();
                        if (!clean || blogCategories.includes(clean)) return;
                        setNewBlogCat("");
                        void handleSaveCategories("blog", [
                          ...blogCategories,
                          clean,
                        ]);
                      }}
                    >
                      <Plus className="h-3 w-3" /> Add
                    </Button>
                  </div>
                </div>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      try {
                        const res = await api.post<{ seeded: number }>(
                          "/cms/manage/blogs/seed-starter",
                          {}
                        );
                        toast.success(
                          res.message || "Starter articles loaded!"
                        );
                        await loadAll();
                      } catch (err) {
                        toast.error(
                          err instanceof Error
                            ? err.message
                            : "Could not load starter articles."
                        );
                      }
                    }}
                  >
                    + 5 Starter Articles
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setBlogForm({
                        ...EMPTY_BLOG_FORM,
                        category: blogCategories[0] || "Guides & Tutorials",
                      });
                      setEditingBlog(true);
                    }}
                    className="bg-[#1B6B44] text-white hover:bg-[#145334]"
                  >
                    <Plus className="h-4 w-4" /> Write New SEO Article
                  </Button>
              </div>

              {blogs.length === 0 ? (
                <Card className="border-[#E6E2D8] bg-white p-10 text-center">
                  <FileText className="mx-auto h-10 w-10 text-[#9CA3AF]" />
                  <p className="mt-3 text-sm text-[#57534E]">
                    No blog articles yet. Create your first SEO article to start
                    ranking on Google!
                  </p>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {blogs.map((post) => (
                    <Card
                      key={post._id}
                      className="flex flex-col justify-between gap-4 border-[#E6E2D8] bg-white p-5 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            className={
                              post.status === "published"
                                ? "bg-emerald-100 text-emerald-800"
                                : post.status === "scheduled"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-100 text-slate-700"
                            }
                          >
                            {post.status}
                          </Badge>
                          <span className="text-xs text-[#57534E]">
                            {post.category} • {post.readingTimeMinutes} min read
                          </span>
                          {post.noIndex && (
                            <Badge className="bg-rose-100 text-rose-700">
                              noindex
                            </Badge>
                          )}
                        </div>
                        <h3 className="mt-1.5 truncate text-base font-bold text-[#16181D]">
                          {post.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#57534E]">
                          /blog/{post.slug}
                          {post.targetKeyword
                            ? ` • Keyword: "${post.targetKeyword}"`
                            : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {academyPortalUrl && post.status === "published" && (
                          <a
                            href={`${academyPortalUrl}/blog/${post.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1B6B44] hover:bg-[#FAF9F5]"
                          >
                            View <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => startEditBlog(post)}
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => void handleDeleteBlog(post._id)}
                          className="text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Left 2 cols: Editor */}
              <div className="space-y-5 lg:col-span-2">
                <Card className="border-[#E6E2D8] bg-white p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#16181D]">
                      {blogForm._id ? "Edit Blog Article" : "New SEO Blog Article"}
                    </h3>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingBlog(false)}
                    >
                      <X className="h-3.5 w-3.5" /> Cancel
                    </Button>
                  </div>

                  <div className="space-y-4">
                      <div>
                        <Label>Article Title (H1)</Label>
                        <Input
                          value={blogForm.title}
                          onChange={(e) => {
                            const title = e.target.value;
                            setBlogForm((p) => ({
                              ...p,
                              title,
                              slug: p._id ? p.slug : slugify(title),
                            }));
                          }}
                          placeholder="e.g., How to Speak English Fluently at Home: 30-Day Routine"
                        />
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <Label>URL Slug (/blog/...)</Label>
                          <Input
                            value={blogForm.slug}
                            onChange={(e) =>
                              setBlogForm({
                                ...blogForm,
                                slug: slugify(e.target.value),
                              })
                            }
                            placeholder="speak-english-fluently-at-home"
                          />
                        </div>
                        <div>
                          <Label>Primary Target Keyword</Label>
                          <Input
                            value={blogForm.targetKeyword}
                            onChange={(e) =>
                              setBlogForm({
                                ...blogForm,
                                targetKeyword: e.target.value,
                              })
                            }
                            placeholder="spoken english practice bangladesh"
                          />
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <Label>Category</Label>
                          <select
                            value={blogForm.category}
                            onChange={(e) =>
                              setBlogForm({ ...blogForm, category: e.target.value })
                            }
                            className="h-10 w-full rounded-xl border border-[#D8D3C8] bg-white px-3 text-sm text-[#16181D]"
                          >
                            {Array.from(
                              new Set([...blogCategories, blogForm.category].filter(Boolean))
                            ).map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>
                      <div>
                        <Label>Publish Status</Label>
                        <select
                          value={blogForm.status}
                          onChange={(e) =>
                            setBlogForm({
                              ...blogForm,
                              status: e.target.value as BlogPostStatus,
                            })
                          }
                          className="h-10 w-full rounded-xl border border-[#D8D3C8] bg-white px-3 text-sm text-[#16181D]"
                        >
                          <option value="draft">Draft</option>
                          <option value="scheduled">Scheduled</option>
                          <option value="published">Published</option>
                        </select>
                      </div>
                      {blogForm.status === "scheduled" && (
                        <div>
                          <Label className="flex items-center gap-1">
                            <CalendarClock className="h-3.5 w-3.5" /> Schedule At
                          </Label>
                          <Input
                            type="datetime-local"
                            value={blogForm.scheduledAt}
                            onChange={(e) =>
                              setBlogForm({
                                ...blogForm,
                                scheduledAt: e.target.value,
                              })
                            }
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      <Label>Short Excerpt / Summary</Label>
                      <textarea
                        rows={2}
                        value={blogForm.excerpt}
                        onChange={(e) =>
                          setBlogForm({ ...blogForm, excerpt: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#D8D3C8] bg-white px-3 py-2 text-sm text-[#16181D]"
                      />
                    </div>

                    {/* Featured Image */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <Label>Featured Image URL</Label>
                        <div className="flex gap-2">
                          <Input
                            value={blogForm.featuredImageUrl}
                            onChange={(e) =>
                              setBlogForm({
                                ...blogForm,
                                featuredImageUrl: e.target.value,
                              })
                            }
                            placeholder="https://..."
                          />
                          <label className="inline-flex cursor-pointer items-center rounded-xl border border-[#D8D3C8] bg-[#FAF9F5] px-3 text-xs font-semibold hover:bg-[#F2EFE8]">
                            {uploadingImage ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <UploadCloud className="h-4 w-4" />
                            )}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => void handleFeaturedImageUpload(e)}
                            />
                          </label>
                        </div>
                      </div>
                      <div>
                        <Label>Featured Image Alt Text (SEO)</Label>
                        <Input
                          value={blogForm.featuredImageAlt}
                          onChange={(e) =>
                            setBlogForm({
                              ...blogForm,
                              featuredImageAlt: e.target.value,
                            })
                          }
                          placeholder="Descriptive keyword-rich alt text"
                        />
                      </div>
                    </div>

                    {blogForm.featuredImageUrl && (
                      <div className="relative max-w-md overflow-hidden rounded-2xl border border-[#D8D3C8] bg-[#FAF9F5]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={blogForm.featuredImageUrl}
                          alt={blogForm.featuredImageAlt || "Featured preview"}
                          className="aspect-video w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setBlogForm({ ...blogForm, featuredImageUrl: "" })
                          }
                          className="btn-solid absolute right-2 top-2 inline-flex cursor-pointer items-center gap-1 rounded-lg bg-slate-900/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm hover:bg-black"
                        >
                          <X className="h-3 w-3" /> Remove
                        </button>
                      </div>
                    )}

                    {/* Rich Sections */}
                    <div className="space-y-3 border-t border-[#E6E2D8] pt-4">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-bold">
                          Article Sections (H2 Headings &amp; Body)
                        </Label>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setBlogForm({
                              ...blogForm,
                              sections: [
                                ...blogForm.sections,
                                {
                                  id: `sec-${Date.now()}`,
                                  heading: "",
                                  paragraphs: [""],
                                  bullets: [],
                                },
                              ],
                            })
                          }
                        >
                          <Plus className="h-3.5 w-3.5" /> Add H2 Section
                        </Button>
                      </div>

                      {blogForm.sections.map((sec, idx) => (
                        <div
                          key={sec.id || idx}
                          className="space-y-2 rounded-xl border border-[#E6E2D8] bg-[#FAF9F5]/60 p-4"
                        >
                          <div className="flex items-center gap-2">
                            <Input
                              value={sec.heading}
                              onChange={(e) => {
                                const next = [...blogForm.sections];
                                next[idx] = { ...sec, heading: e.target.value };
                                setBlogForm({ ...blogForm, sections: next });
                              }}
                              placeholder={`H2 Section #${idx + 1} Heading`}
                            />
                            {blogForm.sections.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setBlogForm({
                                    ...blogForm,
                                    sections: blogForm.sections.filter(
                                      (_, i) => i !== idx
                                    ),
                                  })
                                }
                                className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                          <textarea
                            rows={4}
                            value={(sec.paragraphs || []).join("\n\n")}
                            onChange={(e) => {
                              const next = [...blogForm.sections];
                              next[idx] = {
                                ...sec,
                                paragraphs: e.target.value.split(/\n\n+/),
                              };
                              setBlogForm({ ...blogForm, sections: next });
                            }}
                            placeholder="Write paragraphs (separate paragraphs with a blank line)..."
                            className="w-full rounded-xl border border-[#D8D3C8] bg-white px-3 py-2 text-sm text-[#16181D]"
                          />
                        </div>
                      ))}
                    </div>

                    {/* FAQs */}
                    <div className="space-y-3 border-t border-[#E6E2D8] pt-4">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-bold">
                          FAQ Block (Auto-generates FAQPage JSON-LD)
                        </Label>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setBlogForm({
                              ...blogForm,
                              faqs: [...blogForm.faqs, { question: "", answer: "" }],
                            })
                          }
                        >
                          <Plus className="h-3.5 w-3.5" /> Add FAQ
                        </Button>
                      </div>
                      {blogForm.faqs.map((faq, idx) => (
                        <div
                          key={idx}
                          className="grid gap-2 rounded-xl border border-[#E6E2D8] p-3"
                        >
                          <Input
                            value={faq.question}
                            onChange={(e) => {
                              const next = [...blogForm.faqs];
                              next[idx] = { ...faq, question: e.target.value };
                              setBlogForm({ ...blogForm, faqs: next });
                            }}
                            placeholder="Question"
                          />
                          <Input
                            value={faq.answer}
                            onChange={(e) => {
                              const next = [...blogForm.faqs];
                              next[idx] = { ...faq, answer: e.target.value };
                              setBlogForm({ ...blogForm, faqs: next });
                            }}
                            placeholder="Direct 2–3 sentence answer"
                          />
                        </div>
                      ))}
                    </div>

                    {/* Per-Post SEO Meta & No-Index/No-Follow */}
                    <div className="space-y-3 border-t border-[#E6E2D8] pt-4">
                      <Label className="text-sm font-bold">
                        Per-Article SEO &amp; Indexing Override
                      </Label>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                          value={blogForm.seoTitle}
                          onChange={(e) =>
                            setBlogForm({ ...blogForm, seoTitle: e.target.value })
                          }
                          placeholder="Custom SEO Title (optional)"
                        />
                        <Input
                          value={blogForm.canonicalUrl}
                          onChange={(e) =>
                            setBlogForm({
                              ...blogForm,
                              canonicalUrl: e.target.value,
                            })
                          }
                          placeholder="Canonical URL (optional)"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={blogForm.seoDescription}
                        onChange={(e) =>
                          setBlogForm({
                            ...blogForm,
                            seoDescription: e.target.value,
                          })
                        }
                        placeholder="Custom Meta Description (140–160 chars)"
                        className="w-full rounded-xl border border-[#D8D3C8] bg-white px-3 py-2 text-sm text-[#16181D]"
                      />
                      <div className="flex flex-wrap gap-6">
                        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#16181D]">
                          <input
                            type="checkbox"
                            checked={blogForm.noIndex}
                            onChange={(e) =>
                              setBlogForm({ ...blogForm, noIndex: e.target.checked })
                            }
                            className="h-4 w-4 accent-[#1B6B44]"
                          />
                          No-Index this article
                        </label>
                        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#16181D]">
                          <input
                            type="checkbox"
                            checked={blogForm.noFollow}
                            onChange={(e) =>
                              setBlogForm({ ...blogForm, noFollow: e.target.checked })
                            }
                            className="h-4 w-4 accent-[#1B6B44]"
                          />
                          No-Follow links on this article
                        </label>
                      </div>
                    </div>

                    {/* Bottom Publish / Draft / Schedule Action Bar */}
                    <div className="space-y-3 border-t border-[#E6E2D8] pt-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {(
                            [
                              { id: "draft", label: "Draft" },
                              { id: "scheduled", label: "Schedule" },
                              { id: "published", label: "Publish Now" },
                            ] as const
                          ).map((opt) => {
                            const active = blogForm.status === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  setBlogForm({ ...blogForm, status: opt.id })
                                }
                                className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                                  active
                                    ? "btn-solid bg-[#1B6B44] text-white shadow-xs"
                                    : "border border-[#D8D3C8] bg-white text-[#44403C] hover:bg-[#FAF9F5]"
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>

                        <Button
                          type="button"
                          disabled={savingBlog}
                          onClick={() => void handleSaveBlog()}
                          className="btn-solid bg-[#1B6B44] text-white hover:bg-[#145334]"
                        >
                          {savingBlog ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Save className="h-4 w-4" />
                          )}
                          {blogForm.status === "draft"
                            ? "Save Draft"
                            : blogForm.status === "scheduled"
                            ? "Schedule Article"
                            : editingBlog
                            ? "Update & Publish"
                            : "Publish Article"}
                        </Button>
                      </div>

                      {blogForm.status === "scheduled" && (
                        <div className="flex flex-col gap-2 rounded-xl border border-[#E6E2D8] bg-[#FAF9F5] p-3 sm:flex-row sm:items-center">
                          <Label className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#16181D]">
                            <CalendarClock className="h-3.5 w-3.5 text-[#1B6B44]" />
                            Publish Date &amp; Time:
                          </Label>
                          <Input
                            type="datetime-local"
                            value={blogForm.scheduledAt}
                            onChange={(e) =>
                              setBlogForm({
                                ...blogForm,
                                scheduledAt: e.target.value,
                              })
                            }
                            className="h-9 max-w-xs bg-white text-xs"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </div>

              {/* Right Col: Live On-Page SEO Score Checklist */}
              <div>
                <Card className="sticky top-20 border-[#E6E2D8] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-[#16181D]">
                      Live SEO Score
                    </h4>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                        seoChecks.score >= 75
                          ? "bg-emerald-100 text-emerald-800"
                          : seoChecks.score >= 50
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {seoChecks.score}/100
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E6E2D8]">
                    <div
                      className="h-full bg-[#1B6B44] transition-all duration-300"
                      style={{ width: `${seoChecks.score}%` }}
                    />
                  </div>
                  <ul className="mt-4 space-y-2.5 text-xs">
                    {seoChecks.checks.map((c) => (
                      <li key={c.label} className="flex items-start gap-2">
                        {c.ok ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B6B44]" />
                        ) : (
                          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                        )}
                        <span
                          className={
                            c.ok
                              ? "font-medium text-[#16181D]"
                              : "text-[#57534E]"
                          }
                        >
                          {c.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: DOCUMENTATION / HELP CENTER                                */}
      {/* ================================================================= */}
      {subTab === "docs" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={async () => {
                try {
                  const res = await api.post<{ seeded: number }>(
                    "/cms/manage/docs/seed-starter",
                    {}
                  );
                  toast.success(res.message || "Starter docs loaded!");
                  await loadAll();
                } catch (err) {
                  toast.error(
                    err instanceof Error
                      ? err.message
                      : "Could not load starter docs."
                  );
                }
              }}
            >
              + 3 Starter Docs
            </Button>
          </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="border-[#E6E2D8] bg-white p-6">
            <h3 className="mb-4 text-base font-bold text-[#16181D]">
              {editingDocId ? "Edit Documentation Article" : "New Doc Article"}
            </h3>
            <div className="space-y-3">
              <div>
                <Label>Title</Label>
                <Input
                  value={docTitle}
                  onChange={(e) => {
                    setDocTitle(e.target.value);
                    if (!editingDocId) setDocSlug(slugify(e.target.value));
                  }}
                  placeholder="e.g., How to Enroll & Pay via bKash"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Slug</Label>
                  <Input
                    value={docSlug}
                    onChange={(e) => setDocSlug(slugify(e.target.value))}
                  />
                </div>
                <div>
                  <Label>Category</Label>
                  <div className="flex gap-1.5">
                    <select
                      value={docCategory}
                      onChange={(e) => setDocCategory(e.target.value)}
                      className="h-10 flex-1 rounded-xl border border-[#D8D3C8] bg-white px-2.5 text-sm"
                    >
                      {Array.from(
                        new Set([...docCategories, docCategory].filter(Boolean))
                      ).map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mt-1.5 flex gap-1.5">
                    <Input
                      value={newDocCat}
                      onChange={(e) => setNewDocCat(e.target.value)}
                      placeholder="Add doc category..."
                      className="h-8 text-xs"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={savingCat || !newDocCat.trim()}
                      onClick={() => {
                        const clean = newDocCat.trim();
                        if (!clean || docCategories.includes(clean)) return;
                        setNewDocCat("");
                        setDocCategory(clean);
                        void handleSaveCategories("doc", [
                          ...docCategories,
                          clean,
                        ]);
                      }}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Sort Order</Label>
                  <Input
                    type="number"
                    value={docOrder}
                    onChange={(e) => setDocOrder(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Status</Label>
                  <select
                    value={docStatus}
                    onChange={(e) =>
                      setDocStatus(e.target.value as DocArticleStatus)
                    }
                    className="h-10 w-full rounded-xl border border-[#D8D3C8] bg-white px-3 text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>
              <div>
                <Label>Short Summary</Label>
                <Input
                  value={docSummary}
                  onChange={(e) => setDocSummary(e.target.value)}
                />
              </div>
              <div>
                <Label>Documentation Content</Label>
                <textarea
                  rows={5}
                  value={docBody}
                  onChange={(e) => setDocBody(e.target.value)}
                  className="w-full rounded-xl border border-[#D8D3C8] bg-white px-3 py-2 text-sm"
                />
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={docNoIndex}
                  onChange={(e) => setDocNoIndex(e.target.checked)}
                  className="h-4 w-4 accent-[#1B6B44]"
                />
                No-Index this doc article
              </label>
              <Button
                type="button"
                disabled={savingDoc}
                onClick={() => void handleSaveDoc()}
                className="btn-solid w-full bg-[#1B6B44] text-white hover:bg-[#145334]"
              >
                {savingDoc ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {docStatus === "draft"
                  ? "Save Doc as Draft"
                  : editingDocId
                  ? "Update & Publish Doc"
                  : "Publish Doc"}
              </Button>
            </div>
          </Card>

          <div className="space-y-3">
            {docs.length === 0 ? (
              <Card className="border-[#E6E2D8] bg-white p-8 text-center text-sm text-[#57534E]">
                No documentation articles yet.
              </Card>
            ) : (
              docs.map((d) => (
                <Card
                  key={d._id}
                  className="flex items-center justify-between gap-3 border-[#E6E2D8] bg-white p-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-slate-100 text-slate-700">
                        #{d.order} • {d.category}
                      </Badge>
                      <Badge
                        className={
                          d.status === "published"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }
                      >
                        {d.status}
                      </Badge>
                    </div>
                    <h4 className="mt-1 truncate text-sm font-bold text-[#16181D]">
                      {d.title}
                    </h4>
                    <p className="text-xs text-[#57534E]">/docs/{d.slug}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingDocId(d._id);
                        setDocTitle(d.title);
                        setDocSlug(d.slug);
                        setDocCategory(d.category);
                        setDocOrder(String(d.order));
                        setDocSummary(d.summary);
                        setDocBody(d.sections?.[0]?.body || "");
                        setDocStatus(d.status);
                        setDocNoIndex(Boolean(d.noIndex));
                      }}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void handleDeleteDoc(d._id)}
                      className="text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: CUSTOM PAGES & 301 REDIRECTS                               */}
      {/* ================================================================= */}
      {subTab === "pages" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="border-[#E6E2D8] bg-white p-6">
            <h3 className="mb-4 text-base font-bold text-[#16181D]">
              {editingPageId ? "Edit Page" : "Create Custom / Legal Page"}
            </h3>
            <div className="space-y-3">
              <div>
                <Label>Page Title</Label>
                <Input
                  value={pageTitle}
                  onChange={(e) => {
                    setPageTitle(e.target.value);
                    if (!editingPageId) setPageSlug(slugify(e.target.value));
                  }}
                  placeholder="e.g., Privacy Policy, Terms & Conditions, Refund Policy"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>URL Slug (e.g., /privacy-policy)</Label>
                  <Input
                    value={pageSlug}
                    onChange={(e) => setPageSlug(slugify(e.target.value))}
                    placeholder="privacy-policy"
                  />
                </div>
                <div>
                  <Label>Status</Label>
                  <select
                    value={pageStatus}
                    onChange={(e) =>
                      setPageStatus(e.target.value as "draft" | "published")
                    }
                    className="h-10 w-full rounded-xl border border-[#D8D3C8] bg-white px-3 text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>
              <div>
                <Label>Subtitle (optional)</Label>
                <Input
                  value={pageSubtitle}
                  onChange={(e) => setPageSubtitle(e.target.value)}
                />
              </div>
              <div>
                <Label>Page Content</Label>
                <textarea
                  rows={6}
                  value={pageContent}
                  onChange={(e) => setPageContent(e.target.value)}
                  className="w-full rounded-xl border border-[#D8D3C8] bg-white px-3 py-2 text-sm"
                />
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={pageNoIndex}
                  onChange={(e) => setPageNoIndex(e.target.checked)}
                  className="h-4 w-4 accent-[#1B6B44]"
                />
                No-Index this page
              </label>
              <Button
                type="button"
                disabled={savingPage}
                onClick={() => void handleSavePage()}
                className="btn-solid w-full bg-[#1B6B44] text-white hover:bg-[#145334]"
              >
                {savingPage ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {pageStatus === "draft"
                  ? "Save Page as Draft"
                  : editingPageId
                  ? "Update & Publish Page"
                  : "Publish Page"}
              </Button>
            </div>
          </Card>

          <div className="space-y-6">
            <Card className="border-[#E6E2D8] bg-white p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#16181D]">
                  Your Custom Pages ({pages.length})
                </h3>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    try {
                      const res = await api.post<{ seeded: number }>(
                        "/cms/manage/pages/seed-starter",
                        {}
                      );
                      toast.success(
                        res.message || "Starter legal & info pages loaded!"
                      );
                      await loadAll();
                    } catch (err) {
                      toast.error(
                        err instanceof Error
                          ? err.message
                          : "Could not load starter pages."
                      );
                    }
                  }}
                >
                  + 4 Starter Pages
                </Button>
              </div>
              <div className="space-y-2.5">
                {pages.length === 0 ? (
                  <p className="text-xs text-[#57534E]">
                    No custom pages yet. Live URL format:{" "}
                    {academyPortalUrl || "https://youracademy.shikhaibd.com"}
                    /your-slug
                  </p>
                ) : (
                  pages.map((p) => (
                    <div
                      key={p._id}
                      className="flex items-center justify-between rounded-xl border border-[#E6E2D8] p-3"
                    >
                      <div>
                        <div className="text-sm font-bold text-[#16181D]">
                          {p.title}
                        </div>
                        <div className="text-xs text-[#57534E]">
                          /{p.slug} • {p.status}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {academyPortalUrl && p.status === "published" && (
                          <a
                            href={`${academyPortalUrl}/${p.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-2 py-1 text-xs font-semibold text-[#1B6B44] hover:bg-[#FAF9F5]"
                          >
                            View <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingPageId(p._id);
                            setPageTitle(p.title);
                            setPageSlug(p.slug);
                            setPageSubtitle(p.subtitle || "");
                            setPageContent(p.content);
                            setPageStatus(p.status);
                            setPageNoIndex(Boolean(p.noIndex));
                          }}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={async () => {
                            await api.delete(`/cms/manage/pages/${p._id}`);
                            toast.success("Page deleted.");
                            await loadAll();
                          }}
                          className="text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card className="border-[#E6E2D8] bg-white p-6">
              <h3 className="mb-3 text-base font-bold text-[#16181D]">
                301 SEO URL Redirects
              </h3>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  value={fromPath}
                  onChange={(e) => setFromPath(e.target.value)}
                  placeholder="/old-url"
                />
                <Input
                  value={toPath}
                  onChange={(e) => setToPath(e.target.value)}
                  placeholder="/new-url"
                />
                <Button
                  type="button"
                  disabled={savingRedirect}
                  onClick={() => void handleAddRedirect()}
                  className="bg-[#1B6B44] text-white"
                >
                  Add
                </Button>
              </div>
              <div className="mt-4 space-y-2">
                {redirects.map((r) => (
                  <div
                    key={r._id}
                    className="flex items-center justify-between rounded-lg border border-[#E6E2D8] px-3 py-2 text-xs"
                  >
                    <span className="font-mono">
                      {r.fromPath} → {r.toPath} ({r.statusCode})
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.delete(`/cms/manage/redirects/${r._id}`);
                        toast.success("Redirect removed.");
                        await loadAll();
                      }}
                      className="text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: LEADS & NEWSLETTER INBOX                                   */}
      {/* ================================================================= */}
      {subTab === "leads" && (
        <div className="space-y-3">
          {leads.length === 0 ? (
            <Card className="border-[#E6E2D8] bg-white p-10 text-center text-sm text-[#57534E]">
              <Mail className="mx-auto h-9 w-9 text-[#9CA3AF]" />
              <p className="mt-2">
                No contact inquiries or newsletter subscribers yet.
              </p>
            </Card>
          ) : (
            leads.map((lead) => (
              <Card
                key={lead._id}
                className="space-y-3 border-[#E6E2D8] bg-white p-4"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        className={
                          lead.type === "newsletter"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-purple-100 text-purple-800"
                        }
                      >
                        {lead.type}
                      </Badge>
                      <Badge className="bg-slate-100 text-slate-700">
                        {lead.status}
                      </Badge>
                      <span className="text-xs text-[#57534E]">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-bold text-[#16181D]">
                      {lead.name ? `${lead.name} — ` : ""}
                      {lead.email}
                      {lead.phone ? ` (${lead.phone})` : ""}
                    </div>
                    {lead.subject && (
                      <div className="mt-0.5 text-xs font-semibold text-[#1B6B44]">
                        Subject: {lead.subject}
                      </div>
                    )}
                    {lead.message && (
                      <p className="mt-1 whitespace-pre-line text-xs text-[#57534E]">
                        {lead.message}
                      </p>
                    )}
                    {lead.replyMessage && (
                      <div className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5 text-xs text-emerald-950">
                        <span className="font-bold">Your Reply:</span>{" "}
                        {lead.replyMessage}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setReplyingLeadId(
                          replyingLeadId === lead._id ? null : lead._id
                        );
                        setReplyText("");
                      }}
                    >
                      <Reply className="h-3.5 w-3.5" /> Reply
                    </Button>
                    <select
                      value={lead.status}
                      onChange={(e) =>
                        void handleUpdateLeadStatus(
                          lead._id,
                          e.target.value as TenantLeadStatus
                        )
                      }
                      className="h-8 rounded-lg border border-[#D8D3C8] bg-white px-2 text-xs"
                    >
                      <option value="new">New</option>
                      <option value="read">Read</option>
                      <option value="replied">Replied</option>
                      <option value="archived">Archived</option>
                    </select>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        await api.delete(`/cms/manage/leads/${lead._id}`);
                        toast.success("Lead deleted.");
                        await loadAll();
                      }}
                      className="text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {replyingLeadId === lead._id && (
                  <div className="space-y-2 border-t border-[#E6E2D8] pt-3">
                    <textarea
                      rows={3}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={`Write your email reply to ${lead.email}...`}
                      className="w-full rounded-xl border border-[#D8D3C8] bg-[#FAF9F5] px-3 py-2 text-xs text-[#16181D] focus:border-[#1B6B44] focus:outline-none"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setReplyingLeadId(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        disabled={sendingReply}
                        onClick={() => void handleSendLeadReply(lead._id)}
                        className="bg-[#1B6B44] text-white hover:bg-[#145334]"
                      >
                        {sendingReply ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        Send Reply Email
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
