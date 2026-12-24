"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  LifeBuoy,
  Mail,
  MessageSquare,
  Phone,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DashboardContentSkeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";

interface StaffAnalyticsPayload {
  member: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    avatar?: string;
    role: string;
    isBlocked: boolean;
    createdAt: string;
  };
  metrics: {
    academyCoursesCount: number;
    totalCourseStudents: number;
    commentsRepliedCount: number;
    ticketsRepliedCount: number;
    ticketsResolvedCount: number;
  };
  recentTicketsHandled: {
    _id: string;
    subject: string;
    status: string;
    updatedAt: string;
    repliesByMember: number;
  }[];
}

export default function AcademyStaffDetailView({
  memberId,
  onBack,
}: {
  memberId: string;
  onBack: () => void;
}) {
  const [data, setData] = useState<StaffAnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<StaffAnalyticsPayload>(
        `/dashboard/instructor/staff/${encodeURIComponent(memberId)}`
      );
      setData(res.data ?? null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load staff activity."
      );
    } finally {
      setLoading(false);
    }
  }, [memberId]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={onBack}
        className="gap-1.5"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Team
      </Button>

      {loading && <DashboardContentSkeleton />}

      {!loading && error && (
        <Card className="border-rose-500/30 bg-rose-500/10 p-6 text-center">
          <AlertCircle className="mx-auto h-7 w-7 text-rose-400" />
          <p className="mt-2 text-sm text-rose-200">{error}</p>
        </Card>
      )}

      {!loading && !error && data && (
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-xl font-bold text-white">
                {data.member.name.charAt(0).toUpperCase()}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-white">
                    {data.member.name}
                  </h2>
                  <Badge variant="cyan" className="uppercase">
                    {data.member.role}
                  </Badge>
                  <Badge
                    variant={data.member.isBlocked ? "destructive" : "success"}
                  >
                    {data.member.isBlocked ? "Blocked" : "Active"}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    {data.member.email}
                  </span>
                  {data.member.phone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {data.member.phone}
                    </span>
                  )}
                  <span>
                    Added:{" "}
                    {new Date(data.member.createdAt).toLocaleDateString("en-GB")}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="kpi-card p-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Academy Courses</span>
                <BookOpen className="h-4 w-4 text-indigo-400" />
              </div>
              <p className="mt-2 text-2xl font-bold">
                {data.metrics.academyCoursesCount}
              </p>
              <p className="mt-1 text-xs text-zinc-500">Accessible courses</p>
            </Card>

            <Card className="kpi-card p-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Active Learners</span>
                <Users className="h-4 w-4 text-cyan-400" />
              </div>
              <p className="mt-2 text-2xl font-bold">
                {data.metrics.totalCourseStudents}
              </p>
              <p className="mt-1 text-xs text-zinc-500">Across academy</p>
            </Card>

            <Card className="kpi-card p-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Lesson Replies</span>
                <MessageSquare className="h-4 w-4 text-violet-400" />
              </div>
              <p className="mt-2 text-2xl font-bold">
                {data.metrics.commentsRepliedCount}
              </p>
              <p className="mt-1 text-xs text-zinc-500">Q&amp;A responses</p>
            </Card>

            <Card className="kpi-card p-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Support Handled</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-emerald-400">
                {data.metrics.ticketsResolvedCount} /{" "}
                {data.metrics.ticketsRepliedCount}
              </p>
              <p className="mt-1 text-xs text-zinc-500">Resolved / Replied</p>
            </Card>
          </div>

          <Card className="overflow-x-auto">
            <div className="border-b border-white/10 px-5 py-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <LifeBuoy className="h-4 w-4 text-cyan-400" />
                Recent Student Tickets Handled ({data.recentTicketsHandled.length})
              </h3>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 uppercase text-zinc-400">
                <tr>
                  <th className="px-5 py-3">Subject</th>
                  <th className="px-5 py-3">Replies Sent</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {data.recentTicketsHandled.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-zinc-500">
                      This team member has not replied to any student tickets yet.
                    </td>
                  </tr>
                ) : (
                  data.recentTicketsHandled.map((t) => (
                    <tr key={t._id} className="hover:bg-indigo-500/[0.06]">
                      <td className="px-5 py-3 font-medium text-white">
                        {t.subject}
                      </td>
                      <td className="px-5 py-3 text-cyan-300">
                        {t.repliesByMember}
                      </td>
                      <td className="px-5 py-3">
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
                      </td>
                      <td className="px-5 py-3 text-zinc-400">
                        {new Date(t.updatedAt).toLocaleDateString("en-GB")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </div>
  );
}
