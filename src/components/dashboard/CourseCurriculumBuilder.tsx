"use client";

import { useState, type ChangeEvent } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  ChevronRight,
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
      return course.modules.map((mod, idx) => ({
        id: mod._id || makeId(),
        title: mod.title || `Module ${idx + 1}`,
        expanded: idx === 0,
        lessons: (mod.lessons || []).map((les, lIdx) => ({
          id: les._id || makeId(),
          title: les.title || `Lesson ${lIdx + 1}`,
          videoUrl: les.videoUrl || "",
          videoMode:
            les.videoUrl?.includes("mediadelivery.net") ? "upload" : "embed",
          textContent: les.textContent || "",
          durationMinutes: les.durationMinutes || 10,
          isFreePreview: Boolean(les.isFreePreview),
          attachments: (les.attachments || []).map((a) => ({
            title: a.title,
            fileUrl: a.fileUrl,
            fileType: a.fileType || "resource",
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

  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);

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

  const updateModule = (
    moduleId: string,
    updater: (mod: EditableModule) => EditableModule
  ) => {
    setModules((prev) =>
      prev.map((m) => (m.id === moduleId ? updater(m) : m))
    );
  };

  const moveModule = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= modules.length) return;
    setModules((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, item);
      return copy;
    });
  };

  const removeModule = (moduleId: string) => {
    setModules((prev) => prev.filter((m) => m.id !== moduleId));
  };

  const addLesson = (moduleId: string) => {
    updateModule(moduleId, (mod) => ({
      ...mod,
      expanded: true,
      lessons: [...mod.lessons, createEmptyLesson(mod.lessons.length)],
    }));
  };

  const updateLesson = (
    moduleId: string,
    lessonId: string,
    patch: Partial<EditableLesson>
  ) => {
    updateModule(moduleId, (mod) => ({
      ...mod,
      lessons: mod.lessons.map((l) =>
        l.id === lessonId ? { ...l, ...patch } : l
      ),
    }));
  };

  const moveLesson = (
    moduleId: string,
    lessonIndex: number,
    direction: -1 | 1
  ) => {
    updateModule(moduleId, (mod) => {
      const nextIndex = lessonIndex + direction;
      if (nextIndex < 0 || nextIndex >= mod.lessons.length) return mod;
      const copy = [...mod.lessons];
      const [item] = copy.splice(lessonIndex, 1);
      copy.splice(nextIndex, 0, item);
      return { ...mod, lessons: copy };
    });
  };

  const removeLesson = (moduleId: string, lessonId: string) => {
    updateModule(moduleId, (mod) => ({
      ...mod,
      lessons: mod.lessons.filter((l) => l.id !== lessonId),
    }));
  };

  const handleUploadLessonVideo = async (
    moduleId: string,
    lesson: EditableLesson,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500 * 1024 * 1024) {
      toast.error("Video file must be smaller than 500 MB.");
      return;
    }
    const key = `vid-${lesson.id}`;
    setUploadingKey(key);
    try {
      const uploaded = await api.uploadVideo(file, lesson.title || file.name);
      updateLesson(moduleId, lesson.id, { videoUrl: uploaded.embedUrl });
      toast.success("Lesson video uploaded successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not upload lesson video."
      );
    } finally {
      setUploadingKey(null);
      e.target.value = "";
    }
  };

  const handleUploadAttachment = async (
    moduleId: string,
    lesson: EditableLesson,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      toast.error("Document must be smaller than 20 MB.");
      return;
    }
    const key = `doc-${lesson.id}`;
    setUploadingKey(key);
    try {
      const uploaded = await api.uploadDocument(file);
      updateLesson(moduleId, lesson.id, {
        attachments: [
          ...lesson.attachments,
          {
            title: file.name.replace(/\.[^.]+$/, ""),
            fileUrl: uploaded.url,
            fileType: "pdf",
          },
        ],
      });
      toast.success("Resource document attached!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not upload document."
      );
    } finally {
      setUploadingKey(null);
      e.target.value = "";
    }
  };

  const addLinkAttachment = (moduleId: string, lesson: EditableLesson) => {
    updateLesson(moduleId, lesson.id, {
      attachments: [
        ...lesson.attachments,
        { title: "Resource Link", fileUrl: "", fileType: "link" },
      ],
    });
  };

  const updateAttachment = (
    moduleId: string,
    lesson: EditableLesson,
    attIndex: number,
    patch: Partial<LessonAttachment>
  ) => {
    const next = lesson.attachments.map((att, idx) =>
      idx === attIndex ? { ...att, ...patch } : att
    );
    updateLesson(moduleId, lesson.id, { attachments: next });
  };

  const removeAttachment = (
    moduleId: string,
    lesson: EditableLesson,
    attIndex: number
  ) => {
    updateLesson(moduleId, lesson.id, {
      attachments: lesson.attachments.filter((_, idx) => idx !== attIndex),
    });
  };

  const handleSaveCurriculum = async () => {
    for (const mod of modules) {
      if (mod.title.trim().length < 2) {
        toast.error("Every module must have a title (at least 2 characters).");
        return;
      }
      for (const les of mod.lessons) {
        if (les.title.trim().length < 2) {
          toast.error("Every lesson must have a title (at least 2 characters).");
          return;
        }
        for (const att of les.attachments) {
          if (!att.title.trim() || !att.fileUrl.trim()) {
            toast.error(
              `Please fill both title and URL for all resource links in "${les.title}".`
            );
            return;
          }
        }
      }
    }

    setSaving(true);
    try {
      const payloadModules = modules.map((mod, idx) => ({
        title: mod.title.trim(),
        order: idx + 1,
        lessons: mod.lessons.map((les) => ({
          title: les.title.trim(),
          videoUrl: les.videoUrl.trim() || "",
          textContent: les.textContent.trim(),
          durationMinutes: Math.max(1, Number(les.durationMinutes) || 10),
          isFreePreview: les.isFreePreview,
          attachments: les.attachments.map((att) => ({
            title: att.title.trim(),
            fileUrl: att.fileUrl.trim(),
            fileType: att.fileType || "link",
          })),
        })),
      }));

      await api.patch(`/courses/${course._id}`, { modules: payloadModules });
      toast.success("Course curriculum saved & updated live!");
      await onSaved();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save curriculum."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sticky Header Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Courses
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-white sm:text-xl">
              {course.title}
            </h2>
            <Badge variant="cyan">
              <Layers className="mr-1 h-3 w-3" />
              {modules.length} Modules • {totalLessons} Lessons
            </Badge>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Organize unlimited modules and add videos, reading notes, PDFs, or
            resource links to every lesson.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" onClick={addModule}>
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

      {/* Modules Accordion */}
      <div className="space-y-4">
        {modules.map((mod, mIdx) => (
          <Card
            key={mod.id}
            className="overflow-hidden border-white/10 bg-white/[0.02] p-0"
          >
            {/* Module Header */}
            <div className="flex flex-wrap items-center gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-3.5">
              <button
                type="button"
                onClick={() =>
                  updateModule(mod.id, (m) => ({ ...m, expanded: !m.expanded }))
                }
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white"
                aria-label={mod.expanded ? "Collapse module" : "Expand module"}
              >
                {mod.expanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>

              <span className="rounded-md bg-indigo-500/20 px-2 py-0.5 text-[11px] font-semibold text-indigo-300">
                Module {mIdx + 1}
              </span>

              <Input
                value={mod.title}
                onChange={(e) =>
                  updateModule(mod.id, (m) => ({ ...m, title: e.target.value }))
                }
                placeholder="Module title..."
                className="h-9 max-w-md flex-1 bg-black/40 text-sm font-medium"
              />

              <span className="text-xs text-zinc-400">
                {mod.lessons.length}{" "}
                {mod.lessons.length === 1 ? "lesson" : "lessons"}
              </span>

              <div className="ml-auto flex items-center gap-1">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={mIdx === 0}
                  onClick={() => moveModule(mIdx, -1)}
                  title="Move module up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={mIdx === modules.length - 1}
                  onClick={() => moveModule(mIdx, 1)}
                  title="Move module down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => removeModule(mod.id)}
                  className="text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                  title="Delete module"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {/* Lessons Inside Module */}
            {mod.expanded && (
              <div className="space-y-4 p-4">
                {mod.lessons.map((lesson, lIdx) => {
                  const parsed = parseVideoEmbed(lesson.videoUrl);
                  const isUploadingVid = uploadingKey === `vid-${lesson.id}`;
                  const isUploadingDoc = uploadingKey === `doc-${lesson.id}`;

                  return (
                    <div
                      key={lesson.id}
                      className="space-y-4 rounded-xl border border-white/10 bg-black/50 p-4"
                    >
                      {/* Lesson Top Row */}
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                          Lesson {lIdx + 1}
                        </span>
                        <Input
                          value={lesson.title}
                          onChange={(e) =>
                            updateLesson(mod.id, lesson.id, {
                              title: e.target.value,
                            })
                          }
                          placeholder="Lesson title..."
                          className="h-9 flex-1 min-w-[200px]"
                        />
                        <div className="flex items-center gap-1.5">
                          <Label className="text-[11px] text-zinc-400">
                            Min:
                          </Label>
                          <Input
                            type="number"
                            min={1}
                            max={600}
                            value={lesson.durationMinutes}
                            onChange={(e) =>
                              updateLesson(mod.id, lesson.id, {
                                durationMinutes: Number(e.target.value) || 10,
                              })
                            }
                            className="h-9 w-20"
                          />
                        </div>
                        <label className="flex cursor-pointer items-center gap-1.5 text-xs text-zinc-300">
                          <input
                            type="checkbox"
                            checked={lesson.isFreePreview}
                            onChange={(e) =>
                              updateLesson(mod.id, lesson.id, {
                                isFreePreview: e.target.checked,
                              })
                            }
                            className="h-4 w-4 accent-indigo-500"
                          />
                          Free Preview
                        </label>
                        <div className="ml-auto flex items-center gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            disabled={lIdx === 0}
                            onClick={() => moveLesson(mod.id, lIdx, -1)}
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            disabled={lIdx === mod.lessons.length - 1}
                            onClick={() => moveLesson(mod.id, lIdx, 1)}
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => removeLesson(mod.id, lesson.id)}
                            className="text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>

                      {/* Lesson Video (Embed OR Direct Upload) */}
                      <div className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-200">
                            <Video className="h-3.5 w-3.5 text-indigo-400" />
                            Lesson Video (Optional)
                          </span>
                          <div className="inline-flex rounded-lg border border-white/10 bg-black/60 p-0.5 text-[11px]">
                            <button
                              type="button"
                              onClick={() =>
                                updateLesson(mod.id, lesson.id, {
                                  videoMode: "embed",
                                })
                              }
                              className={cn(
                                "rounded-md px-2.5 py-1 font-medium transition",
                                lesson.videoMode === "embed"
                                  ? "bg-indigo-500 text-white"
                                  : "text-zinc-400 hover:text-white"
                              )}
                            >
                              YouTube / Vimeo
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateLesson(mod.id, lesson.id, {
                                  videoMode: "upload",
                                })
                              }
                              className={cn(
                                "rounded-md px-2.5 py-1 font-medium transition",
                                lesson.videoMode === "upload"
                                  ? "bg-indigo-500 text-white"
                                  : "text-zinc-400 hover:text-white"
                              )}
                            >
                              Upload Video
                            </button>
                          </div>
                        </div>

                        {lesson.videoMode === "embed" ? (
                          <div>
                            <Input
                              value={lesson.videoUrl}
                              onChange={(e) =>
                                updateLesson(mod.id, lesson.id, {
                                  videoUrl: e.target.value,
                                })
                              }
                              placeholder="Paste YouTube Unlisted or Vimeo Private URL..."
                              className="h-9 text-xs"
                            />
                            {parsed && (
                              <p className="mt-1 flex items-center gap-1 text-[11px] text-emerald-400">
                                <PlayCircle className="h-3 w-3" />
                                {parsed.provider.toUpperCase()} embed ready
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-[11px] text-zinc-400">
                              {lesson.videoUrl
                                ? "Protected video attached and ready to stream."
                                : "Upload MP4, WebM, or MOV (up to 500 MB)."}
                            </p>
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25">
                              {isUploadingVid ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <UploadCloud className="h-3.5 w-3.5" />
                              )}
                              {isUploadingVid
                                ? "Uploading..."
                                : lesson.videoUrl
                                  ? "Replace Video"
                                  : "Upload Video"}
                              <input
                                type="file"
                                accept="video/mp4,video/webm,video/quicktime,video/x-matroska"
                                onChange={(e) =>
                                  void handleUploadLessonVideo(mod.id, lesson, e)
                                }
                                disabled={isUploadingVid}
                                className="hidden"
                              />
                            </label>
                          </div>
                        )}
                      </div>

                      {/* Lesson Reading Notes / Text */}
                      <div>
                        <Label className="text-xs text-zinc-300">
                          Reading Notes / Written Content (Optional)
                        </Label>
                        <textarea
                          rows={2}
                          value={lesson.textContent}
                          onChange={(e) =>
                            updateLesson(mod.id, lesson.id, {
                              textContent: e.target.value,
                            })
                          }
                          placeholder="Write lesson summary, key formulas, homework, or instructions..."
                          className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                        />
                      </div>

                      {/* Attachments: Upload PDF/Slides OR Add External Resource Link */}
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                            <FileText className="h-3.5 w-3.5 text-cyan-400" />
                            PDF Slides &amp; Resource Links (View-Only)
                          </span>
                          <div className="flex flex-wrap gap-2">
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:bg-white/10">
                              {isUploadingDoc ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <UploadCloud className="h-3 w-3" />
                              )}
                              {isUploadingDoc ? "Uploading..." : "Upload PDF/Doc"}
                              <input
                                type="file"
                                accept=".pdf,.doc,.docx,.ppt,.pptx"
                                onChange={(e) =>
                                  void handleUploadAttachment(mod.id, lesson, e)
                                }
                                disabled={isUploadingDoc}
                                className="hidden"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => addLinkAttachment(mod.id, lesson)}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:bg-white/10"
                            >
                              <Link2 className="h-3 w-3" />
                              Add Link
                            </button>
                          </div>
                        </div>

                        {lesson.attachments.length > 0 && (
                          <div className="space-y-2">
                            {lesson.attachments.map((att, aIdx) => (
                              <div
                                key={aIdx}
                                className="flex flex-wrap items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] p-2"
                              >
                                <Input
                                  value={att.title}
                                  onChange={(e) =>
                                    updateAttachment(mod.id, lesson, aIdx, {
                                      title: e.target.value,
                                    })
                                  }
                                  placeholder="Resource title (e.g. Class Slides)"
                                  className="h-8 flex-1 min-w-[140px] text-xs"
                                />
                                <Input
                                  value={att.fileUrl}
                                  onChange={(e) =>
                                    updateAttachment(mod.id, lesson, aIdx, {
                                      fileUrl: e.target.value,
                                    })
                                  }
                                  placeholder="https://..."
                                  className="h-8 flex-[2] min-w-[180px] text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    removeAttachment(mod.id, lesson, aIdx)
                                  }
                                  className="rounded-md p-1.5 text-rose-400 hover:bg-rose-500/10"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => addLesson(mod.id)}
                  className="w-full border-dashed"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Lesson to Module {mIdx + 1}
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Bottom Quick Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <Button type="button" variant="outline" onClick={addModule}>
          <Plus className="h-4 w-4" />
          Add Another Module
        </Button>
        <Button
          type="button"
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
  );
}
