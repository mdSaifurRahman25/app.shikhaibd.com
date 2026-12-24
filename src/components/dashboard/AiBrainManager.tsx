"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Brain,
  CheckCircle2,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import type { InstructorCourseRecord } from "@/types/dashboard.types";

interface AiKnowledgeItem {
  _id: string;
  topic: string;
  question: string;
  answer: string;
  courseId?: { _id: string; title: string; slug: string } | null;
  updatedAt: string;
}

interface AiQueryLogItem {
  _id: string;
  visitorName?: string;
  visitorEmail?: string;
  visitorPhone?: string;
  userId?: { _id: string; name: string; email: string; phone?: string } | null;
  courseId?: { _id: string; title: string; slug: string } | null;
  question: string;
  imageUrl?: string;
  aiAnswer: string;
  needsHumanFollowUp: boolean;
  status: "answered" | "unanswered" | "resolved";
  createdAt: string;
}

interface AiBrainManagerProps {
  mode: "admin" | "academy";
  courses?: InstructorCourseRecord[];
}

export default function AiBrainManager({
  mode,
  courses = [],
}: AiBrainManagerProps) {
  const isAdmin = mode === "admin";
  const knowledgeEndpoint = isAdmin
    ? "/ai/admin/knowledge"
    : "/ai/academy/knowledge";
  const logsEndpoint = isAdmin ? "/ai/admin/leads" : "/ai/academy/queries";

  const [subTab, setSubTab] = useState<"knowledge" | "logs">("knowledge");
  const [knowledge, setKnowledge] = useState<AiKnowledgeItem[]>([]);
  const [logs, setLogs] = useState<AiQueryLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  // Add/Train form
  const [topic, setTopic] = useState("");
  const [courseId, setCourseId] = useState("all");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [kRes, lRes] = await Promise.all([
        api.get<AiKnowledgeItem[]>(knowledgeEndpoint),
        api.get<AiQueryLogItem[]>(logsEndpoint),
      ]);
      setKnowledge(kRes.data ?? []);
      setLogs(lRes.data ?? []);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load AI Brain data."
      );
    } finally {
      setLoading(false);
    }
  }, [knowledgeEndpoint, logsEndpoint]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSaveEntry = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post(knowledgeEndpoint, {
        topic: topic.trim(),
        question: question.trim(),
        answer: answer.trim(),
        ...(!isAdmin ? { courseId: courseId === "all" ? "" : courseId } : {}),
      });
      setTopic("");
      setQuestion("");
      setAnswer("");
      setCourseId("all");
      toast.success("Saved to AI Brain! The assistant will now use this answer.");
      await loadAll();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save AI Brain entry."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEntry = async (id: string) => {
    setDeletingId(id);
    try {
      await api.delete(`${knowledgeEndpoint}/${id}`);
      toast.success("AI Brain entry deleted.");
      await loadAll();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete entry."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleResolveLog = async (id: string) => {
    setResolvingId(id);
    try {
      await api.patch(`${logsEndpoint}/${id}/resolve`);
      toast.success("Marked as resolved.");
      await loadAll();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update status."
      );
    } finally {
      setResolvingId(null);
    }
  };

  const handleTrainFromQuery = (log: AiQueryLogItem) => {
    setTopic(log.courseId?.title || (isAdmin ? "Sales & Pricing" : "Course FAQ"));
    setQuestion(log.question);
    setAnswer("");
    if (!isAdmin && log.courseId?._id) {
      setCourseId(log.courseId._id);
    }
    setSubTab("knowledge");
    toast.success("Question pre-filled! Write the official answer and save.");
  };

  const unansweredCount = logs.filter((l) => l.status === "unanswered").length;

  return (
    <div className="editorial-reveal space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="default" className="mb-2">
            <Sparkles className="mr-1 h-3 w-3" />
            {isAdmin ? "ShikhaiBD Sales AI Brain" : "Academy AI Study Tutor"}
          </Badge>
          <h1 className="font-serif text-2xl font-bold text-[#16181D] sm:text-3xl">
            {isAdmin ? "AI Brain & Captured Leads" : "Course AI Study Brain"}
          </h1>
          <p className="mt-1 text-sm text-[#57534E]">
            {isAdmin
              ? "Train shikhaibd.com's Ask AI assistant with official Q&A and review captured visitor leads & unanswered queries."
              : "Add subject/topic Q&A and study explanations so your students' AI Study Tutor teaches using your exact method."}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[#E8E4DC] bg-[#EFECE6] p-1">
          <button
            type="button"
            onClick={() => setSubTab("knowledge")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              subTab === "knowledge"
                ? "bg-white text-[#16181D] shadow-xs"
                : "text-[#57534E] hover:text-[#16181D]"
            }`}
          >
            <Brain className="h-3.5 w-3.5 text-[#1B6B44]" />
            AI Brain ({knowledge.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("logs")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              subTab === "logs"
                ? "bg-white text-[#16181D] shadow-xs"
                : "text-[#57534E] hover:text-[#16181D]"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5 text-[#B8581E]" />
            {isAdmin ? "Leads & Queries" : "Student Queries"} ({logs.length})
            {unansweredCount > 0 && (
              <span className="ml-1 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                {unansweredCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {subTab === "knowledge" ? (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Add Knowledge Form */}
          <Card className="h-fit p-6 lg:col-span-2">
            <h2 className="font-serif text-base font-bold text-[#16181D]">
              Add Topic / Q&amp;A to AI Brain
            </h2>
            <form onSubmit={handleSaveEntry} className="mt-4 space-y-4">
              {!isAdmin && (
                <div>
                  <Label htmlFor="ai-course">Assign to Course</Label>
                  <select
                    id="ai-course"
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="mt-1.5 h-10 w-full cursor-pointer rounded-xl border border-[#DDD8CE] bg-white px-3 text-xs font-medium text-[#16181D] outline-none focus:border-[#1B6B44]"
                  >
                    <option value="all">All Courses (Academy-Wide)</option>
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <Label htmlFor="ai-topic">Topic / Subject</Label>
                <Input
                  id="ai-topic"
                  required
                  minLength={2}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder={
                    isAdmin
                      ? "e.g. Pricing, Custom Domain, Refund Policy"
                      : "e.g. Chapter 1 Vectors, Newton's Laws"
                  }
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="ai-q">Common Question / Prompt</Label>
                <Input
                  id="ai-q"
                  required
                  minLength={3}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={
                    isAdmin
                      ? "e.g. How much does ShikhaiBD cost per month?"
                      : "e.g. What is the difference between scalar and vector?"
                  }
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="ai-a">Official Answer / Explanation</Label>
                <textarea
                  id="ai-a"
                  required
                  minLength={3}
                  rows={5}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Write the exact answer, formula, or policy you want the AI to teach..."
                  className="mt-1.5 w-full rounded-xl border border-[#DDD8CE] bg-white p-3 text-sm text-[#16181D] outline-none focus:border-[#1B6B44]"
                />
              </div>

              <Button type="submit" disabled={saving} className="w-full">
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Save to AI Brain
              </Button>
            </form>
          </Card>

          {/* Saved Knowledge List */}
          <div className="space-y-3 lg:col-span-3">
            <h2 className="font-serif text-base font-bold text-[#16181D]">
              Trained Knowledge Base ({knowledge.length})
            </h2>
            {loading ? (
              <TableSkeleton rows={3} />
            ) : knowledge.length === 0 ? (
              <Card className="p-8 text-center text-sm text-[#57534E]">
                No custom Q&amp;A added yet. Add your first topic on the left to
                train your AI Brain!
              </Card>
            ) : (
              knowledge.map((item) => (
                <Card key={item._id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="default">{item.topic}</Badge>
                        {!isAdmin && (
                          <Badge variant={item.courseId ? "cyan" : "muted"}>
                            {item.courseId ? item.courseId.title : "All Courses"}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm font-bold text-[#16181D]">
                        Q: {item.question}
                      </p>
                      <p className="whitespace-pre-wrap text-xs leading-relaxed text-[#44403C]">
                        {item.answer}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={deletingId === item._id}
                      onClick={() => void handleDeleteEntry(item._id)}
                      className="shrink-0 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    >
                      {deletingId === item._id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {loading ? (
            <TableSkeleton rows={4} />
          ) : logs.length === 0 ? (
            <Card className="p-10 text-center text-sm text-[#57534E]">
              No AI conversations logged yet.
            </Card>
          ) : (
            logs.map((log) => {
              const name = log.visitorName || log.userId?.name || "Visitor";
              const email = log.visitorEmail || log.userId?.email;
              const phone = log.visitorPhone || log.userId?.phone;

              return (
                <Card key={log._id} className="p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#16181D]">
                          {name}
                        </span>
                        <Badge
                          variant={
                            log.status === "unanswered"
                              ? "warning"
                              : log.status === "resolved"
                                ? "success"
                                : "muted"
                          }
                        >
                          {log.status === "unanswered"
                            ? "Needs Human Follow-up"
                            : log.status}
                        </Badge>
                        {log.courseId && (
                          <Badge variant="cyan">{log.courseId.title}</Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#57534E]">
                        {email && (
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {email}
                          </span>
                        )}
                        {phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {phone}
                          </span>
                        )}
                        <span>
                          {new Date(log.createdAt).toLocaleString("en-GB")}
                        </span>
                      </div>

                      <div className="rounded-xl border border-[#E8E4DC] bg-[#FAF8F5] p-3 text-xs">
                        <p className="font-semibold text-[#16181D]">
                          Question: {log.question}
                        </p>
                        {log.imageUrl && (
                          <a
                            href={log.imageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-block"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={log.imageUrl}
                              alt="Student uploaded problem"
                              className="h-24 rounded-lg border border-[#E8E4DC] object-cover"
                            />
                          </a>
                        )}
                        <p className="mt-2 whitespace-pre-wrap text-[#44403C]">
                          <strong className="text-[#166534]">AI Reply:</strong>{" "}
                          {log.aiAnswer}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleTrainFromQuery(log)}
                      >
                        <Brain className="h-3.5 w-3.5 text-[#1B6B44]" />
                        Train AI
                      </Button>
                      {log.status !== "resolved" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="default"
                          disabled={resolvingId === log._id}
                          onClick={() => void handleResolveLog(log._id)}
                        >
                          {resolvingId === log._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          Resolve
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
