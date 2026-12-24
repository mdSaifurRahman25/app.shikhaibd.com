"use client";

import { useState, type ChangeEvent } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Edit3,
  FileText,
  Layers,
  Link2,
  Loader2,
  PlayCircle,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  Video,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { parseVideoEmbed } from "@/lib/videoEmbed";
import { cn } from "@/lib/utils";
import type {
  InstructorCourseRecord,
  LessonAttachment,
} from "@/types/dashboard.types";

interface EditableLesson {
  id: string;
  title: string;
  videoUrl: string;
  videoMode: "embed" | "upload";
  textContent: string;
  durationMinutes: number;
  isFreePreview: boolean;
  attachments: LessonAttachment[];
}

interface EditableModule {
  id: string;
  title: string;
  expanded: boolean;
  lessons: EditableLesson[];
}

const makeId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const createEmptyLesson = (index: number): EditableLesson => ({
  id: makeId(),
  title: `Lesson ${index + 1}`,
  videoUrl: "",
  videoMode: "embed",
  textContent: "",
  durationMinutes: 15,
  isFreePreview: false,
  attachments: [],
});

interface CourseCurriculumBuilderProps {
  course: InstructorCourseRecord;
  onBack: () => void;
  onSaved: () => Promise<void>;
}

export default function CourseCurriculumBuilder({
  course,
  onBack,
  onSaved,
}: CourseCurriculumBuilderProps) {
  const [modules, setModules] = useState<EditableModule[]>(() => {
    if (course.modules && course.modules.length > 0) {
      return [...course.modules]
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map((mod, idx) => ({
          id: mod._id || makeId(),
          title: mod.title || `Module ${idx + 1}`,
          expanded: idx === 0,
          lessons: (mod.lessons || []).map((les) => ({
            id: les._id || makeId(),
            title: les.title || "Untitled Lesson",
            videoUrl: les.videoUrl || "",
            videoMode:
              les.videoUrl &&
              !(parseVideoEmbed(les.videoUrl)?.provider || "").match(
                /youtube|vimeo|loom/
              )
                ? "upload"
                : "embed",
            textContent: les.textContent || "",
            durationMinutes: Number(les.durationMinutes) || 10,
            isFreePreview: Boolean(les.isFreePreview),
            attachments: (les.attachments || []).map((a) => ({
              title: a.title || "Resource",
              fileUrl: a.fileUrl || "",
              fileType: a.fileType || "pdf",
            })),
          })),
        }));
    }

    return [
      {
        id: makeId(),
        title: "Module 1: Getting Started",
        expanded: true,
        lessons: [createEmptyLesson(0)],
      },
    ];
  });

  // Focused 3-Step Lesson Editor Modal state
  const [editingTarget, setEditingTarget] = useState<{
    moduleId: string;
    lessonId: string;
  } | null>(null);
  const [draftLesson, setDraftLesson] = useState<EditableLesson | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [linkTitle, setLinkTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const totalLessons = modules.reduce((sum, m) => sum + m.lessons.length, 0);

  const addModule = () => {
    setModules((prev) => [
      ...prev,
      {
        id: makeId(),
        title: `Module ${prev.length + 1}: New Section`,
        expanded: true,
        lessons: [createEmptyLesson(0)],
      },
    ]);
  };

  const removeModule = (moduleId: string) => {
    if (modules.length <= 1) {
      toast.error("A course must have at least one module.");
      return;
    }
    setModules((prev) => prev.filter((m) => m.id !== moduleId));
  };

  const moveModule = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= modules.length) return;
    setModules((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const toggleModule = (moduleId: string) => {
    setModules((prev) =>
      prev.map((m) =>
        m.id === moduleId ? { ...m, expanded: !m.expanded } : m
      )
    );
  };

  const updateModuleTitle = (moduleId: string, title: string) => {
    setModules((prev) =>
      prev.map((m) => (m.id === moduleId ? { ...m, title } : m))
    );
  };

  const openLessonEditor = (moduleId: string, lesson: EditableLesson) => {
    setEditingTarget({ moduleId, lessonId: lesson.id });
    setDraftLesson({
      ...lesson,
      attachments: [...lesson.attachments],
    });
    setLinkTitle("");
    setLinkUrl("");
  };

  const addAndEditLesson = (moduleId: string) => {
    const targetMod = modules.find((m) => m.id === moduleId);
    const newLesson = createEmptyLesson(targetMod?.lessons.length ?? 0);
    setModules((prev) =>
      prev.map((m) =>
        m.id === moduleId
          ? { ...m, expanded: true, lessons: [...m.lessons, newLesson] }
          : m
      )
    );
    openLessonEditor(moduleId, newLesson);
  };

  const removeLesson = (moduleId: string, lessonId: string) => {
    setModules((prev) =>
      prev.map((m) =>
        m.id === moduleId
          ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) }
          : m
      )
    );
  };

  const moveLesson = (moduleId: string, index: number, direction: -1 | 1) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        const target = index + direction;
        if (target < 0 || target >= m.lessons.length) return m;
        const nextLessons = [...m.lessons];
        const [moved] = nextLessons.splice(index, 1);
        nextLessons.splice(target, 0, moved);
        return { ...m, lessons: nextLessons };
      })
    );
  };

  const handleUploadDraftVideo = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !draftLesson) return;
    setUploadingVideo(true);
    try {
      const uploaded = await api.uploadVideo(file, draftLesson.title);
      if (uploaded.embedUrl) {
        setDraftLesson((prev) =>
          prev
            ? { ...prev, videoUrl: uploaded.embedUrl, videoMode: "upload" }
            : prev
        );
        toast.success("Lesson video uploaded!");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not upload video."
      );
    } finally {
      setUploadingVideo(false);
      e.target.value = "";
    }
  };

  const handleUploadDraftDoc = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !draftLesson) return;
    setUploadingDoc(true);
    try {
      const uploaded = await api.uploadDocument(file);
      if (uploaded.url) {
        setDraftLesson((prev) =>
          prev
            ? {
                ...prev,
                attachments: [
                  ...prev.attachments,
                  {
                    title: uploaded.originalName || file.name,
                    fileUrl: uploaded.url,
                    fileType: "pdf",
                  },
                ],
              }
            : prev
        );
        toast.success("Resource file uploaded!");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not upload resource file."
      );
    } finally {
      setUploadingDoc(false);
      e.target.value = "";
    }
  };

  const handleAddDraftLink = () => {
    const cleanUrl = linkUrl.trim();
    if (!cleanUrl) {
      toast.error("Please enter a valid resource URL.");
      return;
    }
    setDraftLesson((prev) =>
      prev
        ? {
            ...prev,
            attachments: [
              ...prev.attachments,
              {
                title: linkTitle.trim() || "External Resource",
                fileUrl: cleanUrl,
                fileType: "link",
              },
            ],
          }
        : prev
    );
    setLinkTitle("");
    setLinkUrl("");
  };

  const handleApplyLessonDraft = () => {
    if (!editingTarget || !draftLesson) return;
    if (!draftLesson.title.trim()) {
      toast.error("Lesson title cannot be empty.");
      return;
    }
    setModules((prev) =>
      prev.map((m) =>
        m.id === editingTarget.moduleId
          ? {
              ...m,
              lessons: m.lessons.map((l) =>
                l.id === editingTarget.lessonId ? draftLesson : l
              ),
            }
          : m
      )
    );
    setEditingTarget(null);
    setDraftLesson(null);
    toast.success("Lesson updated! Click Save Curriculum to publish.");
  };

  const handleSaveCurriculum = async () => {
    if (modules.length === 0) {
      toast.error("Please add at least one module.");
      return;
    }

    const payloadModules = modules.map((mod, idx) => ({
      title: mod.title.trim() || `Module ${idx + 1}`,
      order: idx + 1,
      lessons: mod.lessons.map((les, lIdx) => ({
        title: les.title.trim() || `Lesson ${lIdx + 1}`,
        videoUrl: les.videoUrl.trim() || undefined,
        textContent: les.textContent.trim() || undefined,
        durationMinutes: Math.max(1, Number(les.durationMinutes) || 10),
        isFreePreview: Boolean(les.isFreePreview),
        attachments: les.attachments.filter((a) => a.fileUrl.trim()),
      })),
    }));

    setSaving(true);
    try {
      await api.patch(`/courses/${course._id}`, { modules: payloadModules });
      toast.success("Curriculum saved successfully!");
      await onSaved();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save curriculum."
      );
    } finally {
      setSaving(false);
    }
  };

  const draftEmbedPreview = draftLesson?.videoUrl
    ? parseVideoEmbed(draftLesson.videoUrl)
    : null;

  return (
    <div className="space-y-5">
      {/* Clean Sticky Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-2 inline-flex cursor-pointer items-center gap-1.5 text-xs text-zinc-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Courses
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-white">{course.title}</h2>
            <Badge variant="cyan">
              <Layers className="mr-1 h-3 w-3" />
              {modules.length} Modules • {totalLessons} Lessons
            </Badge>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Organize modules below, then click <strong>Edit</strong> on any
            lesson to add its video, notes, or PDF slides.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={addModule}
          >
            <Plus className="h-4 w-4" />
            Add Module
          </Button>
          <Button
            type="button"
            size="sm"
            variant="animated"
            disabled={saving}
            onClick={() => void handleSaveCurriculum()}
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? "Saving..." : "Save Curriculum"}
          </Button>
        </div>
      </div>

      {/* Compact Module Accordions with Slim 1-Line Lessons */}
      <div className="space-y-3">
        {modules.map((mod, modIdx) => (
          <Card key={mod.id} className="overflow-hidden">
            {/* Module Header */}
            <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] bg-white/[0.02] px-4 py-3">
              <button
                type="button"
                onClick={() => toggleModule(mod.id)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08]"
              >
                {mod.expanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>

              <Badge variant="default" className="shrink-0">
                Module {modIdx + 1}
              </Badge>

              <input
                value={mod.title}
                onChange={(e) => updateModuleTitle(mod.id, e.target.value)}
                placeholder="Module title..."
                className="h-8 min-w-[200px] flex-1 rounded-lg border border-white/10 bg-black/40 px-3 text-sm font-medium text-white outline-none focus:border-indigo-500"
              />

              <span className="text-xs text-zinc-400">
                {mod.lessons.length} lesson{mod.lessons.length === 1 ? "" : "s"}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="Move module up"
                  disabled={modIdx === 0}
                  onClick={() => moveModule(modIdx, -1)}
                  className="cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Move module down"
                  disabled={modIdx === modules.length - 1}
                  onClick={() => moveModule(modIdx, 1)}
                  className="cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Delete module"
                  onClick={() => removeModule(mod.id)}
                  className="cursor-pointer rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/15"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Compact Lesson List */}
            {mod.expanded && (
              <div className="divide-y divide-white/[0.06] px-4 py-2">
                {mod.lessons.length === 0 ? (
                  <p className="py-4 text-center text-xs text-zinc-500">
                    No lessons in this module yet. Click &ldquo;+ Add Lesson&rdquo; below.
                  </p>
                ) : (
                  mod.lessons.map((les, lesIdx) => (
                    <div
                      key={les.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-indigo-500/15 text-[11px] font-semibold text-indigo-300">
                          {lesIdx + 1}
                        </span>
                        <span className="truncate font-medium text-white">
                          {les.title}
                        </span>
                        <span className="shrink-0 text-xs text-zinc-500">
                          {les.durationMinutes}m
                        </span>
                        {les.videoUrl && (
                          <Badge variant="default" className="hidden sm:inline-flex">
                            <PlayCircle className="mr-1 h-3 w-3 text-cyan-400" />
                            Video
                          </Badge>
                        )}
                        {les.attachments.length > 0 && (
                          <Badge variant="default" className="hidden sm:inline-flex">
                            <FileText className="mr-1 h-3 w-3 text-violet-400" />
                            {les.attachments.length} file
                          </Badge>
                        )}
                        {les.isFreePreview && (
                          <Badge variant="success">Free Preview</Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => openLessonEditor(mod.id, les)}
                          className="h-7 px-2.5 text-xs"
                        >
                          <Edit3 className="h-3 w-3" />
                          Edit
                        </Button>
                        <button
                          type="button"
                          title="Move lesson up"
                          disabled={lesIdx === 0}
                          onClick={() => moveLesson(mod.id, lesIdx, -1)}
                          className="cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Move lesson down"
                          disabled={lesIdx === mod.lessons.length - 1}
                          onClick={() => moveLesson(mod.id, lesIdx, 1)}
                          className="cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete lesson"
                          onClick={() => removeLesson(mod.id, les.id)}
                          className="cursor-pointer rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}

                <div className="py-2.5">
                  <button
                    type="button"
                    onClick={() => addAndEditLesson(mod.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-indigo-500/40 bg-indigo-500/[0.06] px-3 py-1.5 text-xs font-medium text-indigo-300 transition hover:bg-indigo-500/15 hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Lesson to Module {modIdx + 1}
                  </button>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Focused 3-Step Lesson Editor Modal */}
      {editingTarget && draftLesson && (
        <div className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E8E4DC] bg-white p-6 text-[#16181D] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EFECE6] pb-4">
              <div>
                <h3 className="font-serif text-xl font-bold text-[#16181D]">
                  Edit Lesson
                </h3>
                <p className="text-xs text-[#57534E]">
                  Complete the 3 clear steps below, then click Done.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingTarget(null);
                  setDraftLesson(null);
                }}
                className="cursor-pointer rounded-lg p-1.5 text-[#78716C] hover:bg-[#F7F5F0] hover:text-[#16181D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-6">
              {/* Step 1: Basics */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                    1
                  </span>
                  <h4 className="text-sm font-semibold text-white">
                    Lesson Title &amp; Preview Settings
                  </h4>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <Label htmlFor="les-title">Lesson Title</Label>
                    <Input
                      id="les-title"
                      value={draftLesson.title}
                      onChange={(e) =>
                        setDraftLesson({ ...draftLesson, title: e.target.value })
                      }
                      placeholder="e.g. Chapter 1: Vectors Explained"
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="les-dur">Duration (min)</Label>
                    <Input
                      id="les-dur"
                      type="number"
                      min={1}
                      value={draftLesson.durationMinutes}
                      onChange={(e) =>
                        setDraftLesson({
                          ...draftLesson,
                          durationMinutes: Number(e.target.value) || 1,
                        })
                      }
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
                  <input
                    type="checkbox"
                    checked={draftLesson.isFreePreview}
                    onChange={(e) =>
                      setDraftLesson({
                        ...draftLesson,
                        isFreePreview: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-white/20 bg-black accent-indigo-500"
                  />
                  Allow public Free Preview (anyone can watch before enrolling)
                </label>
              </div>

              {/* Step 2: Video */}
              <div className="space-y-3 border-t border-white/10 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-600 text-xs font-bold text-white">
                      2
                    </span>
                    <h4 className="text-sm font-semibold text-white">
                      Lesson Video (Optional)
                    </h4>
                  </div>
                  <div className="flex rounded-lg border border-white/10 bg-black/50 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setDraftLesson({ ...draftLesson, videoMode: "embed" })
                      }
                      className={cn(
                        "cursor-pointer rounded-md px-2.5 py-1 font-medium transition",
                        draftLesson.videoMode === "embed"
                          ? "bg-indigo-600 text-white"
                          : "text-zinc-400 hover:text-white"
                      )}
                    >
                      YouTube / Vimeo
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftLesson({ ...draftLesson, videoMode: "upload" })
                      }
                      className={cn(
                        "cursor-pointer rounded-md px-2.5 py-1 font-medium transition",
                        draftLesson.videoMode === "upload"
                          ? "bg-indigo-600 text-white"
                          : "text-zinc-400 hover:text-white"
                      )}
                    >
                      Upload Video
                    </button>
                  </div>
                </div>

                {draftLesson.videoMode === "embed" ? (
                  <div>
                    <Input
                      value={draftLesson.videoUrl}
                      onChange={(e) =>
                        setDraftLesson({
                          ...draftLesson,
                          videoUrl: e.target.value,
                        })
                      }
                      placeholder="https://www.youtube.com/watch?v=... or Vimeo link"
                    />
                    {draftEmbedPreview && draftLesson.videoUrl.trim() && (
                      <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {draftEmbedPreview.provider.toUpperCase()} embed ready
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white hover:border-indigo-500/40 hover:bg-indigo-500/10">
                      {uploadingVideo ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Video className="h-4 w-4 text-cyan-400" />
                      )}
                      <span>
                        {uploadingVideo ? "Uploading Video..." : "Choose MP4 / Video"}
                      </span>
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        disabled={uploadingVideo}
                        onChange={(e) => void handleUploadDraftVideo(e)}
                      />
                    </label>
                    {draftLesson.videoUrl && (
                      <span className="truncate text-xs text-emerald-400">
                        Video attached ✓
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Step 3: Notes & PDF Resources */}
              <div className="space-y-3 border-t border-white/10 pt-5">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-600 text-xs font-bold text-white">
                    3
                  </span>
                  <h4 className="text-sm font-semibold text-white">
                    Reading Notes &amp; PDF Resources (Optional)
                  </h4>
                </div>

                <textarea
                  rows={3}
                  value={draftLesson.textContent}
                  onChange={(e) =>
                    setDraftLesson({
                      ...draftLesson,
                      textContent: e.target.value,
                    })
                  }
                  placeholder="Write summary notes, formulas, or instructions for students..."
                  className="w-full rounded-xl border border-white/15 bg-black/60 p-3 text-sm text-white outline-none focus:border-indigo-500"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 hover:border-indigo-500/40 hover:bg-indigo-500/10">
                    {uploadingDoc ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <UploadCloud className="h-3.5 w-3.5 text-cyan-400" />
                    )}
                    <span>{uploadingDoc ? "Uploading..." : "Upload PDF / Slides"}</span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.ppt,.pptx"
                      className="hidden"
                      disabled={uploadingDoc}
                      onChange={(e) => void handleUploadDraftDoc(e)}
                    />
                  </label>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    value={linkTitle}
                    onChange={(e) => setLinkTitle(e.target.value)}
                    placeholder="Resource title (e.g. Formula Sheet)"
                    className="h-9 text-xs"
                  />
                  <Input
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://..."
                    className="h-9 text-xs"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleAddDraftLink}
                    className="shrink-0"
                  >
                    <Link2 className="h-3.5 w-3.5" />
                    Add Link
                  </Button>
                </div>

                {draftLesson.attachments.length > 0 && (
                  <div className="space-y-1.5">
                    {draftLesson.attachments.map((att, idx) => (
                      <div
                        key={`${att.fileUrl}-${idx}`}
                        className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs"
                      >
                        <span className="truncate text-zinc-200">
                          {att.title}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftLesson({
                              ...draftLesson,
                              attachments: draftLesson.attachments.filter(
                                (_, i) => i !== idx
                              ),
                            })
                          }
                          className="cursor-pointer text-rose-400 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-white/10 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingTarget(null);
                  setDraftLesson(null);
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="animated"
                disabled={uploadingVideo || uploadingDoc}
                onClick={handleApplyLessonDraft}
              >
                Done Editing Lesson
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
