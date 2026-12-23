import type { EnrollmentItem } from "./enrollment.types";
import type { PaymentReceipt } from "./payment.types";

export interface StudentDashboardStats {
  totalEnrolled: number;
  activeCourses: number;
  completedCount: number;
  pendingEnrollments: number;
  totalSpentBDT: number;
  openTickets: number;
}

export interface StudentDashboardData {
  stats: StudentDashboardStats;
  enrollments: EnrollmentItem[];
  payments: PaymentReceipt[];
}

export interface LessonAttachment {
  title: string;
  fileUrl: string;
  fileType?: string;
}

export interface RichLesson {
  _id: string;
  title: string;
  videoUrl?: string;
  textContent?: string;
  attachments: LessonAttachment[];
  durationMinutes: number;
  isFreePreview: boolean;
}

export interface RichCourseModule {
  _id: string;
  title: string;
  order: number;
  lessons: RichLesson[];
}

export interface LearningCourseData {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  level: string;
  thumbnail: string;
  instructorId?: {
    _id: string;
    name: string;
    academyName?: string;
    academySlug?: string;
  };
  modules: RichCourseModule[];
}

export interface LessonCommentItem {
  _id: string;
  courseId: string;
  lessonId: string;
  content: string;
  createdAt: string;
  userId?: {
    _id: string;
    name: string;
    role: string;
    avatar?: string;
  };
}

export interface SupportTicketItem {
  _id: string;
  subject: string;
  category: "billing" | "technical" | "custom_domain" | "general";
  message: string;
  status: "Open" | "In Progress" | "Resolved";
  adminReply?: string;
  repliedAt?: string;
  createdAt: string;
  userId?: {
    _id: string;
    name: string;
    email: string;
    role: string;
    academyName?: string;
  };
}
