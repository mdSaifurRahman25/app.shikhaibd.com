"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { CheckCircle2, LifeBuoy, Loader2, Users } from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import WorkspaceShell, {
  type WorkspaceNavItem,
} from "@/components/layout/WorkspaceShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";
import type { InstructorDashboardData } from "@/types/dashboard.types";

type DeskTab = "enrollments" | "support";

interface SupportTicketItem {
  _id: string;
  subject: string;
  message: string;
  status: "Open" | "In Progress" | "Resolved";
  adminReply?: string;
  userId?: { name?: string; email?: string } | string;
  createdAt: string;
}

function AcademyDeskContent() {
  const [tab, setTab] = useState<DeskTab>("enrollments");
  const [dashboard, setDashboard] = useState<InstructorDashboardData | null>(
    null
  );
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, ticketRes] = await Promise.allSettled([
        api.get<InstructorDashboardData>("/dashboard/instructor"),
        api.get<SupportTicketItem[]>("/support"),
      ]);
      if (dashRes.status === "fulfilled") {
        setDashboard(dashRes.value.data ?? null);
      }
      if (ticketRes.status === "fulfilled") {
        setTickets(ticketRes.value.data ?? []);
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load desk data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleUpdateEnrollment = async (
    enrollmentId: string,
    status: "Approved" | "Completed" | "Cancelled"
  ) => {
    setUpdatingId(enrollmentId);
    try {
      await api.patch(`/enrollments/${enrollmentId}/status`, { status });
      toast.success(`Enrollment marked as ${status}.`);
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update enrollment."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleReplyTicket = async (
    ticketId: string,
    status: "In Progress" | "Resolved"
  ) => {
    setUpdatingId(ticketId);
    try {
      await api.patch(`/support/${ticketId}`, {
        status,
        adminReply: replyDrafts[ticketId]?.trim() || undefined,
      });
      toast.success(`Ticket updated to ${status}.`);
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update ticket."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const navItems: WorkspaceNavItem[] = [
    {
      id: "enrollments",
      label: "Student Approvals",
      icon: <Users className="h-4 w-4" />,
      badge: dashboard?.enrollments.length ?? 0,
    },
    {
      id: "support",
      label: "Support Tickets",
      icon: <LifeBuoy className="h-4 w-4" />,
      badge: tickets.length,
    },
  ];

  return (
    <WorkspaceShell
      brandTitle={dashboard?.academy?.academyName || "Academy Operations Desk"}
      brandSubtitle="Moderator & Support Desk"
      navItems={navItems}
      activeId={tab}
      onSelect={(id) => setTab(id as DeskTab)}
    >
      {loading && (
        <div className="flex items-center justify-center py-20 text-zinc-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Loading academy desk...
        </div>
      )}

      {!loading && tab === "enrollments" && (
        <div className="space-y-4">
          <div>
            <h1 className="text-xl font-bold">Enrollment Approvals</h1>
            <p className="text-xs text-zinc-400">
              Review paid student enrollments and activate course access.
            </p>
          </div>
          {!dashboard?.enrollments.length ? (
            <Card className="p-8 text-center text-sm text-zinc-400">
              No enrollments awaiting review.
            </Card>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase text-zinc-400">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Course</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {dashboard.enrollments.map((enr) => {
                    const student =
                      typeof enr.studentId === "object" && enr.studentId
                        ? enr.studentId
                        : null;
                    const course =
                      typeof enr.courseId === "object" && enr.courseId
                        ? enr.courseId
                        : null;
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
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              enr.status === "Approved" ||
                              enr.status === "Completed"
                                ? "success"
                                : "warning"
                            }
                          >
                            {enr.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {enr.status !== "Approved" && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={updatingId === enr._id}
                              onClick={() =>
                                void handleUpdateEnrollment(enr._id, "Approved")
                              }
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                              Approve
                            </Button>
                          )}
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

      {!loading && tab === "support" && (
        <div className="space-y-4">
          <div>
            <h1 className="text-xl font-bold">Student Support Tickets</h1>
            <p className="text-xs text-zinc-400">
              Respond to student questions and resolve open tickets.
            </p>
          </div>
          {tickets.length === 0 ? (
            <Card className="p-8 text-center text-sm text-zinc-400">
              No support tickets found.
            </Card>
          ) : (
            <div className="space-y-4">
              {tickets.map((t) => (
                <Card key={t._id} className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-white">{t.subject}</h3>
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
                      <strong>Reply:</strong> {t.adminReply}
                    </div>
                  )}
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={replyDrafts[t._id] || ""}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [t._id]: e.target.value,
                        }))
                      }
                      placeholder="Write a helpful reply..."
                      className="flex-1 rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={updatingId === t._id}
                      onClick={() =>
                        void handleReplyTicket(t._id, "In Progress")
                      }
                    >
                      In Progress
                    </Button>
                    <Button
                      size="sm"
                      variant="animated"
                      disabled={updatingId === t._id}
                      onClick={() => void handleReplyTicket(t._id, "Resolved")}
                    >
                      Resolve
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </WorkspaceShell>
  );
}

export default function AcademyDeskPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-black text-zinc-400">
          Loading desk...
        </div>
      }
    >
      <ProtectedRoute allowedRoles={["moderator", "support", "instructor", "admin"]}>
        <AcademyDeskContent />
      </ProtectedRoute>
    </Suspense>
  );
}
