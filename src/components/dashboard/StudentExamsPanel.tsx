"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  Loader2,
  PlayCircle,
  ShieldAlert,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type {
  ExamMode,
  ExamSubmissionResult,
  StartedExamSession,
  StudentExamSummary,
} from "@/types/exam.types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/Skeleton";

interface StudentExamsPanelProps {
  modeFilter?: ExamMode;
  courseIdFilter?: string;
  compact?: boolean;
}

const formatClock = (totalSec: number): string => {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

export default function StudentExamsPanel({
  modeFilter,
  courseIdFilter,
  compact = false,
}: StudentExamsPanelProps) {
  const [exams, setExams] = useState<StudentExamSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeSession, setActiveSession] = useState<StartedExamSession | null>(
    null
  );
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [startingId, setStartingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ExamSubmissionResult | null>(null);

  const submittedLockRef = useRef(false);

  const loadExams = useCallback(async () => {
    const qs = new URLSearchParams();
    if (modeFilter) qs.set("mode", modeFilter);
    if (courseIdFilter) qs.set("courseId", courseIdFilter);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    const res = await api.get<StudentExamSummary[]>(`/exams/student${suffix}`);
    setExams(res.data || []);
  }, [modeFilter, courseIdFilter]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const qs = new URLSearchParams();
        if (modeFilter) qs.set("mode", modeFilter);
        if (courseIdFilter) qs.set("courseId", courseIdFilter);
        const suffix = qs.toString() ? `?${qs.toString()}` : "";
        const res = await api.get<StudentExamSummary[]>(
          `/exams/student${suffix}`
        );
        if (active) setExams(res.data || []);
      } catch {
        if (active) setExams([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, [modeFilter, courseIdFilter]);

  const handleSubmit = useCallback(
    async (autoSubmitted = false, switchCountOverride?: number) => {
      if (!activeSession || submittedLockRef.current) return;
      submittedLockRef.current = true;
      setSubmitting(true);
      try {
        const payloadAnswers = activeSession.exam.questions.map((q) => ({
          questionId: q._id,
          selectedOptionIndex:
            answers[q._id] !== undefined ? answers[q._id] : null,
        }));

        const res = await api.post<ExamSubmissionResult>(
          `/exams/${activeSession.exam._id}/submit`,
          {
            attemptId: activeSession.attemptId,
            answers: payloadAnswers,
            tabSwitchCount: switchCountOverride ?? tabSwitches,
            autoSubmitted,
          }
        );

        if (res.data) {
          setResult(res.data);
          setActiveSession(null);
          toast.success(
            autoSubmitted
              ? "Exam auto-submitted and graded!"
              : "Exam submitted! Your result is ready."
          );
          void loadExams();
        }
      } catch (err) {
        submittedLockRef.current = false;
        toast.error(
          err instanceof Error ? err.message : "Could not submit exam."
        );
      } finally {
        setSubmitting(false);
      }
    },
    [activeSession, answers, tabSwitches, loadExams]
  );

  // Server-synced countdown timer for timed Model Tests
  useEffect(() => {
    if (!activeSession || activeSession.exam.durationMinutes <= 0) return;
    if (secondsLeft <= 0) {
      const autoTimer = setTimeout(() => {
        void handleSubmit(true);
      }, 0);
      return () => clearTimeout(autoTimer);
    }
    const t = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [activeSession, secondsLeft, handleSubmit]);

  // Anti-Cheat Tab-Switch Detection for Competitive Model Tests
  useEffect(() => {
    if (!activeSession || activeSession.exam.mode !== "model_test") return;

    const onVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitches((prev) => {
          const next = prev + 1;
          if (next >= 3) {
            toast.error(
              "3 tab switches detected! Exam auto-submitted for anti-cheat policy."
            );
            void handleSubmit(true, next);
          } else {
            toast.error(
              `Anti-Cheat Warning (${next}/3): Do not switch tabs during a live Model Test!`
            );
          }
          return next;
        });
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [activeSession, handleSubmit]);

  const handleStartExam = async (examId: string) => {
    setStartingId(examId);
    setResult(null);
    submittedLockRef.current = false;
    try {
      const res = await api.post<StartedExamSession>(
        `/exams/${examId}/start`,
        {}
      );
      if (res.data) {
        setActiveSession(res.data);
        setAnswers({});
        setTabSwitches(0);
        // Always trust server remainingSeconds for timed exams (even when 0 -> auto-submit)
        setSecondsLeft(
          res.data.exam.durationMinutes > 0
            ? Math.max(0, res.data.remainingSeconds)
            : 0
        );
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not start exam."
      );
    } finally {
      setStartingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-28 w-full rounded-2xl" />
        {!compact && <Skeleton className="h-28 w-full rounded-2xl" />}
      </div>
    );
  }

  // LIVE EXAM RUNNER VIEW
  if (activeSession) {
    const isCompetitive = activeSession.exam.mode === "model_test";
    const answeredCount = Object.keys(answers).length;

    return (
      <Card
        onContextMenu={(e) => {
          if (isCompetitive) e.preventDefault();
        }}
        className={`space-y-6 border-[#E6E2D8] bg-white p-5 sm:p-7 ${
          isCompetitive ? "select-none" : ""
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E2D8] pb-4">
          <div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#166534]">
              {isCompetitive ? "Live Anti-Cheat Model Test" : "Module Quiz"}
            </span>
            <h2 className="mt-1.5 font-serif text-xl font-bold text-[#16181D]">
              {activeSession.exam.title}
            </h2>
            <p className="text-xs text-[#57534E]">
              Answered: {answeredCount} / {activeSession.exam.questions.length}
              {isCompetitive && activeSession.exam.negativeMarking > 0
                ? ` • Negative Marking: -${activeSession.exam.negativeMarking}`
                : ""}
            </p>
          </div>

          {activeSession.exam.durationMinutes > 0 && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-base font-extrabold ${
                secondsLeft < 60
                  ? "border-rose-300 bg-rose-50 text-rose-700"
                  : "border-[#D8D3C8] bg-[#FAF8F5] text-[#16181D]"
              }`}
            >
              <Clock className="h-4 w-4 text-[#1B6B44]" />
              {formatClock(secondsLeft)}
            </div>
          )}
        </div>

        {isCompetitive && (
          <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
            <span>
              Anti-Cheat Active: Right-click &amp; copy disabled. Switching tabs
              3 times auto-submits your exam ({tabSwitches}/3).
            </span>
          </div>
        )}

        <div className="space-y-5">
          {activeSession.exam.questions.map((q, idx) => (
            <div
              key={q._id}
              className="rounded-2xl border border-[#E6E2D8] bg-[#FAF8F5]/60 p-4 sm:p-5"
            >
              <p className="text-sm font-bold text-[#16181D] sm:text-[15px]">
                {idx + 1}. {q.question}
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, oIdx) => {
                  const picked = answers[q._id] === oIdx;
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => {
                          if (prev[q._id] === oIdx) {
                            const copy = { ...prev };
                            delete copy[q._id];
                            return copy;
                          }
                          return { ...prev, [q._id]: oIdx };
                        })
                      }
                      className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition sm:text-sm ${
                        picked
                          ? "border-[#1B6B44] bg-emerald-50 font-semibold text-[#145334]"
                          : "border-[#E5E0D6] bg-white text-[#292524] hover:border-[#1B6B44]/50"
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                          picked
                            ? "btn-solid bg-[#1B6B44] text-white"
                            : "bg-[#F0ECE3] text-[#57534E]"
                        }`}
                      >
                        {String.fromCharCode(65 + oIdx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E2D8] pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => setActiveSession(null)}
          >
            Exit
          </Button>
          <Button
            type="button"
            disabled={submitting}
            onClick={() => void handleSubmit(false)}
            className="btn-solid bg-[#1B6B44] text-white hover:bg-[#145334]"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            Submit &amp; View Instant Result
          </Button>
        </div>
      </Card>
    );
  }

  // RESULT & LEADERBOARD VIEW
  if (result) {
    return (
      <div className="space-y-5">
        <Card className="border-[#E6E2D8] bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#166534]">
                Graded Instantly (Server-Verified)
              </span>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#16181D]">
                {result.examTitle}
              </h2>
              {result.myRank && (
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-[#1B6B44]">
                  <Trophy className="h-4 w-4" />
                  Academy Rank: #{result.myRank} out of {result.totalExaminees}{" "}
                  examinees
                </p>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setResult(null)}
            >
              ← Back to Exams
            </Button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E6E2D8] bg-[#FAF8F5] p-4 text-center">
              <div className="text-2xl font-extrabold text-[#1B6B44]">
                {result.netScore} / {result.maxPossibleScore}
              </div>
              <div className="text-xs font-medium text-[#57534E]">
                Net Score ({result.percentage}%)
              </div>
            </div>
            <div className="rounded-2xl border border-[#E6E2D8] bg-[#FAF8F5] p-4 text-center">
              <div className="text-2xl font-extrabold text-emerald-700">
                {result.correctCount}
              </div>
              <div className="text-xs font-medium text-[#57534E]">Correct</div>
            </div>
            <div className="rounded-2xl border border-[#E6E2D8] bg-[#FAF8F5] p-4 text-center">
              <div className="text-2xl font-extrabold text-rose-700">
                {result.wrongCount}
              </div>
              <div className="text-xs font-medium text-[#57534E]">
                Wrong
                {result.negativeDeducted > 0
                  ? ` (-${result.negativeDeducted})`
                  : ""}
              </div>
            </div>
            <div className="rounded-2xl border border-[#E6E2D8] bg-[#FAF8F5] p-4 text-center">
              <div className="text-2xl font-extrabold text-[#44403C]">
                {result.skippedCount}
              </div>
              <div className="text-xs font-medium text-[#57534E]">Skipped</div>
            </div>
          </div>

          {/* AI Performance Coach Feedback */}
          {result.aiFeedback && (
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#166534]">
                <Sparkles className="h-4 w-4" /> AI Performance Coach Suggestion
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#145334]">
                {result.aiFeedback}
              </p>
            </div>
          )}

          {/* Top Leaderboard for Competitive Model Tests */}
          {result.leaderboard.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#16181D]">
                <Award className="h-4 w-4 text-[#1B6B44]" /> Academy Merit List
                (Top {Math.min(10, result.leaderboard.length)})
              </h3>
              <div className="space-y-1.5">
                {result.leaderboard.slice(0, 10).map((row) => (
                  <div
                    key={row.studentId}
                    className="flex items-center justify-between rounded-xl border border-[#F0ECE3] bg-[#FAF8F5] px-3.5 py-2 text-xs"
                  >
                    <span className="font-bold text-[#16181D]">
                      #{row.rank} {row.studentName}
                    </span>
                    <span className="font-bold text-[#1B6B44]">
                      {row.netScore} / {row.maxPossibleScore} ({row.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Detailed Answer Review */}
        <Card className="space-y-3 border-[#E6E2D8] bg-white p-6">
          <h3 className="text-base font-bold text-[#16181D]">
            Answer Review &amp; Explanations
          </h3>
          {result.review.map((item, idx) => (
            <div
              key={item.questionId}
              className="rounded-xl border border-[#E6E2D8] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold text-[#16181D]">
                  {idx + 1}. {item.question}
                </p>
                {item.status === "correct" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : item.status === "wrong" ? (
                  <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                ) : (
                  <span className="text-[11px] font-semibold text-[#78716C]">
                    Skipped
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-xs text-emerald-700">
                <strong>Correct Answer:</strong>{" "}
                {item.options[item.correctOptionIndex]}
              </p>
              {item.status === "wrong" && item.selectedOptionIndex !== null && (
                <p className="mt-0.5 text-xs text-rose-700">
                  <strong>Your Answer:</strong>{" "}
                  {item.options[item.selectedOptionIndex]}
                </p>
              )}
              {item.explanation && (
                <p className="mt-1.5 text-xs text-[#57534E]">
                  <strong>Explanation:</strong> {item.explanation}
                </p>
              )}
            </div>
          ))}
        </Card>
      </div>
    );
  }

  // AVAILABLE EXAMS LIST
  if (exams.length === 0) {
    if (compact) return null;
    return (
      <Card className="border-[#E6E2D8] bg-white p-10 text-center">
        <Trophy className="mx-auto h-10 w-10 text-[#1B6B44]" />
        <h3 className="mt-3 text-lg font-bold text-[#16181D]">
          No Active Exams or Quizzes Yet
        </h3>
        <p className="mt-1 text-sm text-[#57534E]">
          When your academy publishes a Model Test or Course Quiz, it will
          appear here automatically.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {!compact && (
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#16181D]">
            Online Exams &amp; Model Tests
          </h2>
          <p className="mt-1 text-sm text-[#57534E]">
            Test your preparation with timed MCQ model tests, live academy merit
            lists, and AI study feedback.
          </p>
        </div>
      )}

      <div className={compact ? "space-y-3" : "grid gap-4 md:grid-cols-2"}>
        {exams.map((exam) => {
          const limitReached =
            exam.maxAttempts > 0 && exam.myAttemptCount >= exam.maxAttempts;
          return (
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
                    {exam.mode === "model_test" ? "Model Test" : "Module Quiz"}
                  </span>
                  <span className="text-xs font-medium text-[#78716C]">
                    {exam.questionCount} Questions
                  </span>
                </div>
                <h3 className="mt-2 text-base font-bold text-[#16181D]">
                  {exam.title}
                </h3>
                {exam.description && (
                  <p className="mt-1 text-xs text-[#57534E]">
                    {exam.description}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-[#44403C]">
                  {exam.durationMinutes > 0 && (
                    <span className="rounded-lg bg-[#FAF8F5] px-2.5 py-1">
                      ⏱ {exam.durationMinutes} min
                    </span>
                  )}
                  {exam.negativeMarking > 0 && (
                    <span className="rounded-lg bg-rose-50 px-2.5 py-1 text-rose-700">
                      Negative: -{exam.negativeMarking}
                    </span>
                  )}
                  {exam.myBestScore !== null && (
                    <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[#166534]">
                      Best: {exam.myBestScore} ({exam.myBestPercentage}%)
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#F0ECE3]">
                <Button
                  type="button"
                  disabled={limitReached || startingId === exam._id}
                  onClick={() => void handleStartExam(exam._id)}
                  className="btn-solid w-full bg-[#1B6B44] text-white hover:bg-[#145334]"
                >
                  {startingId === exam._id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <PlayCircle className="h-4 w-4" />
                  )}
                  {limitReached
                    ? "Completed (Attempt Limit Reached)"
                    : exam.myAttemptCount > 0
                    ? "Retake Quiz"
                    : exam.mode === "model_test"
                    ? "Start Live Model Test"
                    : "Start Module Quiz"}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
