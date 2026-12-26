"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Brain,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Copy,
  CreditCard,
  DollarSign,
  Edit3,
  ExternalLink,
  FileText,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  ImagePlus,
  Infinity as InfinityIcon,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  LifeBuoy,
  Loader2,
  Megaphone,
  PlayCircle,
  Plus,
  Rocket,
  Save,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  TrendingUp,
  UploadCloud,
  User as UserIcon,
  UserPlus,
  Users,
  Video,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import WorkspaceShell, {
  type WorkspaceNavItem,
} from "@/components/layout/WorkspaceShell";
import CourseCurriculumBuilder from "@/components/dashboard/CourseCurriculumBuilder";
import AcademyPaymentSettings from "@/components/dashboard/AcademyPaymentSettings";
import AcademyStudentSupportInbox from "@/components/dashboard/AcademyStudentSupportInbox";
import SupportTicketListView from "@/components/dashboard/SupportTicketListView";
import AcademyStudentDetailView from "@/components/dashboard/AcademyStudentDetailView";
import AcademyStaffDetailView from "@/components/dashboard/AcademyStaffDetailView";
import AcademyAnnouncementsPanel from "@/components/dashboard/AcademyAnnouncementsPanel";
import AiBrainManager from "@/components/dashboard/AiBrainManager";
import AcademyTemplateLibraryPanel from "@/components/dashboard/AcademyTemplateLibraryPanel";
import AcademyWebsiteSettingsPanel from "@/components/dashboard/AcademyWebsiteSettingsPanel";
import AcademyCmsContentPanel from "@/components/dashboard/AcademyCmsContentPanel";
import AcademyExamsPanel from "@/components/dashboard/AcademyExamsPanel";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DashboardContentSkeleton,
  TableSkeleton,
} from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { parseVideoEmbed } from "@/lib/videoEmbed";
import type {
  AdminDateRange,
  InstructorCourseRecord,
  InstructorDashboardData,
  SupportTicketItem,
} from "@/types/dashboard.types";

type ActiveTab =
  | "overview"
  | "courses"
  | "exams"
  | "students"
  | "announcements"
  | "ai-brain"
  | "templates"
  | "website_settings"
  | "cms_content"
  | "finance"
  | "team"
  | "student_support"
  | "settings"
  | "billing"
  | "platform_support"
  | "profile";

const VALID_TABS = new Set<ActiveTab>([
  "overview",
  "courses",
  "exams",
  "students",
  "announcements",
  "ai-brain",
  "templates",
  "website_settings",
  "cms_content",
  "finance",
  "team",
  "student_support",
  "settings",
  "billing",
  "platform_support",
  "profile",
]);

const DATE_RANGE_OPTIONS: Array<{ id: AdminDateRange; label: string }> = [
  { id: "today", label: "Today" },
  { id: "yesterday", label: "Yesterday" },
  { id: "7d", label: "Last 7 Days" },
  { id: "14d", label: "Last 14 Days" },
  { id: "28d", label: "Last 28 Days" },
  { id: "month", label: "This Month" },
  { id: "all", label: "All Time" },
];

type VideoSourceMode = "embed" | "upload";

interface TeamMemberRecord {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: "instructor" | "moderator" | "support";
  isBlocked: boolean;
  createdAt: string;
}

const EMPTY_COURSE_FORM = {
  title: "",
  category: "Web Development",
  level: "beginner" as "beginner" | "intermediate" | "advanced",
  price: "2500",
  isUnlimitedSeats: true,
  seatLimit: "50",
  thumbnail: "",
  description: "",
  firstModuleTitle: "Module 1: Getting Started",
  firstLessonTitle: "Welcome & Course Roadmap",
  firstLessonVideoUrl: "",
  firstLessonNotes:
    "Welcome to the course! Watch this intro and review the syllabus.",
};

interface AcademyWorkspaceProps {
  mode: "owner" | "teacher";
}

