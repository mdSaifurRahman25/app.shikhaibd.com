"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Bell,
  Loader2,
  Megaphone,
  Send,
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
import type {
  AnnouncementItem,
  InstructorCourseRecord,
} from "@/types/dashboard.types";

interface AcademyAnnouncementsPanelProps {
  courses: InstructorCourseRecord[];
}

export default function AcademyAnnouncementsPanel({
  courses,
}: AcademyAnnouncementsPanelProps) {
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState<string>("all");
  const [priority, setPriority] = useState<"normal" | "important">("normal");
  const [message, setMessage] = useState("");

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<AnnouncementItem[]>("/announcements/academy");
      setItems(res.data ?? []);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load announcements."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnnouncements();
  }, [loadAnnouncements]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/announcements", {
        title: title.trim(),
        message: message.trim(),
        courseId: courseId === "all" ? "" : courseId,
        priority,
      });
      setTitle("");
      setMessage("");
      setCourseId("all");
      setPriority("normal");
      toast.success("Announcement published to students!");
      await loadAnnouncements();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not publish announcement."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await api.delete(`/announcements/${id}`);
      toast.success("Announcement deleted.");
      await loadAnnouncements();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete announcement."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#16181D]">
          Academy &amp; Course Announcements
        </h2>
        <p className="mt-1 text-sm text-[#57534E]">
          Publish important notices to all students in your academy or assign an
          announcement to a specific course batch.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Publish Form */}
        <Card className="h-fit p-6 lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-[#1B6B44]" />
            <h3 className="font-serif text-base font-bold text-[#16181D]">
              Publish New Notice
            </h3>
          </div>

          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <Label htmlFor="ann-title">Announcement Title</Label>
              <Input
                id="ann-title"
                required
                minLength={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Live Class Schedule Updated"
                className="mt-1.5"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="ann-course">Target Audience</Label>
                <select
                  id="ann-course"
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="mt-1.5 h-10 w-full cursor-pointer rounded-xl border border-[#DDD8CE] bg-white px-3 text-xs font-medium text-[#16181D] outline-none focus:border-[#1B6B44]"
                >
                  <option value="all">All Academy Students</option>
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="ann-priority">Priority</Label>
                <select
                  id="ann-priority"
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as "normal" | "important")
                  }
                  className="mt-1.5 h-10 w-full cursor-pointer rounded-xl border border-[#DDD8CE] bg-white px-3 text-xs font-medium text-[#16181D] outline-none focus:border-[#1B6B44]"
                >
                  <option value="normal">Normal</option>
                  <option value="important">Important / Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <Label htmlFor="ann-msg">Message</Label>
              <textarea
                id="ann-msg"
                required
                minLength={5}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write clear instructions, exam dates, or live class links..."
                className="mt-1.5 w-full rounded-xl border border-[#DDD8CE] bg-white p-3 text-sm text-[#16181D] outline-none focus:border-[#1B6B44]"
              />
            </div>

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Publish Announcement
            </Button>
          </form>
        </Card>

        {/* Published List */}
        <div className="space-y-3 lg:col-span-3">
          <h3 className="font-serif text-base font-bold text-[#16181D]">
            Published Notices ({items.length})
          </h3>

          {loading ? (
            <TableSkeleton rows={3} />
          ) : items.length === 0 ? (
            <Card className="p-8 text-center text-sm text-[#57534E]">
              <Bell className="mx-auto mb-2 h-7 w-7 text-[#A8A29E]" />
              No announcements published yet.
            </Card>
          ) : (
            items.map((item) => (
              <Card key={item._id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-[#16181D]">
                        {item.title}
                      </h4>
                      {item.priority === "important" && (
                        <Badge variant="warning">Important</Badge>
                      )}
                      <Badge variant={item.courseId ? "cyan" : "default"}>
                        {item.courseId
                          ? item.courseId.title
                          : "All Academy Students"}
                      </Badge>
                    </div>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#44403C]">
                      {item.message}
                    </p>
                    <p className="text-[11px] text-[#78716C]">
                      Posted by <strong className="text-[#16181D]">{item.authorName}</strong>{" "}
                      ({item.authorRole}) •{" "}
                      {new Date(item.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={deletingId === item._id}
                    onClick={() => void handleDelete(item._id)}
                    className="shrink-0 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    aria-label="Delete announcement"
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
    </div>
  );
}
