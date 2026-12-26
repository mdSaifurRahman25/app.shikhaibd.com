"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Award,
  Bell,
  BookOpen,
  ClipboardCheck,
  CreditCard,
  Download,
  ExternalLink,
  ImagePlus,
  LayoutDashboard,
  LifeBuoy,
  Loader2,
  Megaphone,
  PlayCircle,
  Receipt,
  Send,
  TrendingUp,
  User as UserIcon,
  X,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import WorkspaceShell, {
  type WorkspaceNavItem,
} from "@/components/layout/WorkspaceShell";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import SupportTicketListView from "@/components/dashboard/SupportTicketListView";
import StudentAcademicProfileCard from "@/components/dashboard/StudentAcademicProfileCard";
import StudentAiTutorWidget from "@/components/dashboard/StudentAiTutorWidget";
import StudentExamsPanel from "@/components/dashboard/StudentExamsPanel";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DashboardContentSkeleton, TableSkeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import { api, API_BASE_URL } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useTenantBrand } from "@/hooks/useTenantBrand";
import type {
  StudentDashboardData,
  SupportTicketItem,
} from "@/types/dashboard.types";
import type { EnrollmentStatus } from "@/types/enrollment.types";

type StudentSection =
  | "overview"
  | "courses"
  | "exams"
  | "certificates"
  | "notices"
  | "payments"
  | "support"
  | "profile";

const VALID_SECTIONS = new Set<StudentSection>([
  "overview",
  "courses",
  "exams",
  "certificates",
  "notices",
  "payments",
  "support",
  "profile",
]);

const statusBadgeVariant = (status: EnrollmentStatus) => {
  switch (status) {
    case "Approved":
    case "Completed":
      return "success" as const;
    case "Paid":
      return "cyan" as const;
    case "Pending":
      return "warning" as const;
    default:
      return "destructive" as const;
  }
};

function StudentDashboardContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { isTenant, brand, displayName } = useTenantBrand();

  const rawSection = (searchParams.get("section") || "overview") as StudentSection;
  const activeSection: StudentSection = VALID_SECTIONS.has(rawSection)
    ? rawSection
    : "overview";

  const setSection = useCallback(
    (next: StudentSection) => {
      const params = new URLSearchParams(searchParams.toString());
      if (next === "overview") {
        params.delete("section");
      } else {
        params.set("section", next);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [courseFilter, setCourseFilter] = useState<
    "all" | "in_progress" | "completed" | "pending"
  >("all");
  const [downloadingCertId, setDownloadingCertId] = useState<string | null>(null);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<string | null>(
    null
  );

  // Support Desk state (inside Student Portal — zero page reload)
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketCategory, setTicketCategory] =
    useState<SupportTicketItem["category"]>("general");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketImages, setTicketImages] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [submittingTicket, setSubmittingTicket] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<StudentDashboardData>("/dashboard/student");
      setData(res.data ?? null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load student portal."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTickets = useCallback(async () => {
    setTicketsLoading(true);
    try {
      const res = await api.get<SupportTicketItem[]>("/support/my");
      setTickets(res.data ?? []);
    } catch {
      // ignore silently
    } finally {
      setTicketsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (activeSection === "support") {
      void loadTickets();
    }
  }, [activeSection, loadTickets]);

  const handleCancelPending = async (enrollmentId: string) => {
    setCancellingId(enrollmentId);
    try {
      await api.patch(`/enrollments/${enrollmentId}/cancel`);
      toast.success("Pending enrollment cancelled.");
      await loadDashboard();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not cancel enrollment."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const handleDownloadCertificate = async (
    enrollmentId: string,
    code: string
  ) => {
    setDownloadingCertId(enrollmentId);
    try {
      const res = await fetch(
        `${API_BASE_URL}/enrollments/${enrollmentId}/certificate`,
        { credentials: "include" }
      );
      if (!res.ok) {
        const errJson = (await res.json().catch(() => null)) as {
          message?: string;
        } | null;
        throw new Error(
          errJson?.message || "Could not download certificate PDF."
        );
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Certificate-${code}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Certificate PDF downloaded!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Certificate download failed."
      );
    } finally {
      setDownloadingCertId(null);
    }
  };

  const handleDownloadInvoice = async (tranId: string) => {
    setDownloadingInvoiceId(tranId);
    try {
      const res = await fetch(
        `${API_BASE_URL}/payments/${encodeURIComponent(tranId)}/invoice.pdf`,
        { credentials: "include" }
      );
      if (!res.ok) {
        throw new Error("Could not download invoice PDF.");
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Invoice-${tranId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Invoice PDF downloaded!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Invoice download failed."
      );
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

  const handleUploadTicketImages = async (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const remaining = Math.max(0, 6 - ticketImages.length);
    if (remaining === 0) {
      toast.error("You can attach up to 6 images per ticket.");
      return;
    }
    setUploadingImages(true);
    try {
      const uploaded: string[] = [];
      for (const file of files.slice(0, remaining)) {
        const res = await api.uploadImage(file);
        if (res.url) uploaded.push(res.url);
      }
      if (uploaded.length > 0) {
        setTicketImages((prev) => [...prev, ...uploaded]);
        toast.success(`${uploaded.length} image(s) attached.`);
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not upload image."
      );
    } finally {
      setUploadingImages(false);
      e.target.value = "";
    }
  };

  const handleSubmitTicket = async (e: FormEvent) => {
    e.preventDefault();
    setSubmittingTicket(true);
    try {
      await api.post("/support", {
        subject: ticketSubject.trim(),
        category: ticketCategory,
        message: ticketMessage.trim(),
        images: ticketImages,
      });
      setTicketSubject("");
      setTicketMessage("");
      setTicketImages([]);
      toast.success(
        `Ticket submitted! ${isTenant ? displayName : "Support"} will reply shortly.`
      );
      await loadTickets();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit support ticket."
      );
    } finally {
      setSubmittingTicket(false);
    }
  };

  const filteredEnrollments = useMemo(() => {
    const list = data?.enrollments ?? [];
    if (courseFilter === "in_progress") {
      return list.filter((e) => e.status === "Approved" || e.status === "Paid");
    }
    if (courseFilter === "completed") {
      return list.filter((e) => e.status === "Completed");
    }
    if (courseFilter === "pending") {
      return list.filter((e) => e.status === "Pending");
    }
    return list;
  }, [data?.enrollments, courseFilter]);

  const resumeCourse = useMemo(() => {
    const list = data?.enrollments ?? [];
    return (
      list.find((e) => e.status === "Approved" || e.status === "Paid") ||
      list.find((e) => e.status === "Completed") ||
      null
    );
  }, [data?.enrollments]);

  const announcements = data?.announcements ?? [];
  const certificates = data?.certificates ?? [];

  const navItems: WorkspaceNavItem[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="h-4 w-4" />,
      sectionLabel: "Learn",
    },
    {
      id: "courses",
      label: "My Courses",
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      id: "exams",
      label: "Exams & Quizzes",
      icon: <ClipboardCheck className="h-4 w-4" />,
    },
    {
      id: "certificates",
      label: "Certificates",
      icon: <Award className="h-4 w-4" />,
    },
    {
      id: "notices",
      label: "Notices",
      icon: <Megaphone className="h-4 w-4" />,
    },
    {
      id: "payments",
      label: "Payments & Receipts",
      icon: <CreditCard className="h-4 w-4" />,
      sectionLabel: "Account & Billing",
    },
    {
      id: "support",
      label: "Academy Support",
      icon: <LifeBuoy className="h-4 w-4" />,
    },
    {
      id: "profile",
      label: "Profile & Academic",
      icon: <UserIcon className="h-4 w-4" />,
    },
  ];

  return (
    <WorkspaceShell
      brandTitle={isTenant ? displayName : "Student Portal"}
      brandSubtitle="Student Learning Workspace"
      brandLogoUrl={brand?.logoUrl}
      isWhiteLabel={isTenant}
      navItems={navItems}
      activeId={activeSection}
      onSelect={(id) => setSection(id as StudentSection)}
      onOpenProfile={() => setSection("profile")}
      headerActions={
        <a
          href="/courses"
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "gap-1.5"
          )}
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>{isTenant ? "Visit Academy" : "Browse Courses"}</span>
        </a>
      }
    >
      <div className="space-y-6">
        {loading && !data && <DashboardContentSkeleton />}

        {!loading && error && (
          <Card className="border-rose-500/30 bg-rose-50 p-6 text-center">
            <AlertCircle className="mx-auto h-7 w-7 text-rose-600" />
            <p className="mt-2 text-sm text-rose-700">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadDashboard()}
              className="mt-4"
            >
              Retry
            </Button>
          </Card>
        )}

        {/* ==================== OVERVIEW ==================== */}
        {!loading && !error && data && activeSection === "overview" && (
          <div className="editorial-reveal space-y-6">
            <div>
              <Badge variant="default" className="mb-2">
                Student Dashboard
              </Badge>
              <h1 className="font-serif text-2xl font-bold tracking-tight text-[#16181D] sm:text-3xl">
                Welcome back, {user?.name || "Learner"}
              </h1>
              <p className="mt-1 text-sm text-[#57534E]">
                Track your enrolled courses, lesson progress, certificates, and
                academy announcements in one workspace.
              </p>
            </div>

            {/* 4 KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card
                className="kpi-card cursor-pointer p-5"
                onClick={() => setSection("courses")}
              >
                <div className="flex items-center justify-between text-xs font-medium text-[#57534E]">
                  <span>Enrolled Courses</span>
                  <span className="kpi-icon-tile flex h-8 w-8 items-center justify-center rounded-xl bg-[#E7F3EC] text-[#166534]">
                    <BookOpen className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2 font-serif text-[26px] font-bold text-[#16181D]">
                  {data.stats.totalEnrolled}
                </p>
                <p className="mt-1 text-xs text-[#78716C]">
                  {data.stats.activeCourses} unlocked for learning
                </p>
              </Card>

              <Card
                className="kpi-card cursor-pointer p-5"
                onClick={() => setSection("courses")}
              >
                <div className="flex items-center justify-between text-xs font-medium text-[#57534E]">
                  <span>Average Progress</span>
                  <span className="kpi-icon-tile flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                    <TrendingUp className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2 font-serif text-[26px] font-bold text-[#16181D]">
                  {data.stats.averageProgressPercent ?? 0}%
                </p>
                <p className="mt-1 text-xs text-[#78716C]">
                  {data.stats.completedCount} course(s) completed
                </p>
              </Card>

              <Card
                className="kpi-card cursor-pointer p-5"
                onClick={() => setSection("certificates")}
              >
                <div className="flex items-center justify-between text-xs font-medium text-[#57534E]">
                  <span>Certificates Earned</span>
                  <span className="kpi-icon-tile flex h-8 w-8 items-center justify-center rounded-xl bg-[#FDF2E9] text-[#B8581E]">
                    <Award className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2 font-serif text-[26px] font-bold text-[#16181D]">
                  {data.stats.certificatesCount ?? certificates.length}
                </p>
                <p className="mt-1 text-xs text-[#78716C]">
                  Download verified PDFs
                </p>
              </Card>

              <Card
                className="kpi-card cursor-pointer p-5"
                onClick={() => setSection("payments")}
              >
                <div className="flex items-center justify-between text-xs font-medium text-[#57534E]">
                  <span>Total Paid (BDT)</span>
                  <span className="kpi-icon-tile flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <CreditCard className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2 font-serif text-[26px] font-bold text-[#16181D]">
                  ৳{data.stats.totalSpentBDT.toLocaleString("en-BD")}
                </p>
                <p className="mt-1 text-xs text-[#78716C]">
                  {data.stats.openTickets} open support ticket(s)
                </p>
              </Card>
            </div>

            {/* Continue Learning Deep Forest Hero Banner */}
            {resumeCourse &&
              typeof resumeCourse.courseId === "object" &&
              resumeCourse.courseId && (
                <Card className="dark-banner flex flex-col justify-between gap-4 border-[#1F3D2E] bg-gradient-to-r from-[#122019] via-[#15281F] to-[#193326] p-6 text-white sm:flex-row sm:items-center">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#86EFAC]">
                      Continue Learning
                    </p>
                    <h2 className="font-serif text-xl font-bold text-white">
                      {resumeCourse.courseId.title}
                    </h2>
                    <p className="text-xs text-zinc-300">
                      Progress:{" "}
                      <strong className="text-white">
                        {resumeCourse.progressPercent ?? 0}%
                      </strong>{" "}
                      ({resumeCourse.completedLessonsCount ?? 0} of{" "}
                      {resumeCourse.totalLessonsCount ?? 0} lessons completed)
                    </p>
                  </div>
                  <Link
                    href={`/learn/${resumeCourse.courseId.slug}`}
                    className={cn(
                      buttonVariants({ variant: "default", size: "sm" }),
                      "shrink-0 bg-[#22C55E] font-semibold text-[#0A140F] hover:bg-[#16A34A] hover:text-white"
                    )}
                  >
                    <PlayCircle className="h-4 w-4" />
                    Resume Course
                  </Link>
                </Card>
              )}

            {/* Latest Notices Preview */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-[#16181D]">
                  Recent Academy Notices
                </h2>
                <button
                  type="button"
                  onClick={() => setSection("notices")}
                  className="cursor-pointer text-xs font-semibold text-[#1B6B44] hover:underline"
                >
                  View All Notices →
                </button>
              </div>

              {announcements.length === 0 ? (
                <Card className="p-6 text-center text-sm text-[#57534E]">
                  No academy announcements yet. Important batch schedules &amp;
                  updates will appear here.
                </Card>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {announcements.slice(0, 4).map((ann) => (
                    <Card key={ann._id} className="p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        {ann.priority === "important" && (
                          <Badge variant="warning">Important</Badge>
                        )}
                        <Badge variant={ann.courseId ? "cyan" : "default"}>
                          {ann.courseId ? ann.courseId.title : "All Students"}
                        </Badge>
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-[#16181D]">
                        {ann.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#57534E]">
                        {ann.message}
                      </p>
                      <p className="mt-2 text-[11px] text-[#78716C]">
                        {ann.authorName} •{" "}
                        {new Date(ann.createdAt).toLocaleDateString("en-GB")}
                      </p>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== MY COURSES ==================== */}
        {!loading && !error && data && activeSection === "courses" && (
          <div className="editorial-reveal space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="font-serif text-2xl font-bold text-[#16181D]">
                  My Enrolled Courses ({filteredEnrollments.length})
                </h1>
                <p className="mt-1 text-sm text-[#57534E]">
                  Resume your lessons, track completion progress, or finish
                  pending checkouts.
                </p>
              </div>

              <select
                aria-label="Filter enrolled courses"
                value={courseFilter}
                onChange={(e) =>
                  setCourseFilter(
                    e.target.value as
                      | "all"
                      | "in_progress"
                      | "completed"
                      | "pending"
                  )
                }
                className="h-9 cursor-pointer rounded-xl border border-[#DDD8CE] bg-white px-3 text-xs font-semibold text-[#16181D] outline-none focus:border-[#1B6B44]"
              >
                <option value="all">All Enrollments</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending Payment</option>
              </select>
            </div>

            {filteredEnrollments.length === 0 ? (
              <Card className="p-10 text-center">
                <BookOpen className="mx-auto h-9 w-9 text-[#A8A29E]" />
                <p className="mt-3 text-sm text-[#57534E]">
                  No courses found in this filter.
                </p>
                <a
                  href="/courses"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "default", size: "sm" }),
                    "mt-4"
                  )}
                >
                  Explore Academy Courses
                </a>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredEnrollments.map((enr) => {
                  const course =
                    typeof enr.courseId === "object" ? enr.courseId : null;
                  const canLearn =
                    enr.status === "Approved" || enr.status === "Completed";
                  const pct = enr.progressPercent ?? 0;

                  return (
                    <Card
                      key={enr._id}
                      className="flex flex-col justify-between p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant={statusBadgeVariant(enr.status)}>
                            {enr.status}
                          </Badge>
                          <span className="text-xs text-[#78716C]">
                            {new Date(enr.createdAt).toLocaleDateString("en-GB")}
                          </span>
                        </div>
                        <h3 className="mt-3 font-serif text-lg font-bold text-[#16181D]">
                          {course?.title || "Course"}
                        </h3>
                        <p className="mt-1 text-xs text-[#57534E]">
                          Fee: ৳{enr.amount.toLocaleString("en-BD")}
                        </p>

                        {/* Clean Lesson Progress Bar */}
                        {canLearn && (
                          <div className="mt-4 space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-[#57534E]">
                                Course Progress
                              </span>
                              <span className="font-bold text-[#166534]">
                                {pct}% ({enr.completedLessonsCount ?? 0}/
                                {enr.totalLessonsCount ?? 0} lessons)
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFECE6]">
                              <div
                                className="h-full rounded-full bg-[#1B6B44] transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#EFECE6] pt-4">
                        {canLearn && course?.slug && (
                          <Link
                            href={`/learn/${course.slug}`}
                            className={buttonVariants({
                              variant: "default",
                              size: "sm",
                            })}
                          >
                            <PlayCircle className="h-4 w-4" />
                            {enr.status === "Completed"
                              ? "Review Course"
                              : "Continue Learning"}
                          </Link>
                        )}
                        {enr.status === "Completed" && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setSection("certificates")}
                          >
                            <Award className="h-3.5 w-3.5 text-[#B8581E]" />
                            Certificate
                          </Button>
                        )}
                        {enr.status === "Pending" && course?._id && (
                          <>
                            <Link
                              href={`/checkout/${course._id}`}
                              className={buttonVariants({
                                variant: "default",
                                size: "sm",
                              })}
                            >
                              Complete Payment
                            </Link>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={cancellingId === enr._id}
                              onClick={() => void handleCancelPending(enr._id)}
                              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                            >
                              <XCircle className="h-4 w-4" />
                              Cancel
                            </Button>
                          </>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== EXAMS & QUIZZES ==================== */}
        {!loading && !error && data && activeSection === "exams" && (
          <StudentExamsPanel />
        )}

        {/* ==================== CERTIFICATES ==================== */}
        {!loading && !error && data && activeSection === "certificates" && (
          <div className="editorial-reveal space-y-5">
            <div>
              <h1 className="font-serif text-2xl font-bold text-[#16181D]">
                My Certificates ({certificates.length})
              </h1>
              <p className="mt-1 text-sm text-[#57534E]">
                Official verified completion certificates issued by{" "}
                {isTenant ? displayName : "your academy"}.
              </p>
            </div>

            {certificates.length === 0 ? (
              <Card className="p-10 text-center">
                <Award className="mx-auto h-10 w-10 text-[#A8A29E]" />
                <h3 className="mt-3 font-serif text-lg font-bold text-[#16181D]">
                  No Certificates Yet
                </h3>
                <p className="mx-auto mt-1 max-w-md text-xs text-[#57534E]">
                  Complete a course to unlock your official downloadable PDF
                  certificate with a unique verification code.
                </p>
                <Button
                  size="sm"
                  className="mt-4"
                  onClick={() => setSection("courses")}
                >
                  Go to My Courses
                </Button>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {certificates.map((cert) => (
                  <Card
                    key={cert.enrollmentId}
                    className="flex flex-col justify-between border-[#C8E2D2] bg-white p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <Badge variant="success">Verified Certificate</Badge>
                        <span className="font-mono text-xs font-semibold text-[#166534]">
                          {cert.certificateCode}
                        </span>
                      </div>
                      <h3 className="mt-3 font-serif text-xl font-bold text-[#16181D]">
                        {cert.courseTitle}
                      </h3>
                      <p className="mt-1 text-xs text-[#57534E]">
                        Issued by{" "}
                        <strong className="text-[#16181D]">
                          {cert.academyName}
                        </strong>{" "}
                        •{" "}
                        {new Date(cert.issuedAt).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-[#EFECE6] pt-4">
                      <Button
                        size="sm"
                        disabled={downloadingCertId === cert.enrollmentId}
                        onClick={() =>
                          void handleDownloadCertificate(
                            cert.enrollmentId,
                            cert.certificateCode
                          )
                        }
                      >
                        {downloadingCertId === cert.enrollmentId ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Download className="h-4 w-4" />
                        )}
                        Download Certificate PDF
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== NOTICES ==================== */}
        {!loading && !error && data && activeSection === "notices" && (
          <div className="editorial-reveal space-y-5">
            <div>
              <h1 className="font-serif text-2xl font-bold text-[#16181D]">
                Academy &amp; Course Notices ({announcements.length})
              </h1>
              <p className="mt-1 text-sm text-[#57534E]">
                Important announcements from your academy and enrolled course
                instructors.
              </p>
            </div>

            {announcements.length === 0 ? (
              <Card className="p-10 text-center text-sm text-[#57534E]">
                <Bell className="mx-auto mb-2 h-8 w-8 text-[#A8A29E]" />
                No notices posted right now.
              </Card>
            ) : (
              <div className="space-y-3">
                {announcements.map((ann) => (
                  <Card key={ann._id} className="p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {ann.priority === "important" && (
                        <Badge variant="warning">Important</Badge>
                      )}
                      <Badge variant={ann.courseId ? "cyan" : "default"}>
                        {ann.courseId
                          ? ann.courseId.title
                          : "All Academy Students"}
                      </Badge>
                      <span className="ml-auto text-xs text-[#78716C]">
                        {new Date(ann.createdAt).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-lg font-bold text-[#16181D]">
                      {ann.title}
                    </h3>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[#44403C]">
                      {ann.message}
                    </p>
                    <p className="mt-3 text-xs text-[#78716C]">
                      Posted by{" "}
                      <strong className="text-[#16181D]">{ann.authorName}</strong>{" "}
                      ({ann.authorRole})
                    </p>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== PAYMENTS & RECEIPTS ==================== */}
        {!loading && !error && data && activeSection === "payments" && (
          <div className="editorial-reveal space-y-5">
            <div>
              <h1 className="font-serif text-2xl font-bold text-[#16181D]">
                Payments &amp; Invoices ({data.payments.length})
              </h1>
              <p className="mt-1 text-sm text-[#57534E]">
                View verified payment records and download official PDF
                invoices.
              </p>
            </div>

            {data.payments.length === 0 ? (
              <Card className="p-10 text-center text-sm text-[#57534E]">
                No payment transactions recorded yet.
              </Card>
            ) : (
              <Card className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="border-b border-[#EFECE6] bg-[#FAF8F5] text-xs uppercase text-[#78716C]">
                    <tr>
                      <th className="px-4 py-3">Transaction ID</th>
                      <th className="px-4 py-3">Course</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Gateway</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Invoice</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE6]">
                    {data.payments.map((pay) => (
                      <tr key={pay._id} className="hover:bg-[#FAF8F5]">
                        <td className="px-4 py-3 font-mono text-xs text-[#44403C]">
                          {pay.transactionId}
                        </td>
                        <td className="px-4 py-3 font-medium text-[#16181D]">
                          {typeof pay.courseId === "object" && pay.courseId
                            ? pay.courseId.title
                            : "Course Enrollment"}
                        </td>
                        <td className="px-4 py-3 font-semibold text-[#166534]">
                          ৳{pay.amount.toLocaleString("en-BD")}
                        </td>
                        <td className="px-4 py-3 uppercase text-xs text-[#57534E]">
                          {pay.provider}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={pay.verified ? "success" : "warning"}>
                            {pay.verified ? "Verified" : pay.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {pay.verified && (
                            <div className="inline-flex items-center gap-3">
                              <button
                                type="button"
                                disabled={
                                  downloadingInvoiceId === pay.transactionId
                                }
                                onClick={() =>
                                  void handleDownloadInvoice(pay.transactionId)
                                }
                                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#1B6B44] hover:underline"
                              >
                                {downloadingInvoiceId === pay.transactionId ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Download className="h-3.5 w-3.5" />
                                )}
                                PDF
                              </button>
                              <Link
                                href={`/payment/success?tranId=${encodeURIComponent(pay.transactionId)}`}
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#57534E] hover:text-[#16181D]"
                              >
                                <Receipt className="h-3.5 w-3.5" />
                                View
                              </Link>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            )}
          </div>
        )}

        {/* ==================== ACADEMY SUPPORT ==================== */}
        {!loading && !error && data && activeSection === "support" && (
          <div className="editorial-reveal space-y-5">
            <div>
              <h1 className="font-serif text-2xl font-bold text-[#16181D]">
                {isTenant ? `${displayName} Support` : "Help & Support"}
              </h1>
              <p className="mt-1 text-sm text-[#57534E]">
                Need help with lessons, enrollment, or receipts? Your ticket
                goes directly to{" "}
                {isTenant ? `${displayName}'s admin & support team` : "our team"}
                .
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-5">
              <Card className="h-fit p-6 lg:col-span-2">
                <h2 className="font-serif text-base font-bold text-[#16181D]">
                  Open a New Ticket
                </h2>
                <form onSubmit={handleSubmitTicket} className="mt-4 space-y-4">
                  <div>
                    <Label htmlFor="st-subject">Subject</Label>
                    <Input
                      id="st-subject"
                      required
                      minLength={4}
                      placeholder="e.g. Lesson video or receipt question"
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      className="mt-1.5"
                    />
                  </div>

                  <div>
                    <Label htmlFor="st-cat">Category</Label>
                    <select
                      id="st-cat"
                      value={ticketCategory}
                      onChange={(e) =>
                        setTicketCategory(
                          e.target.value as SupportTicketItem["category"]
                        )
                      }
                      className="mt-1.5 h-10 w-full cursor-pointer rounded-xl border border-[#DDD8CE] bg-white px-3 text-sm text-[#16181D] outline-none focus:border-[#1B6B44]"
                    >
                      <option value="general">General Help</option>
                      <option value="technical">Course / Video Issue</option>
                      <option value="billing">Payment &amp; Billing</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="st-msg">Message</Label>
                    <textarea
                      id="st-msg"
                      required
                      minLength={10}
                      rows={4}
                      value={ticketMessage}
                      onChange={(e) => setTicketMessage(e.target.value)}
                      placeholder="Describe your issue clearly..."
                      className="mt-1.5 w-full rounded-xl border border-[#DDD8CE] bg-white p-3 text-sm text-[#16181D] outline-none focus:border-[#1B6B44]"
                    />
                  </div>

                  <div>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DDD8CE] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#292524] transition hover:border-[#1B6B44]/50">
                      {uploadingImages ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5 text-[#1B6B44]" />
                      )}
                      {uploadingImages
                        ? "Uploading..."
                        : "Attach Screenshots (Optional)"}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        disabled={uploadingImages || submittingTicket}
                        onChange={(e) => void handleUploadTicketImages(e)}
                      />
                    </label>
                    {ticketImages.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {ticketImages.map((url, idx) => (
                          <div
                            key={`${url}-${idx}`}
                            className="relative h-14 w-20 overflow-hidden rounded-lg border border-[#E8E4DC]"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={url}
                              alt="Attachment"
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setTicketImages((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              className="absolute top-1 right-1 rounded-full bg-black/75 p-0.5 text-white hover:bg-rose-600"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={submittingTicket || uploadingImages}
                    className="w-full"
                  >
                    {submittingTicket ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    Submit Support Ticket
                  </Button>
                </form>
              </Card>

              <div className="space-y-4 lg:col-span-3">
                <h2 className="font-serif text-base font-bold text-[#16181D]">
                  My Support Tickets ({tickets.length})
                </h2>
                {ticketsLoading ? (
                  <TableSkeleton rows={3} />
                ) : (
                  <SupportTicketListView
                    tickets={tickets}
                    mode="author"
                    emptyMessage="You have not opened any support tickets yet."
                    onUpdated={loadTickets}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== PROFILE & ACADEMIC ==================== */}
        {!loading && !error && data && activeSection === "profile" && (
          <div className="editorial-reveal">
            <StudentAcademicProfileCard />
          </div>
        )}
      </div>

      {data && (
        <StudentAiTutorWidget
          academyName={isTenant ? displayName : "ShikhaiBD"}
          courses={data.enrollments
            .filter((e) => typeof e.courseId === "object" && e.courseId)
            .map((e) => {
              const c = e.courseId as { _id: string; title: string };
              return { _id: c._id, title: c.title };
            })}
        />
      )}
    </WorkspaceShell>
  );
}

export default function StudentDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0] text-[#57534E]">
          Loading student portal...
        </div>
      }
    >
      <ProtectedRoute>
        <StudentDashboardContent />
      </ProtectedRoute>
    </Suspense>
  );
}
