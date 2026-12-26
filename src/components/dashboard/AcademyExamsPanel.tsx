"use client";

import { useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
  Pencil,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
  Trophy,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type {
  ExamLeaderboardRow,
  ExamMode,
  ExamQuestionDraft,
  ManagerExamItem,
} from "@/types/exam.types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/Skeleton";

interface SimpleCourseOption {
  _id: string;
  title: string;
}

interface AcademyExamsPanelProps {
  courses: SimpleCourseOption[];
}

type ExamSubTab = "list" | "builder" | "leaderboard";

const EMPTY_QUESTION = (): ExamQuestionDraft => ({
  question: "",
  options: ["", "", "", ""],
  correctOptionIndex: 0,
  explanation: "",
  topic: "",
});

const formatDuration = (sec: number): string => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s}s`;
};

export default function AcademyExamsPanel({ courses }: AcademyExamsPanelProps) {
  const [subTab, setSubTab] = useState<ExamSubTab>("list");
  const [exams, setExams] = useState<ManagerExamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Builder form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [mode, setMode] = useState<ExamMode>("model_test");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Model Test");
  const [courseId, setCourseId] = useState("");
  const [moduleIndex, setModuleIndex] = useState("0");
  const [durationMinutes, setDurationMinutes] = useState("20");
  const [marksPerQuestion, setMarksPerQuestion] = useState("1");
  const [negativeMarking, setNegativeMarking] = useState("0.25");
  const [maxAttempts, setMaxAttempts] = useState("1");
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [isPublished, setIsPublished] = useState(true);
  const [questions, setQuestions] = useState<ExamQuestionDraft[]>([
    EMPTY_QUESTION(),
  ]);

  // Leaderboard viewer state
  const [selectedLbExam, setSelectedLbExam] = useState<ManagerExamItem | null>(
    null
  );
  const [leaderboard, setLeaderboard] = useState<ExamLeaderboardRow[]>([]);
  const [loadingLb, setLoadingLb] = useState(false);

  const fetchExams = async () => {
    const res = await api.get<ManagerExamItem[]>("/exams/manage");
    setExams(res.data || []);
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const res = await api.get<ManagerExamItem[]>("/exams/manage");
        if (active) setExams(res.data || []);
      } catch (err) {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : "Could not load exams."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  const resetBuilder = (nextMode: ExamMode = "model_test") => {
    setEditingId(null);
    setMode(nextMode);
    setTitle("");
    setDescription("");
    setCategory(nextMode === "model_test" ? "BCS / Admission" : "Module Quiz");
    setCourseId(nextMode === "module_quiz" ? courses[0]?._id || "" : "");
    setModuleIndex("0");
    setDurationMinutes(nextMode === "model_test" ? "20" : "0");
    setMarksPerQuestion("1");
    setNegativeMarking(nextMode === "model_test" ? "0.25" : "0");
    setMaxAttempts(nextMode === "model_test" ? "1" : "0");
    setShuffleQuestions(true);
    setIsPublished(true);
    setQuestions([EMPTY_QUESTION()]);
  };

  const openEditExam = (exam: ManagerExamItem) => {
    setEditingId(exam._id);
    setMode(exam.mode);
    setTitle(exam.title);
    setDescription(exam.description || "");
    setCategory(exam.category || "General");
    const cid =
      typeof exam.courseId === "object" && exam.courseId
        ? exam.courseId._id
        : typeof exam.courseId === "string"
        ? exam.courseId
        : "";
    setCourseId(cid);
    setModuleIndex(String(exam.moduleIndex ?? 0));
    setDurationMinutes(String(exam.durationMinutes ?? 20));
    setMarksPerQuestion(String(exam.marksPerQuestion ?? 1));
    setNegativeMarking(String(exam.negativeMarking ?? 0));
    setMaxAttempts(String(exam.maxAttempts ?? 1));
    setShuffleQuestions(Boolean(exam.shuffleQuestions));
    setIsPublished(Boolean(exam.isPublished));
    setQuestions(
      exam.questions?.length ? exam.questions : [EMPTY_QUESTION()]
    );
    setSubTab("builder");
  };

  const openLeaderboard = async (exam: ManagerExamItem) => {
    setSelectedLbExam(exam);
    setSubTab("leaderboard");
    setLoadingLb(true);
    try {
      const res = await api.get<{ leaderboard: ExamLeaderboardRow[] }>(
        `/exams/manage/${exam._id}/leaderboard`
      );
      setLeaderboard(res.data?.leaderboard || []);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load merit list."
      );
      setLeaderboard([]);
    } finally {
      setLoadingLb(false);
    }
  };

  const handleSaveExam = async () => {
    if (!title.trim()) {
      toast.error("Please enter an exam or quiz title.");
      return;
    }
    const cleanQuestions: ExamQuestionDraft[] = [];
    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i];
      const trimmedQuestion = q.question.trim();
      const nonEmptyEntries = q.options
        .map((o, idx) => ({ text: o.trim(), origIdx: idx }))
        .filter((entry) => entry.text.length > 0);

      if (trimmedQuestion.length < 3 || nonEmptyEntries.length < 2) {
        continue;
      }

      const remappedCorrectIdx = nonEmptyEntries.findIndex(
        (entry) => entry.origIdx === q.correctOptionIndex
      );
      if (remappedCorrectIdx === -1) {
        toast.error(
          `Question #${i + 1}: The selected correct option cannot be blank.`
        );
        return;
      }

      cleanQuestions.push({
        question: trimmedQuestion,
        options: nonEmptyEntries.map((entry) => entry.text),
        correctOptionIndex: remappedCorrectIdx,
        explanation: (q.explanation || "").trim(),
        topic: (q.topic || "").trim(),
      });
    }

    if (cleanQuestions.length === 0) {
      toast.error("Please add at least 1 valid MCQ question with 2+ options.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        mode,
        title: title.trim(),
        description: description.trim(),
        category: category.trim() || "General",
        courseId: courseId || undefined,
        moduleIndex:
          mode === "module_quiz" ? Math.max(0, Number(moduleIndex) || 0) : undefined,
        durationMinutes:
          mode === "module_quiz" ? 0 : Math.max(1, Number(durationMinutes) || 20),
        marksPerQuestion: Math.max(0.5, Number(marksPerQuestion) || 1),
        negativeMarking:
          mode === "module_quiz" ? 0 : Math.max(0, Number(negativeMarking) || 0),
        shuffleQuestions,
        maxAttempts:
          mode === "module_quiz" ? 0 : Math.max(0, Number(maxAttempts) || 1),
        isPublished,
        questions: cleanQuestions,
      };

      if (editingId) {
        await api.patch(`/exams/manage/${editingId}`, payload);
        toast.success("Exam updated successfully!");
      } else {
        await api.post("/exams/manage", payload);
        toast.success(
          mode === "model_test"
            ? "Competitive Model Test published!"
            : "Module Quiz created!"
        );
      }

      await fetchExams();
      resetBuilder();
      setSubTab("list");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save exam."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteExam = async (id: string) => {
    try {
      await api.delete(`/exams/manage/${id}`);
      toast.success("Exam deleted.");
      setExams((prev) => prev.filter((e) => e._id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete exam."
      );
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-72 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Sub-Tab Pills */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#16181D]">
            Exams, Model Tests &amp; Module Quizzes
          </h2>
          <p className="mt-1 text-sm text-[#57534E]">
            Create competitive MCQ model tests (with timer, negative marking &amp;
            merit list) or simple module quizzes inside courses.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab("list")}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
              subTab === "list"
                ? "btn-solid bg-[#1B6B44] text-white"
                : "border border-[#D8D3C8] bg-white text-[#44403C] hover:bg-[#FAF9F5]"
            }`}
          >
            All Exams ({exams.length})
          </button>
          <button
            type="button"
            onClick={() => {
              resetBuilder("model_test");
              setSubTab("builder");
            }}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
              subTab === "builder"
                ? "btn-solid bg-[#1B6B44] text-white"
                : "border border-[#D8D3C8] bg-white text-[#44403C] hover:bg-[#FAF9F5]"
            }`}
          >
            + New Exam / Quiz
          </button>
          {selectedLbExam && (
            <button
              type="button"
              onClick={() => setSubTab("leaderboard")}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
                subTab === "leaderboard"
                  ? "btn-solid bg-[#1B6B44] text-white"
                  : "border border-[#D8D3C8] bg-white text-[#44403C] hover:bg-[#FAF9F5]"
              }`}
            >
              Merit List
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: EXAM LIST */}
      {subTab === "list" && (
        <>
          {exams.length === 0 ? (
            <Card className="border-[#E6E2D8] bg-white p-10 text-center">
              <ClipboardList className="mx-auto h-10 w-10 text-[#1B6B44]" />
              <h3 className="mt-3 text-lg font-bold text-[#16181D]">
                No Exams or Quizzes Yet
              </h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-[#57534E]">
                Launch a BCS / HSC / Admission Model Test with negative marking
                and live merit list, or attach a quick quiz to any course module.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <Button
                  type="button"
                  onClick={() => {
                    resetBuilder("model_test");
                    setSubTab("builder");
                  }}
                  className="btn-solid bg-[#1B6B44] text-white hover:bg-[#145334]"
                >
                  <Plus className="h-4 w-4" /> Create Competitive Model Test
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    resetBuilder("module_quiz");
                    setSubTab("builder");
                  }}
                >
                  <Plus className="h-4 w-4" /> Create Course Module Quiz
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {exams.map((exam) => (
                <Card
                  key={exam._id}
                  className="flex flex-col justify-between border-[#E6E2D8] bg-white p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          exam.mode === "model_test"
                            ? "bg-emerald-50 text-[#166534]"
                            : "bg-sky-50 text-sky-700"
                        }`}
                      >
                        {exam.mode === "model_test"
                          ? "Competitive Model Test"
                          : "Course Module Quiz"}
                      </span>
                      <span className="text-xs font-medium text-[#78716C]">
                        {exam.questionCount} MCQs • {exam.attemptCount} attempts
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-base font-bold text-[#16181D]">
                      {exam.title}
                    </h3>
                    {exam.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-[#57534E]">
                        {exam.description}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-[#44403C]">
                      {exam.mode === "model_test" && (
                        <>
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF8F5] px-2.5 py-1">
                            <Clock className="h-3 w-3 text-[#1B6B44]" />
                            {exam.durationMinutes} min
                          </span>
                          <span className="rounded-lg bg-[#FAF8F5] px-2.5 py-1">
                            +{exam.marksPerQuestion} / -{exam.negativeMarking}
                          </span>
                          <span className="rounded-lg bg-[#FAF8F5] px-2.5 py-1">
                            Avg: {exam.averageScore}
                          </span>
                        </>
                      )}
                      {typeof exam.courseId === "object" && exam.courseId && (
                        <span className="rounded-lg bg-[#FAF8F5] px-2.5 py-1">
                          Course: {exam.courseId.title}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0ECE3] pt-3">
                    <button
                      type="button"
                      onClick={() => void openLeaderboard(exam)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#166534] hover:bg-emerald-100"
                    >
                      <Trophy className="h-3.5 w-3.5" /> Merit List
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditExam(exam)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#D8D3C8] px-2.5 py-1.5 text-xs font-semibold text-[#292524] hover:bg-[#FAF9F5]"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      {confirmDeleteId === exam._id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => void handleDeleteExam(exam._id)}
                            className="btn-solid inline-flex cursor-pointer items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="inline-flex cursor-pointer items-center rounded-lg border border-[#D8D3C8] px-2 py-1.5 text-xs font-semibold text-[#57534E] hover:bg-[#FAF9F5]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(exam._id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* TAB 2: BUILDER */}
      {subTab === "builder" && (
        <Card className="space-y-5 border-[#E6E2D8] bg-white p-6">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMode("model_test");
                setDurationMinutes("20");
                setNegativeMarking("0.25");
                setMaxAttempts("1");
              }}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold ${
                mode === "model_test"
                  ? "btn-solid bg-[#1B6B44] text-white"
                  : "border border-[#D8D3C8] bg-[#FAF9F5] text-[#44403C]"
              }`}
            >
              Competitive Model Test (BCS / HSC / Admission)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("module_quiz");
                setDurationMinutes("0");
                setNegativeMarking("0");
                setMaxAttempts("0");
              }}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold ${
                mode === "module_quiz"
                  ? "btn-solid bg-[#1B6B44] text-white"
                  : "border border-[#D8D3C8] bg-[#FAF9F5] text-[#44403C]"
              }`}
            >
              Simple Course Module Quiz
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Exam / Quiz Title *</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  mode === "model_test"
                    ? "e.g., 47th BCS Preliminary Model Test #1"
                    : "e.g., Module 1 Quick Self-Check Quiz"
                }
              />
            </div>
            <div>
              <Label>Category / Exam Group</Label>
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g., BCS, HSC Physics, Medical Admission"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>
                Link to Course{" "}
                {mode === "module_quiz" ? "(Required for Module Quiz)" : "(Optional)"}
              </Label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#D8D3C8] bg-white px-3 text-sm"
              >
                <option value="">Standalone Academy Exam (All Students)</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            {mode === "module_quiz" ? (
              <div>
                <Label>Module Number (0 = Module 1, 1 = Module 2)</Label>
                <Input
                  type="number"
                  min={0}
                  value={moduleIndex}
                  onChange={(e) => setModuleIndex(e.target.value)}
                />
              </div>
            ) : (
              <div>
                <Label>Short Instructions (Optional)</Label>
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., Negative marking -0.25 applies. Do not switch tabs."
                />
              </div>
            )}
          </div>

          {mode === "model_test" && (
            <div className="grid gap-3 rounded-2xl border border-[#E6E2D8] bg-[#FAF8F5] p-4 sm:grid-cols-4">
              <div>
                <Label>Duration (Minutes)</Label>
                <Input
                  type="number"
                  min={1}
                  max={240}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                />
              </div>
              <div>
                <Label>Marks / Question</Label>
                <Input
                  type="number"
                  step="0.5"
                  min={0.5}
                  value={marksPerQuestion}
                  onChange={(e) => setMarksPerQuestion(e.target.value)}
                />
              </div>
              <div>
                <Label>Negative Marking</Label>
                <select
                  value={negativeMarking}
                  onChange={(e) => setNegativeMarking(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#D8D3C8] bg-white px-2.5 text-sm"
                >
                  <option value="0">0 (HSC / SSC Standard)</option>
                  <option value="0.25">-0.25 (DU / Medical / Bank)</option>
                  <option value="0.5">-0.50 (BCS / Strict)</option>
                </select>
              </div>
              <div>
                <Label>Max Attempts (0 = Unlimited)</Label>
                <Input
                  type="number"
                  min={0}
                  value={maxAttempts}
                  onChange={(e) => setMaxAttempts(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Questions Builder */}
          <div className="space-y-4 border-t border-[#E6E2D8] pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#16181D]">
                MCQ Questions ({questions.length})
              </h3>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setQuestions((prev) => [...prev, EMPTY_QUESTION()])}
              >
                <Plus className="h-3.5 w-3.5" /> Add Question
              </Button>
            </div>

            {questions.map((q, qIdx) => (
              <div
                key={qIdx}
                className="space-y-3 rounded-2xl border border-[#E6E2D8] bg-[#FAF8F5]/70 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <Label>Question #{qIdx + 1}</Label>
                    <Input
                      value={q.question}
                      onChange={(e) => {
                        const next = [...questions];
                        next[qIdx] = { ...q, question: e.target.value };
                        setQuestions(next);
                      }}
                      placeholder="Write the MCQ question here..."
                    />
                  </div>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setQuestions((prev) => prev.filter((_, i) => i !== qIdx))
                      }
                      className="mt-6 cursor-pointer rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oIdx) => (
                    <div
                      key={oIdx}
                      className="flex items-center gap-2 rounded-xl border border-[#E5E0D6] bg-white px-2.5 py-1.5"
                    >
                      <input
                        type="radio"
                        name={`correct-${qIdx}`}
                        checked={q.correctOptionIndex === oIdx}
                        onChange={() => {
                          const next = [...questions];
                          next[qIdx] = { ...q, correctOptionIndex: oIdx };
                          setQuestions(next);
                        }}
                        className="h-4 w-4 accent-[#1B6B44]"
                      />
                      <span className="text-xs font-bold text-[#57534E]">
                        {String.fromCharCode(65 + oIdx)}.
                      </span>
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const next = [...questions];
                          const nextOpts = [...q.options];
                          nextOpts[oIdx] = e.target.value;
                          next[qIdx] = { ...q, options: nextOpts };
                          setQuestions(next);
                        }}
                        placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                        className="w-full bg-transparent text-xs text-[#16181D] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    value={q.topic || ""}
                    onChange={(e) => {
                      const next = [...questions];
                      next[qIdx] = { ...q, topic: e.target.value };
                      setQuestions(next);
                    }}
                    placeholder="Topic tag (for AI weak-area feedback, e.g. Vectors)"
                    className="h-9 text-xs"
                  />
                  <Input
                    value={q.explanation || ""}
                    onChange={(e) => {
                      const next = [...questions];
                      next[qIdx] = { ...q, explanation: e.target.value };
                      setQuestions(next);
                    }}
                    placeholder="Answer explanation (shown after submit)"
                    className="h-9 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E2D8] pt-4">
            <div className="flex flex-wrap gap-5">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={shuffleQuestions}
                  onChange={(e) => setShuffleQuestions(e.target.checked)}
                  className="h-4 w-4 accent-[#1B6B44]"
                />
                Shuffle Questions (Anti-Cheat)
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-4 w-4 accent-[#1B6B44]"
                />
                Publish Immediately
              </label>
            </div>

            <Button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveExam()}
              className="btn-solid bg-[#1B6B44] text-white hover:bg-[#145334]"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {editingId ? "Update Exam" : "Save & Publish Exam"}
            </Button>
          </div>
        </Card>
      )}

      {/* TAB 3: MERIT LIST / LEADERBOARD */}
      {subTab === "leaderboard" && selectedLbExam && (
        <Card className="border-[#E6E2D8] bg-white p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#16181D]">
                <Award className="h-5 w-5 text-[#1B6B44]" />
                Merit List: {selectedLbExam.title}
              </h3>
              <p className="text-xs text-[#57534E]">
                Ranked by highest Net Score, tie-broken by fastest completion
                time.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setSubTab("list")}
            >
              ← Back to Exams
            </Button>
          </div>

          {loadingLb ? (
            <div className="space-y-2.5">
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ) : leaderboard.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#57534E]">
              No student submissions recorded for this exam yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="border-b border-[#E6E2D8] text-[11px] uppercase text-[#78716C]">
                  <tr>
                    <th className="py-2.5 pr-3">Rank</th>
                    <th className="py-2.5 pr-3">Student</th>
                    <th className="py-2.5 pr-3">Net Score</th>
                    <th className="py-2.5 pr-3">Correct / Wrong</th>
                    <th className="py-2.5 pr-3">Time</th>
                    <th className="py-2.5">Anti-Cheat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0ECE3]">
                  {leaderboard.map((row) => (
                    <tr key={row.studentId}>
                      <td className="py-3 pr-3 font-extrabold text-[#1B6B44]">
                        #{row.rank}
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-bold text-[#16181D]">
                          {row.studentName}
                        </div>
                        {row.studentEmail && (
                          <div className="text-[11px] text-[#78716C]">
                            {row.studentEmail}
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-3 font-bold text-[#16181D]">
                        {row.netScore} / {row.maxPossibleScore} ({row.percentage}%)
                      </td>
                      <td className="py-3 pr-3">
                        <span className="font-semibold text-emerald-700">
                          {row.correctCount} ✓
                        </span>{" "}
                        /{" "}
                        <span className="font-semibold text-rose-700">
                          {row.wrongCount} ✗
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-[#57534E]">
                        {formatDuration(row.timeTakenSeconds)}
                      </td>
                      <td className="py-3">
                        {row.tabSwitchCount > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                            <ShieldAlert className="h-3 w-3" />
                            {row.tabSwitchCount} tab switches
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Clean
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
