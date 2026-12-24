"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  DollarSign,
  Edit3,
  ExternalLink,
  Globe,
  Loader2,
  Plus,
  Save,
  Trash2,
  Users,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type {
  InstructorCourseRecord,
  InstructorDashboardData,
} from "@/types/dashboard.types";

type ActiveTab = "courses" | "students" | "academy";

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
  firstLessonNotes: "Welcome to the course! Watch this intro and review the syllabus.",
};

function InstructorDashboardContent() {
  const [tab, setTab] = useState<ActiveTab>("courses");
  const [data, setData] = useState<InstructorDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Course CRUD state
  const [showForm, setShowForm] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseForm, setCourseForm] = useState(EMPTY_COURSE_FORM);
  const [savingCourse, setSavingCourse] = useState(false);
  const [courseMsg, setCourseMsg] = useState<string | null>(null);

  // Enrollment action state
  const [updatingEnrollmentId, setUpdatingEnrollmentId] = useState<string | null>(
    null
  );

  // Academy Builder state
  const [academyName, setAcademyName] = useState("");
  const [academySlug, setAcademySlug] = useState("");
  const [customDomain, setCustomDomain] = useState("");
  const [tagline, setTagline] = useState("");
  const [bio, setBio] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [savingAcademy, setSavingAcademy] = useState(false);
  const [academyMsg, setAcademyMsg] = useState<string | null>(null);
  const [academyErr, setAcademyErr] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<InstructorDashboardData>("/dashboard/instructor");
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
      setError(
        err instanceof Error ? err.message : "Could not load instructor dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const startCreateCourse = () => {
    setEditingCourseId(null);
    setCourseForm(EMPTY_COURSE_FORM);
    setCourseMsg(null);
    setShowForm(true);
  };

  const startEditCourse = (c: InstructorCourseRecord) => {
    setEditingCourseId(c._id);
    setCourseForm({
      ...EMPTY_COURSE_FORM,
      title: c.title,
      category: c.category,
      level: c.level,
      price: String(c.price),
      seatLimit: String(c.seatLimit),
      thumbnail: c.thumbnail,
      description: c.description,
    });
    setCourseMsg(null);
    setShowForm(true);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCourse(true);
    setCourseMsg(null);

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
        setCourseMsg("Course updated successfully!");
        toast.success("Course updated successfully!");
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
                  title: courseForm.firstLessonTitle.trim() || "Introduction",
                  videoUrl: courseForm.firstLessonVideoUrl.trim() || undefined,
                  textContent: courseForm.firstLessonNotes.trim(),
                  durationMinutes: 15,
                  isFreePreview: true,
                  attachments: [],
                },
              ],
            },
          ],
        });
        setCourseMsg("New course published successfully!");
        toast.success("New course published!");
      }
      setShowForm(false);
      setEditingCourseId(null);
      await loadDashboard();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save course.";
      setCourseMsg(msg);
      toast.error(msg);
    } finally {
      setSavingCourse(false);
    }
  };

  const handleDeleteCourse = async (courseId: string, title: string) => {
    if (!window.confirm(`Delete "${title}" permanently?`)) return;
    try {
      await api.delete(`/courses/${courseId}`);
      toast.success(`Deleted "${title}".`);
      await loadDashboard();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not delete course.";
      setCourseMsg(msg);
      toast.error(msg);
    }
  };

  const handleEnrollmentStatus = async (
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
        err instanceof Error ? err.message : "Could not update enrollment status."
      );
    } finally {
      setUpdatingEnrollmentId(null);
    }
  };

  const handleSaveAcademy = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAcademy(true);
    setAcademyMsg(null);
    setAcademyErr(null);

    try {
      await api.patch("/users/me/academy", {
        academyName: academyName.trim() || undefined,
        academySlug: academySlug.trim().toLowerCase() || undefined,
        customDomain: customDomain.trim().toLowerCase(),
        academyBrand: {
          tagline: tagline.trim(),
          bio: bio.trim(),
          whatsapp: whatsapp.trim(),
        },
      });
      setAcademyMsg("Academy & domain settings saved successfully!");
      toast.success("Academy settings saved!");
      await loadDashboard();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not update academy settings.";
      setAcademyErr(msg);
      toast.error(msg);
    } finally {
      setSavingAcademy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-black text-white">
      <SoftBackdrop />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge variant="cyan" className="mb-2">
              Instructor &amp; Academy Studio
            </Badge>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {data?.academy?.academyName || "Instructor Dashboard"}
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Manage your courses, approve students, and configure your
              multi-tenant academy storefront.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {data?.academy?.academySlug && (
              <Link
                href={`/academy/${data.academy.academySlug}`}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "gap-1.5"
                )}
              >
                <Globe className="h-4 w-4" />
                View My Storefront
              </Link>
            )}
            <Button
              variant="animated"
              size="sm"
              onClick={() => {
                setTab("courses");
                startCreateCourse();
              }}
              className="gap-1.5"
            >
              <Plus className="h-4 w-4" />
              New Course
            </Button>
          </div>
        </div>

        {loading && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <Card className="mt-8 border-rose-500/30 bg-rose-500/10 p-6 text-center">
            <AlertCircle className="mx-auto h-7 w-7 text-rose-400" />
            <p className="mt-2 text-sm text-rose-200">{error}</p>
          </Card>
        )}

        {!loading && !error && data && (
          <>
            {/* 4 Real Stats */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Total Courses</span>
                  <BookOpen className="h-4 w-4 text-indigo-400" />
                </div>
                <p className="mt-2 text-3xl font-bold">
                  {data.stats.totalCourses}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {data.stats.publishedCourses} published
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Enrolled Students</span>
                  <Users className="h-4 w-4 text-cyan-400" />
                </div>
                <p className="mt-2 text-3xl font-bold">
                  {data.stats.totalStudents}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Paid &amp; approved seats
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Awaiting Approval</span>
                  <Clock className="h-4 w-4 text-amber-400" />
                </div>
                <p className="mt-2 text-3xl font-bold">
                  {data.stats.pendingApprovals}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Paid enrollments to review
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Total Earnings</span>
                  <DollarSign className="h-4 w-4 text-emerald-400" />
                </div>
                <p className="mt-2 text-3xl font-bold">
                  ৳{data.stats.totalEarningsBDT.toLocaleString("en-BD")}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Plan: {data.academy?.subscriptionPlan?.toUpperCase() || "FREE"}
                </p>
              </Card>
            </div>

            {/* Navigation Tabs */}
            <div className="mt-8 flex flex-wrap gap-2 border-b border-white/10 pb-3">
              {(
                [
                  { id: "courses", label: `My Courses (${data.courses.length})` },
                  {
                    id: "students",
                    label: `Enrolled Students (${data.enrollments.length})`,
                  },
                  { id: "academy", label: "My Academy & Custom Domain" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "rounded-xl px-4 py-2 text-xs font-semibold transition",
                    tab === item.id
                      ? "bg-indigo-600 text-white"
                      : "bg-white/[0.04] text-zinc-400 hover:text-white"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* TAB 1: MY COURSES */}
            {tab === "courses" && (
              <div className="mt-6 space-y-6">
                {courseMsg && (
                  <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3 text-sm text-indigo-200">
                    {courseMsg}
                  </div>
                )}

                {showForm && (
                  <Card className="p-6">
                    <h2 className="text-base font-semibold">
                      {editingCourseId ? "Edit Course" : "Publish a New Course"}
                    </h2>
                    <form
                      onSubmit={handleSaveCourse}
                      className="mt-4 grid gap-4 sm:grid-cols-2"
                    >
                      <div className="sm:col-span-2">
                        <Label htmlFor="cTitle">Course Title</Label>
                        <Input
                          id="cTitle"
                          required
                          value={courseForm.title}
                          onChange={(e) =>
                            setCourseForm({ ...courseForm, title: e.target.value })
                          }
                          placeholder="e.g. Complete HSC Physics Batch 2026"
                          className="mt-1.5"
                        />
                      </div>

                      <div>
                        <Label htmlFor="cCategory">Category</Label>
                        <Input
                          id="cCategory"
                          required
                          value={courseForm.category}
                          onChange={(e) =>
                            setCourseForm({
                              ...courseForm,
                              category: e.target.value,
                            })
                          }
                          className="mt-1.5"
                        />
                      </div>

                      <div>
                        <Label htmlFor="cLevel">Level</Label>
                        <select
                          id="cLevel"
                          value={courseForm.level}
                          onChange={(e) =>
                            setCourseForm({
                              ...courseForm,
                              level: e.target.value as
                                | "beginner"
                                | "intermediate"
                                | "advanced",
                            })
                          }
                          className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-zinc-950 px-3 text-sm text-white"
                        >
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="cPrice">Price (BDT — 0 for Free)</Label>
                        <Input
                          id="cPrice"
                          type="number"
                          min={0}
                          required
                          value={courseForm.price}
                          onChange={(e) =>
                            setCourseForm({ ...courseForm, price: e.target.value })
                          }
                          className="mt-1.5"
                        />
                      </div>

                      <div>
                        <Label htmlFor="cSeats">Batch Seat Limit</Label>
                        <Input
                          id="cSeats"
                          type="number"
                          min={1}
                          required
                          value={courseForm.seatLimit}
                          onChange={(e) =>
                            setCourseForm({
                              ...courseForm,
                              seatLimit: e.target.value,
                            })
                          }
                          className="mt-1.5"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <Label htmlFor="cThumb">Thumbnail URL</Label>
                        <Input
                          id="cThumb"
                          value={courseForm.thumbnail}
                          onChange={(e) =>
                            setCourseForm({
                              ...courseForm,
                              thumbnail: e.target.value,
                            })
                          }
                          className="mt-1.5"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <Label htmlFor="cDesc">Description</Label>
                        <textarea
                          id="cDesc"
                          required
                          rows={3}
                          value={courseForm.description}
                          onChange={(e) =>
                            setCourseForm({
                              ...courseForm,
                              description: e.target.value,
                            })
                          }
                          className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white"
                        />
                      </div>

                      {!editingCourseId && (
                        <>
                          <div>
                            <Label htmlFor="mTitle">First Module Title</Label>
                            <Input
                              id="mTitle"
                              value={courseForm.firstModuleTitle}
                              onChange={(e) =>
                                setCourseForm({
                                  ...courseForm,
                                  firstModuleTitle: e.target.value,
                                })
                              }
                              className="mt-1.5"
                            />
                          </div>
                          <div>
                            <Label htmlFor="lTitle">First Lesson Title</Label>
                            <Input
                              id="lTitle"
                              value={courseForm.firstLessonTitle}
                              onChange={(e) =>
                                setCourseForm({
                                  ...courseForm,
                                  firstLessonTitle: e.target.value,
                                })
                              }
                              className="mt-1.5"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <Label htmlFor="lVideo">
                              First Lesson Video URL (YouTube / MP4)
                            </Label>
                            <Input
                              id="lVideo"
                              value={courseForm.firstLessonVideoUrl}
                              onChange={(e) =>
                                setCourseForm({
                                  ...courseForm,
                                  firstLessonVideoUrl: e.target.value,
                                })
                              }
                              className="mt-1.5"
                            />
                          </div>
                        </>
                      )}

                      <div className="flex gap-2 sm:col-span-2">
                        <Button
                          type="submit"
                          variant="animated"
                          disabled={savingCourse}
                          className="gap-1.5"
                        >
                          {savingCourse ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Save className="h-4 w-4" />
                          )}
                          {editingCourseId ? "Update Course" : "Publish Course"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setShowForm(false)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </Card>
                )}

                {data.courses.length === 0 ? (
                  <Card className="p-8 text-center text-sm text-zinc-400">
                    You have not created any courses yet. Click &ldquo;New
                    Course&rdquo; above to publish your first batch!
                  </Card>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {data.courses.map((c) => (
                      <Card key={c._id} className="p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap gap-1.5">
                              <Badge variant="default">{c.category}</Badge>
                              <Badge variant="muted">{c.level}</Badge>
                            </div>
                            <h3 className="mt-2 truncate text-base font-semibold">
                              {c.title}
                            </h3>
                            <p className="mt-1 text-xs text-zinc-400">
                              ৳{c.price.toLocaleString("en-BD")} •{" "}
                              {c.enrolledCount}/{c.seatLimit} seats filled
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                          <Link
                            href={`/courses/${c.slug}`}
                            className={cn(
                              buttonVariants({ variant: "outline", size: "sm" }),
                              "gap-1"
                            )}
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            View
                          </Link>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => startEditCourse(c)}
                            className="gap-1"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => void handleDeleteCourse(c._id, c.title)}
                            className="gap-1 text-rose-300 hover:text-rose-200"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: ENROLLED STUDENTS */}
            {tab === "students" && (
              <div className="mt-6">
                {data.enrollments.length === 0 ? (
                  <Card className="p-8 text-center text-sm text-zinc-400">
                    No students have enrolled in your courses yet.
                  </Card>
                ) : (
                  <Card className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-white/10 text-xs uppercase text-zinc-400">
                        <tr>
                          <th className="px-4 py-3">Student</th>
                          <th className="px-4 py-3">Course</th>
                          <th className="px-4 py-3">Fee</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {data.enrollments.map((enr) => (
                          <tr key={enr._id} className="hover:bg-white/[0.02]">
                            <td className="px-4 py-3">
                              <p className="font-medium text-white">
                                {enr.studentId?.name || "Student"}
                              </p>
                              <p className="text-xs text-zinc-400">
                                {enr.studentId?.email}
                              </p>
                            </td>
                            <td className="px-4 py-3 text-zinc-200">
                              {enr.courseId?.title || "Course"}
                            </td>
                            <td className="px-4 py-3 font-medium">
                              ৳{enr.amount.toLocaleString("en-BD")}
                            </td>
                            <td className="px-4 py-3">
                              <Badge
                                variant={
                                  enr.status === "Approved" ||
                                  enr.status === "Completed"
                                    ? "success"
                                    : enr.status === "Paid"
                                      ? "cyan"
                                      : enr.status === "Pending"
                                        ? "warning"
                                        : "destructive"
                                }
                              >
                                {enr.status}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex justify-end gap-1.5">
                                {enr.status === "Paid" && (
                                  <Button
                                    size="sm"
                                    variant="animated"
                                    disabled={updatingEnrollmentId === enr._id}
                                    onClick={() =>
                                      void handleEnrollmentStatus(
                                        enr._id,
                                        "Approved"
                                      )
                                    }
                                  >
                                    Approve
                                  </Button>
                                )}
                                {enr.status === "Approved" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={updatingEnrollmentId === enr._id}
                                    onClick={() =>
                                      void handleEnrollmentStatus(
                                        enr._id,
                                        "Completed"
                                      )
                                    }
                                  >
                                    Complete
                                  </Button>
                                )}
                                {(enr.status === "Paid" ||
                                  enr.status === "Approved") && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={updatingEnrollmentId === enr._id}
                                    onClick={() =>
                                      void handleEnrollmentStatus(
                                        enr._id,
                                        "Cancelled"
                                      )
                                    }
                                    className="text-rose-300"
                                  >
                                    Cancel
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Card>
                )}
              </div>
            )}

            {/* TAB 3: MY ACADEMY & CUSTOM DOMAIN */}
            {tab === "academy" && (
              <Card className="mt-6 max-w-3xl p-6">
                <h2 className="text-base font-semibold">
                  Multi-Tenant Academy &amp; White-Label Custom Domain
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Launch immediately on your free{" "}
                  <code className="text-indigo-300">*.shikhaibd.com</code>{" "}
                  subdomain, and attach your own domain (e.g.{" "}
                  <code className="text-cyan-300">jahangirkabir.com</code>)
                  anytime.
                </p>

                <form onSubmit={handleSaveAcademy} className="mt-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="acName">Academy / Institute Name</Label>
                      <Input
                        id="acName"
                        value={academyName}
                        onChange={(e) => setAcademyName(e.target.value)}
                        placeholder="e.g. Jahangir Kabir Academy"
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="acSlug">
                        Free Subdomain (slug.shikhaibd.com)
                      </Label>
                      <Input
                        id="acSlug"
                        value={academySlug}
                        onChange={(e) => setAcademySlug(e.target.value)}
                        placeholder="e.g. jahangirkabir"
                        className="mt-1.5"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="acDomain">
                      Custom White-Label Domain (Optional)
                    </Label>
                    <Input
                      id="acDomain"
                      value={customDomain}
                      onChange={(e) => setCustomDomain(e.target.value)}
                      placeholder="e.g. jahangirkabir.com"
                      className="mt-1.5"
                    />
                    <p className="mt-1.5 text-[11px] text-zinc-500">
                      Point an <strong>A Record</strong> for your domain to{" "}
                      <code className="text-zinc-300">187.7.22.33</code>. Once
                      verified, students visiting your domain will see your full
                      academy directly on your own URL.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="acTagline">Tagline</Label>
                      <Input
                        id="acTagline"
                        value={tagline}
                        onChange={(e) => setTagline(e.target.value)}
                        placeholder="Bangladesh's Best Online Coaching"
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="acWhatsapp">WhatsApp Support Number</Label>
                      <Input
                        id="acWhatsapp"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="+88017XXXXXXXX"
                        className="mt-1.5"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="acBio">Academy Bio</Label>
                    <textarea
                      id="acBio"
                      rows={3}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>

                  {academyErr && (
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                      {academyErr}
                    </div>
                  )}
                  {academyMsg && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span>{academyMsg}</span>
                    </div>
                  )}

                  <Button
                    type="submit"
                    variant="animated"
                    disabled={savingAcademy}
                    className="gap-2"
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
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function InstructorDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-black text-zinc-400">
          Loading instructor dashboard...
        </div>
      }
    >
      <ProtectedRoute allowedRoles={["instructor", "moderator", "admin"]}>
        <InstructorDashboardContent />
      </ProtectedRoute>
    </Suspense>
  );
}
