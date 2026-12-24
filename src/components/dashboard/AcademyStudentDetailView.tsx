"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CreditCard,
  GraduationCap,
  LifeBuoy,
  Mail,
  MessageSquare,
  Phone,
  ShoppingCart,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DashboardContentSkeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import type { AcademicProfile } from "@/types/auth.types";

interface StudentAnalyticsPayload {
  student: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    avatar?: string;
    academicProfile?: AcademicProfile;
    authProvider: string;
    isBlocked: boolean;
    createdAt: string;
  };
  summary: {
    totalPaidCourses: number;
    completedCourses: number;
    totalSpentBDT: number;
    abandonedCheckoutsCount: number;
    commentsCount: number;
    supportTicketsCount: number;
  };
  enrollments: {
    _id: string;
    amount: number;
    status: string;
    createdAt: string;
    courseId?: { _id: string; title: string; slug: string; price: number };
  }[];
  payments: {
    _id: string;
    transactionId: string;
    provider: string;
    amount: number;
    status: string;
    verified: boolean;
    createdAt: string;
    courseId?: { _id: string; title: string };
  }[];
  supportTickets: {
    _id: string;
    subject: string;
    category: string;
    status: string;
    createdAt: string;
  }[];
}

const formatBDT = (amount: number) =>
  `৳${Math.round(amount || 0).toLocaleString("en-BD")}`;

