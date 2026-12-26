import type { PaginationMeta } from "./common.types";

export type CourseLevel = "beginner" | "intermediate" | "advanced";

export interface CourseInstructorSummary {
  _id: string;
  name: string;
  avatar?: string;
  academyName?: string;
  academySlug?: string;
  academyBrand?: {
    logoUrl?: string;
    bannerUrl?: string;
    tagline?: string;
    bio?: string;
  };
}

export interface CourseLessonPreview {
  title: string;
  durationMinutes: number;
  isFreePreview: boolean;
  videoUrl?: string;
  textContent?: string;
  attachments?: {
    title: string;
    fileUrl: string;
    fileType?: string;
  }[];
}

export interface CourseModulePreview {
  title: string;
  order: number;
  lessons: CourseLessonPreview[];
}

export interface CourseItem {
  _id: string;
  title: string;
  slug: string;
  description: string;
  targetAudience?: string[];
  category: string;
  level: CourseLevel;
  price: number;
  currency: "BDT";
  seatLimit: number;
  isUnlimitedSeats?: boolean;
  enrolledCount: number;
  instructorId: CourseInstructorSummary | string;
  academySlug?: string;
  thumbnail: string;
  isPublished: boolean;
  createdAt: string;
}

export interface CourseDetails extends CourseItem {
  remainingSeats: number;
  modules: CourseModulePreview[];
}

export interface CoursesMeta extends PaginationMeta {
  categories: string[];
  academyName?: string;
}
