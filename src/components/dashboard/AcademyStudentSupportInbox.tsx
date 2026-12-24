"use client";

import { useCallback, useEffect, useState } from "react";
import { LifeBuoy, RefreshCw, Send } from "lucide-react";
import toast from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import type { SupportTicketItem } from "@/types/dashboard.types";

export default function AcademyStudentSupportInbox() {
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadStudentTickets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<SupportTicketItem[]>("/support/academy");
      setTickets(res.data ?? []);
    } catch {
      // ignore silently if unauthorized
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStudentTickets();
  }, [loadStudentTickets]);

  const handleReply = async (
    ticketId: string,
    status: "In Progress" | "Resolved"
  ) => {
    const reply = (replyDrafts[ticketId] || "").trim();
    if (reply.length < 2) {
      toast.error("Please enter a reply message first.");
      return;
    }

    setBusyId(ticketId);
    try {
      await api.patch(`/support/academy/${ticketId}/reply`, {
        status,
        adminReply: reply,
      });
      toast.success(`Student ticket marked as ${status}.`);
      setReplyDrafts((prev) => ({ ...prev, [ticketId]: "" }));
      await loadStudentTickets();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send reply.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <LifeBuoy className="h-4 w-4 text-cyan-400" />
            <h3 className="text-base font-semibold text-white">
              Student Support Inbox ({tickets.length})
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-zinc-400">
            Support tickets submitted by your academy&apos;s students come
            directly here for you and your support team to resolve.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={loading}
          onClick={() => void loadStudentTickets()}
          className="gap-1.5"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {loading ? (
        <TableSkeleton rows={2} />
      ) : tickets.length === 0 ? (
        <Card className="p-6 text-center text-sm text-zinc-400">
          No student support tickets yet.
        </Card>
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <Card key={t._id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-white">{t.subject}</p>
                  <p className="text-xs text-zinc-400">
                    From {t.userId?.name || "Student"} ({t.userId?.email}) •{" "}
                    {t.category} •{" "}
                    {new Date(t.createdAt).toLocaleDateString("en-GB")}
                  </p>
                </div>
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
              <p className="mt-2.5 text-sm text-zinc-300">{t.message}</p>
              {t.adminReply && (
                <div className="mt-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-200">
                  <strong>Your Reply:</strong> {t.adminReply}
                </div>
              )}
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  value={replyDrafts[t._id] || ""}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({
                      ...prev,
                      [t._id]: e.target.value,
                    }))
                  }
                  placeholder="Write a reply to this student..."
                  className="h-9 flex-1 rounded-xl border border-white/15 bg-black/60 px-3 text-xs text-white outline-none focus:border-indigo-500"
                />
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busyId === t._id}
                  onClick={() => void handleReply(t._id, "In Progress")}
                >
                  In Progress
                </Button>
                <Button
                  size="sm"
                  variant="animated"
                  disabled={busyId === t._id}
                  onClick={() => void handleReply(t._id, "Resolved")}
                >
                  <Send className="h-3.5 w-3.5" />
                  Resolve
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