export default function AcademyStudentDetailView({
  studentId,
  onBack,
}: {
  studentId: string;
  onBack: () => void;
}) {
  const [data, setData] = useState<StudentAnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<StudentAnalyticsPayload>(
        `/dashboard/instructor/students/${encodeURIComponent(studentId)}`
      );
      setData(res.data ?? null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load student analytics."
      );
    } finally {
      setLoading(false);
    }
  }, [studentId]);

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
        Back to Students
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
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-xl font-bold text-white">
                {data.student.name.charAt(0).toUpperCase()}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-white">
                    {data.student.name}
                  </h2>
                  <Badge
                    variant={data.student.isBlocked ? "destructive" : "success"}
                  >
                    {data.student.isBlocked ? "Blocked" : "Active"}
                  </Badge>
                  <Badge variant="default" className="uppercase">
                    {data.student.authProvider}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    {data.student.email}
                  </span>
                  {data.student.phone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {data.student.phone}
                    </span>
                  )}
                  <span>
                    Joined:{" "}
                    {new Date(data.student.createdAt).toLocaleDateString("en-GB")}
                  </span>
                </div>
                {data.student.academicProfile &&
                  (data.student.academicProfile.institutionName ||
                    data.student.academicProfile.educationLevel ||
                    data.student.academicProfile.guardianPhone ||
                    (data.student.academicProfile.educationHistory?.length ??
                      0) > 0) && (
                    <div className="mt-3 rounded-xl border border-[#E8E4DC] bg-[#FAF8F5] p-3 text-xs">
                      <p className="font-semibold text-[#166534]">
                        Academic Profile
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[#44403C]">
                        {data.student.academicProfile.institutionName && (
                          <span>
                            Institution:{" "}
                            <strong className="text-[#16181D]">
                              {data.student.academicProfile.institutionName}
                            </strong>
                          </span>
                        )}
                        {data.student.academicProfile.educationLevel && (
                          <span className="capitalize">
                            Level:{" "}
                            <strong className="text-[#16181D]">
                              {data.student.academicProfile.educationLevel}
                            </strong>
                          </span>
                        )}
                        {data.student.academicProfile.guardianPhone && (
                          <span>
                            Guardian:{" "}
                            <strong className="text-[#16181D]">
                              {data.student.academicProfile.guardianPhone}
                            </strong>
                          </span>
                        )}
                      </div>
                      {data.student.academicProfile.educationHistory &&
                        data.student.academicProfile.educationHistory.length >
                          0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {data.student.academicProfile.educationHistory.map(
                              (ed) => (
                                <span
                                  key={ed.level}
                                  className="rounded-lg border border-[#E8E4DC] bg-white px-2.5 py-1 text-[11px] text-[#292524]"
                                >
                                  <strong className="text-[#166534]">
                                    {ed.level}:
                                  </strong>{" "}
                                  {[
                                    ed.institution,
                                    ed.groupOrSubject,
                                    ed.passingYear,
                                  ]
                                    .filter(Boolean)
                                    .join(" • ")}
                                </span>
                              )
                            )}
                          </div>
                        )}
                    </div>
                  )}
              </div>
            </div>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="kpi-card p-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Paid Courses</span>
                <BookOpen className="h-4 w-4 text-indigo-400" />
              </div>
              <p className="mt-2 text-2xl font-bold">
                {data.summary.totalPaidCourses}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {data.summary.completedCourses} completed
              </p>
            </Card>

            <Card className="kpi-card p-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Total Spent</span>
                <CreditCard className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-emerald-400">
                {formatBDT(data.summary.totalSpentBDT)}
              </p>
              <p className="mt-1 text-xs text-zinc-500">Verified payments</p>
            </Card>

            <Card className="kpi-card p-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Unpaid / Abandoned</span>
                <ShoppingCart className="h-4 w-4 text-amber-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-amber-300">
                {data.summary.abandonedCheckoutsCount}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Follow-up opportunities
              </p>
            </Card>

            <Card className="kpi-card p-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Engagement</span>
                <MessageSquare className="h-4 w-4 text-cyan-400" />
              </div>
              <p className="mt-2 text-2xl font-bold">
                {data.summary.commentsCount}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Comments • {data.summary.supportTicketsCount} tickets
              </p>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="overflow-x-auto">
              <div className="border-b border-white/10 px-5 py-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <GraduationCap className="h-4 w-4 text-indigo-400" />
                  Course Enrollments ({data.enrollments.length})
                </h3>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 uppercase text-zinc-400">
                  <tr>
                    <th className="px-4 py-2.5">Course</th>
                    <th className="px-4 py-2.5">Fee</th>
                    <th className="px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {data.enrollments.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-6 text-center text-zinc-500">
                        No course enrollments yet.
                      </td>
                    </tr>
                  ) : (
                    data.enrollments.map((enr) => (
                      <tr key={enr._id} className="hover:bg-indigo-500/[0.06]">
                        <td className="px-4 py-3 font-medium text-white">
                          {enr.courseId?.title || "Course"}
                        </td>
                        <td className="px-4 py-3 text-emerald-300">
                          {formatBDT(enr.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              enr.status === "Approved" ||
                              enr.status === "Completed"
                                ? "success"
                                : enr.status === "Paid"
                                  ? "cyan"
                                  : "warning"
                            }
                          >
                            {enr.status}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </Card>

            <Card className="overflow-x-auto">
              <div className="border-b border-white/10 px-5 py-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <CreditCard className="h-4 w-4 text-cyan-400" />
                  Payment Attempts &amp; Abandoned Checkouts ({data.payments.length})
                </h3>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 uppercase text-zinc-400">
                  <tr>
                    <th className="px-4 py-2.5">Course</th>
                    <th className="px-4 py-2.5">Gateway</th>
                    <th className="px-4 py-2.5">Amount</th>
                    <th className="px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {data.payments.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-zinc-500">
                        No payment records found.
                      </td>
                    </tr>
                  ) : (
                    data.payments.map((p) => (
                      <tr key={p._id} className="hover:bg-indigo-500/[0.06]">
                        <td className="px-4 py-3 font-medium text-white">
                          {p.courseId?.title || "Course"}
                        </td>
                        <td className="px-4 py-3 uppercase text-zinc-300">
                          {p.provider}
                        </td>
                        <td className="px-4 py-3 text-zinc-200">
                          {formatBDT(p.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              p.verified
                                ? "success"
                                : p.status === "pending"
                                  ? "warning"
                                  : "destructive"
                            }
                          >
                            {p.verified ? "Paid" : p.status}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </Card>
          </div>

          {data.supportTickets.length > 0 && (
            <Card className="p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <LifeBuoy className="h-4 w-4 text-amber-400" />
                Recent Support Tickets ({data.supportTickets.length})
              </h3>
              <div className="mt-3 space-y-2">
                {data.supportTickets.map((t) => (
                  <div
                    key={t._id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-4 py-2.5 text-xs"
                  >
                    <span className="font-medium text-white">{t.subject}</span>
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
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
