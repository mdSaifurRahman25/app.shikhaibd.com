"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  ExternalLink,
  Globe,
  GraduationCap,
  LifeBuoy,
  Mail,
  Phone,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import toast from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DashboardContentSkeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import type {
  AdminBusinessAnalyticsData,
  AdminDateRange,
} from "@/types/dashboard.types";

const DATE_RANGE_OPTIONS: Array<{ id: AdminDateRange; label: string }> = [
  { id: "today", label: "Today" },
  { id: "yesterday", label: "Yesterday" },
  { id: "7d", label: "Last 7 Days" },
  { id: "14d", label: "Last 14 Days" },
  { id: "28d", label: "Last 28 Days" },
  { id: "month", label: "This Month" },
  { id: "all", label: "All Time" },
];

const formatBDT = (amount: number): string =>
  `৳${Math.round(amount || 0).toLocaleString("en-BD")}`;

interface AdminBusinessDetailViewProps {
  businessId: string;
  onBack: () => void;
  onOpenPayouts: () => void;
  onStatusChanged?: () => void;
}

export default function AdminBusinessDetailView({
  businessId,
  onBack,
  onOpenPayouts,
  onStatusChanged,
}: AdminBusinessDetailViewProps) {
  const [range, setRange] = useState<AdminDateRange>("all");
  const [rangeMenuOpen, setRangeMenuOpen] = useState(false);
  const rangeMenuRef = useRef<HTMLDivElement | null>(null);

  const [data, setData] = useState<AdminBusinessAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        rangeMenuRef.current &&
        !rangeMenuRef.current.contains(event.target as Node)
      ) {
        setRangeMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const loadAnalytics = useCallback(
    async (selectedRange: AdminDateRange, isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      try {
        const res = await api.get<AdminBusinessAnalyticsData>(
          `/dashboard/admin/businesses/${encodeURIComponent(businessId)}?range=${encodeURIComponent(selectedRange)}`
        );
        setData(res.data ?? null);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not load business analytics."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [businessId]
  );

  useEffect(() => {
    void loadAnalytics(range, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessId]);

  const handleRangeChange = (next: AdminDateRange) => {
    setRange(next);
    setRangeMenuOpen(false);
    void loadAnalytics(next, true);
  };

  const handleToggleBlock = async () => {
    if (!data) return;
    setActionBusy(true);
    try {
      const nextBlocked = !data.profile.isBlocked;
      await api.patch(`/users/${data.profile._id}/block`, {
        isBlocked: nextBlocked,
      });
      toast.success(
        nextBlocked ? "Business account blocked." : "Business account unblocked."
      );
      await loadAnalytics(range, true);
      onStatusChanged?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleVerifyDomain = async () => {
    if (!data) return;
    setActionBusy(true);
    try {
      await api.patch(`/users/${data.profile._id}/verify-domain`);
      toast.success("Custom domain verified!");
      await loadAnalytics(range, true);
      onStatusChanged?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setActionBusy(false);
    }
  };

  const activeRangeLabel =
    DATE_RANGE_OPTIONS.find((opt) => opt.id === range)?.label || "All Time";

  return (
    <div className="space-y-6">
      {/* Top Bar: Back + Date Range Dropdown */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onBack}
          className="gap-1.5"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to All Businesses
        </Button>

        <div className="relative" ref={rangeMenuRef}>
          <button
            type="button"
            disabled={refreshing}
            onClick={() => setRangeMenuOpen((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white transition hover:border-indigo-500/40 hover:bg-indigo-500/10"
          >
            <Calendar className="h-3.5 w-3.5 text-indigo-400" />
            <span>{activeRangeLabel}</span>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 text-zinc-400 transition-transform",
                rangeMenuOpen && "rotate-180"
              )}
            />
          </button>

          {rangeMenuOpen && (
            <div className="absolute right-0 z-30 mt-2 w-48 rounded-xl border border-white/15 bg-zinc-950 p-1.5 shadow-2xl">
              {DATE_RANGE_OPTIONS.map((opt) => {
                const selected = range === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleRangeChange(opt.id)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition",
                      selected
                        ? "bg-indigo-500/20 text-indigo-200"
                        : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                    )}
                  >
                    <span>{opt.label}</span>
                    {selected && <Check className="h-3.5 w-3.5 text-indigo-400" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {loading && <DashboardContentSkeleton />}

      {!loading && error && (
        <Card className="border-rose-500/30 bg-rose-500/10 p-6 text-center">
          <AlertCircle className="mx-auto h-7 w-7 text-rose-400" />
          <p className="mt-2 text-sm text-rose-200">{error}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => void loadAnalytics(range, false)}
          >
            Retry
          </Button>
        </Card>
      )}

      {!loading && !error && data && (
        <div className={cn("space-y-6 transition-opacity", refreshing && "opacity-60")}>
          {/* Business Identity Header */}
          <Card className="p-6">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
              <div className="flex items-start gap-4">
                {data.profile.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.profile.logoUrl}
                    alt={data.profile.academyName}
                    className="h-14 w-14 shrink-0 rounded-2xl border border-white/15 object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25">
                    <Building2 className="h-7 w-7" />
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-bold text-white sm:text-2xl">
                      {data.profile.academyName}
                    </h1>
                    <Badge
                      variant={
                        data.profile.isBlocked ? "destructive" : "success"
                      }
                    >
                      {data.profile.isBlocked ? "Blocked" : "Active"}
                    </Badge>
                    <Badge
                      variant={
                        data.profile.gatewayMode === "custom"
                          ? "default"
                          : "cyan"
                      }
                    >
                      {data.profile.gatewayMode === "custom"
                        ? "Own Gateway (0%)"
                        : "ShikhaiBD Managed (+1%)"}
                    </Badge>
                    <Badge variant="default" className="uppercase">
                      {data.profile.subscriptionPlan} Plan
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                    <span>Owner: {data.profile.name}</span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      {data.profile.email}
                    </span>
                    {data.profile.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {data.profile.phone}
                      </span>
                    )}
                    <span>
                      Joined:{" "}
                      {new Date(data.profile.createdAt).toLocaleDateString(
                        "en-GB"
                      )}
                    </span>
                  </div>

                  {data.profile.livePortalUrl && (
                    <div className="pt-1">
                      <a
                        href={data.profile.livePortalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300 transition hover:bg-cyan-500/20 hover:text-white"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        {data.profile.livePortalUrl.replace(/^https?:\/\//i, "")}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {data.profile.customDomain &&
                  !data.profile.isCustomDomainVerified && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={actionBusy}
                      onClick={() => void handleVerifyDomain()}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verify Custom Domain
                    </Button>
                  )}
                <Button
                  size="sm"
                  variant={data.profile.isBlocked ? "outline" : "destructive"}
                  disabled={actionBusy}
                  onClick={() => void handleToggleBlock()}
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {data.profile.isBlocked ? "Unblock Business" : "Block Business"}
                </Button>
              </div>
            </div>
          </Card>

          {/* Row 1: Team & Audience Breakdown */}
          <section className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Team, Courses &amp; Students
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Card className="kpi-card p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Teachers</span>
                  <Users className="h-4 w-4 text-indigo-400" />
                </div>
                <p className="mt-2 text-2xl font-bold">
                  {data.teamAndAudience.teachersCount}
                </p>
                <p className="mt-1 text-xs text-zinc-500">Academy instructors</p>
              </Card>

              <Card className="kpi-card p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Moderators</span>
                  <UserCheck className="h-4 w-4 text-violet-400" />
                </div>
                <p className="mt-2 text-2xl font-bold">
                  {data.teamAndAudience.moderatorsCount}
                </p>
                <p className="mt-1 text-xs text-zinc-500">Content moderators</p>
              </Card>

              <Card className="kpi-card p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Support Staff</span>
                  <LifeBuoy className="h-4 w-4 text-cyan-400" />
                </div>
                <p className="mt-2 text-2xl font-bold">
                  {data.teamAndAudience.supportStaffCount}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Student support team
                </p>
              </Card>

              <Card className="kpi-card p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Total Students</span>
                  <GraduationCap className="h-4 w-4 text-emerald-400" />
                </div>
                <p className="mt-2 text-2xl font-bold">
                  {data.teamAndAudience.totalStudents}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {data.teamAndAudience.totalEnrollments} enrollments
                </p>
              </Card>

              <Card className="kpi-card p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Courses</span>
                  <BookOpen className="h-4 w-4 text-amber-400" />
                </div>
                <p className="mt-2 text-2xl font-bold">
                  {data.teamAndAudience.publishedCourses}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Published • {data.teamAndAudience.draftCourses} draft
                </p>
              </Card>
            </div>
          </section>

          {/* Row 2: Business Revenue vs YOUR (ShikhaiBD) Income */}
          <section className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Revenue &amp; Your Platform Income ({activeRangeLabel})
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Card className="kpi-card border-indigo-500/25 bg-indigo-500/[0.06] p-5">
                <div className="flex items-center justify-between text-xs text-indigo-300">
                  <span>Business Gross Sales</span>
                  <TrendingUp className="h-4 w-4 text-indigo-400" />
                </div>
                <p className="mt-2 text-2xl font-bold text-white">
                  {formatBDT(data.financials.businessGrossSalesBDT)}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  Net Academy Earnings:{" "}
                  <span className="font-semibold text-zinc-200">
                    {formatBDT(data.financials.businessNetEarningsBDT)}
                  </span>
                </p>
              </Card>

              <Card className="kpi-card border-emerald-500/25 bg-emerald-500/[0.06] p-5">
                <div className="flex items-center justify-between text-xs text-emerald-300">
                  <span>Your Total Income from Business</span>
                  <Sparkles className="h-4 w-4 text-emerald-400" />
                </div>
                <p className="mt-2 text-2xl font-bold text-emerald-400">
                  {formatBDT(data.financials.totalPlatformIncomeFromBusinessBDT)}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  Gateway 1% + SaaS Subscription combined
                </p>
              </Card>

              <Card className="kpi-card border-cyan-500/25 bg-cyan-500/[0.05] p-5">
                <div className="flex items-center justify-between text-xs text-cyan-300">
                  <span>From 1% Gateway Charge</span>
                  <CreditCard className="h-4 w-4 text-cyan-400" />
                </div>
                <p className="mt-2 text-2xl font-bold text-white">
                  {formatBDT(data.financials.platformGatewayProfitBDT)}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  EPS: {formatBDT(data.financials.epsProfitBDT)} • SSLCommerz:{" "}
                  {formatBDT(data.financials.sslProfitBDT)}
                </p>
              </Card>

              <Card className="kpi-card border-violet-500/25 bg-violet-500/[0.05] p-5">
                <div className="flex items-center justify-between text-xs text-violet-300">
                  <span>From Platform Subscription</span>
                  <Building2 className="h-4 w-4 text-violet-400" />
                </div>
                <p className="mt-2 text-2xl font-bold text-white">
                  {formatBDT(data.financials.platformSubscriptionIncomeBDT)}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  {data.financials.subscriptionPaymentsCount} plan payments •{" "}
                  <span className="uppercase">
                    {data.profile.subscriptionPlan}
                  </span>
                </p>
              </Card>

              <Card className="kpi-card border-amber-500/25 bg-amber-500/[0.06] p-5">
                <div className="flex items-center justify-between text-xs text-amber-300">
                  <span>Pending Payout Due (All Time)</span>
                  <Wallet className="h-4 w-4 text-amber-400" />
                </div>
                <p className="mt-2 text-2xl font-bold text-amber-300">
                  {formatBDT(data.financials.pendingPayoutDueBDT)}
                </p>
                <button
                  type="button"
                  onClick={onOpenPayouts}
                  className="mt-1.5 cursor-pointer text-xs font-semibold text-amber-200 underline underline-offset-2"
                >
                  Disbursed: {formatBDT(data.financials.totalDisbursedBDT)} •
                  Open Payouts →
                </button>
              </Card>

              <Card className="kpi-card p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Gateway Sales Split</span>
                  <CreditCard className="h-4 w-4 text-indigo-400" />
                </div>
                <p className="mt-2 text-base font-bold text-white">
                  EPS: {formatBDT(data.financials.epsSalesBDT)}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-cyan-300">
                  SSLCommerz: {formatBDT(data.financials.sslSalesBDT)}
                </p>
              </Card>
            </div>
          </section>

          {/* Row 3: Health Metrics & White-Label Checklist */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-white">
                Conversion &amp; Learning Health ({activeRangeLabel})
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
                  <p className="text-[11px] text-zinc-400">Checkout Conv.</p>
                  <p className="mt-1 text-lg font-bold text-emerald-400">
                    {data.health.checkoutConversionRate}%
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {data.health.verifiedSalesCount} paid /{" "}
                    {data.health.pendingOrFailedCheckouts} pending
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
                  <p className="text-[11px] text-zinc-400">Avg. Order Value</p>
                  <p className="mt-1 text-lg font-bold text-white">
                    {formatBDT(data.health.averageOrderValueBDT)}
                  </p>
                  <p className="text-[11px] text-zinc-500">Per paid sale</p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
                  <p className="text-[11px] text-zinc-400">Completion Rate</p>
                  <p className="mt-1 text-lg font-bold text-cyan-300">
                    {data.health.courseCompletionRate}%
                  </p>
                  <p className="text-[11px] text-zinc-500">Paid enrollments</p>
                </div>
              </div>
            </Card>

            <Card className="p-5">
              <h3 className="text-sm font-semibold text-white">
                White-Label &amp; Operations Checklist
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2">
                  <span className="text-zinc-400">Subdomain</span>
                  <Badge variant={data.profile.academySlug ? "success" : "warning"}>
                    {data.profile.academySlug ? "Active" : "Not Set"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2">
                  <span className="text-zinc-400">Custom Domain</span>
                  <Badge
                    variant={
                      data.profile.isCustomDomainVerified
                        ? "success"
                        : data.profile.customDomain
                          ? "warning"
                          : "default"
                    }
                  >
                    {data.profile.isCustomDomainVerified
                      ? "Verified"
                      : data.profile.customDomain
                        ? "Pending"
                        : "None"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2">
                  <span className="text-zinc-400">Custom SMTP</span>
                  <Badge
                    variant={
                      data.profile.customSmtpEnabled ? "success" : "default"
                    }
                  >
                    {data.profile.customSmtpEnabled ? "Enabled" : "Default"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2">
                  <span className="text-zinc-400">Open Tickets</span>
                  <span className="font-semibold text-white">
                    {data.health.openPlatformTickets} Platform •{" "}
                    {data.health.openStudentTickets} Student
                  </span>
                </div>
              </div>
            </Card>
          </div>

          {/* Row 4: Top Performing Courses */}
          <Card className="overflow-x-auto">
            <div className="border-b border-white/10 px-5 py-4">
              <h3 className="text-sm font-semibold text-white">
                Top Courses ({data.topCourses.length})
              </h3>
              <p className="text-xs text-zinc-400">
                Ranked by verified academy revenue in {activeRangeLabel}.
              </p>
            </div>
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-white/10 text-xs uppercase text-zinc-400">
                <tr>
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Enrolled</th>
                  <th className="px-5 py-3">Sales ({activeRangeLabel})</th>
                  <th className="px-5 py-3">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {data.topCourses.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-8 text-center text-zinc-400"
                    >
                      This business has not created any courses yet.
                    </td>
                  </tr>
                ) : (
                  data.topCourses.map((c) => (
                    <tr
                      key={c._id}
                      className="transition-colors hover:bg-indigo-500/[0.06]"
                    >
                      <td className="px-5 py-3">
                        <p className="font-medium text-white">{c.title}</p>
                        <Badge
                          variant={c.isPublished ? "success" : "warning"}
                          className="mt-1"
                        >
                          {c.isPublished ? "Published" : "Draft"}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-xs text-zinc-300">
                        {c.category}
                      </td>
                      <td className="px-5 py-3 text-xs text-zinc-200">
                        {c.price === 0 ? "Free" : formatBDT(c.price)}
                      </td>
                      <td className="px-5 py-3 text-xs font-semibold text-cyan-300">
                        {c.enrolledCount}
                      </td>
                      <td className="px-5 py-3 text-xs text-zinc-200">
                        {c.salesCount}
                      </td>
                      <td className="px-5 py-3 font-semibold text-emerald-400">
                        {formatBDT(c.revenueBDT)}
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
