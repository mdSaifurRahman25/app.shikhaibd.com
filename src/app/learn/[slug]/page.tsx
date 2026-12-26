"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BookOpen,
  ClipboardCheck,
  CreditCard,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  Maximize2,
  Megaphone,
  MessageSquare,
  PlayCircle,
  Send,
  Loader2,
  User as UserIcon,
} from "lucide-react";
import WorkspaceShell, {
  type WorkspaceNavItem,
} from "@/components/layout/WorkspaceShell";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DynamicVideoWatermark from "@/components/courses/DynamicVideoWatermark";
import StudentAiTutorWidget from "@/components/dashboard/StudentAiTutorWidget";
import StudentExamsPanel from "@/components/dashboard/StudentExamsPanel";
import { useAuth } from "@/context/AuthContext";
import { useTenantBrand } from "@/hooks/useTenantBrand";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  LessonPlayerSkeleton,
  WorkspaceSkeleton,
} from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { parseVideoEmbed } from "@/lib/videoEmbed";
import type {
  LearningCourseData,
  LessonCommentItem,
  RichLesson,
} from "@/types/dashboard.types";

const toEmbedVideoUrl = (url?: string): string | null => {
  const parsed = parseVideoEmbed(url);
  return parsed ? parsed.embedUrl : null;
};

function LessonPlayerContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const { user } = useAuth();
  const { isTenant, displayName, brand } = useTenantBrand();
  const playerContainerRef = useRef<HTMLDivElement | null>(null);

  const [course, setCourse] = useState<LearningCourseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);

  const [comments, setComments] = useState<LessonCommentItem[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [postingComment, setPostingComment] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;

    const loadLearningCourse = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get<LearningCourseData>(`/courses/${slug}/learn`);
        if (active && res.data) {
          setCourse(res.data);
          const firstLesson = res.data.modules?.[0]?.lessons?.[0];
          if (firstLesson?._id) setActiveLessonId(firstLesson._id);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Enroll and complete payment to unlock this course."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadLearningCourse();
    return () => {
      active = false;
    };
  }, [slug]);

  const activeLesson: RichLesson | null = useMemo(() => {
    if (!course) return null;
    for (const mod of course.modules || []) {
      for (const lesson of mod.lessons || []) {
        if (lesson._id === activeLessonId) return lesson;
      }
    }
    return course.modules?.[0]?.lessons?.[0] ?? null;
  }, [course, activeLessonId]);

  const currentCourseId = course?._id;
  const currentLessonId = activeLesson?._id;

  useEffect(() => {
    if (!currentCourseId || !currentLessonId) return;
    let active = true;
    const fetchComments = async () => {
      try {
        const res = await api.get<LessonCommentItem[]>(
          `/courses/${currentCourseId}/lessons/${currentLessonId}/comments`
        );
        if (active) setComments(res.data ?? []);
      } catch {
        if (active) setComments([]);
      } finally {
        if (active) setCommentsLoading(false);
      }
    };
    void fetchComments();
    return () => {
      active = false;
    };
  }, [currentCourseId, currentLessonId]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course?._id || !activeLesson?._id || newComment.trim().length < 2) {
      return;
    }

    setPostingComment(true);
    try {
      const res = await api.post<LessonCommentItem>(
        `/courses/${course._id}/lessons/${activeLesson._id}/comments`,
        { content: newComment.trim() }
      );
      if (res.data) {
        setComments((prev) => [res.data!, ...prev]);
        setNewComment("");
      }
    } finally {
      setPostingComment(false);
    }
  };

  const embedUrl = toEmbedVideoUrl(activeLesson?.videoUrl);

  const navItems: WorkspaceNavItem[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="h-4 w-4" />,
      href: "/portal?section=overview",
      sectionLabel: "Learn",
    },
    {
      id: "courses",
      label: "My Courses",
      icon: <BookOpen className="h-4 w-4" />,
      href: "/portal?section=courses",
    },
    {
      id: "exams",
      label: "Exams & Quizzes",
      icon: <ClipboardCheck className="h-4 w-4" />,
      href: "/portal?section=exams",
    },
    {
      id: "certificates",
      label: "Certificates",
      icon: <Award className="h-4 w-4" />,
      href: "/portal?section=certificates",
    },
    {
      id: "notices",
      label: "Notices",
      icon: <Megaphone className="h-4 w-4" />,
      href: "/portal?section=notices",
    },
    {
      id: "payments",
      label: "Payments & Receipts",
      icon: <CreditCard className="h-4 w-4" />,
      href: "/portal?section=payments",
      sectionLabel: "Account & Billing",
    },
    {
      id: "support",
      label: "Academy Support",
      icon: <LifeBuoy className="h-4 w-4" />,
      href: "/portal?section=support",
    },
    {
      id: "profile",
      label: "Profile & Academic",
      icon: <UserIcon className="h-4 w-4" />,
      href: "/portal?section=profile",
    },
  ];

  return (
    <WorkspaceShell
      brandTitle={isTenant ? displayName : "Student Portal"}
      brandSubtitle="Student Learning Workspace"
      brandLogoUrl={brand?.logoUrl}
      isWhiteLabel={isTenant}
      navItems={navItems}
      activeId="courses"
      headerActions={
        <Link
          href="/portal?section=courses"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "gap-1.5"
          )}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>My Courses</span>
        </Link>
      }
    >
      <div className="space-y-6">
        <Link
          href="/portal?section=courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#57534E] transition hover:text-[#16181D]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Courses
        </Link>

        {loading && <LessonPlayerSkeleton />}

        {!loading && error && (
          <Card className="mx-auto max-w-lg border-amber-500/30 bg-amber-500/10 p-8 text-center">
            <Lock className="mx-auto h-9 w-9 text-amber-400" />
            <h1 className="mt-3 text-xl font-bold">Course Content Locked</h1>
            <p className="mt-2 text-sm text-amber-100">{error}</p>
            <Link
              href={slug ? `/courses/${slug}` : "/courses"}
              className={cn(
                buttonVariants({ variant: "animated", size: "sm" }),
                "mt-5"
              )}
            >
              View Course &amp; Enroll
            </Link>
          </Card>
        )}

        {!loading && !error && course && (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left: Video, Notes, Attachments, Q&A Comments */}
            <div className="space-y-6 lg:col-span-2">
              <div>
                <Badge variant="cyan" className="mb-2">
                  {course.category}
                </Badge>
                <h1 className="text-xl font-bold sm:text-2xl">{course.title}</h1>
                {activeLesson && (
                  <p className="mt-1 text-sm text-zinc-400">
                    Now watching:{" "}
                    <span className="font-medium text-white">
                      {activeLesson.title}
                    </span>
                  </p>
                )}
              </div>

              {/* Protected Video Player with Anti-Piracy Dynamic Floating Watermark */}
              <div
                ref={playerContainerRef}
                onContextMenu={(e) => e.preventDefault()}
                className="relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 select-none"
              >
                {embedUrl ? (
                  <>
                    <DynamicVideoWatermark
                      phone={user?.phone}
                      email={user?.email}
                      name={user?.name}
                    />
                    <button
                      type="button"
                      title="Protected Fullscreen"
                      onClick={() => {
                        const el = playerContainerRef.current;
                        if (!el) return;
                        if (document.fullscreenElement) {
                          void document.exitFullscreen();
                        } else {
                          void el.requestFullscreen();
                        }
                      }}
                      className="absolute right-3 top-3 z-30 flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/60 text-zinc-200 backdrop-blur-sm transition hover:bg-black/85 hover:text-white"
                    >
                      <Maximize2 className="h-4 w-4" />
                    </button>
                    {embedUrl.endsWith(".mp4") ? (
                      <video
                        src={embedUrl}
                        controls
                        controlsList="nodownload"
                        disablePictureInPicture
                        onContextMenu={(e) => e.preventDefault()}
                        className="aspect-video w-full"
                      />
                    ) : (
                      <iframe
                        src={embedUrl}
                        title={activeLesson?.title || "Lesson Video"}
                        className="aspect-video w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      />
                    )}
                  </>
                ) : (
                  <div className="flex aspect-video flex-col items-center justify-center p-6 text-center text-zinc-400">
                    <PlayCircle className="h-10 w-10 text-indigo-400" />
                    <p className="mt-2 text-sm">
                      This lesson focuses on reading notes and study resources
                      below.
                    </p>
                  </div>
                )}
              </div>

              {/* Reading Notes */}
              {activeLesson?.textContent && (
                <Card className="p-6">
                  <h2 className="flex items-center gap-2 text-base font-semibold">
                    <FileText className="h-4 w-4 text-indigo-400" />
                    Lesson Notes &amp; Summary
                  </h2>
                  <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                    {activeLesson.textContent}
                  </div>
                </Card>
              )}

              {/* View-Only Resources & Links (No Download) */}
              {activeLesson && activeLesson.attachments?.length > 0 && (
                <Card className="p-6">
                  <h2 className="flex items-center gap-2 text-base font-semibold">
                    <ExternalLink className="h-4 w-4 text-cyan-400" />
                    Lesson Resources &amp; Reference Links
                  </h2>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {activeLesson.attachments.map((att, idx) => (
                      <a
                        key={`${att.title}-${idx}`}
                        href={att.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm hover:border-indigo-400/50"
                      >
                        <span className="truncate font-medium text-white">
                          {att.title}
                        </span>
                        <Badge variant="muted" className="ml-2 uppercase">
                          View
                        </Badge>
                      </a>
                    ))}
                  </div>
                </Card>
              )}

              {/* Course Module Quizzes (embedded right inside the lesson player) */}
              {course?._id && (
                <StudentExamsPanel
                  modeFilter="module_quiz"
                  courseIdFilter={course._id}
                  compact
                />
              )}

              {/* Q&A Comment Box */}
              {activeLesson && (
                <Card className="p-6">
                  <h2 className="flex items-center gap-2 text-base font-semibold">
                    <MessageSquare className="h-4 w-4 text-indigo-400" />
                    Lesson Q&amp;A Discussion ({comments.length})
                  </h2>

                  <form onSubmit={handlePostComment} className="mt-4 space-y-3">
                    <textarea
                      rows={3}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Ask a question about this lesson or share a takeaway..."
                      className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-400 focus:outline-none"
                    />
                    <Button
                      type="submit"
                      variant="animated"
                      size="sm"
                      disabled={postingComment || newComment.trim().length < 2}
                      className="gap-1.5"
                    >
                      {postingComment ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Send className="h-3.5 w-3.5" />
                      )}
                      Post Comment
                    </Button>
                  </form>

                  <div className="mt-6 space-y-3">
                    {commentsLoading ? (
                      <p className="text-xs text-zinc-400">
                        Loading discussion...
                      </p>
                    ) : comments.length === 0 ? (
                      <p className="text-xs text-zinc-500">
                        No questions yet. Be the first to start the discussion!
                      </p>
                    ) : (
                      comments.map((c) => (
                        <div
                          key={c._id}
                          className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-white">
                                {c.userId?.name || "Student"}
                              </span>
                              {c.userId?.role && c.userId.role !== "student" && (
                                <Badge variant="cyan" className="text-[10px]">
                                  {c.userId.role}
                                </Badge>
                              )}
                            </div>
                            <span className="text-[11px] text-zinc-500">
                              {new Date(c.createdAt).toLocaleDateString("en-GB")}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-zinc-300">
                            {c.content}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </Card>
              )}
            </div>

            {/* Right: Curriculum Playlist */}
            <aside className="space-y-4">
              <Card className="sticky top-24 p-5">
                <h2 className="text-base font-semibold">Course Curriculum</h2>
                <div className="mt-4 space-y-4">
                  {(course.modules || []).length === 0 ? (
                    <p className="text-xs text-zinc-400">
                      Instructor is uploading lessons soon.
                    </p>
                  ) : (
                    course.modules.map((mod, mIdx) => (
                      <div key={mod._id || mIdx}>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                          Module {mod.order || mIdx + 1}: {mod.title}
                        </h3>
                        <div className="mt-2 space-y-1.5">
                          {mod.lessons.map((lesson) => {
                            const isSelected = activeLesson?._id === lesson._id;
                            return (
                              <button
                                key={lesson._id}
                                type="button"
                                onClick={() => setActiveLessonId(lesson._id)}
                                className={cn(
                                  "flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs transition",
                                  isSelected
                                    ? "border-indigo-400 bg-indigo-500/15 text-white"
                                    : "border-white/10 bg-white/[0.02] text-zinc-300 hover:border-white/25"
                                )}
                              >
                                <span className="flex items-center gap-2 truncate">
                                  <PlayCircle className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                                  <span className="truncate">{lesson.title}</span>
                                </span>
                                <span className="ml-2 shrink-0 text-[10px] text-zinc-500">
                                  {lesson.durationMinutes}m
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </aside>
          </div>
        )}
      </div>

      {course && (
        <StudentAiTutorWidget
          academyName={isTenant ? displayName : "ShikhaiBD"}
          courses={[{ _id: course._id, title: course.title }]}
        />
      )}
    </WorkspaceShell>
  );
}

export default function LearnCoursePage() {
  return (
    <Suspense fallback={<WorkspaceSkeleton />}>
      <ProtectedRoute>
        <LessonPlayerContent />
      </ProtectedRoute>
    </Suspense>
  );
}
