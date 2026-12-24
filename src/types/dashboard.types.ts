import type { EnrollmentItem } from "./enrollment.types";
import type { PaymentReceipt } from "./payment.types";

export interface StudentDashboardStats {
  totalEnrolled: number;
  activeCourses: number;
  completedCount: number;
  pendingEnrollments: number;
  totalSpentBDT: number;
  openTickets: number;
  averageProgressPercent?: number;
  certificatesCount?: number;
}

export interface StudentCertificateItem {
  enrollmentId: string;
  certificateCode: string;
  courseTitle: string;
  courseSlug: string;
  academyName: string;
  issuedAt: string;
}

export interface AnnouncementItem {
  _id: string;
  title: string;
  message: string;
  priority: "normal" | "important";
  authorName: string;
  authorRole: string;
  courseId?: {
    _id: string;
    title: string;
    slug: string;
  } | null;
  createdAt: string;
}

export type StudentEnrollmentItem = EnrollmentItem & {
  totalLessonsCount?: number;
  completedLessonsCount?: number;
  progressPercent?: number;
};

export interface StudentDashboardData {
  stats: StudentDashboardStats;
  enrollments: StudentEnrollmentItem[];
  payments: PaymentReceipt[];
  certificates?: StudentCertificateItem[];
  announcements?: AnnouncementItem[];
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

export interface SupportMessageItem {
  _id?: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  message: string;
  images?: string[];
  createdAt: string;
}

export interface SupportTicketItem {
  _id: string;
  subject: string;
  category: "billing" | "technical" | "custom_domain" | "general";
  message: string;
  images?: string[];
  messages?: SupportMessageItem[];
  status: "Open" | "In Progress" | "Resolved";
  adminReply?: string;
  repliedAt?: string;
  createdAt: string;
  updatedAt?: string;
  userId?: {
    _id: string;
    name: string;
    email: string;
    role: string;
    academyName?: string;
    academySlug?: string;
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
  instructorId?: {
    _id: string;
    name?: string;
    academyName?: string;
    academySlug?: string;
  };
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
  financials?: {
    range: AdminDateRange;
    rangeEarningsBDT: number;
    epsEarningsBDT: number;
    sslEarningsBDT: number;
    rangeSalesCount: number;
    totalDisbursedBDT: number;
    pendingPayoutDueBDT: number;
  };
  academy: InstructorAcademySettings | null;
  courses: InstructorCourseRecord[];
  enrollments: InstructorEnrollmentRecord[];
  recentPayments?: (PaymentReceipt & {
    gatewayOwner?: "platform" | "tenant";
    netPayableBDT?: number;
    userId?: { _id: string; name: string; email: string };
  })[];
}

export interface RevenueChartPoint {
  month: string;
  revenue: number;
  transactions: number;
}

export type AdminDateRange =
  | "today"
  | "yesterday"
  | "7d"
  | "14d"
  | "28d"
  | "month"
  | "all";

export interface AdminUserRecord {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: "student" | "instructor" | "moderator" | "support" | "admin";
  tenantScope?: string;
  tenantInstructorId?:
    | string
    | {
        _id: string;
        academyName?: string;
        academySlug?: string;
      };
  isBlocked: boolean;
  academyName?: string;
  academySlug?: string;
  customDomain?: string;
  isCustomDomainVerified?: boolean;
  subscriptionPlan?: string;
  subscriptionStatus?: string;
  createdAt: string;
}

export interface AdminBusinessRecord {
  _id: string;
  name: string;
  email: string;
  academyName: string;
  academySlug?: string;
  customDomain?: string;
  isCustomDomainVerified: boolean;
  gatewayMode: "platform" | "custom";
  subscriptionPlan: string;
  subscriptionStatus: string;
  coursesCount: number;
  studentsCount: number;
  isBlocked: boolean;
  createdAt: string;
}

export interface AdminGatewayMetric {
  collectedBDT: number;
  profitBDT: number;
  transactions: number;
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
  platformTeam: {
    superAdmins: number;
    moderators: number;
    supportStaff: number;
    openSupportTickets: number;
  };
  ecosystem: {
    totalBusinesses: number;
    academyTeamStaff: number;
    totalStudents: number;
    totalCourses: number;
    totalEnrollments: number;
  };
  financials: {
    range: AdminDateRange;
    managedGrossCollectedBDT: number;
    managedTransactions: number;
    managedOwnerPayableBDT: number;
    managedPlatformProfitBDT: number;
    eps: AdminGatewayMetric;
    sslcommerz: AdminGatewayMetric;
    saasSubscriptionRevenueBDT: number;
    saasSubscriptionCount: number;
    pendingPayoutDueAllTimeBDT: number;
  };
  businesses: AdminBusinessRecord[];
  revenueChart: RevenueChartPoint[];
  recentEnrollments: InstructorEnrollmentRecord[];
  recentPayments: (PaymentReceipt & {
    gatewayOwner?: "platform" | "tenant";
    userId?: { _id: string; name: string; email: string };
    instructorId?: { _id: string; name: string; academyName?: string; academySlug?: string };
  })[];
}

export interface AdminBusinessAnalyticsData {
  range: AdminDateRange;
  profile: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    academyName: string;
    academySlug?: string;
    customDomain?: string;
    isCustomDomainVerified: boolean;
    livePortalUrl: string | null;
    logoUrl?: string;
    gatewayMode: "platform" | "custom";
    payoutMethod?: "bkash" | "nagad" | "bank";
    customSmtpEnabled: boolean;
    subscriptionPlan: string;
    subscriptionStatus: string;
    subscriptionExpiresAt?: string;
    isBlocked: boolean;
    createdAt: string;
  };
  teamAndAudience: {
    teachersCount: number;
    moderatorsCount: number;
    supportStaffCount: number;
    totalStudents: number;
    publishedCourses: number;
    draftCourses: number;
    totalEnrollments: number;
  };
  financials: {
    businessGrossSalesBDT: number;
    businessNetEarningsBDT: number;
    managedGrossBDT: number;
    ownGatewayGrossBDT: number;
    epsSalesBDT: number;
    epsProfitBDT: number;
    sslSalesBDT: number;
    sslProfitBDT: number;
    platformGatewayProfitBDT: number;
    platformSubscriptionIncomeBDT: number;
    subscriptionPaymentsCount: number;
    totalPlatformIncomeFromBusinessBDT: number;
    allTimeManagedPayableBDT: number;
    totalDisbursedBDT: number;
    pendingPayoutDueBDT: number;
  };
  health: {
    verifiedSalesCount: number;
    pendingOrFailedCheckouts: number;
    checkoutConversionRate: number;
    averageOrderValueBDT: number;
    courseCompletionRate: number;
    openPlatformTickets: number;
    openStudentTickets: number;
  };
  topCourses: {
    _id: string;
    title: string;
    slug: string;
    category: string;
    price: number;
    isPublished: boolean;
    enrolledCount: number;
    salesCount: number;
    revenueBDT: number;
  }[];
}
