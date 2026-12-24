"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  CreditCard,
  Globe,
  GraduationCap,
  LifeBuoy,
  Send,
  ShieldAlert,
  TrendingUp,
  Users,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DashboardContentSkeleton } from "@/components/ui/Skeleton";
import AdminPayoutsPanel from "@/components/dashboard/AdminPayoutsPanel";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type {
  AdminDashboardData,
  AdminUserRecord,
  SupportTicketItem,
} from "@/types/dashboard.types";

const AdminRevenueChart = dynamic(
  () => import("@/components/dashboard/AdminRevenueChart"),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 w-full animate-pulse rounded-xl bg-white/[0.03]" />
    ),
  }
);

type AdminTab = "users" | "enrollments" | "payments" | "payouts" | "support";

function AdminDashboardContent() {
  const [tab, setTab] = useState<AdminTab>("users");
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashRes, usersRes, ticketsRes] = await Promise.all([
        api.get<AdminDashboardData>("/dashboard/admin"),
        api.get<AdminUserRecord[]>("/users"),
        api.get<SupportTicketItem[]>("/support"),
      ]);
      setDashboard(dashRes.data ?? null);
      setUsers(usersRes.data ?? []);
      setTickets(ticketsRes.data ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleRoleChange = async (
    userId: string,
    role: AdminUserRecord["role"]
  ) => {
    setActionBusyId(userId);
    try {
      await api.patch(`/users/${userId}/role`, { role });
      toast.success(`User role updated to ${role}.`);
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Role update failed.");
    } finally {
      setActionBusyId(null);
    }
  };

  const handleToggleBlock = async (userId: string, isBlocked: boolean) => {
    setActionBusyId(userId);
    try {
      await api.patch(`/users/${userId}/block`, { isBlocked });
      toast.success(isBlocked ? "User blocked." : "User unblocked.");
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setActionBusyId(null);
    }
  };

  const handleVerifyDomain = async (userId: string) => {
    setActionBusyId(userId);
    try {
      await api.patch(`/users/${userId}/verify-domain`);
      toast.success("Custom domain verified!");
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setActionBusyId(null);
    }
  };

  const handleReplyTicket = async (
    ticketId: string,
    status: "In Progress" | "Resolved"
  ) => {
    const reply = (replyDrafts[ticketId] || "").trim();
    if (reply.length < 2) {
      toast.error("Please enter a reply message first.");
      return;
    }

    setActionBusyId(ticketId);
    try {
      await api.patch(`/support/${ticketId}/reply`, {
        status,
        adminReply: reply,
      });
      toast.success(`Support ticket marked as ${status}.`);
      setReplyDrafts((prev) => ({ ...prev, [ticketId]: "" }));
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send reply.");
    } finally {
      setActionBusyId(null);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-black text-white">
      <SoftBackdrop />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div>
          <Badge variant="destructive" className="mb-2">
            Super Admin Control Center
          </Badge>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            ShikhaiBD Platform Administration
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Monitor platform revenue, manage 5-role user access, verify custom
            domains, and resolve support tickets.
          </p>
        </div>

        {loading && (
          <div className="mt-8">
            <DashboardContentSkeleton />
          </div>
        )}

        {!loading && error && (
          <Card className="mt-8 border-rose-500/30 bg-rose-500/10 p-6 text-center">
            <AlertCircle className="mx-auto h-7 w-7 text-rose-400" />
            <p className="mt-2 text-sm text-rose-200">{error}</p>
          </Card>
        )}

        {!loading && !error && dashboard && (
          <>
            {/* 6 Real Platform KPI Cards */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Card className="p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Total Users</span>
                  <Users className="h-4 w-4 text-indigo-400" />
                </div>
                <p className="mt-2 text-3xl font-bold">
                  {dashboard.stats.totalUsers}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {dashboard.stats.totalInstructors} instructors / academies
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Total Courses</span>
                  <BookOpen className="h-4 w-4 text-cyan-400" />
                </div>
                <p className="mt-2 text-3xl font-bold">
                  {dashboard.stats.totalCourses}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Across all multi-tenant academies
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Total Enrollments</span>
                  <GraduationCap className="h-4 w-4 text-violet-400" />
                </div>
                <p className="mt-2 text-3xl font-bold">
                  {dashboard.stats.totalEnrollments}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Live student enrollments
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Verified Revenue (BDT)</span>
                  <TrendingUp className="h-4 w-4 text-emerald-400" />
                </div>
                <p className="mt-2 text-3xl font-bold text-emerald-400">
                  ৳{dashboard.stats.totalRevenueBDT.toLocaleString("en-BD")}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Server-verified SSLCommerz &amp; EPS
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Recent Payments</span>
                  <CreditCard className="h-4 w-4 text-indigo-400" />
                </div>
                <p className="mt-2 text-3xl font-bold">
                  {dashboard.recentPayments.length}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Latest gateway transactions
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Open Support Tickets</span>
                  <LifeBuoy className="h-4 w-4 text-amber-400" />
                </div>
                <p className="mt-2 text-3xl font-bold">
                  {dashboard.stats.openSupportTickets}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Awaiting admin/support reply
                </p>
              </Card>
            </div>

            {/* Recharts Revenue Chart */}
            <Card className="mt-8 p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold">
                    Monthly Verified Revenue (Last 6 Months)
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Aggregated directly from verified payment records.
                  </p>
                </div>
                <Badge variant="success">Live Series</Badge>
              </div>
              <AdminRevenueChart data={dashboard.revenueChart} />
            </Card>

            {/* Management Tabs */}
            <div className="mt-8 flex flex-wrap gap-2 border-b border-white/10 pb-3">
              {(
                [
                  { id: "users", label: `Users & Roles (${users.length})` },
                  {
                    id: "enrollments",
                    label: `Enrollments (${dashboard.recentEnrollments.length})`,
                  },
                  {
                    id: "payments",
                    label: `Payments (${dashboard.recentPayments.length})`,
                  },
                  { id: "payouts", label: "Academy Payouts" },
                  { id: "support", label: `Support Desk (${tickets.length})` },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "rounded-xl px-4 py-2 text-xs font-semibold transition",
                    tab === item.id
                      ? "bg-indigo-600 text-white"
                      : "bg-white/[0.04] text-zinc-400 hover:text-white"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* TAB 1: USERS & ROLES */}
            {tab === "users" && (
              <Card className="mt-6 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 text-xs uppercase text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Role (5-Role RBAC)</th>
                      <th className="px-4 py-3">Academy / Domain</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {users.map((u) => (
                      <tr key={u._id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3">
                          <p className="font-medium text-white">{u.name}</p>
                          <p className="text-xs text-zinc-400">{u.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            aria-label={`Change role for ${u.name}`}
                            value={u.role}
                            disabled={actionBusyId === u._id}
                            onChange={(e) =>
                              void handleRoleChange(
                                u._id,
                                e.target.value as AdminUserRecord["role"]
                              )
                            }
                            className="h-8 rounded-lg border border-white/15 bg-zinc-950 px-2 text-xs text-white"
                          >
                            <option value="student">student</option>
                            <option value="instructor">instructor</option>
                            <option value="moderator">moderator</option>
                            <option value="support">support</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-300">
                          {u.academySlug ? `${u.academySlug}.shikhaibd.com` : "—"}
                          {u.customDomain && (
                            <div className="mt-1 flex items-center gap-1.5">
                              <span className="text-cyan-300">
                                {u.customDomain}
                              </span>
                              {u.isCustomDomainVerified ? (
                                <Badge variant="success" className="text-[10px]">
                                  Verified
                                </Badge>
                              ) : (
                                <button
                                  type="button"
                                  disabled={actionBusyId === u._id}
                                  onClick={() => void handleVerifyDomain(u._id)}
                                  className="inline-flex items-center gap-1 rounded bg-indigo-600/30 px-2 py-0.5 text-[10px] text-indigo-200 hover:bg-indigo-600/50"
                                >
                                  <Globe className="h-3 w-3" />
                                  Verify
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={u.isBlocked ? "destructive" : "success"}
                          >
                            {u.isBlocked ? "Blocked" : "Active"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={actionBusyId === u._id}
                            onClick={() =>
                              void handleToggleBlock(u._id, !u.isBlocked)
                            }
                            className={cn(
                              "gap-1",
                              u.isBlocked
                                ? "text-emerald-300"
                                : "text-rose-300"
                            )}
                          >
                            <ShieldAlert className="h-3.5 w-3.5" />
                            {u.isBlocked ? "Unblock" : "Block"}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            )}

            {/* TAB 2: ENROLLMENTS */}
            {tab === "enrollments" && (
              <Card className="mt-6 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 text-xs uppercase text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Course</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {dashboard.recentEnrollments.map((enr) => (
                      <tr key={enr._id}>
                        <td className="px-4 py-3">
                          <p className="font-medium">
                            {enr.studentId?.name || "Student"}
                          </p>
                          <p className="text-xs text-zinc-400">
                            {enr.studentId?.email}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-zinc-200">
                          {enr.courseId?.title || "Course"}
                        </td>
                        <td className="px-4 py-3 font-medium">
                          ৳{enr.amount.toLocaleString("en-BD")}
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
                    ))}
                  </tbody>
                </table>
              </Card>
            )}

            {/* TAB 3: PAYMENTS */}
            {tab === "payments" && (
              <Card className="mt-6 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 text-xs uppercase text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">Transaction ID</th>
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Gateway</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Verified</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {dashboard.recentPayments.map((pay) => (
                      <tr key={pay._id}>
                        <td className="px-4 py-3 font-mono text-xs text-zinc-200">
                          {pay.transactionId}
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-300">
                          {pay.userId?.email || "—"}
                        </td>
                        <td className="px-4 py-3 uppercase text-xs">
                          {pay.provider}
                        </td>
                        <td className="px-4 py-3 font-medium">
                          ৳{pay.amount.toLocaleString("en-BD")}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={pay.verified ? "success" : "warning"}>
                            {pay.verified ? "Verified" : pay.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            )}

            {/* TAB: ACADEMY PAYOUTS & DISBURSEMENTS */}
            {tab === "payouts" && (
              <div className="mt-6">
                <AdminPayoutsPanel />
              </div>
            )}

            {/* TAB 4: SUPPORT DESK */}
            {tab === "support" && (
              <div className="mt-6 space-y-4">
                {tickets.length === 0 ? (
                  <Card className="p-8 text-center text-sm text-zinc-400">
                    No support tickets submitted yet.
                  </Card>
                ) : (
                  tickets.map((t) => (
                    <Card key={t._id} className="p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-white">
                            {t.subject}
                          </h3>
                          <p className="text-xs text-zinc-400">
                            {t.userId?.name} ({t.userId?.email}) •{" "}
                            {t.category.replace("_", " ")}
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
                      <p className="mt-3 text-sm text-zinc-300">{t.message}</p>

                      {t.adminReply && (
                        <div className="mt-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3 text-xs text-indigo-200">
                          <strong>Current Reply:</strong> {t.adminReply}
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
                          placeholder="Write an official support reply..."
                          className="h-9 flex-1 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-xs text-white placeholder:text-zinc-500 focus:border-indigo-400 focus:outline-none"
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={actionBusyId === t._id}
                            onClick={() =>
                              void handleReplyTicket(t._id, "In Progress")
                            }
                            className="gap-1"
                          >
                            <Send className="h-3.5 w-3.5" />
                            Reply
                          </Button>
                          <Button
                            size="sm"
                            variant="animated"
                            disabled={actionBusyId === t._id}
                            onClick={() =>
                              void handleReplyTicket(t._id, "Resolved")
                            }
                            className="gap-1"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Resolve
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-black text-zinc-400">
          Loading admin control center...
        </div>
      }
    >
      <ProtectedRoute allowedRoles={["admin"]}>
        <AdminDashboardContent />
      </ProtectedRoute>
    </Suspense>
  );
}
