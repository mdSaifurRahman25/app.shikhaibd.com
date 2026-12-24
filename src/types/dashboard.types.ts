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

export interface InstructorAcademySettings {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  academyName?: string;
  academySlug?: string;
  customDomain?: string;
  isCustomDomainVerified: boolean;
  subscriptionPlan: string;
  subscriptionStatus: string;
  subscriptionExpiresAt?: string;
  academyBrand?: {
    logoUrl?: string;
    bannerUrl?: string;
    tagline?: string;
    bio?: string;
    address?: string;
    whatsapp?: string;
    facebookUrl?: string;
    youtubeUrl?: string;
  };
  customSmtp?: {
    enabled?: boolean;
    host?: string;
    port?: number;
    secure?: boolean;
    user?: string;
    fromEmail?: string;
    fromName?: string;
  };
  paymentConfig?: {
    mode?: "platform" | "custom";
    payoutMethod?: "bkash" | "nagad" | "bank";
    payoutAccountNumber?: string;
    payoutAccountName?: string;
    sslcommerz?: {
      storeId?: string;
      isLive?: boolean;
    };
    eps?: {
      baseUrl?: string;
      username?: string;
      merchantId?: string;
      storeId?: string;
    };
  };
}

export interface InstructorCourseRecord {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  level: "beginner" | "intermediate" | "advanced";
  price: number;
  seatLimit: number;
  isUnlimitedSeats?: boolean;
  enrolledCount: number;
  thumbnail: string;
  isPublished: boolean;
  modules?: RichCourseModule[];
  createdAt: string;
}

export interface InstructorEnrollmentRecord {
  _id: string;
  amount: number;
  status: "Pending" | "Paid" | "Approved" | "Completed" | "Cancelled";
  paymentTransactionId?: string;
  createdAt: string;
  studentId?: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
  };
  courseId?: {
    _id: string;
    title: string;
    slug: string;
    price: number;
  };
}

export interface InstructorDashboardData {
  stats: {
    totalCourses: number;
    publishedCourses: number;
    totalStudents: number;
    pendingApprovals: number;
    totalEarningsBDT: number;
  };
  academy: InstructorAcademySettings | null;
  courses: InstructorCourseRecord[];
  enrollments: InstructorEnrollmentRecord[];
}

export interface RevenueChartPoint {
  month: string;
  revenue: number;
  transactions: number;
}

export interface AdminUserRecord {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: "student" | "instructor" | "moderator" | "support" | "admin";
  isBlocked: boolean;
  academyName?: string;
  academySlug?: string;
  customDomain?: string;
  isCustomDomainVerified?: boolean;
  subscriptionPlan?: string;
  subscriptionStatus?: string;
  createdAt: string;
}

export interface AdminDashboardData {
  stats: {
    totalUsers: number;
    totalInstructors: number;
    totalCourses: number;
    totalEnrollments: number;
    totalRevenueBDT: number;
    openSupportTickets: number;
  };
  revenueChart: RevenueChartPoint[];
  recentEnrollments: InstructorEnrollmentRecord[];
  recentPayments: (PaymentReceipt & {
    userId?: { _id: string; name: string; email: string };
  })[];
}