export default function AcademyWorkspace({ mode }: AcademyWorkspaceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refreshUser } = useAuth();
  const isOwner = Boolean(
    user &&
      !user.tenantInstructorId &&
      (mode === "owner" || user.role === "instructor" || user.role === "admin")
  );
  const rawSection = searchParams.get("section") as ActiveTab | null;
  const tab: ActiveTab =
    rawSection && VALID_TABS.has(rawSection) ? rawSection : "overview";

  const setTab = (nextTab: ActiveTab) => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextTab === "overview") {
      params.delete("section");
    } else {
      params.set("section", nextTab);
    }
    const qs = params.toString();
    router.replace(qs ? `/dashboard?${qs}` : "/dashboard", { scroll: false });
  };
  const [range, setRange] = useState<AdminDateRange>("all");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);
  const [rangeMenuOpen, setRangeMenuOpen] = useState(false);
  const rangeMenuRef = useRef<HTMLDivElement | null>(null);
  const [data, setData] = useState<InstructorDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  // Course CRUD state
  const [showForm, setShowForm] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseForm, setCourseForm] = useState(EMPTY_COURSE_FORM);
  const [videoMode, setVideoMode] = useState<VideoSourceMode>("embed");
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadedVideoName, setUploadedVideoName] = useState("");
  const [savingCourse, setSavingCourse] = useState(false);
  const [courseToDelete, setCourseToDelete] =
    useState<InstructorCourseRecord | null>(null);
  const [deletingCourse, setDeletingCourse] = useState(false);
  const [curriculumCourseId, setCurriculumCourseId] = useState<string | null>(
    null
  );

  // Enrollment state
  const [updatingEnrollmentId, setUpdatingEnrollmentId] = useState<
    string | null
  >(null);

  // Team Management state (Owner only)
  const [team, setTeam] = useState<TeamMemberRecord[]>([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberPhone, setNewMemberPhone] = useState("");
  const [newMemberPassword, setNewMemberPassword] = useState("");
  const [newMemberRole, setNewMemberRole] = useState<
    "instructor" | "moderator" | "support"
  >("instructor");
  const [addingMember, setAddingMember] = useState(false);

  // Academy Builder state (Owner only)
  const [academyName, setAcademyName] = useState("");
  const [academySlug, setAcademySlug] = useState("");
  const [slugCheck, setSlugCheck] = useState<{
    checking: boolean;
    available: boolean | null;
    reason: string;
  }>({ checking: false, available: null, reason: "" });
  const [customDomain, setCustomDomain] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [address, setAddress] = useState("");
  const [tagline, setTagline] = useState("");
  const [bio, setBio] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [smtpEnabled, setSmtpEnabled] = useState(false);
  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState("587");
  const [smtpSecure, setSmtpSecure] = useState(false);
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPass, setSmtpPass] = useState("");
  const [smtpFromEmail, setSmtpFromEmail] = useState("");
  const [smtpFromName, setSmtpFromName] = useState("");
  const [savingAcademy, setSavingAcademy] = useState(false);

  // Support Tickets state (Owner only)
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketCategory, setTicketCategory] =
    useState<SupportTicketItem["category"]>("general");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketImages, setTicketImages] = useState<string[]>([]);
  const [uploadingTicketImages, setUploadingTicketImages] = useState(false);
  const [submittingTicket, setSubmittingTicket] = useState(false);

  // User Profile state
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileAvatar, setProfileAvatar] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileName(user.name || "");
      setProfilePhone(user.phone || "");
      setProfileAvatar(user.avatar || "");
    }
  }, [user]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        rangeMenuRef.current &&
        !rangeMenuRef.current.contains(e.target as Node)
      ) {
        setRangeMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const loadDashboard = useCallback(
    async (selectedRange: AdminDateRange = range) => {
      setLoading(true);
      try {
        const res = await api.get<InstructorDashboardData>(
          `/dashboard/instructor?range=${encodeURIComponent(selectedRange)}`
        );
        const payload = res.data ?? null;
        setData(payload);

        if (payload?.academy) {
          setAcademyName(payload.academy.academyName || "");
          setAcademySlug(payload.academy.academySlug || "");
          setCustomDomain(payload.academy.customDomain || "");
          setLogoUrl(payload.academy.academyBrand?.logoUrl || "");
          setAddress(payload.academy.academyBrand?.address || "");
          setTagline(payload.academy.academyBrand?.tagline || "");
          setBio(payload.academy.academyBrand?.bio || "");
          setWhatsapp(payload.academy.academyBrand?.whatsapp || "");
          setSmtpEnabled(Boolean(payload.academy.customSmtp?.enabled));
          setSmtpHost(payload.academy.customSmtp?.host || "");
          setSmtpPort(String(payload.academy.customSmtp?.port || 587));
          setSmtpSecure(Boolean(payload.academy.customSmtp?.secure));
          setSmtpUser(payload.academy.customSmtp?.user || "");
          setSmtpFromEmail(payload.academy.customSmtp?.fromEmail || "");
          setSmtpFromName(payload.academy.customSmtp?.fromName || "");
          setSmtpPass("");
        }
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Could not load workspace data."
        );
      } finally {
        setLoading(false);
      }
    },
    [range]
  );

  const handleRangeChange = (nextRange: AdminDateRange) => {
    setRange(nextRange);
    setRangeMenuOpen(false);
    void loadDashboard(nextRange);
  };

  const handleUploadAcademyLogo = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const uploaded = await api.uploadImage(file);
      if (uploaded.url) {
        setLogoUrl(uploaded.url);
        toast.success("Academy logo uploaded! Click Save Academy Settings to apply.");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not upload academy logo."
      );
    } finally {
      setUploadingLogo(false);
    }
  };

  const loadTeam = useCallback(async () => {
    if (!isOwner) return;
    setTeamLoading(true);
    try {
      const res = await api.get<TeamMemberRecord[]>("/users/me/team");
      setTeam(res.data ?? []);
    } catch {
      // Ignore quietly
    } finally {
      setTeamLoading(false);
    }
  }, [isOwner]);

  const loadTickets = useCallback(async () => {
    setTicketsLoading(true);
    try {
      const res = await api.get<SupportTicketItem[]>("/support/my");
      setTickets(res.data ?? []);
    } catch {
      // Ignore quietly
    } finally {
      setTicketsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
    if (isOwner) {
      void loadTeam();
      void loadTickets();
    }
  }, [loadDashboard, loadTeam, loadTickets, isOwner]);

  // Live Debounced Subdomain Availability Check
  useEffect(() => {
    if (tab !== "settings") return;
    const cleaned = academySlug.trim().toLowerCase();
    if (!cleaned) {
      setSlugCheck({ checking: false, available: null, reason: "" });
      return;
    }

    let active = true;
    setSlugCheck((prev) => ({ ...prev, checking: true }));

    const timer = setTimeout(async () => {
      try {
        const res = await api.get<{
          slug: string;
          available: boolean;
          reason: string;
        }>(`/users/check-slug?slug=${encodeURIComponent(cleaned)}`);
        if (active && res.data) {
          setSlugCheck({
            checking: false,
            available: res.data.available,
            reason: res.data.reason,
          });
        }
      } catch {
        if (active) {
          setSlugCheck({ checking: false, available: null, reason: "" });
        }
      }
    }, 400);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [academySlug, tab]);

  const startCreateCourse = () => {
    if (!data?.academy?.academyName || !data?.academy?.academySlug) {
      toast.error(
        "Please set up your Academy Name and Subdomain first before creating a course."
      );
      setTab("settings");
      return;
    }
    setEditingCourseId(null);
    setCourseForm(EMPTY_COURSE_FORM);
    setVideoMode("embed");
    setShowForm(true);
    setTab("courses");
  };

  const startEditCourse = (c: InstructorCourseRecord) => {
    setEditingCourseId(c._id);
    const unlimited = Boolean(c.isUnlimitedSeats || c.seatLimit <= 0);
    setCourseForm({
      title: c.title,
      category: c.category,
      level: c.level,
      price: String(c.price),
      isUnlimitedSeats: unlimited,
      seatLimit: unlimited ? "50" : String(c.seatLimit),
      thumbnail: c.thumbnail || "",
      description: c.description,
      firstModuleTitle: "Module 1",
      firstLessonTitle: "Lesson 1",
      firstLessonVideoUrl: "",
      firstLessonNotes: "",
    });
    setShowForm(true);
    setTab("courses");
  };

  const handleThumbnailUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB.");
      return;
    }
    setUploadingThumb(true);
    try {
      const uploaded = await api.uploadImage(file, "thumbnails");
      setCourseForm((prev) => ({ ...prev, thumbnail: uploaded.url }));
      toast.success("Thumbnail uploaded successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not upload thumbnail."
      );
    } finally {
      setUploadingThumb(false);
      e.target.value = "";
    }
  };

  const handleVideoFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500 * 1024 * 1024) {
      toast.error("Video file must be smaller than 500 MB.");
      return;
    }
    setUploadingVideo(true);
    try {
      const uploaded = await api.uploadVideo(
        file,
        courseForm.firstLessonTitle || courseForm.title || file.name
      );
      setCourseForm((prev) => ({
        ...prev,
        firstLessonVideoUrl: uploaded.embedUrl,
      }));
      setUploadedVideoName(file.name);
      toast.success("Video uploaded and ready for streaming!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not upload video."
      );
    } finally {
      setUploadingVideo(false);
      e.target.value = "";
    }
  };

  const handleSaveCourse = async (e: FormEvent) => {
    e.preventDefault();
    if (!courseForm.thumbnail) {
      toast.error("Please upload a course thumbnail image first.");
      return;
    }
    setSavingCourse(true);
    try {
      const seatLimitValue = courseForm.isUnlimitedSeats
        ? 0
        : Math.max(1, Number(courseForm.seatLimit) || 50);

      if (editingCourseId) {
        await api.patch(`/courses/${editingCourseId}`, {
          title: courseForm.title.trim(),
          category: courseForm.category.trim(),
          level: courseForm.level,
          price: Number(courseForm.price),
          isUnlimitedSeats: courseForm.isUnlimitedSeats,
          seatLimit: seatLimitValue,
          thumbnail: courseForm.thumbnail,
          description: courseForm.description.trim(),
        });
        toast.success("Course updated successfully.");
      } else {
        await api.post("/courses", {
          title: courseForm.title.trim(),
          category: courseForm.category.trim(),
          level: courseForm.level,
          price: Number(courseForm.price),
          isUnlimitedSeats: courseForm.isUnlimitedSeats,
          seatLimit: seatLimitValue,
          thumbnail: courseForm.thumbnail,
          description: courseForm.description.trim(),
          isPublished: true,
          modules: [
            {
              title: courseForm.firstModuleTitle.trim() || "Module 1",
              order: 1,
              lessons: [
                {
                  title: courseForm.firstLessonTitle.trim() || "Welcome Lesson",
                  videoUrl: courseForm.firstLessonVideoUrl.trim() || undefined,
                  textContent: courseForm.firstLessonNotes.trim() || "",
                  durationMinutes: 15,
                  isFreePreview: true,
                },
              ],
            },
          ],
        });
        toast.success("New course created & published!");
      }

      setShowForm(false);
      setEditingCourseId(null);
      await loadDashboard();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save course.");
    } finally {
      setSavingCourse(false);
    }
  };

  const handleTogglePublish = async (course: InstructorCourseRecord) => {
    try {
      await api.patch(`/courses/${course._id}`, {
        isPublished: !course.isPublished,
      });
      toast.success(
        course.isPublished ? "Course moved to Draft." : "Course published live!"
      );
      await loadDashboard();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update publish status."
      );
    }
  };

  const handleRequestDeleteCourse = (course: InstructorCourseRecord) => {
    if (course.enrolledCount > 0) {
      toast.error(
        "This course already has enrolled students and cannot be deleted. Please Unpublish it instead."
      );
      return;
    }
    setCourseToDelete(course);
  };

  const handleConfirmDeleteCourse = async () => {
    if (!courseToDelete) return;
    setDeletingCourse(true);
    try {
      await api.delete(`/courses/${courseToDelete._id}`);
      toast.success("Course deleted permanently.");
      setCourseToDelete(null);
      await loadDashboard();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete course."
      );
    } finally {
      setDeletingCourse(false);
    }
  };

  const handleUpdateEnrollment = async (
    enrollmentId: string,
    status: "Approved" | "Completed" | "Cancelled"
  ) => {
    setUpdatingEnrollmentId(enrollmentId);
    try {
      await api.patch(`/enrollments/${enrollmentId}/status`, { status });
      toast.success(`Enrollment marked as ${status}.`);
      await loadDashboard();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update enrollment."
      );
    } finally {
      setUpdatingEnrollmentId(null);
    }
  };

  const handleAddTeamMember = async (e: FormEvent) => {
    e.preventDefault();
    setAddingMember(true);
    try {
      await api.post("/users/me/team", {
        name: newMemberName.trim(),
        email: newMemberEmail.trim(),
        phone: newMemberPhone.trim() || undefined,
        password: newMemberPassword,
        role: newMemberRole,
      });
      toast.success(
        "Team member added! They can now sign in on your academy URL."
      );
      setNewMemberName("");
      setNewMemberEmail("");
      setNewMemberPhone("");
      setNewMemberPassword("");
      await loadTeam();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not add team member."
      );
    } finally {
      setAddingMember(false);
    }
  };

  const handleToggleTeamBlock = async (member: TeamMemberRecord) => {
    try {
      await api.patch(`/users/me/team/${member._id}`, {
        isBlocked: !member.isBlocked,
      });
      toast.success(
        member.isBlocked ? "Team member reactivated." : "Team member suspended."
      );
      await loadTeam();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update team member."
      );
    }
  };

  const handleDeleteTeamMember = async (memberId: string) => {
    if (!window.confirm("Remove this team member from your academy?")) return;
    try {
      await api.delete(`/users/me/team/${memberId}`);
      toast.success("Team member removed.");
      await loadTeam();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not remove team member."
      );
    }
  };

  const handleSaveAcademy = async (e: FormEvent) => {
    e.preventDefault();
    if (slugCheck.available === false) {
      toast.error("Please choose an available subdomain slug first.");
      return;
    }
    setSavingAcademy(true);
    try {
      await api.patch("/users/me/academy", {
        academyName: academyName.trim() || undefined,
        academySlug: academySlug.trim().toLowerCase() || undefined,
        customDomain: customDomain.trim().toLowerCase(),
        academyBrand: {
          logoUrl: logoUrl.trim() || undefined,
          address: address.trim() || undefined,
          tagline: tagline.trim() || undefined,
          bio: bio.trim() || undefined,
          whatsapp: whatsapp.trim() || undefined,
        },
        customSmtp: {
          enabled: smtpEnabled,
          host: smtpHost.trim(),
          port: Number(smtpPort) || 587,
          secure: smtpSecure,
          user: smtpUser.trim(),
          ...(smtpPass.trim() ? { pass: smtpPass.trim() } : {}),
          fromEmail: smtpFromEmail.trim(),
          fromName: smtpFromName.trim(),
        },
      });
      toast.success("Academy settings & subdomain saved!");
      await Promise.all([loadDashboard(), refreshUser()]);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save academy settings."
      );
    } finally {
      setSavingAcademy(false);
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

    setUploadingTicketImages(true);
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
      setUploadingTicketImages(false);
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
      toast.success("Support ticket submitted! ShikhaiBD will reply shortly.");
      await loadTickets();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit support ticket."
      );
    } finally {
      setSubmittingTicket(false);
    }
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Profile photo must be smaller than 5 MB.");
      return;
    }
    setUploadingAvatar(true);
    try {
      const uploaded = await api.uploadImage(file, "avatars");
      setProfileAvatar(uploaded.url);
      await api.patch("/users/me/profile", { avatar: uploaded.url });
      await refreshUser();
      toast.success("Profile photo updated successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not upload profile photo."
      );
    } finally {
      setUploadingAvatar(false);
      e.target.value = "";
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.patch("/users/me/profile", {
        name: profileName.trim(),
        phone: profilePhone.trim(),
        avatar: profileAvatar.trim(),
      });
      await refreshUser();
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const academyDisplayTitle =
    data?.academy?.academyName ||
    (isOwner ? "My Academy Workspace" : "Teacher Studio");
  const savedAcademySlug = data?.academy?.academySlug || "";
  const hasAcademySetup = Boolean(
    data?.academy?.academyName && data?.academy?.academySlug
  );
  const hasCourses = (data?.courses.length ?? 0) > 0;
  const academyPortalUrl = savedAcademySlug
    ? `https://${savedAcademySlug}.shikhaibd.com`
    : "";

  const parsedVideoPreview = parseVideoEmbed(courseForm.firstLessonVideoUrl);

  const navItems: WorkspaceNavItem[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="h-4 w-4" />,
      sectionLabel: "Workspace",
    },
    {
      id: "courses",
      label: "Courses",
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      id: "exams",
      label: "Exams & Quizzes",
      icon: <ClipboardCheck className="h-4 w-4" />,
    },
    {
      id: "students",
      label: "Students",
      icon: <Users className="h-4 w-4" />,
    },
    {
      id: "announcements",
      label: "Announcements",
      icon: <Megaphone className="h-4 w-4" />,
    },
    {
      id: "ai-brain",
      label: "AI Study Brain",
      icon: <Brain className="h-4 w-4" />,
    },
    ...(isOwner
      ? [
          {
            id: "templates",
            label: "Templates",
            icon: <LayoutTemplate className="h-4 w-4" />,
            sectionLabel: "Website & CMS",
          },
          {
            id: "website_settings",
            label: "Website & SEO",
            icon: <Search className="h-4 w-4" />,
          },
          {
            id: "cms_content",
            label: "Blog, Docs & Leads",
            icon: <FileText className="h-4 w-4" />,
          },
          {
            id: "finance",
            label: "Finance & Payouts",
            icon: <Wallet className="h-4 w-4" />,
            sectionLabel: "Management",
          },
          {
            id: "team",
            label: "Team",
            icon: <ShieldCheck className="h-4 w-4" />,
          },
        ]
      : []),
    {
      id: "student_support",
      label: "Student Support",
      icon: <LifeBuoy className="h-4 w-4" />,
      sectionLabel: !isOwner ? "Support" : undefined,
    },
    ...(isOwner
      ? [
          {
            id: "settings",
            label: "Academy Settings",
            icon: <Globe className="h-4 w-4" />,
            sectionLabel: "Configuration",
          },
          {
            id: "billing",
            label: "Billing & Plan",
            icon: <CreditCard className="h-4 w-4" />,
          },
        ]
      : []),
    {
      id: "platform_support",
      label: "ShikhaiBD Support",
      icon: <HelpCircle className="h-4 w-4" />,
      sectionLabel: "Help & Account",
    },
    {
      id: "profile",
      label: "Profile",
      icon: <UserIcon className="h-4 w-4" />,
    },
  ];

  const headerActions = (
    <>
      {savedAcademySlug && (
        <a
          href={academyPortalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "hidden md:inline-flex"
          )}
        >
          <Globe className="h-4 w-4" />
          Visit Academy
        </a>
      )}
      <Button size="sm" variant="animated" onClick={startCreateCourse}>
        <Plus className="h-4 w-4" />
        <span className="hidden sm:inline">New Course</span>
      </Button>
    </>
  );

  const activeRangeLabel =
    DATE_RANGE_OPTIONS.find((opt) => opt.id === range)?.label || "All Time";

  return (
    <WorkspaceShell
      brandTitle={academyDisplayTitle}
      brandSubtitle={
        isOwner ? "Academy Owner Workspace" : "Academy Staff Studio"
      }
      brandLogoUrl={logoUrl || data?.academy?.academyBrand?.logoUrl}
      isWhiteLabel={true}
      navItems={navItems}
      activeId={tab}
      onSelect={(id) => setTab(id as ActiveTab)}
      onOpenProfile={() => setTab("profile")}
      onOpenSettings={isOwner ? () => setTab("settings") : undefined}
      headerActions={headerActions}
    >
      {loading && <DashboardContentSkeleton />}

      {!loading && data && (
        <>
          {/* TAB: OVERVIEW */}
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                    Overview
                  </h1>
                  <p className="mt-1 text-sm text-zinc-400">
                    Manage your courses, enrolled learners, team staff, and
                    branded multi-tenant storefront from one place.
                  </p>
                </div>

                {/* Date Range Dropdown Button */}
                <div className="relative self-start sm:self-auto" ref={rangeMenuRef}>
                  <button
                    type="button"
                    onClick={() => setRangeMenuOpen((prev) => !prev)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DDD8CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#16181D] shadow-xs transition hover:border-[#1B6B44]/50 hover:bg-[#FAF8F5]"
                  >
                    <Calendar className="h-3.5 w-3.5 text-[#1B6B44]" />
                    <span>{activeRangeLabel}</span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 text-[#78716C] transition-transform",
                        rangeMenuOpen && "rotate-180"
                      )}
                    />
                  </button>
                  {rangeMenuOpen && (
                    <div className="absolute right-0 z-30 mt-2 w-48 rounded-xl border border-[#E8E4DC] bg-white p-1.5 shadow-xl shadow-black/10">
                      {DATE_RANGE_OPTIONS.map((opt) => {
                        const selected = range === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleRangeChange(opt.id)}
                            className={cn(
                              "flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition",
                              selected
                                ? "bg-[#E7F3EC] text-[#166534] font-semibold"
                                : "text-[#44403C] hover:bg-[#F7F5F0] hover:text-[#16181D]"
                            )}
                          >
                            <span>{opt.label}</span>
                            {selected && (
                              <Check className="h-3.5 w-3.5 text-[#1B6B44]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card
                  className="kpi-card cursor-pointer p-5"
                  onClick={() => setTab("courses")}
                >
                  <div className="flex items-center justify-between text-xs font-medium text-[#57534E]">
                    <span>Total Courses</span>
                    <span className="kpi-icon-tile flex h-8 w-8 items-center justify-center rounded-xl bg-[#E7F3EC] text-[#166534]">
                      <BookOpen className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-2 font-serif text-[26px] font-bold text-[#16181D]">
                    {data.stats.totalCourses}
                  </p>
                  <p className="mt-1 text-xs text-[#78716C]">
                    {data.stats.publishedCourses} published
                  </p>
                </Card>

                <Card
                  className="kpi-card cursor-pointer p-5"
                  onClick={() => setTab("students")}
                >
                  <div className="flex items-center justify-between text-xs font-medium text-[#57534E]">
                    <span>Enrolled Students</span>
                    <span className="kpi-icon-tile flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                      <Users className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-2 font-serif text-[26px] font-bold text-[#16181D]">
                    {data.stats.totalStudents}
                  </p>
                  <p className="mt-1 text-xs text-[#78716C]">
                    Paid &amp; approved seats
                  </p>
                </Card>

                <Card
                  className="kpi-card cursor-pointer p-5"
                  onClick={() => setTab("students")}
                >
                  <div className="flex items-center justify-between text-xs font-medium text-[#57534E]">
                    <span>Awaiting Approval</span>
                    <span className="kpi-icon-tile flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                      <Clock className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-2 font-serif text-[26px] font-bold text-[#16181D]">
                    {data.stats.pendingApprovals}
                  </p>
                  <p className="mt-1 text-xs text-[#78716C]">
                    Paid enrollments to review
                  </p>
                </Card>

                <Card
                  className={cn(
                    "kpi-card p-5",
                    isOwner && "cursor-pointer"
                  )}
                  onClick={isOwner ? () => setTab("finance") : undefined}
                >
                  <div className="flex items-center justify-between text-xs font-medium text-[#57534E]">
                    <span>Total Earnings ({activeRangeLabel})</span>
                    <span className="kpi-icon-tile flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <DollarSign className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-2 font-serif text-[26px] font-bold text-[#16181D]">
                    ৳
                    {(
                      data.financials?.rangeEarningsBDT ??
                      data.stats.totalEarningsBDT
                    ).toLocaleString("en-BD")}
                  </p>
                  <p className="mt-1 text-xs text-[#78716C]">
                    Plan:{" "}
                    {(data.academy?.subscriptionPlan || "free").replace(/_/g, " ").toUpperCase()}
                  </p>
                </Card>
              </div>

              {isOwner && data.financials && (
                <div className="grid gap-4 sm:grid-cols-3">
                  <Card className="kpi-card border-[#E8E4DC] bg-white p-5">
                    <div className="flex items-center justify-between text-xs font-medium text-[#57534E]">
                      <span>EPS Pay ({activeRangeLabel})</span>
                      <span className="kpi-icon-tile flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                        <TrendingUp className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-2 font-serif text-2xl font-bold text-[#16181D]">
                      ৳{data.financials.epsEarningsBDT.toLocaleString("en-BD")}
                    </p>
                    <p className="mt-1 text-xs text-[#78716C]">
                      Net academy sales via EPS
                    </p>
                  </Card>

                  <Card className="kpi-card border-[#E8E4DC] bg-white p-5">
                    <div className="flex items-center justify-between text-xs font-medium text-[#57534E]">
                      <span>SSLCommerz ({activeRangeLabel})</span>
                      <span className="kpi-icon-tile flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                        <CreditCard className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-2 font-serif text-2xl font-bold text-[#16181D]">
                      ৳{data.financials.sslEarningsBDT.toLocaleString("en-BD")}
                    </p>
                    <p className="mt-1 text-xs text-[#78716C]">
                      Net academy sales via SSLCommerz
                    </p>
                  </Card>

                  <Card
                    className="kpi-card cursor-pointer border-[#E8E4DC] bg-white p-5"
                    onClick={() => setTab("finance")}
                  >
                    <div className="flex items-center justify-between text-xs font-medium text-[#57534E]">
                      <span>Pending Payout Due</span>
                      <span className="kpi-icon-tile flex h-8 w-8 items-center justify-center rounded-xl bg-[#FDF2E9] text-[#B8581E]">
                        <Wallet className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-2 font-serif text-2xl font-bold text-[#B8581E]">
                      ৳
                      {data.financials.pendingPayoutDueBDT.toLocaleString(
                        "en-BD"
                      )}
                    </p>
                    <p className="mt-1 text-xs text-[#78716C]">
                      Disbursed: ৳
                      {data.financials.totalDisbursedBDT.toLocaleString("en-BD")}{" "}
                      • Open Finance →
                    </p>
                  </Card>
                </div>
              )}

              {/* Academy Setup CTA OR Live Storefront Card */}
              {isOwner && !savedAcademySlug ? (
                <Card className="dark-banner flex flex-col justify-between gap-4 border-[#1F3D2E] bg-gradient-to-r from-[#122019] via-[#15281F] to-[#193326] p-6 text-white sm:flex-row sm:items-center">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#4ADE80]">
                      <Rocket className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#86EFAC]">
                        Step 1: Launch Your Branded Storefront
                      </p>
                      <h2 className="mt-1 font-serif text-xl font-bold text-white">
                        Set Up Your Academy &amp; Claim Your Subdomain
                      </h2>
                      <p className="mt-1 text-xs text-zinc-300">
                        Add your academy name, address, and choose an available
                        subdomain (e.g.{" "}
                        <span className="font-mono text-[#86EFAC]">
                          youracademy.shikhaibd.com
                        </span>
                        ) so your students &amp; teachers can access your
                        portal.
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="default"
                    onClick={() => setTab("settings")}
                    className="shrink-0 bg-[#22C55E] text-[#0A140F] font-semibold hover:bg-[#16A34A] hover:text-white"
                  >
                    Set Up Academy
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Card>
              ) : savedAcademySlug ? (
                <Card className="dark-banner flex flex-col justify-between gap-4 border-[#1F3D2E] bg-gradient-to-r from-[#122019] via-[#15281F] to-[#193326] p-6 text-white sm:flex-row sm:items-center">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#86EFAC]">
                      Your Live Academy Website
                    </p>
                    <p className="mt-1 font-serif text-lg font-bold text-white">
                      {academyPortalUrl}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-300">
                      Your students, teachers, and staff can visit your branded
                      storefront directly at this address.
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        void navigator.clipboard.writeText(academyPortalUrl);
                        toast.success("Academy website URL copied!");
                      }}
                      className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy URL
                    </Button>
                    <a
                      href={academyPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        buttonVariants({ variant: "default", size: "sm" }),
                        "bg-[#22C55E] text-[#0A140F] font-semibold hover:bg-[#16A34A] hover:text-white"
                      )}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open Storefront
                    </a>
                  </div>
                </Card>
              ) : null}
            </div>
          )}

          {/* TAB: COURSES */}
          {tab === "courses" && !hasAcademySetup && (
            <Card className="mx-auto max-w-xl border-indigo-500/30 bg-indigo-500/[0.05] p-8 text-center">
              <Rocket className="mx-auto h-10 w-10 text-indigo-400" />
              <h2 className="mt-4 text-xl font-bold text-white">
                Set Up Your Academy First
              </h2>
              <p className="mt-2 text-sm text-zinc-300">
                Before creating courses, please configure your Academy Name,
                Address, and Subdomain URL in Academy &amp; Domain settings.
              </p>
              {isOwner && (
                <Button
                  variant="animated"
                  onClick={() => setTab("settings")}
                  className="mt-5"
                >
                  Go to Academy &amp; Domain
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </Card>
          )}

          {tab === "courses" && hasAcademySetup && curriculumCourseId && (() => {
            const targetCourse = data.courses.find(
              (c) => c._id === curriculumCourseId
            );
            if (!targetCourse) return null;
            return (
              <CourseCurriculumBuilder
                course={targetCourse}
                onBack={() => setCurriculumCourseId(null)}
                onSaved={async () => {
                  await loadDashboard();
                }}
              />
            );
          })()}

          {tab === "courses" && hasAcademySetup && !curriculumCourseId && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">Academy Courses</h2>
                  <p className="text-xs text-zinc-400">
                    Create, publish, and organize courses for your students.
                  </p>
                </div>
                <Button size="sm" variant="animated" onClick={startCreateCourse}>
                  <Plus className="h-4 w-4" />
                  New Course
                </Button>
              </div>

              {showForm && (
                <Card className="border-indigo-500/30 p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-base font-semibold">
                      {editingCourseId ? "Edit Course" : "Create New Course"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="text-xs text-zinc-400 hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>

                  <form onSubmit={handleSaveCourse} className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="c-title">Course Title</Label>
                        <Input
                          id="c-title"
                          required
                          minLength={5}
                          value={courseForm.title}
                          onChange={(e) =>
                            setCourseForm((p) => ({
                              ...p,
                              title: e.target.value,
                            }))
                          }
                          placeholder="e.g. HSC Physics 1st Paper Mastery"
                          className="mt-1.5"
                        />
                      </div>
                      <div>
                        <Label htmlFor="c-cat">Category</Label>
                        <Input
                          id="c-cat"
                          required
                          value={courseForm.category}
                          onChange={(e) =>
                            setCourseForm((p) => ({
                              ...p,
                              category: e.target.value,
                            }))
                          }
                          placeholder="HSC / Admission / English / Web Dev"
                          className="mt-1.5"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <Label htmlFor="c-level">Level</Label>
                        <select
                          id="c-level"
                          value={courseForm.level}
                          onChange={(e) =>
                            setCourseForm((p) => ({
                              ...p,
                              level: e.target.value as
                                | "beginner"
                                | "intermediate"
                                | "advanced",
                            }))
                          }
                          className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-black/60 px-3 text-sm text-white outline-none focus:border-indigo-500"
                        >
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                        </select>
                      </div>
                      <div>
                        <Label htmlFor="c-price">Price (BDT ৳)</Label>
                        <Input
                          id="c-price"
                          type="number"
                          min={0}
                          required
                          value={courseForm.price}
                          onChange={(e) =>
                            setCourseForm((p) => ({
                              ...p,
                              price: e.target.value,
                            }))
                          }
                          className="mt-1.5"
                        />
                      </div>

                      {/* Seat Limit: Unlimited vs Custom Limit */}
                      <div>
                        <div className="flex items-center justify-between">
                          <Label htmlFor="c-seats">Seat Capacity</Label>
                          <button
                            type="button"
                            onClick={() =>
                              setCourseForm((p) => ({
                                ...p,
                                isUnlimitedSeats: !p.isUnlimitedSeats,
                              }))
                            }
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition",
                              courseForm.isUnlimitedSeats
                                ? "bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/40"
                                : "bg-white/10 text-zinc-300 hover:bg-white/15"
                            )}
                          >
                            <InfinityIcon className="h-3 w-3" />
                            {courseForm.isUnlimitedSeats
                              ? "Unlimited"
                              : "Set Unlimited"}
                          </button>
                        </div>
                        {courseForm.isUnlimitedSeats ? (
                          <div className="mt-1.5 flex h-10 items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 text-xs font-medium text-cyan-200">
                            <InfinityIcon className="h-4 w-4" />
                            Unlimited Enrollments (Recorded)
                          </div>
                        ) : (
                          <Input
                            id="c-seats"
                            type="number"
                            min={1}
                            required
                            value={courseForm.seatLimit}
                            onChange={(e) =>
                              setCourseForm((p) => ({
                                ...p,
                                seatLimit: e.target.value,
                              }))
                            }
                            placeholder="e.g. 50"
                            className="mt-1.5"
                          />
                        )}
                      </div>
                    </div>

                    {/* Direct Course Thumbnail Upload (Auto WebP on Cloudinary) */}
                    <div>
                      <Label>
                        Course Thumbnail{" "}
                        <span className="text-[11px] font-normal text-zinc-400">
                          (Auto-optimized to WebP • Max 5MB)
                        </span>
                      </Label>
                      <div className="mt-1.5 flex flex-col gap-4 sm:flex-row sm:items-center">
                        <div className="relative flex h-32 w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-white/20 bg-white/[0.02] sm:w-56 shrink-0">
                          {courseForm.thumbnail ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={courseForm.thumbnail}
                              alt="Course thumbnail preview"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex flex-col items-center gap-1 text-zinc-500">
                              <ImageIcon className="h-6 w-6" />
                              <span className="text-[11px]">16:9 Preview</span>
                            </div>
                          )}
                        </div>

                        <div className="flex-1 space-y-2">
                          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-4 py-2.5 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/20">
                            {uploadingThumb ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <UploadCloud className="h-4 w-4" />
                            )}
                            {uploadingThumb
                              ? "Optimizing & Uploading..."
                              : courseForm.thumbnail
                                ? "Change Thumbnail Image"
                                : "Upload Thumbnail Image"}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/avif"
                              onChange={handleThumbnailUpload}
                              disabled={uploadingThumb}
                              className="hidden"
                            />
                          </label>
                          <p className="text-[11px] text-zinc-400">
                            Recommended: 1280×720px JPG or PNG. Automatically
                            optimized for fast loading.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="c-desc">Description</Label>
                      <textarea
                        id="c-desc"
                        rows={3}
                        required
                        minLength={20}
                        value={courseForm.description}
                        onChange={(e) =>
                          setCourseForm((p) => ({
                            ...p,
                            description: e.target.value,
                          }))
                        }
                        placeholder="Describe what students will learn..."
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                      />
                    </div>

                    {/* Initial Lesson Video Source: YouTube/Vimeo Embed OR Bunny Stream */}
                    {!editingCourseId && (
                      <div className="space-y-4 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-cyan-300">
                            Initial Lesson (Module 1)
                          </p>
                          <div className="inline-flex rounded-lg border border-white/10 bg-black/60 p-0.5 text-[11px]">
                            <button
                              type="button"
                              onClick={() => setVideoMode("embed")}
                              className={cn(
                                "rounded-md px-2.5 py-1 font-medium transition",
                                videoMode === "embed"
                                  ? "bg-indigo-500 text-white"
                                  : "text-zinc-400 hover:text-white"
                              )}
                            >
                              YouTube / Vimeo
                            </button>
                            <button
                              type="button"
                              onClick={() => setVideoMode("upload")}
                              className={cn(
                                "rounded-md px-2.5 py-1 font-medium transition",
                                videoMode === "upload"
                                  ? "bg-indigo-500 text-white"
                                  : "text-zinc-400 hover:text-white"
                              )}
                            >
                              Upload Video
                            </button>
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <Label htmlFor="c-mod">Module Title</Label>
                            <Input
                              id="c-mod"
                              value={courseForm.firstModuleTitle}
                              onChange={(e) =>
                                setCourseForm((p) => ({
                                  ...p,
                                  firstModuleTitle: e.target.value,
                                }))
                              }
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label htmlFor="c-les">Lesson Title</Label>
                            <Input
                              id="c-les"
                              value={courseForm.firstLessonTitle}
                              onChange={(e) =>
                                setCourseForm((p) => ({
                                  ...p,
                                  firstLessonTitle: e.target.value,
                                }))
                              }
                              className="mt-1"
                            />
                          </div>
                        </div>

                        {videoMode === "embed" ? (
                          <div>
                            <Label htmlFor="c-vid">
                              YouTube Unlisted or Vimeo Private Link
                            </Label>
                            <Input
                              id="c-vid"
                              value={courseForm.firstLessonVideoUrl}
                              onChange={(e) =>
                                setCourseForm((p) => ({
                                  ...p,
                                  firstLessonVideoUrl: e.target.value,
                                }))
                              }
                              placeholder="https://youtu.be/... or https://vimeo.com/123456789/privatehash"
                              className="mt-1"
                            />
                            {parsedVideoPreview && (
                              <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-emerald-400">
                                <PlayCircle className="h-3.5 w-3.5" />
                                Detected{" "}
                                <span className="uppercase font-semibold">
                                  {parsedVideoPreview.provider}
                                </span>{" "}
                                — will render automatically inside secure iframe
                                player.
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-3 rounded-xl border border-white/10 bg-black/40 p-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <p className="flex items-center gap-1.5 text-xs font-semibold text-white">
                                  <Video className="h-4 w-4 text-indigo-400" />
                                  Upload Lesson Video
                                </p>
                                <p className="mt-0.5 text-[11px] text-zinc-400">
                                  MP4, WebM, or MOV (up to 500 MB). Protected
                                  streaming inside your academy player.
                                </p>
                              </div>
                              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-4 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25">
                                {uploadingVideo ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <UploadCloud className="h-4 w-4" />
                                )}
                                {uploadingVideo
                                  ? "Uploading Video..."
                                  : uploadedVideoName
                                    ? "Replace Video"
                                    : "Upload Video"}
                                <input
                                  type="file"
                                  accept="video/mp4,video/webm,video/quicktime,video/x-matroska"
                                  onChange={handleVideoFileUpload}
                                  disabled={uploadingVideo}
                                  className="hidden"
                                />
                              </label>
                            </div>
                            {uploadedVideoName && (
                              <p className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Uploaded: {uploadedVideoName}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    <Button
                      type="submit"
                      variant="animated"
                      disabled={savingCourse || uploadingThumb || uploadingVideo}
                    >
                      {savingCourse ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      {editingCourseId ? "Save Changes" : "Publish Course"}
                    </Button>
                  </form>
                </Card>
              )}

              {data.courses.length === 0 ? (
                <Card className="p-10 text-center text-sm text-zinc-400">
                  No courses yet. Click &ldquo;New Course&rdquo; above to
                  publish your first batch!
                </Card>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {data.courses.map((course) => {
                    const isUnlimited = Boolean(
                      course.isUnlimitedSeats || course.seatLimit <= 0
                    );
                    return (
                      <Card
                        key={course._id}
                        className="flex flex-col overflow-hidden p-0 transition hover:border-indigo-500/40"
                      >
                        {/* Course Thumbnail */}
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-900">
                          {course.thumbnail ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={course.thumbnail}
                              alt={course.title}
                              className="h-full w-full object-cover transition duration-300 hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-zinc-600">
                              <ImageIcon className="h-10 w-10" />
                            </div>
                          )}
                          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                            <Badge
                              variant={
                                course.isPublished ? "success" : "warning"
                              }
                            >
                              {course.isPublished ? "Published" : "Draft"}
                            </Badge>
                            <Badge variant="default">{course.category}</Badge>
                          </div>
                        </div>

                        {/* Card Content */}
                        <div className="flex flex-1 flex-col p-4">
                          <h3 className="line-clamp-2 text-base font-semibold text-white">
                            {course.title}
                          </h3>
                          <p className="mt-1.5 text-xs font-medium text-cyan-300">
                            ৳{course.price.toLocaleString("en-BD")}
                          </p>
                          <p className="mt-0.5 text-[11px] text-zinc-400">
                            {isUnlimited
                              ? `${course.enrolledCount} enrolled • Unlimited seats`
                              : `${course.enrolledCount}/${course.seatLimit} seats filled`}
                            {" • "}
                            {course.modules?.length ?? 0} modules
                          </p>

                          <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-white/10 pt-3.5 mt-4">
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => setCurriculumCourseId(course._id)}
                            >
                              <Layers className="h-3.5 w-3.5" />
                              Curriculum
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => startEditCourse(course)}
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => void handleTogglePublish(course)}
                            >
                              {course.isPublished ? "Unpublish" : "Publish"}
                            </Button>
                            <Link
                              href={`/courses/${course.slug}`}
                              className={cn(
                                buttonVariants({ variant: "ghost", size: "sm" })
                              )}
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Preview
                            </Link>
                            {isOwner && (
                              <Button
                                size="sm"
                                variant="ghost"
                                title={
                                  course.enrolledCount > 0
                                    ? "Sold courses cannot be deleted — Unpublish instead"
                                    : "Delete course"
                                }
                                onClick={() =>
                                  handleRequestDeleteCourse(course)
                                }
                                className={cn(
                                  "ml-auto",
                                  course.enrolledCount > 0
                                    ? "cursor-not-allowed text-zinc-600 hover:bg-transparent hover:text-zinc-500"
                                    : "text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                                )}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB: STUDENTS & ENROLLMENTS */}
          {tab === "students" && !hasAcademySetup && (
            <Card className="mx-auto max-w-xl border-indigo-500/30 bg-indigo-500/[0.05] p-8 text-center">
              <Rocket className="mx-auto h-10 w-10 text-indigo-400" />
              <h2 className="mt-4 text-xl font-bold text-white">
                Set Up Your Academy First
              </h2>
              <p className="mt-2 text-sm text-zinc-300">
                Create your academy storefront and subdomain first so your
                students have a dedicated portal to sign up and enroll.
              </p>
              {isOwner && (
                <Button
                  variant="animated"
                  onClick={() => setTab("settings")}
                  className="mt-5"
                >
                  Go to Academy &amp; Domain
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </Card>
          )}

          {tab === "students" && hasAcademySetup && !hasCourses && (
            <Card className="mx-auto max-w-xl border-cyan-500/30 bg-cyan-500/[0.05] p-8 text-center">
              <BookOpen className="mx-auto h-10 w-10 text-cyan-400" />
              <h2 className="mt-4 text-xl font-bold text-white">
                Create Your First Course Before Enrolling Students
              </h2>
              <p className="mt-2 text-sm text-zinc-300">
                Your academy portal ({academyPortalUrl}) is live and students
                can register their accounts, but they cannot enroll until you
                publish at least one course.
              </p>
              <Button
                variant="animated"
                onClick={startCreateCourse}
                className="mt-5"
              >
                <Plus className="h-4 w-4" />
                Create First Course
              </Button>
            </Card>
          )}

          {tab === "students" &&
            hasAcademySetup &&
            hasCourses &&
            selectedStudentId && (
              <AcademyStudentDetailView
                studentId={selectedStudentId}
                onBack={() => setSelectedStudentId(null)}
              />
            )}

          {tab === "students" &&
            hasAcademySetup &&
            hasCourses &&
            !selectedStudentId && (
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-bold">Students &amp; Enrollments</h2>
                <p className="text-xs text-zinc-400">
                  Click any student to inspect their full 360° purchase history,
                  abandoned checkouts, and engagement.
                </p>
              </div>

              {data.enrollments.length === 0 ? (
                <Card className="p-10 text-center text-sm text-zinc-400">
                  No student enrollments yet. Share your academy portal URL to
                  enroll your first batch!
                </Card>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-white/10">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase text-zinc-400">
                      <tr>
                        <th className="px-4 py-3">Student</th>
                        <th className="px-4 py-3">Course</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {data.enrollments.map((enr) => {
                        const student =
                          typeof enr.studentId === "object" && enr.studentId
                            ? enr.studentId
                            : null;
                        const course =
                          typeof enr.courseId === "object" && enr.courseId
                            ? enr.courseId
                            : null;
                        const busy = updatingEnrollmentId === enr._id;
                        return (
                          <tr
                            key={enr._id}
                            className="transition-colors hover:bg-indigo-500/[0.06]"
                          >
                            <td className="px-4 py-3">
                              {student?._id ? (
                                <button
                                  type="button"
                                  onClick={() => setSelectedStudentId(student._id)}
                                  className="group cursor-pointer text-left"
                                >
                                  <p className="font-medium text-white group-hover:text-indigo-300 group-hover:underline">
                                    {student.name || "Student"}
                                  </p>
                                  <p className="text-xs text-zinc-400">
                                    {student.email || "—"}
                                  </p>
                                </button>
                              ) : (
                                <>
                                  <p className="font-medium text-white">
                                    Student
                                  </p>
                                  <p className="text-xs text-zinc-400">—</p>
                                </>
                              )}
                            </td>
                            <td className="px-4 py-3 text-zinc-300">
                              {course?.title || "Course"}
                            </td>
                            <td className="px-4 py-3 text-zinc-300">
                              ৳{(enr.amount || 0).toLocaleString("en-BD")}
                            </td>
                            <td className="px-4 py-3">
                              <Badge
                                variant={
                                  enr.status === "Approved" ||
                                  enr.status === "Completed"
                                    ? "success"
                                    : enr.status === "Cancelled"
                                      ? "destructive"
                                      : "warning"
                                }
                              >
                                {enr.status}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex flex-wrap justify-end gap-1.5">
                                {enr.status !== "Approved" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={busy}
                                    onClick={() =>
                                      void handleUpdateEnrollment(
                                        enr._id,
                                        "Approved"
                                      )
                                    }
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                                    Approve
                                  </Button>
                                )}
                                {enr.status !== "Completed" && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    disabled={busy}
                                    onClick={() =>
                                      void handleUpdateEnrollment(
                                        enr._id,
                                        "Completed"
                                      )
                                    }
                                  >
                                    Complete
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB: EXAMS & QUIZZES (OWNER + STAFF) */}
          {tab === "exams" && (
            <AcademyExamsPanel
              courses={(data.courses || []).map((c) => ({
                _id: c._id,
                title: c.title,
              }))}
            />
          )}

          {/* TAB: TEAM MANAGEMENT (OWNER ONLY) */}
          {isOwner && tab === "team" && !hasAcademySetup && (
            <Card className="mx-auto max-w-xl border-indigo-500/30 bg-indigo-500/[0.05] p-8 text-center">
              <ShieldCheck className="mx-auto h-10 w-10 text-indigo-400" />
              <h2 className="mt-4 text-xl font-bold text-white">
                Set Up Your Academy Before Adding Team Members
              </h2>
              <p className="mt-2 text-sm text-zinc-300">
                Teachers, moderators, and support staff sign in directly on your
                academy subdomain. Configure your Academy &amp; Domain first.
              </p>
              <Button
                variant="animated"
                onClick={() => setTab("settings")}
                className="mt-5"
              >
                Go to Academy &amp; Domain
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Card>
          )}

          {isOwner && tab === "team" && selectedStaffId && (
            <AcademyStaffDetailView
              memberId={selectedStaffId}
              onBack={() => setSelectedStaffId(null)}
            />
          )}

          {isOwner && tab === "team" && hasAcademySetup && !selectedStaffId && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold">
                  Academy Team (Teachers, Moderators &amp; Support)
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Add staff members for your academy. They will sign in directly
                  on your academy domain and land on their role workspace
                  (Studio or Desk).
                </p>
              </div>

              <Card className="p-6">
                <h3 className="mb-4 flex items-center gap-2 text-base font-semibold">
                  <UserPlus className="h-4 w-4 text-indigo-400" />
                  Add Team Member
                </h3>
                <form
                  onSubmit={handleAddTeamMember}
                  className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                >
                  <div>
                    <Label htmlFor="tm-name">Full Name</Label>
                    <Input
                      id="tm-name"
                      required
                      minLength={2}
                      value={newMemberName}
                      onChange={(e) => setNewMemberName(e.target.value)}
                      placeholder="e.g. Tanvir Hasan"
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="tm-email">Email Address</Label>
                    <Input
                      id="tm-email"
                      type="email"
                      required
                      value={newMemberEmail}
                      onChange={(e) => setNewMemberEmail(e.target.value)}
                      placeholder="teacher@academy.com"
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="tm-phone">Phone (Optional)</Label>
                    <Input
                      id="tm-phone"
                      type="tel"
                      value={newMemberPhone}
                      onChange={(e) => setNewMemberPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="tm-pass">Initial Password</Label>
                    <Input
                      id="tm-pass"
                      type="password"
                      required
                      minLength={8}
                      value={newMemberPassword}
                      onChange={(e) => setNewMemberPassword(e.target.value)}
                      placeholder="Min 8 characters"
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="tm-role">Role</Label>
                    <select
                      id="tm-role"
                      value={newMemberRole}
                      onChange={(e) =>
                        setNewMemberRole(
                          e.target.value as
                            | "instructor"
                            | "moderator"
                            | "support"
                        )
                      }
                      className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-black/60 px-3 text-sm text-white outline-none focus:border-indigo-500"
                    >
                      <option value="instructor">
                        Teacher (Access: /studio)
                      </option>
                      <option value="moderator">
                        Moderator (Access: /desk)
                      </option>
                      <option value="support">
                        Support Staff (Access: /desk)
                      </option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <Button
                      type="submit"
                      variant="animated"
                      disabled={addingMember}
                      className="w-full"
                    >
                      {addingMember ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <UserPlus className="h-4 w-4" />
                      )}
                      Add Member
                    </Button>
                  </div>
                </form>
              </Card>

              <Card className="overflow-hidden p-0">
                {teamLoading ? (
                  <TableSkeleton rows={3} />
                ) : team.length === 0 ? (
                  <div className="p-8 text-center text-sm text-zinc-400">
                    No team members added yet. Add teachers, moderators, or
                    support staff above.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase text-zinc-400">
                        <tr>
                          <th className="px-4 py-3">Member</th>
                          <th className="px-4 py-3">Role</th>
                          <th className="px-4 py-3">Portal Route</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {team.map((m) => (
                          <tr
                            key={m._id}
                            className="transition-colors hover:bg-indigo-500/[0.06]"
                          >
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                onClick={() => setSelectedStaffId(m._id)}
                                className="group cursor-pointer text-left"
                              >
                                <p className="font-medium text-white group-hover:text-indigo-300 group-hover:underline">
                                  {m.name}
                                </p>
                                <p className="text-xs text-zinc-400">
                                  {m.email}
                                </p>
                              </button>
                            </td>
                            <td className="px-4 py-3">
                              <Badge variant="default">
                                {m.role === "instructor"
                                  ? "Teacher"
                                  : m.role === "moderator"
                                    ? "Moderator"
                                    : "Support"}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-cyan-300">
                              /dashboard
                            </td>
                            <td className="px-4 py-3">
                              <Badge
                                variant={m.isBlocked ? "destructive" : "success"}
                              >
                                {m.isBlocked ? "Suspended" : "Active"}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex gap-2">
                                <Button
                                  size="sm"
                                  variant="animated"
                                  onClick={() => setSelectedStaffId(m._id)}
                                >
                                  Activity
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => void handleToggleTeamBlock(m)}
                                >
                                  {m.isBlocked ? "Activate" : "Suspend"}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() =>
                                    void handleDeleteTeamMember(m._id)
                                  }
                                  className="text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* TAB: BILLING & PLAN (OWNER ONLY) */}
          {isOwner && tab === "billing" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold">Billing &amp; SaaS Plan</h2>
                <p className="text-xs text-zinc-400">
                  Manage your ShikhaiBD academy subscription via SSLCommerz or
                  EPS.
                </p>
              </div>
              <Card className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
                <div>
                  <Badge variant="cyan">
                    Current Plan:{" "}
                    {(data.academy?.subscriptionPlan || "free").replace(/_/g, " ").toUpperCase()}
                  </Badge>
                  <h3 className="mt-2 text-lg font-semibold">
                    Status:{" "}
                    <span className="capitalize text-emerald-400">
                      {data.academy?.subscriptionStatus || "trial"}
                    </span>
                  </h3>
                  <p className="mt-1 text-xs text-zinc-400">
                    Upgrade anytime to unlock custom domains, secure anti-piracy
                    video hosting, and dedicated mobile apps.
                  </p>
                </div>
                <Link
                  href="/pricing"
                  className={cn(
                    buttonVariants({ variant: "animated", size: "default" })
                  )}
                >
                  Upgrade Plan
                </Link>
              </Card>
            </div>
          )}

          {/* TAB: FINANCE & PAYOUTS (OWNER ONLY) */}
          {isOwner && tab === "finance" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold">
                  Finance, Payments &amp; Payouts
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Track your students&apos; verified payments, manage your
                  payout account, or connect your own merchant gateway.
                </p>
              </div>

              <AcademyPaymentSettings
                academy={data.academy}
                onSaved={loadDashboard}
              />

              <Card className="overflow-x-auto">
                <div className="border-b border-white/10 px-5 py-4">
                  <h3 className="text-base font-semibold text-white">
                    Recent Student Payments ({data.recentPayments?.length ?? 0})
                  </h3>
                  <p className="text-xs text-zinc-400">
                    All course payments received by {academyDisplayTitle}.
                  </p>
                </div>
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead className="border-b border-white/10 text-xs uppercase text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">Transaction ID</th>
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Course</th>
                      <th className="px-4 py-3">Gateway</th>
                      <th className="px-4 py-3">Net Earned</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {!data.recentPayments ||
                    data.recentPayments.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-4 py-10 text-center text-zinc-400"
                        >
                          No student payments yet.
                        </td>
                      </tr>
                    ) : (
                      data.recentPayments.map((p) => (
                        <tr
                          key={p._id}
                          className="transition-colors hover:bg-indigo-500/[0.06]"
                        >
                          <td className="px-4 py-3 font-mono text-xs text-zinc-200">
                            {p.transactionId}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <p className="font-medium text-white">
                              {typeof p.userId === "object"
                                ? p.userId?.name
                                : "Student"}
                            </p>
                            <p className="text-zinc-400">
                              {typeof p.userId === "object"
                                ? p.userId?.email
                                : ""}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-xs text-zinc-200">
                            {typeof p.courseId === "object"
                              ? p.courseId?.title
                              : "Course"}
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant="default" className="uppercase">
                              {p.provider}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 font-semibold text-emerald-400">
                            ৳
                            {(
                              p.netPayableBDT ||
                              p.baseAmount ||
                              p.amount
                            ).toLocaleString("en-BD")}
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant={
                                p.verified
                                  ? "success"
                                  : p.status === "pending"
                                    ? "warning"
                                    : "destructive"
                              }
                            >
                              {p.verified ? "Verified" : p.status}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </Card>
            </div>
          )}

          {/* TAB: ACADEMY & CUSTOM DOMAIN (OWNER ONLY - WITH LIVE SUBDOMAIN CHECK) */}
          {isOwner && tab === "settings" && (
            <Card className="max-w-3xl p-6">
              <h2 className="text-lg font-semibold">
                Set Up Your Academy &amp; Subdomain
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Choose your academy name, address, and check live availability
                for your branded{" "}
                <span className="text-cyan-300">.shikhaibd.com</span> subdomain
                or connect a custom domain.
              </p>

              <form onSubmit={handleSaveAcademy} className="mt-6 space-y-5">
                {/* Academy Logo Upload */}
                <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-indigo-500/25 to-violet-600/25">
                    {logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={logoUrl}
                        alt={academyName || "Academy Logo"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-6 w-6 text-indigo-300" />
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-sm font-semibold text-white">
                      Academy Logo
                    </p>
                    <p className="text-xs text-zinc-400">
                      Displayed across your academy sidebar, student navbar,
                      footer, and login pages.
                    </p>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-indigo-500/40 hover:bg-indigo-500/10">
                      {uploadingLogo ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <UploadCloud className="h-3.5 w-3.5 text-cyan-400" />
                      )}
                      <span>
                        {uploadingLogo ? "Uploading Logo..." : "Upload Logo"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingLogo}
                        onChange={(e) => void handleUploadAcademyLogo(e)}
                      />
                    </label>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="ac-name">Academy Name</Label>
                    <Input
                      id="ac-name"
                      required
                      minLength={2}
                      value={academyName}
                      onChange={(e) => setAcademyName(e.target.value)}
                      placeholder="e.g. Jahangir Kabir Academy"
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ac-slug">Subdomain Slug</Label>
                    <div className="mt-1.5 flex items-center rounded-xl border border-white/15 bg-black/50 pr-3 focus-within:border-indigo-500">
                      <input
                        id="ac-slug"
                        required
                        value={academySlug}
                        onChange={(e) =>
                          setAcademySlug(
                            e.target.value
                              .toLowerCase()
                              .replace(/[^a-z0-9-]/g, "")
                          )
                        }
                        placeholder="youracademy"
                        className="h-10 w-full bg-transparent px-3.5 text-sm text-white outline-none"
                      />
                      <span className="shrink-0 text-xs text-zinc-400">
                        .shikhaibd.com
                      </span>
                    </div>

                    {/* Live Subdomain Availability Feedback */}
                    {academySlug.trim() && (
                      <div className="mt-1.5 flex items-center gap-1.5 text-[11px]">
                        {slugCheck.checking ? (
                          <span className="flex items-center gap-1 text-zinc-400">
                            <Loader2 className="h-3 w-3 animate-spin" />
                            Checking availability...
                          </span>
                        ) : slugCheck.available === true ? (
                          <span className="flex items-center gap-1 text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {slugCheck.reason}
                          </span>
                        ) : slugCheck.available === false ? (
                          <span className="flex items-center gap-1 text-rose-400">
                            <XCircle className="h-3.5 w-3.5" />
                            {slugCheck.reason}
                          </span>
                        ) : null}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="ac-address">Academy Address</Label>
                  <Input
                    id="ac-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. House 12, Road 5, Dhanmondi, Dhaka 1205"
                    className="mt-1.5"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="ac-domain">Custom Domain (Optional)</Label>
                    <Input
                      id="ac-domain"
                      value={customDomain}
                      onChange={(e) => setCustomDomain(e.target.value)}
                      placeholder="academy.yourdomain.com"
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ac-wa">WhatsApp Support Number</Label>
                    <Input
                      id="ac-wa"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="+8801XXXXXXXXX"
                      className="mt-1.5"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="ac-tagline">Academy Tagline</Label>
                  <Input
                    id="ac-tagline"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="Empowering students across Bangladesh"
                    className="mt-1.5"
                  />
                </div>

                <div>
                  <Label htmlFor="ac-bio">About Your Academy</Label>
                  <textarea
                    id="ac-bio"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Share your teaching mission and track record..."
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Optional White-Label Custom Email (SMTP) */}
                <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Custom Email Server (Optional White-Label SMTP)
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        By default, student verification &amp; reset emails are
                        sent automatically with your Academy Name and Reply-To.
                        Enable this only if you want to send from your own mail
                        server.
                      </p>
                    </div>
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-200">
                      <input
                        type="checkbox"
                        checked={smtpEnabled}
                        onChange={(e) => setSmtpEnabled(e.target.checked)}
                        className="h-4 w-4 accent-indigo-500"
                      />
                      Enable Custom SMTP
                    </label>
                  </div>

                  {smtpEnabled && (
                    <div className="grid gap-3 pt-2 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="smtp-host">SMTP Host</Label>
                        <Input
                          id="smtp-host"
                          value={smtpHost}
                          onChange={(e) => setSmtpHost(e.target.value)}
                          placeholder="mail.youracademy.com"
                          className="mt-1"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label htmlFor="smtp-port">Port</Label>
                          <Input
                            id="smtp-port"
                            type="number"
                            value={smtpPort}
                            onChange={(e) => setSmtpPort(e.target.value)}
                            placeholder="587"
                            className="mt-1"
                          />
                        </div>
                        <div className="flex items-end pb-2">
                          <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
                            <input
                              type="checkbox"
                              checked={smtpSecure}
                              onChange={(e) => setSmtpSecure(e.target.checked)}
                              className="h-4 w-4 accent-indigo-500"
                            />
                            SSL/TLS (465)
                          </label>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="smtp-user">SMTP Username</Label>
                        <Input
                          id="smtp-user"
                          value={smtpUser}
                          onChange={(e) => setSmtpUser(e.target.value)}
                          placeholder="noreply@youracademy.com"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="smtp-pass">
                          SMTP Password{" "}
                          <span className="text-[10px] text-zinc-400">
                            (Encrypted • Leave blank to keep saved)
                          </span>
                        </Label>
                        <Input
                          id="smtp-pass"
                          type="password"
                          value={smtpPass}
                          onChange={(e) => setSmtpPass(e.target.value)}
                          placeholder="••••••••••••"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="smtp-from-email">From Email</Label>
                        <Input
                          id="smtp-from-email"
                          type="email"
                          value={smtpFromEmail}
                          onChange={(e) => setSmtpFromEmail(e.target.value)}
                          placeholder="noreply@youracademy.com"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="smtp-from-name">From Name</Label>
                        <Input
                          id="smtp-from-name"
                          value={smtpFromName}
                          onChange={(e) => setSmtpFromName(e.target.value)}
                          placeholder={academyName || "Your Academy Name"}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="animated"
                  disabled={savingAcademy || slugCheck.available === false}
                >
                  {savingAcademy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save Academy Settings
                </Button>
              </form>
            </Card>
          )}

          {isOwner && tab === "settings" && (
            <div className="mt-6 max-w-3xl">
              <AcademyPaymentSettings
                academy={data.academy}
                onSaved={loadDashboard}
              />
            </div>
          )}

          {/* TAB: STUDENT SUPPORT (ACADEMY OWNER & STAFF REPLY TO STUDENTS) */}
          {tab === "student_support" && <AcademyStudentSupportInbox />}

          {/* TAB: SHIKHAIBD SUPPORT (CONTACT PLATFORM SUPER ADMIN WITH MULTI-IMAGE & CHAT THREAD) */}
          {tab === "platform_support" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold">
                  ShikhaiBD Support (Platform Help)
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Need help from ShikhaiBD with billing, custom domains, or
                  technical setup? Open a ticket or reply with screenshots
                  below.
                </p>
              </div>

              <div className="grid gap-6 lg:grid-cols-5">
                <Card className="p-6 lg:col-span-2">
                  <h3 className="mb-4 text-base font-semibold">
                    Open a New Ticket
                  </h3>
                  <form onSubmit={handleSubmitTicket} className="space-y-4">
                    <div>
                      <Label htmlFor="sup-subject">Subject</Label>
                      <Input
                        id="sup-subject"
                        required
                        minLength={4}
                        value={ticketSubject}
                        onChange={(e) => setTicketSubject(e.target.value)}
                        placeholder="e.g. Custom domain DNS verification"
                        className="mt-1.5"
                      />
                    </div>

                    <div>
                      <Label htmlFor="sup-cat">Category</Label>
                      <select
                        id="sup-cat"
                        value={ticketCategory}
                        onChange={(e) =>
                          setTicketCategory(
                            e.target.value as SupportTicketItem["category"]
                          )
                        }
                        className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-black/60 px-3 text-sm text-white outline-none focus:border-indigo-500"
                      >
                        <option value="general">General Support</option>
                        <option value="billing">Billing &amp; Plan</option>
                        <option value="technical">Technical &amp; Domain</option>
                        <option value="custom_domain">Custom Domain</option>
                      </select>
                    </div>

                    <div>
                      <Label htmlFor="sup-msg">Message</Label>
                      <textarea
                        id="sup-msg"
                        rows={4}
                        required
                        minLength={5}
                        value={ticketMessage}
                        onChange={(e) => setTicketMessage(e.target.value)}
                        placeholder="Describe your question or paste helpful links..."
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-indigo-500/40 hover:bg-indigo-500/10">
                        {uploadingTicketImages ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ImagePlus className="h-3.5 w-3.5 text-cyan-400" />
                        )}
                        <span>
                          {uploadingTicketImages
                            ? "Uploading..."
                            : "Attach Screenshots (Multiple)"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          disabled={uploadingTicketImages || submittingTicket}
                          onChange={(e) => void handleUploadTicketImages(e)}
                        />
                      </label>

                      {ticketImages.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {ticketImages.map((url, idx) => (
                            <div
                              key={`${url}-${idx}`}
                              className="relative h-14 w-20 overflow-hidden rounded-lg border border-indigo-500/40"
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
                                className="absolute right-1 top-1 rounded-full bg-black/80 p-0.5 text-white hover:bg-rose-600"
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
                      variant="animated"
                      disabled={submittingTicket || uploadingTicketImages}
                      className="w-full"
                    >
                      {submittingTicket ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      Submit Ticket
                    </Button>
                  </form>
                </Card>

                <div className="space-y-4 lg:col-span-3">
                  <h3 className="text-base font-semibold">
                    My ShikhaiBD Support Tickets ({tickets.length})
                  </h3>

                  {ticketsLoading ? (
                    <TableSkeleton rows={3} />
                  ) : (
                    <SupportTicketListView
                      tickets={tickets}
                      mode="author"
                      emptyMessage="You have not submitted any support tickets yet."
                      onUpdated={loadTickets}
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB: ANNOUNCEMENTS */}
          {tab === "announcements" && (
            <div className="editorial-reveal">
              <AcademyAnnouncementsPanel courses={data.courses} />
            </div>
          )}

          {/* TAB: AI STUDY BRAIN */}
          {tab === "ai-brain" && (
            <AiBrainManager mode="academy" courses={data.courses} />
          )}

          {/* TAB: MY PROFILE (OPENED FROM TOP-RIGHT AVATAR DROPDOWN) */}
          {tab === "profile" && (
            <Card className="max-w-2xl p-6">
              <div className="flex items-center gap-3">
                <UserIcon className="h-5 w-5 text-indigo-400" />
                <div>
                  <h2 className="text-lg font-semibold">My Profile</h2>
                  <p className="text-xs text-zinc-400">
                    Update your personal details and profile picture.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-5 border-b border-white/10 pb-6">
                <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-gradient-to-br from-indigo-500 to-cyan-500 text-2xl font-bold text-white">
                  {profileAvatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profileAvatar}
                      alt={profileName || "Profile"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (profileName || user?.email || "U").charAt(0).toUpperCase()
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-4 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/20">
                    {uploadingAvatar ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Camera className="h-4 w-4" />
                    )}
                    {uploadingAvatar ? "Uploading..." : "Upload Profile Photo"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={handleAvatarUpload}
                      disabled={uploadingAvatar}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[11px] text-zinc-400">
                    Square JPG or PNG. Automatically optimized for fast loading.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
                <div>
                  <Label htmlFor="prof-name">Full Name</Label>
                  <Input
                    id="prof-name"
                    required
                    minLength={2}
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="prof-email">Email Address</Label>
                  <Input
                    id="prof-email"
                    disabled
                    value={user?.email || ""}
                    className="mt-1.5 opacity-60"
                  />
                </div>
                <div>
                  <Label htmlFor="prof-phone">Phone Number</Label>
                  <Input
                    id="prof-phone"
                    type="tel"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="mt-1.5"
                  />
                </div>
                <Button
                  type="submit"
                  variant="animated"
                  disabled={savingProfile}
                >
                  {savingProfile ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save Profile
                </Button>
              </form>
            </Card>
          )}
          {tab === "templates" && isOwner && (
            <AcademyTemplateLibraryPanel academyPortalUrl={academyPortalUrl} />
          )}

          {tab === "website_settings" && isOwner && (
            <AcademyWebsiteSettingsPanel academyPortalUrl={academyPortalUrl} />
          )}

          {tab === "cms_content" && isOwner && (
            <AcademyCmsContentPanel academyPortalUrl={academyPortalUrl} />
          )}
        </>
      )}
      {/* Course Delete Confirmation Modal */}
      {courseToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-course-modal-title"
        >
          <Card className="w-full max-w-md border-rose-500/30 bg-zinc-950 p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3
                  id="delete-course-modal-title"
                  className="text-base font-bold text-white"
                >
                  Delete Course?
                </h3>
                <p className="mt-1.5 text-sm text-zinc-300">
                  Are you sure you want to permanently delete{" "}
                  <span className="font-semibold text-white">
                    &ldquo;{courseToDelete.title}&rdquo;
                  </span>
                  ? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={deletingCourse}
                onClick={() => setCourseToDelete(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={deletingCourse}
                onClick={() => void handleConfirmDeleteCourse()}
                className="bg-rose-600 text-white hover:bg-rose-500"
              >
                {deletingCourse ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                {deletingCourse ? "Deleting..." : "Confirm Delete"}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </WorkspaceShell>
  );
}
