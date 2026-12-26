import type { CourseInstructorSummary, CourseItem } from "./course.types";

export type TenantTemplateId =
  | "editorial-emerald"
  | "indigo-horizon"
  | "creator-pulse"
  | "classic-institution"
  | "coaching-hub";

export type BlogPostStatus = "draft" | "scheduled" | "published";
export type DocArticleStatus = "draft" | "published";
export type TenantPageStatus = "draft" | "published";
export type TenantLeadType = "contact" | "newsletter";
export type TenantLeadStatus = "new" | "read" | "replied" | "archived";

export interface NavLinkItem {
  label: string;
  href: string;
  isExternal?: boolean;
}

export interface HomepageSectionsConfig {
  showHero: boolean;
  showStats: boolean;
  showCourses: boolean;
  showFeatures: boolean;
  showTestimonials: boolean;
  showBlog: boolean;
  showFaq: boolean;
  showCta: boolean;
}

export interface HomepageHeroConfig {
  badge?: string;
  headline?: string;
  subheadline?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  heroImageUrl?: string;
}

export type HomepageBlockType =
  | "hero"
  | "stats"
  | "courses"
  | "media_split"
  | "features"
  | "testimonials"
  | "notice_board"
  | "pricing"
  | "blog"
  | "faq"
  | "cta"
  | "rich_text";

export interface HomepageBlockItem {
  id: string;
  type: HomepageBlockType;
  visible: boolean;
  variant?: string;
  title?: string;
  subtitle?: string;
  badge?: string;
  body?: string;
  imageUrl?: string;
  videoUrl?: string;
  ctaLabel?: string;
  ctaHref?: string;
  items?: Array<Record<string, string>>;
}

export interface HomepageSidebarConfig {
  enabled: boolean;
  position: "left" | "right";
  showNoticeBoard: boolean;
  showRecentPosts: boolean;
  showQuickContact: boolean;
  notices: Array<{ title: string; date: string; href?: string }>;
}

export interface TenantSiteSetting {
  _id?: string;
  ownerId?: string;
  templateId: TenantTemplateId;
  themeOverrides?: {
    primaryColor?: string;
    accentColor?: string;
  };
  siteName: string;
  siteTagline: string;
  logoUrl: string;
  faviconUrl: string;
  hero: HomepageHeroConfig;
  sections: HomepageSectionsConfig;
  homepageBlocks?: HomepageBlockItem[];
  sidebarConfig?: HomepageSidebarConfig;
  headerNavLinks: NavLinkItem[];
  footerDescription: string;
  footerCopyright: string;
  footerQuickLinks: NavLinkItem[];
  footerResourceLinks: NavLinkItem[];
  defaultTitle: string;
  titleTemplate: string;
  defaultDescription: string;
  defaultKeywords: string[];
  defaultOgImageUrl: string;
  allowIndexing: boolean;
  allowFollow: boolean;
  indexNowKey?: string;
  gtmId?: string;
  facebookPixelId?: string;
  supportEmail?: string;
  whatsappNumber?: string;
  phoneNumber?: string;
  address?: string;
  blogCategories?: string[];
  docCategories?: string[];
  smtpConfig?: {
    enabled: boolean;
    host?: string;
    port?: number;
    secure?: boolean;
    user?: string;
    pass?: string;
    hasPassword?: boolean;
    fromName?: string;
    fromEmail?: string;
  };
  socialLinks?: {
    youtube?: string;
    facebook?: string;
    linkedin?: string;
    instagram?: string;
    twitter?: string;
    telegram?: string;
  };
}

export interface BlogSectionBlock {
  id: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  callout?: {
    tone: "tip" | "warning" | "info";
    title: string;
    body: string;
  };
  table?: {
    headers: string[];
    rows: string[][];
  };
  stats?: Array<{
    label: string;
    value: string;
    hint?: string;
  }>;
  checklist?: string[];
}

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface TenantBlogPost {
  _id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  authorName: string;
  authorRole?: string;
  authorAvatar?: string;
  status: BlogPostStatus;
  publishedAt: string;
  scheduledAt?: string | null;
  readingTimeMinutes: number;
  targetKeyword?: string;
  keywords?: string[];
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
  noFollow?: boolean;
  featuredImage?: {
    url?: string;
    alt?: string;
    caption?: string;
  };
  keyTakeaways?: string[];
  sections?: BlogSectionBlock[];
  faqs?: BlogFaqItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface DocSectionBlock {
  id: string;
  heading: string;
  body: string;
  bullets?: string[];
  tip?: string;
}

export interface TenantDocArticle {
  _id: string;
  slug: string;
  category: string;
  order: number;
  title: string;
  summary: string;
  status: DocArticleStatus;
  readingTimeMinutes: number;
  seoTitle?: string;
  seoDescription?: string;
  noIndex?: boolean;
  noFollow?: boolean;
  sections?: DocSectionBlock[];
  updatedAt?: string;
}

export interface TenantPageItem {
  _id: string;
  slug: string;
  title: string;
  subtitle?: string;
  content: string;
  status: TenantPageStatus;
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
  noFollow?: boolean;
  updatedAt?: string;
}

export interface TenantRedirectItem {
  _id: string;
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302;
  isActive: boolean;
  createdAt?: string;
}

export interface TenantLeadItem {
  _id: string;
  type: TenantLeadType;
  name?: string;
  email: string;
  phone?: string;
  subject?: string;
  message?: string;
  sourcePath?: string;
  status: TenantLeadStatus;
  replyMessage?: string;
  repliedAt?: string | null;
  createdAt: string;
}

export interface PublicStorefrontBundle {
  academy: CourseInstructorSummary & {
    customDomain?: string;
    subscriptionPlan?: string;
    email?: string;
  };
  settings: TenantSiteSetting;
  courses: CourseItem[];
  recentBlogs: TenantBlogPost[];
  docs: TenantDocArticle[];
  redirects?: Array<{ fromPath: string; toPath: string; statusCode: number }>;
}
