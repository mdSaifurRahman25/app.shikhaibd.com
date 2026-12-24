"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  CreditCard,
  LayoutDashboard,
  LifeBuoy,
  PlayCircle,
  Receipt,
  User as UserIcon,
  XCircle,
} from "lucide-react";
import WorkspaceShell, {
  type WorkspaceNavItem,
} from "@/components/layout/WorkspaceShell";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DashboardContentSkeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useTenantBrand } from "@/hooks/useTenantBrand";
import type { StudentDashboardData } from "@/types/dashboard.types";
import type { EnrollmentStatus } from "@/types/enrollment.types";

const statusBadgeVariant = (status: EnrollmentStatus) => {
  switch (status) {
    case "Approved":
    case "Completed":
      return "success" as const;
    case "Paid":
      return "cyan" as const;
    case "Pending":
      return "warning" as const;
    default:
      return "destructive" as const;
  }
};

function StudentDashboardContent() {
  const { user } = useAuth();
  const { isTenant, brand, displayName } = useTenantBrand();
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<StudentDashboardData>("/dashboard/student");
      setData(res.data ?? null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load student dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleCancelPending = async (enrollmentId: string) => {
    setCancellingId(enrollmentId);
    try {
      await api.patch(`/enrollments/${enrollmentId}/cancel`);
      toast.success("Pending enrollment cancelled.");
      await loadDashboard();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not cancel enrollment."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const navItems: WorkspaceNavItem[] = [
    {
      id: "overview",
      label: "My Learning",
      icon: <LayoutDashboard className="h-4 w-4" />,
      href: isTenant ? "/portal" : "/dashboard/student",
      sectionLabel: "Learn",
    },
    {
      id: "courses",
      label: "Browse Courses",
      icon: <BookOpen className="h-4 w-4" />,
      href: "/courses",
    },
    {
      id: "support",
      label: "Help & Support",
      icon: <LifeBuoy className="h-4 w-4" />,
      href: "/dashboard/support",
      sectionLabel: "Help & Account",
    },
    {
      id: "profile",
      label: "Profile",
      icon: <UserIcon className="h-4 w-4" />,
      href: "/profile",
    },
  ];

  return (
    <WorkspaceShell
      brandTitle={isTenant ? displayName : "Student Portal"}
      brandSubtitle="Student Learning Workspace"
      brandLogoUrl={brand?.logoUrl}
      isWhiteLabel={isTenant}
      navItems={navItems}
      activeId="overview"
      headerActions={
        <Link
          href="/courses"
          className={buttonVariants({ variant: "default", size: "sm" })}
        >
          Browse Courses
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge variant="default" className="mb-2">
              Student Dashboard
            </Badge>
            <h1 className="font-serif text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome back, {user?.name || "Learner"}
            </h1>
            <p className="mt-1 text-sm text-[#57534E]">
              Track your enrolled courses, lesson progress, and verified payment
              receipts.
            </p>
          </div>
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
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadDashboard()}
              className="mt-4"
            >
              Retry
            </Button>
          </Card>
        )}

        {!loading && !error && data && (
          <>
            {/* 4 Real Database Stats */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="kpi-card p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Enrolled Courses</span>
                  <BookOpen className="h-4 w-4 text-indigo-400" />
                </div>
                <p className="mt-2 text-3xl font-bold">
                  {data.stats.totalEnrolled}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {data.stats.activeCourses} unlocked for learning
                </p>
              </Card>

              <Card className="kpi-card p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Completed</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                </div>
                <p className="mt-2 text-3xl font-bold">
                  {data.stats.completedCount}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Finished courses &amp; batches
                </p>
              </Card>

              <Card className="kpi-card p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Pending Checkout</span>
                  <Clock className="h-4 w-4 text-amber-400" />
                </div>
                <p className="mt-2 text-3xl font-bold">
                  {data.stats.pendingEnrollments}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Awaiting payment verification
                </p>
              </Card>

              <Card className="kpi-card p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Total Paid (BDT)</span>
                  <CreditCard className="h-4 w-4 text-cyan-400" />
                </div>
                <p className="mt-2 text-3xl font-bold">
                  ৳{data.stats.totalSpentBDT.toLocaleString("en-BD")}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {data.stats.openTickets} open support tickets
                </p>
              </Card>
            </div>

            {/* Enrolled Courses Section */}
            <section className="mt-10">
              <h2 className="text-lg font-semibold">My Enrolled Courses</h2>

              {data.enrollments.length === 0 ? (
                <Card className="mt-4 p-8 text-center">
                  <BookOpen className="mx-auto h-8 w-8 text-zinc-500" />
                  <h3 className="mt-3 text-base font-semibold">
                    No enrollments yet
                  </h3>
                  <p className="mt-1 text-sm text-zinc-400">
                    Explore our published courses and start learning today.
                  </p>
                  <Link
                    href="/courses"
                    className={cn(
                      buttonVariants({ variant: "animated", size: "sm" }),
                      "mt-4"
                    )}
                  >
                    Browse Courses
                  </Link>
                </Card>
              ) : (
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {data.enrollments.map((item) => {
                    const course =
                      typeof item.courseId === "object" ? item.courseId : null;
                    const canLearn = ["Paid", "Approved", "Completed"].includes(
                      item.status
                    );

                    return (
                      <Card
                        key={item._id}
                        className="flex flex-col justify-between p-5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <Badge variant={statusBadgeVariant(item.status)}>
                              {item.status}
                            </Badge>
                            <h3 className="mt-2 truncate text-base font-semibold text-white">
                              {course?.title || "Enrolled Course"}
                            </h3>
                            <p className="mt-1 text-xs text-zinc-400">
                              Fee: ৳{item.amount.toLocaleString("en-BD")} •{" "}
                              {new Date(item.createdAt).toLocaleDateString(
                                "en-GB"
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                          {canLearn && course?.slug && (
                            <Link
                              href={`/learn/${course.slug}`}
                              className={cn(
                                buttonVariants({
                                  variant: "animated",
                                  size: "sm",
                                }),
                                "gap-1.5"
                              )}
                            >
                              <PlayCircle className="h-4 w-4" />
                              Start Learning
                            </Link>
                          )}

                          {item.status === "Pending" && course?._id && (
                            <>
                              <Link
                                href={`/checkout/${course._id}`}
                                className={buttonVariants({
                                  variant: "animated",
                                  size: "sm",
                                })}
                              >
                                Complete Payment
                              </Link>
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={cancellingId === item._id}
                                onClick={() => void handleCancelPending(item._id)}
                                className="gap-1 text-rose-300 hover:text-rose-200"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Cancel
                              </Button>
                            </>
                          )}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Payment History */}
            <section className="mt-10">
              <h2 className="text-lg font-semibold">Recent Payment History</h2>
              {data.payments.length === 0 ? (
                <Card className="mt-4 p-6 text-center text-sm text-zinc-400">
                  No payment records yet.
                </Card>
              ) : (
                <Card className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-white/10 text-xs uppercase text-zinc-400">
                      <tr>
                        <th className="px-4 py-3">Transaction ID</th>
                        <th className="px-4 py-3">Gateway</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Invoice</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {data.payments.map((pay) => (
                        <tr key={pay._id} className="hover:bg-white/[0.02]">
                          <td className="px-4 py-3 font-mono text-xs text-zinc-200">
                            {pay.transactionId}
                          </td>
                          <td className="px-4 py-3 uppercase text-xs text-zinc-300">
                            {pay.provider}
                          </td>
                          <td className="px-4 py-3 font-medium text-white">
                            ৳{pay.amount.toLocaleString("en-BD")}
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant={
                                pay.verified ? "success" : "warning"
                              }
                            >
                              {pay.verified ? "Verified" : pay.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {pay.verified && (
                              <Link
                                href={`/payment/success?tranId=${encodeURIComponent(pay.transactionId)}`}
                                className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300"
                              >
                                <Receipt className="h-3.5 w-3.5" />
                                Receipt
                              </Link>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              )}
            </section>
          </>
        )}
      </div>
    </WorkspaceShell>
  );
}

export default function StudentDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0] text-[#57534E]">
          Loading student dashboard...
        </div>
      }
    >
      <ProtectedRoute>
        <StudentDashboardContent />
      </ProtectedRoute>
    </Suspense>
  );
}
