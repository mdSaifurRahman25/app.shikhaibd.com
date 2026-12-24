"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  DollarSign,
  Edit3,
  ExternalLink,
  Globe,
  HelpCircle,
  LayoutDashboard,
  Loader2,
  Plus,
  Save,
  Send,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import WorkspaceShell, {
  type WorkspaceNavItem,
} from "@/components/layout/WorkspaceShell";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import type {
  InstructorCourseRecord,
  InstructorDashboardData,
  SupportTicketItem,
} from "@/types/dashboard.types";

type ActiveTab =
  | "overview"
  | "courses"
  | "students"
  | "team"
  | "billing"
  | "settings"
  | "support";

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
  seatLimit: "50",
  thumbnail:
    "https://placehold.co/800x450/0f172a/6366f1?text=ShikhaiBD+LMS+Course",
  description: "",
  firstModuleTitle: "Module 1: Getting Started",
  firstLessonTitle: "Welcome & Course Roadmap",
  firstLessonVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  firstLessonNotes:
    "Welcome to the course! Watch this intro and review the syllabus.",
};

interface AcademyWorkspaceProps {
  mode: "owner" | "teacher";
}

export default function AcademyWorkspace({ mode }: AcademyWorkspaceProps) {
  const isOwner = mode === "owner";
  const [tab, setTab] = useState<ActiveTab>("overview");
  const [data, setData] = useState<InstructorDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  // Course CRUD state
  const [showForm, setShowForm] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseForm, setCourseForm] = useState(EMPTY_COURSE_FORM);
  const [savingCourse, setSavingCourse] = useState(false);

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
  const [customDomain, setCustomDomain] = useState("");
  const [tagline, setTagline] = useState("");
  const [bio, setBio] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [savingAcademy, setSavingAcademy] = useState(false);

  // Support Tickets state (Owner only)
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketCategory, setTicketCategory] =
    useState<SupportTicketItem["category"]>("general");
  const [ticketMessage, setTicketMessage] = useState("");
  const [submittingTicket, setSubmittingTicket] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<InstructorDashboardData>(
        "/dashboard/instructor"
      );
      const payload = res.data ?? null;
      setData(payload);

      if (payload?.academy) {
        setAcademyName(payload.academy.academyName || "");
        setAcademySlug(payload.academy.academySlug || "");
        setCustomDomain(payload.academy.customDomain || "");
        setTagline(payload.academy.academyBrand?.tagline || "");
        setBio(payload.academy.academyBrand?.bio || "");
        setWhatsapp(payload.academy.academyBrand?.whatsapp || "");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load workspace data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTeam = useCallback(async () => {
    if (!isOwner) return;
    setTeamLoading(true);
    try {
      const res = await api.get<TeamMemberRecord[]>("/users/me/team");
      setTeam(res.data ?? []);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load academy team."
      );
    } finally {
      setTeamLoading(false);
    }
  }, [isOwner]);

  const loadTickets = useCallback(async () => {
    if (!isOwner) return;
    setTicketsLoading(true);
    try {
      const res = await api.get<SupportTicketItem[]>("/support/my");
      setTickets(res.data ?? []);
    } catch {
      // Ignore quietly on background load
    } finally {
      setTicketsLoading(false);
    }
  }, [isOwner]);

  useEffect(() => {
    void loadDashboard();
    if (isOwner) {
      void loadTeam();
      void loadTickets();
    }
  }, [loadDashboard, loadTeam, loadTickets, isOwner]);

  const handleSubmitTicket = async (e: FormEvent) => {
    e.preventDefault();
    setSubmittingTicket(true);
    try {
      await api.post("/support", {
        subject: ticketSubject.trim(),
        category: ticketCategory,
        message: ticketMessage.trim(),
      });
      setTicketSubject("");
      setTicketMessage("");
      toast.success("Support ticket submitted! Our team will reply shortly.");
      await loadTickets();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit support ticket."
      );
    } finally {
      setSubmittingTicket(false);
    }
  };

  const startCreateCourse = () => {
    setEditingCourseId(null);
    setCourseForm(EMPTY_COURSE_FORM);
    setShowForm(true);
    setTab("courses");
  };

  const startEditCourse = (c: InstructorCourseRecord) => {
    setEditingCourseId(c._id);
    setCourseForm({
      title: c.title,
      category: c.category,
      level: c.level,
      price: String(c.price),
      seatLimit: String(c.seatLimit),
      thumbnail:
        c.thumbnail ||
        "https://placehold.co/800x450/0f172a/6366f1?text=ShikhaiBD+LMS+Course",
      description: c.description,
      firstModuleTitle: "Module 1",
      firstLessonTitle: "Lesson 1",
      firstLessonVideoUrl: "",
      firstLessonNotes: "",
    });
    setShowForm(true);
    setTab("courses");
  };

  const handleSaveCourse = async (e: FormEvent) => {
    e.preventDefault();
    setSavingCourse(true);
    try {
      if (editingCourseId) {
        await api.patch(`/courses/${editingCourseId}`, {
          title: courseForm.title.trim(),
          category: courseForm.category.trim(),
          level: courseForm.level,
          price: Number(courseForm.price),
          seatLimit: Number(courseForm.seatLimit),
          thumbnail: courseForm.thumbnail.trim(),
          description: courseForm.description.trim(),
        });
        toast.success("Course updated successfully.");
      } else {
        await api.post("/courses", {
          title: courseForm.title.trim(),
          category: courseForm.category.trim(),
          level: courseForm.level,
          price: Number(courseForm.price),
          seatLimit: Number(courseForm.seatLimit),
          thumbnail: courseForm.thumbnail.trim(),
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
                  readingNotes: courseForm.firstLessonNotes.trim() || undefined,
                  durationMinutes: 15,
                  isFreePreview: true,
                  order: 1,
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

  const handleDeleteCourse = async (courseId: string) => {
    if (!window.confirm("Delete this course permanently?")) return;
    try {
      await api.delete(`/courses/${courseId}`);
      toast.success("Course deleted.");
      await loadDashboard();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete course."
      );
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
      toast.success("Team member added! They can now sign in on your academy URL.");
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
    setSavingAcademy(true);
    try {
      await api.patch("/users/me/academy", {
        academyName: academyName.trim() || undefined,
        academySlug: academySlug.trim().toLowerCase() || undefined,
        customDomain: customDomain.trim().toLowerCase(),
        academyBrand: {
          tagline: tagline.trim() || undefined,
          bio: bio.trim() || undefined,
          whatsapp: whatsapp.trim() || undefined,
        },
      });
      toast.success("Academy settings & domain saved!");
      await loadDashboard();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save academy settings."
      );
    } finally {
      setSavingAcademy(false);
    }
  };

  const academyDisplayTitle =
    data?.academy?.academyName ||
    (isOwner ? "My Academy Workspace" : "Teacher Studio");
  const academySlugResolved = data?.academy?.academySlug || academySlug;
  const academyPortalUrl = academySlugResolved
    ? `https://${academySlugResolved}.shikhaibd.com`
    : "";

  const navItems: WorkspaceNavItem[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "courses",
      label: "Courses",
      icon: <BookOpen className="h-4 w-4" />,
      badge: data?.courses.length ?? 0,
    },
    {
      id: "students",
      label: "Students",
      icon: <Users className="h-4 w-4" />,
      badge: data?.enrollments.length ?? 0,
    },
    ...(isOwner
      ? [
          {
            id: "team",
            label: "Team",
            icon: <ShieldCheck className="h-4 w-4" />,
            badge: team.length,
          },
          {
            id: "billing",
            label: "Billing & Plan",
            icon: <CreditCard className="h-4 w-4" />,
          },
          {
            id: "settings",
            label: "Academy & Domain",
            icon: <Globe className="h-4 w-4" />,
          },
          {
            id: "support",
            label: "Support",
            icon: <HelpCircle className="h-4 w-4" />,
            badge: tickets.length,
          },
        ]
      : []),
  ];

  const headerActions = (
    <>
      {academySlugResolved && (
        <a
          href={academyPortalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "hidden sm:inline-flex"
          )}
        >
          <Globe className="h-4 w-4" />
          Visit Academy
        </a>
      )}
      <Button size="sm" variant="animated" onClick={startCreateCourse}>
        <Plus className="h-4 w-4" />
        New Course
      </Button>
    </>
  );

  return (
    <WorkspaceShell
      brandTitle={academyDisplayTitle}
      brandSubtitle={
        isOwner ? "Academy Owner Workspace" : "Academy Teacher Studio"
      }
      navItems={navItems}
      activeId={tab}
      onSelect={(id) => setTab(id as ActiveTab)}
      headerActions={headerActions}
    >
      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
            />
          ))}
        </div>
      )}

      {!loading && data && (
        <>
          {/* KPI Cards (Always shown on Overview) */}
          {tab === "overview" && (
            <div className="space-y-6">
              <div>
                <Badge variant="cyan">
                  {isOwner ? "Academy Owner Workspace" : "Teacher Studio"}
                </Badge>
                <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                  {academyDisplayTitle}
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Manage your courses, enrolled learners, team staff, and
                  branded multi-tenant storefront from one place.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Total Courses</span>
                    <BookOpen className="h-4 w-4 text-indigo-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold">
                    {data.stats.totalCourses}
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-500">
                    {data.stats.publishedCourses} published
                  </p>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Enrolled Students</span>
                    <Users className="h-4 w-4 text-cyan-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold">
                    {data.stats.totalStudents}
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-500">
                    Paid &amp; approved seats
                  </p>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Awaiting Approval</span>
                    <Clock className="h-4 w-4 text-amber-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold">
                    {data.stats.pendingApprovals}
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-500">
                    Paid enrollments to review
                  </p>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Total Earnings</span>
                    <DollarSign className="h-4 w-4 text-emerald-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold">
                    ৳{data.stats.totalEarningsBDT.toLocaleString("en-BD")}
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-500">
                    Plan: {(data.academy?.subscriptionPlan || "free").toUpperCase()}
                  </p>
                </Card>
              </div>

              {/* Quick Academy Portal Link Card */}
              {academySlugResolved && (
                <Card className="flex flex-col justify-between gap-4 border-indigo-500/25 bg-indigo-500/[0.05] p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                      Your Multi-Tenant Academy Portal
                    </p>
                    <p className="mt-1 text-sm font-medium text-white">
                      {academyPortalUrl}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      Share <span className="text-cyan-300">{academyPortalUrl}/login</span>{" "}
                      with your students, teachers, moderators &amp; support staff.
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        void navigator.clipboard.writeText(
                          `${academyPortalUrl}/login`
                        );
                        toast.success("Academy login URL copied!");
                      }}
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy Login URL
                    </Button>
                    <a
                      href={academyPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        buttonVariants({ variant: "default", size: "sm" })
                      )}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open Storefront
                    </a>
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* TAB: COURSES */}
          {tab === "courses" && (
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

                  <form onSubmit={handleSaveCourse} className="space-y-4">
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
                          placeholder="HSC / Admission / Web Dev"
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
                      <div>
                        <Label htmlFor="c-seats">Seat Limit</Label>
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
                          className="mt-1.5"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="c-thumb">Thumbnail Image URL</Label>
                      <Input
                        id="c-thumb"
                        value={courseForm.thumbnail}
                        onChange={(e) =>
                          setCourseForm((p) => ({
                            ...p,
                            thumbnail: e.target.value,
                          }))
                        }
                        className="mt-1.5"
                      />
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

                    {!editingCourseId && (
                      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                        <p className="mb-3 text-xs font-semibold text-cyan-300">
                          Initial Lesson (Module 1)
                        </p>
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
                        <div className="mt-3">
                          <Label htmlFor="c-vid">Video URL (YouTube/MP4)</Label>
                          <Input
                            id="c-vid"
                            value={courseForm.firstLessonVideoUrl}
                            onChange={(e) =>
                              setCourseForm((p) => ({
                                ...p,
                                firstLessonVideoUrl: e.target.value,
                              }))
                            }
                            className="mt-1"
                          />
                        </div>
                      </div>
                    )}

                    <Button
                      type="submit"
                      variant="animated"
                      disabled={savingCourse}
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
                <div className="grid gap-4 md:grid-cols-2">
                  {data.courses.map((course) => (
                    <Card key={course._id} className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge
                              variant={course.isPublished ? "success" : "warning"}
                            >
                              {course.isPublished ? "Published" : "Draft"}
                            </Badge>
                            <Badge variant="default">{course.category}</Badge>
                          </div>
                          <h3 className="mt-2 truncate text-base font-semibold">
                            {course.title}
                          </h3>
                          <p className="mt-1 text-xs text-zinc-400">
                            ৳{course.price.toLocaleString("en-BD")} •{" "}
                            {course.enrolledCount}/{course.seatLimit} seats
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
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
                            onClick={() => void handleDeleteCourse(course._id)}
                            className="ml-auto text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: STUDENTS & ENROLLMENTS */}
          {tab === "students" && (
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-bold">Students &amp; Enrollments</h2>
                <p className="text-xs text-zinc-400">
                  Review paid student enrollments and grant or update access.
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
                          <tr key={enr._id} className="hover:bg-white/[0.02]">
                            <td className="px-4 py-3">
                              <p className="font-medium text-white">
                                {student?.name || "Student"}
                              </p>
                              <p className="text-xs text-zinc-400">
                                {student?.email || "—"}
                              </p>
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

          {/* TAB: TEAM MANAGEMENT (OWNER ONLY) */}
          {isOwner && tab === "team" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold">
                  Academy Team (Teachers, Moderators &amp; Support)
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Add staff members for your academy. They will sign in directly
                  at{" "}
                  <span className="font-medium text-cyan-300">
                    {academyPortalUrl
                      ? `${academyPortalUrl}/login`
                      : "your-academy.shikhaibd.com/login"}
                  </span>{" "}
                  and automatically land on their role workspace (Studio or Desk).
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
                  <div className="p-8 text-center text-sm text-zinc-400">
                    Loading team members...
                  </div>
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
                          <tr key={m._id} className="hover:bg-white/[0.02]">
                            <td className="px-4 py-3">
                              <p className="font-medium text-white">{m.name}</p>
                              <p className="text-xs text-zinc-400">{m.email}</p>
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
                              {m.role === "instructor" ? "/studio" : "/desk"}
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
                    {(data.academy?.subscriptionPlan || "free").toUpperCase()}
                  </Badge>
                  <h3 className="mt-2 text-lg font-semibold">
                    Status:{" "}
                    <span className="capitalize text-emerald-400">
                      {data.academy?.subscriptionStatus || "trial"}
                    </span>
                  </h3>
                  <p className="mt-1 text-xs text-zinc-400">
                    Upgrade anytime to unlock custom domains, unlimited batches,
                    and dedicated mobile apps.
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

          {/* TAB: ACADEMY & CUSTOM DOMAIN (OWNER ONLY) */}
          {isOwner && tab === "settings" && (
            <Card className="max-w-3xl p-6">
              <h2 className="text-lg font-semibold">
                Multi-Tenant Academy &amp; Custom Domain
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Configure your white-label storefront subdomain (
                <span className="text-cyan-300">
                  {academySlug || "your-slug"}.shikhaibd.com
                </span>
                ) or connect your own custom domain.
              </p>

              <form onSubmit={handleSaveAcademy} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="ac-name">Academy Name</Label>
                    <Input
                      id="ac-name"
                      value={academyName}
                      onChange={(e) => setAcademyName(e.target.value)}
                      placeholder="e.g. Jahangir Kabir Academy"
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ac-slug">Subdomain Slug</Label>
                    <Input
                      id="ac-slug"
                      value={academySlug}
                      onChange={(e) => setAcademySlug(e.target.value)}
                      placeholder="jahangirkabir"
                      className="mt-1.5"
                    />
                  </div>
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

                <Button
                  type="submit"
                  variant="animated"
                  disabled={savingAcademy}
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

          {/* TAB: SUPPORT TICKETS (OWNER ONLY - EMBEDDED IN SIDEBAR WORKSPACE) */}
          {isOwner && tab === "support" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold">Help &amp; Support</h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Need help with billing, custom domains, or academy setup? Open
                  a ticket below.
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
                        <option value="course">Courses &amp; Students</option>
                      </select>
                    </div>

                    <div>
                      <Label htmlFor="sup-msg">Message</Label>
                      <textarea
                        id="sup-msg"
                        rows={4}
                        required
                        minLength={10}
                        value={ticketMessage}
                        onChange={(e) => setTicketMessage(e.target.value)}
                        placeholder="Describe your question or issue in detail..."
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                      />
                    </div>

                    <Button
                      type="submit"
                      variant="animated"
                      disabled={submittingTicket}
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
                    My Support Tickets ({tickets.length})
                  </h3>

                  {ticketsLoading ? (
                    <Card className="p-8 text-center text-sm text-zinc-400">
                      Loading your support tickets...
                    </Card>
                  ) : tickets.length === 0 ? (
                    <Card className="p-8 text-center text-sm text-zinc-400">
                      You have not submitted any support tickets yet.
                    </Card>
                  ) : (
                    tickets.map((t) => (
                      <Card key={t._id} className="p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-semibold text-white">
                            {t.subject}
                          </h4>
                          <Badge
                            variant={
                              t.status === "Resolved"
                                ? "success"
                                : t.status === "In Progress"
                                  ? "cyan"
                                  : "warning"
                            }
                          >
                            {t.status}
                          </Badge>
                        </div>
                        <p className="mt-2 text-sm text-zinc-300">{t.message}</p>
                        {t.adminReply && (
                          <div className="mt-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-200">
                            <strong>ShikhaiBD Reply:</strong> {t.adminReply}
                          </div>
                        )}
                      </Card>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </WorkspaceShell>
  );
}
