"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  Globe,
  GraduationCap,
  LayoutDashboard,
  LifeBuoy,
  RefreshCw,
  Send,
  Shield,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import toast from "react-hot-toast";
import WorkspaceShell, {
  type WorkspaceNavItem,
} from "@/components/layout/WorkspaceShell";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DashboardContentSkeleton } from "@/components/ui/Skeleton";
import AdminPayoutsPanel from "@/components/dashboard/AdminPayoutsPanel";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import type {
  AdminDashboardData,
  AdminDateRange,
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

type AdminSection =
  | "overview"
  | "businesses"
  | "payouts"
  | "payments"
  | "enrollments"
  | "users"
  | "support";

type UserFilterTab = "all" | "platform_team" | "academies" | "students";
type PaymentOwnerFilter = "all" | "platform" | "tenant";

const VALID_SECTIONS = new Set<AdminSection>([
  "overview",
  "businesses",
  "payouts",
  "payments",
  "enrollments",
  "users",
  "support",
]);

const DATE_RANGE_OPTIONS: Array<{ id: AdminDateRange; label: string }> = [
  { id: "today", label: "Today" },
  { id: "yesterday", label: "Yesterday" },
  { id: "7d", label: "7 Days" },
  { id: "14d", label: "14 Days" },
  { id: "28d", label: "28 Days" },
  { id: "month", label: "This Month" },
  { id: "all", label: "All Time" },
];

const formatBDT = (amount: number): string =>
  `৳${Math.round(amount || 0).toLocaleString("en-BD")}`;

function AdminDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawSection = searchParams.get("section") as AdminSection | null;
  const activeSection: AdminSection =
    rawSection && VALID_SECTIONS.has(rawSection) ? rawSection : "overview";

  const [range, setRange] = useState<AdminDateRange>("all");
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshingRange, setRefreshingRange] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [userFilter, setUserFilter] = useState<UserFilterTab>("all");
  const [paymentOwnerFilter, setPaymentOwnerFilter] =
    useState<PaymentOwnerFilter>("all");

  const setSection = (section: AdminSection) => {
    const params = new URLSearchParams(searchParams.toString());
    if (section === "overview") {
      params.delete("section");
    } else {
      params.set("section", section);
    }
    const qs = params.toString();
    router.replace(qs ? `/admin?${qs}` : "/admin", { scroll: false });
  };

  const loadAll = useCallback(
    async (selectedRange: AdminDateRange, isRangeOnly = false) => {
      if (isRangeOnly) {
        setRefreshingRange(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        if (isRangeOnly) {
          const dashRes = await api.get<AdminDashboardData>(
            `/dashboard/admin?range=${encodeURIComponent(selectedRange)}`
          );
          setDashboard(dashRes.data ?? null);
        } else {
          const [dashRes, usersRes, ticketsRes] = await Promise.all([
            api.get<AdminDashboardData>(
              `/dashboard/admin?range=${encodeURIComponent(selectedRange)}`
            ),
            api.get<AdminUserRecord[]>("/users"),
            api.get<SupportTicketItem[]>("/support"),
          ]);
          setDashboard(dashRes.data ?? null);
          setUsers(usersRes.data ?? []);
          setTickets(ticketsRes.data ?? []);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not load admin dashboard."
        );
      } finally {
        setLoading(false);
        setRefreshingRange(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadAll(range, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRangeChange = (nextRange: AdminDateRange) => {
    setRange(nextRange);
    void loadAll(nextRange, true);
  };

  const handleRoleChange = async (
    userId: string,
    role: AdminUserRecord["role"]
  ) => {
    setActionBusyId(userId);
    try {
      await api.patch(`/users/${userId}/role`, { role });
      toast.success(`User role updated to ${role}.`);
      await loadAll(range, false);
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
      toast.success(isBlocked ? "Account blocked." : "Account unblocked.");
      await loadAll(range, false);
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
      await loadAll(range, false);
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
      await loadAll(range, false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send reply.");
    } finally {
      setActionBusyId(null);
    }
  };

  const filteredUsers = useMemo(() => {
    if (userFilter === "all") return users;
    if (userFilter === "platform_team") {
      return users.filter(
        (u) =>
          u.role === "admin" ||
          ((u.role === "moderator" || u.role === "support") &&
            (!u.tenantScope || u.tenantScope === "platform"))
      );
    }
    if (userFilter === "academies") {
      return users.filter(
        (u) =>
          u.role === "instructor" &&
          (!u.tenantScope || u.tenantScope === "platform")
      );
    }
    return users.filter((u) => u.role === "student");
  }, [users, userFilter]);

  const filteredPayments = useMemo(() => {
    const list = dashboard?.recentPayments ?? [];
    if (paymentOwnerFilter === "all") return list;
    if (paymentOwnerFilter === "platform") {
      return list.filter((p) => p.gatewayOwner !== "tenant");
    }
    return list.filter((p) => p.gatewayOwner === "tenant");
  }, [dashboard?.recentPayments, paymentOwnerFilter]);

  const openTicketCount =
    dashboard?.platformTeam.openSupportTickets ??
    tickets.filter((t) => t.status !== "Resolved").length;

  const navItems: WorkspaceNavItem[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "businesses",
      label: "Businesses",
      icon: <Building2 className="h-4 w-4" />,
      badge: dashboard?.ecosystem.totalBusinesses ?? 0,
    },
    {
      id: "payouts",
      label: "Academy Payouts",
      icon: <Wallet className="h-4 w-4" />,
      badge:
        dashboard && dashboard.financials.pendingPayoutDueAllTimeBDT > 0
          ? formatBDT(dashboard.financials.pendingPayoutDueAllTimeBDT)
          : undefined,
    },
    {
      id: "payments",
      label: "Payments",
      icon: <CreditCard className="h-4 w-4" />,
      badge: dashboard?.recentPayments.length ?? 0,
    },
    {
      id: "enrollments",
      label: "Enrollments",
      icon: <GraduationCap className="h-4 w-4" />,
      badge: dashboard?.ecosystem.totalEnrollments ?? 0,
    },
    {
      id: "users",
      label: "Users & Roles",
      icon: <Users className="h-4 w-4" />,
      badge: users.length,
    },
    {
      id: "support",
      label: "Support Desk",
      icon: <LifeBuoy className="h-4 w-4" />,
      badge: openTicketCount > 0 ? openTicketCount : undefined,
    },
  ];

  const activeRangeLabel =
    DATE_RANGE_OPTIONS.find((opt) => opt.id === range)?.label || "All Time";

  return (
    <WorkspaceShell
      brandTitle="Super Admin"
      brandSubtitle="ShikhaiBD Control Center"
      navItems={navItems}
      activeId={activeSection}
      onSelect={(id) => setSection(id as AdminSection)}
      headerActions={
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={loading || refreshingRange}
          onClick={() => void loadAll(range, false)}
          className="gap-1.5"
        >
          <RefreshCw
            className={cn(
              "h-3.5 w-3.5",
              (loading || refreshingRange) && "animate-spin"
            )}
          />
          <span className="hidden sm:inline">Refresh</span>
        </Button>
      }
    >
      <div className="space-y-6">
        {loading && !dashboard && <DashboardContentSkeleton />}

        {!loading && error && (
          <Card className="border-rose-500/30 bg-rose-500/10 p-6 text-center">
            <AlertCircle className="mx-auto h-7 w-7 text-rose-400" />
            <p className="mt-2 text-sm text-rose-200">{error}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => void loadAll(range, false)}
            >
              Retry
            </Button>
          </Card>
        )}

        {/* ==================== OVERVIEW SECTION ==================== */}
        {!loading && !error && dashboard && activeSection === "overview" && (
          <div className="space-y-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <Badge variant="destructive" className="mb-2">
                  Super Admin Control Center
                </Badge>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Platform Overview
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Separate visibility for your internal team, listed multi-tenant
                  businesses, and ShikhaiBD Managed Gateway revenue.
                </p>
              </div>
            </div>

            {/* Row 1: My Platform Team (ShikhaiBD Internal Roles) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  My Platform Team (ShikhaiBD Internal)
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setUserFilter("platform_team");
                    setSection("users");
                  }}
                  className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
                >
                  Manage Team →
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Super Admins</span>
                    <Shield className="h-4 w-4 text-rose-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold">
                    {dashboard.platformTeam.superAdmins}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Full platform control
                  </p>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Platform Moderators</span>
                    <UserCheck className="h-4 w-4 text-indigo-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold">
                    {dashboard.platformTeam.moderators}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Compliance &amp; moderation
                  </p>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Support Staff</span>
                    <LifeBuoy className="h-4 w-4 text-cyan-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold">
                    {dashboard.platformTeam.supportStaff}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Dedicated support agents
                  </p>
                </Card>

                <Card
                  className="cursor-pointer p-5 transition hover:border-amber-500/40"
                  onClick={() => setSection("support")}
                >
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Open Support Tickets</span>
                    <LifeBuoy className="h-4 w-4 text-amber-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-amber-300">
                    {dashboard.platformTeam.openSupportTickets}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Awaiting reply or resolution
                  </p>
                </Card>
              </div>
            </section>

            {/* Row 2: Multi-Tenant Ecosystem (Businesses & Learners) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Multi-Tenant Ecosystem (Businesses &amp; Learners)
                </h2>
                <button
                  type="button"
                  onClick={() => setSection("businesses")}
                  className="text-xs font-medium text-cyan-400 hover:text-cyan-300"
                >
                  View All Businesses →
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card
                  className="cursor-pointer p-5 transition hover:border-indigo-500/40"
                  onClick={() => setSection("businesses")}
                >
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Total Businesses</span>
                    <Building2 className="h-4 w-4 text-indigo-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold">
                    {dashboard.ecosystem.totalBusinesses}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Listed multi-tenant academies
                  </p>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Academy Team / Teachers</span>
                    <Users className="h-4 w-4 text-violet-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold">
                    {dashboard.ecosystem.academyTeamStaff}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Instructors &amp; staff inside academies
                  </p>
                </Card>

                <Card
                  className="cursor-pointer p-5 transition hover:border-cyan-500/40"
                  onClick={() => {
                    setUserFilter("students");
                    setSection("users");
                  }}
                >
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Total Students</span>
                    <GraduationCap className="h-4 w-4 text-cyan-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold">
                    {dashboard.ecosystem.totalStudents}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Across all academy portals
                  </p>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Courses &amp; Enrollments</span>
                    <BookOpen className="h-4 w-4 text-emerald-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold">
                    {dashboard.ecosystem.totalCourses}{" "}
                    <span className="text-sm font-normal text-zinc-400">
                      / {dashboard.ecosystem.totalEnrollments} enrolled
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Published &amp; draft courses
                  </p>
                </Card>
              </div>
            </section>

            {/* Row 3: Managed Gateway Financials + Date Range Filter */}
            <section className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    ShikhaiBD Managed Gateway Revenue &amp; 1% Profit
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Only includes academies using ShikhaiBD Managed Gateway
                    (Own-Gateway academies are excluded). Timezone: Asia/Dhaka.
                  </p>
                </div>

                {/* Date Range Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1">
                  <Calendar className="ml-2 mr-1 h-3.5 w-3.5 text-zinc-400" />
                  {DATE_RANGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={refreshingRange}
                      onClick={() => handleRangeChange(opt.id)}
                      className={cn(
                        "rounded-lg px-2.5 py-1 text-xs font-medium transition",
                        range === opt.id
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className={cn(
                  "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 transition-opacity",
                  refreshingRange && "opacity-60"
                )}
              >
                {/* Managed Gross Collected */}
                <Card className="border-indigo-500/25 bg-indigo-500/[0.06] p-5">
                  <div className="flex items-center justify-between text-xs text-indigo-300">
                    <span>Managed Gross Collected ({activeRangeLabel})</span>
                    <TrendingUp className="h-4 w-4 text-indigo-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-white">
                    {formatBDT(dashboard.financials.managedGrossCollectedBDT)}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {dashboard.financials.managedTransactions} verified course
                    sales • Owner Payable:{" "}
                    <span className="font-medium text-zinc-200">
                      {formatBDT(dashboard.financials.managedOwnerPayableBDT)}
                    </span>
                  </p>
                </Card>

                {/* EPS Pay Breakdown */}
                <Card className="border-cyan-500/25 bg-cyan-500/[0.05] p-5">
                  <div className="flex items-center justify-between text-xs text-cyan-300">
                    <span>EPS Pay ({activeRangeLabel})</span>
                    <CreditCard className="h-4 w-4 text-cyan-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-white">
                    {formatBDT(dashboard.financials.eps.collectedBDT)}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-xs">
                    <span className="text-zinc-400">
                      {dashboard.financials.eps.transactions} txns
                    </span>
                    <span className="font-semibold text-emerald-400">
                      1% Profit: {formatBDT(dashboard.financials.eps.profitBDT)}
                    </span>
                  </div>
                </Card>

                {/* SSLCommerz Breakdown */}
                <Card className="border-violet-500/25 bg-violet-500/[0.05] p-5">
                  <div className="flex items-center justify-between text-xs text-violet-300">
                    <span>SSLCommerz ({activeRangeLabel})</span>
                    <CreditCard className="h-4 w-4 text-violet-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-white">
                    {formatBDT(dashboard.financials.sslcommerz.collectedBDT)}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-xs">
                    <span className="text-zinc-400">
                      {dashboard.financials.sslcommerz.transactions} txns
                    </span>
                    <span className="font-semibold text-emerald-400">
                      1% Profit:{" "}
                      {formatBDT(dashboard.financials.sslcommerz.profitBDT)}
                    </span>
                  </div>
                </Card>

                {/* Total 1% Platform Profit */}
                <Card className="border-emerald-500/25 bg-emerald-500/[0.06] p-5">
                  <div className="flex items-center justify-between text-xs text-emerald-300">
                    <span>Your 1% Managed Profit ({activeRangeLabel})</span>
                    <Sparkles className="h-4 w-4 text-emerald-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-emerald-400">
                    {formatBDT(dashboard.financials.managedPlatformProfitBDT)}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    EPS + SSLCommerz disbursement fee profit
                  </p>
                </Card>

                {/* Pending Payout Due (All Time) */}
                <Card className="border-amber-500/25 bg-amber-500/[0.06] p-5">
                  <div className="flex items-center justify-between text-xs text-amber-300">
                    <span>Pending Payout Due to Academies</span>
                    <Wallet className="h-4 w-4 text-amber-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-amber-300">
                    {formatBDT(dashboard.financials.pendingPayoutDueAllTimeBDT)}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSection("payouts")}
                    className="mt-1.5 text-xs font-semibold text-amber-200 underline underline-offset-2 hover:text-white"
                  >
                    Open Academy Payouts Ledger →
                  </button>
                </Card>

                {/* SaaS Subscription Revenue (Separate from 1% course profit) */}
                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>SaaS Subscription Revenue ({activeRangeLabel})</span>
                    <Building2 className="h-4 w-4 text-indigo-400" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-white">
                    {formatBDT(dashboard.financials.saasSubscriptionRevenueBDT)}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {dashboard.financials.saasSubscriptionCount} academy plan
                    payments (100% platform)
                  </p>
                </Card>
              </div>
            </section>

            {/* 6-Month Platform Revenue Chart */}
            <Card className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold">
                    Monthly Platform-Collected Revenue (Last 6 Months)
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Managed Gateway course sales + SaaS subscriptions (excludes
                    tenant direct gateways).
                  </p>
                </div>
                <Badge variant="success">Live Series</Badge>
              </div>
              <AdminRevenueChart data={dashboard.revenueChart} />
            </Card>
          </div>
        )}

        {/* ==================== BUSINESSES / ACADEMIES SECTION ==================== */}
        {!loading && !error && dashboard && activeSection === "businesses" && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Listed Businesses &amp; Academies ({dashboard.businesses.length})
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                All multi-tenant academies hosted on ShikhaiBD, their payment
                gateway mode, courses, and custom domain status.
              </p>
            </div>

            <Card className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-white/10 text-xs uppercase text-zinc-400">
                  <tr>
                    <th className="px-4 py-3">Academy / Owner</th>
                    <th className="px-4 py-3">Portal Domain</th>
                    <th className="px-4 py-3">Gateway Mode</th>
                    <th className="px-4 py-3">Courses / Students</th>
                    <th className="px-4 py-3">Plan</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {dashboard.businesses.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-10 text-center text-zinc-400"
                      >
                        No academies registered yet.
                      </td>
                    </tr>
                  ) : (
                    dashboard.businesses.map((biz) => (
                      <tr key={biz._id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-white">
                            {biz.academyName}
                          </p>
                          <p className="text-xs text-zinc-400">
                            {biz.name} • {biz.email}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {biz.academySlug ? (
                            <a
                              href={`https://${biz.academySlug}.shikhaibd.com`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-cyan-300 hover:underline"
                            >
                              {biz.academySlug}.shikhaibd.com
                            </a>
                          ) : (
                            <span className="text-zinc-500">Not set</span>
                          )}
                          {biz.customDomain && (
                            <div className="mt-1 flex items-center gap-1.5">
                              <Globe className="h-3 w-3 text-indigo-400" />
                              <span className="text-zinc-200">
                                {biz.customDomain}
                              </span>
                              <Badge
                                variant={
                                  biz.isCustomDomainVerified
                                    ? "success"
                                    : "warning"
                                }
                              >
                                {biz.isCustomDomainVerified
                                  ? "Verified"
                                  : "Pending"}
                              </Badge>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {biz.gatewayMode === "custom" ? (
                            <Badge variant="default">Own Gateway (0%)</Badge>
                          ) : (
                            <Badge variant="cyan">
                              ShikhaiBD Managed (+1%)
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-200">
                          <span className="font-semibold text-white">
                            {biz.coursesCount}
                          </span>{" "}
                          courses •{" "}
                          <span className="font-semibold text-cyan-300">
                            {biz.studentsCount}
                          </span>{" "}
                          paid students
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="default" className="uppercase">
                            {biz.subscriptionPlan}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={biz.isBlocked ? "destructive" : "success"}
                          >
                            {biz.isBlocked ? "Blocked" : "Active"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            {biz.customDomain && !biz.isCustomDomainVerified && (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={actionBusyId === biz._id}
                                onClick={() => void handleVerifyDomain(biz._id)}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Verify Domain
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant={biz.isBlocked ? "outline" : "destructive"}
                              disabled={actionBusyId === biz._id}
                              onClick={() =>
                                void handleToggleBlock(biz._id, !biz.isBlocked)
                              }
                            >
                              {biz.isBlocked ? "Unblock" : "Block"}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {/* ==================== ACADEMY PAYOUTS SECTION ==================== */}
        {!loading && !error && activeSection === "payouts" && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Academy Payouts Ledger
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                Tracks only ShikhaiBD Managed Gateway funds. Academies using
                their own SSLCommerz/EPS receive payments directly and are
                excluded here.
              </p>
            </div>
            <AdminPayoutsPanel />
          </div>
        )}

        {/* ==================== PAYMENTS SECTION ==================== */}
        {!loading && !error && dashboard && activeSection === "payments" && (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  Payments &amp; Transactions
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Latest verified &amp; pending transactions across EPS and
                  SSLCommerz.
                </p>
              </div>
              <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "platform", label: "Managed Gateway" },
                    { id: "tenant", label: "Own Gateway" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPaymentOwnerFilter(item.id)}
                    className={cn(
                      "rounded-lg px-3 py-1 text-xs font-medium transition",
                      paymentOwnerFilter === item.id
                        ? "bg-indigo-600 text-white"
                        : "text-zinc-400 hover:text-white"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <Card className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-white/10 text-xs uppercase text-zinc-400">
                  <tr>
                    <th className="px-4 py-3">Transaction ID</th>
                    <th className="px-4 py-3">Payer</th>
                    <th className="px-4 py-3">Academy / Type</th>
                    <th className="px-4 py-3">Gateway &amp; Mode</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">1% Profit</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredPayments.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-10 text-center text-zinc-400"
                      >
                        No transactions found for this filter.
                      </td>
                    </tr>
                  ) : (
                    filteredPayments.map((p) => {
                      const isTenantDirect = p.gatewayOwner === "tenant";
                      return (
                        <tr key={p._id} className="hover:bg-white/[0.02]">
                          <td className="px-4 py-3 font-mono text-xs text-zinc-200">
                            {p.transactionId}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <p className="font-medium text-white">
                              {typeof p.userId === "object"
                                ? p.userId?.name
                                : "User"}
                            </p>
                            <p className="text-zinc-400">
                              {typeof p.userId === "object"
                                ? p.userId?.email
                                : ""}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <p className="font-medium text-white">
                              {p.instructorId?.academyName ||
                                (p.paymentType === "saas_subscription"
                                  ? "ShikhaiBD SaaS Plan"
                                  : "Platform")}
                            </p>
                            <p className="text-zinc-400">
                              {p.paymentType === "saas_subscription"
                                ? `Plan: ${p.subscriptionPlan}`
                                : typeof p.courseId === "object"
                                  ? p.courseId?.title
                                  : "Course Enrollment"}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge variant="default" className="uppercase">
                                {p.provider}
                              </Badge>
                              <Badge
                                variant={isTenantDirect ? "default" : "cyan"}
                              >
                                {isTenantDirect ? "Own Gateway" : "Managed"}
                              </Badge>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-semibold text-white">
                            {formatBDT(p.amount)}
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold text-emerald-400">
                            {isTenantDirect
                              ? "৳0 (Direct)"
                              : formatBDT(p.platformFeeBDT || 0)}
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
                              {p.verified ? "Verified" : p.status}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {/* ==================== ENROLLMENTS SECTION ==================== */}
        {!loading && !error && dashboard && activeSection === "enrollments" && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Recent Enrollments ({dashboard.ecosystem.totalEnrollments})
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                Live course enrollments across all multi-tenant academies.
              </p>
            </div>

            <Card className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-white/10 text-xs uppercase text-zinc-400">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Course</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {dashboard.recentEnrollments.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-10 text-center text-zinc-400"
                      >
                        No enrollments yet.
                      </td>
                    </tr>
                  ) : (
                    dashboard.recentEnrollments.map((enr) => (
                      <tr key={enr._id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3">
                          <p className="font-medium text-white">
                            {enr.studentId?.name || "Student"}
                          </p>
                          <p className="text-xs text-zinc-400">
                            {enr.studentId?.email}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-zinc-200">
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
                        <td className="px-4 py-3 text-xs text-zinc-400">
                          {new Date(enr.createdAt).toLocaleDateString("en-GB")}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {/* ==================== USERS & ROLES SECTION ==================== */}
        {!loading && !error && activeSection === "users" && (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  Users &amp; 5-Role RBAC ({filteredUsers.length})
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Manage internal platform staff, academy owners, and student
                  accounts.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1">
                {(
                  [
                    { id: "all", label: "All Users" },
                    { id: "platform_team", label: "Platform Team" },
                    { id: "academies", label: "Academy Owners" },
                    { id: "students", label: "Students" },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setUserFilter(t.id)}
                    className={cn(
                      "rounded-lg px-3 py-1 text-xs font-medium transition",
                      userFilter === t.id
                        ? "bg-indigo-600 text-white"
                        : "text-zinc-400 hover:text-white"
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <Card className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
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
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-10 text-center text-zinc-400"
                      >
                        No users found in this category.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u._id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3">
                          <p className="font-medium text-white">{u.name}</p>
                          <p className="text-xs text-zinc-400">{u.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            aria-label={`Change role for ${u.email}`}
                            value={u.role}
                            disabled={actionBusyId === u._id}
                            onChange={(e) =>
                              void handleRoleChange(
                                u._id,
                                e.target.value as AdminUserRecord["role"]
                              )
                            }
                            className="h-8 rounded-lg border border-white/15 bg-black/70 px-2.5 text-xs text-white outline-none focus:border-indigo-500"
                          >
                            <option value="student">student</option>
                            <option value="instructor">instructor</option>
                            <option value="moderator">moderator</option>
                            <option value="support">support</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-300">
                          {u.customDomain ? (
                            <div className="flex items-center gap-2">
                              <Globe className="h-3.5 w-3.5 text-cyan-400" />
                              <span>{u.customDomain}</span>
                              <Badge
                                variant={
                                  u.isCustomDomainVerified
                                    ? "success"
                                    : "warning"
                                }
                              >
                                {u.isCustomDomainVerified
                                  ? "Verified"
                                  : "Pending"}
                              </Badge>
                            </div>
                          ) : (
                            <span>
                              {u.academySlug
                                ? `${u.academySlug}.shikhaibd.com`
                                : "—"}
                            </span>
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
                          <div className="inline-flex items-center gap-2">
                            {u.customDomain && !u.isCustomDomainVerified && (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={actionBusyId === u._id}
                                onClick={() => void handleVerifyDomain(u._id)}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Verify Domain
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant={u.isBlocked ? "outline" : "destructive"}
                              disabled={actionBusyId === u._id}
                              onClick={() =>
                                void handleToggleBlock(u._id, !u.isBlocked)
                              }
                            >
                              <ShieldAlert className="h-3.5 w-3.5" />
                              {u.isBlocked ? "Unblock" : "Block"}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {/* ==================== SUPPORT DESK SECTION ==================== */}
        {!loading && !error && activeSection === "support" && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Support Desk ({tickets.length})
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                Respond to academy owners and resolve platform tickets.
              </p>
            </div>

            {tickets.length === 0 ? (
              <Card className="p-10 text-center text-sm text-zinc-400">
                No support tickets have been submitted yet.
              </Card>
            ) : (
              <div className="space-y-4">
                {tickets.map((t) => (
                  <Card key={t._id} className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-white">{t.subject}</p>
                        <p className="text-xs text-zinc-400">
                          From {t.userId?.name || "User"} ({t.userId?.email}) •{" "}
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
                    <p className="mt-3 text-sm text-zinc-300">{t.message}</p>
                    {t.adminReply && (
                      <div className="mt-3 rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                        <strong>Last Admin Reply:</strong> {t.adminReply}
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
                        placeholder="Write admin/support reply..."
                        className="h-9 flex-1 rounded-xl border border-white/15 bg-black/60 px-3 text-xs text-white outline-none focus:border-indigo-500"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={actionBusyId === t._id}
                        onClick={() =>
                          void handleReplyTicket(t._id, "In Progress")
                        }
                      >
                        In Progress
                      </Button>
                      <Button
                        size="sm"
                        variant="animated"
                        disabled={actionBusyId === t._id}
                        onClick={() =>
                          void handleReplyTicket(t._id, "Resolved")
                        }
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
        )}
      </div>
    </WorkspaceShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "moderator", "support"]}>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-black text-zinc-400">
            Loading Super Admin Control Center...
          </div>
        }
      >
        <AdminDashboardContent />
      </Suspense>
    </ProtectedRoute>
  );
}
