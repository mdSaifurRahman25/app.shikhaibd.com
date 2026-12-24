"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Loader2,
  Save,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import toast from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { InstructorAcademySettings } from "@/types/dashboard.types";

interface PayoutRecord {
  _id: string;
  amountBDT: number;
  method: "bkash" | "nagad" | "bank";
  accountNumber: string;
  referenceId: string;
  paidAt: string;
}

interface MyPayoutSummary {
  platformManagedEarnedBDT: number;
  ownGatewayEarnedBDT: number;
  totalDisbursedBDT: number;
  pendingDueBDT: number;
  payouts: PayoutRecord[];
}

interface AcademyPaymentSettingsProps {
  academy?: InstructorAcademySettings | null;
  onSaved: () => Promise<void>;
}

export default function AcademyPaymentSettings({
  academy,
  onSaved,
}: AcademyPaymentSettingsProps) {
  const [summary, setSummary] = useState<MyPayoutSummary | null>(null);
  const [saving, setSaving] = useState(false);

  const [mode, setMode] = useState<"platform" | "custom">(
    academy?.paymentConfig?.mode || "platform"
  );
  const [payoutMethod, setPayoutMethod] = useState<"bkash" | "nagad" | "bank">(
    academy?.paymentConfig?.payoutMethod || "bkash"
  );
  const [payoutAccountNumber, setPayoutAccountNumber] = useState(
    academy?.paymentConfig?.payoutAccountNumber || ""
  );
  const [payoutAccountName, setPayoutAccountName] = useState(
    academy?.paymentConfig?.payoutAccountName || ""
  );

  // Own SSLCommerz
  const [sslStoreId, setSslStoreId] = useState(
    academy?.paymentConfig?.sslcommerz?.storeId || ""
  );
  const [sslStorePass, setSslStorePass] = useState("");
  const [sslIsLive, setSslIsLive] = useState(
    Boolean(academy?.paymentConfig?.sslcommerz?.isLive)
  );

  // Own EPS
  const [epsBaseUrl, setEpsBaseUrl] = useState(
    academy?.paymentConfig?.eps?.baseUrl || "https://sandboxpgapi.eps.com.bd"
  );
  const [epsUsername, setEpsUsername] = useState(
    academy?.paymentConfig?.eps?.username || ""
  );
  const [epsPassword, setEpsPassword] = useState("");
  const [epsHashKey, setEpsHashKey] = useState("");
  const [epsMerchantId, setEpsMerchantId] = useState(
    academy?.paymentConfig?.eps?.merchantId || ""
  );
  const [epsStoreId, setEpsStoreId] = useState(
    academy?.paymentConfig?.eps?.storeId || ""
  );

  const loadSummary = useCallback(async () => {
    try {
      const res = await api.get<MyPayoutSummary>("/payouts/my");
      setSummary(res.data ?? null);
    } catch {
      // Ignore quietly
    }
  }, []);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch("/users/me/academy", {
        paymentConfig: {
          mode,
          payoutMethod,
          payoutAccountNumber: payoutAccountNumber.trim(),
          payoutAccountName: payoutAccountName.trim(),
          sslcommerz: {
            storeId: sslStoreId.trim(),
            ...(sslStorePass.trim() ? { storePass: sslStorePass.trim() } : {}),
            isLive: sslIsLive,
          },
          eps: {
            baseUrl: epsBaseUrl.trim(),
            username: epsUsername.trim(),
            ...(epsPassword.trim() ? { password: epsPassword.trim() } : {}),
            ...(epsHashKey.trim() ? { hashKey: epsHashKey.trim() } : {}),
            merchantId: epsMerchantId.trim(),
            storeId: epsStoreId.trim(),
          },
        },
      });
      setSslStorePass("");
      setEpsPassword("");
      setEpsHashKey("");
      toast.success("Payment gateway & payout settings saved!");
      await Promise.all([onSaved(), loadSummary()]);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save payment settings."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Earnings & Payout KPI Cards (Always mounted — zero layout shift) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="kpi-card border-[#E8E4DC] bg-white p-4">
          <p className="text-xs font-medium text-[#57534E]">
            Managed Gateway Sales
          </p>
          {summary ? (
            <p className="mt-1.5 font-serif text-2xl font-bold text-[#16181D]">
              ৳{summary.platformManagedEarnedBDT.toLocaleString("en-BD")}
            </p>
          ) : (
            <div className="shimmer-skeleton mt-2 h-7 w-24 rounded-lg" />
          )}
          <p className="mt-1 text-[11px] text-[#78716C]">
            Collected via ShikhaiBD
          </p>
        </Card>
        <Card className="kpi-card border-[#E8E4DC] bg-white p-4">
          <p className="text-xs font-medium text-[#57534E]">
            Own Gateway Sales
          </p>
          {summary ? (
            <p className="mt-1.5 font-serif text-2xl font-bold text-sky-700">
              ৳{summary.ownGatewayEarnedBDT.toLocaleString("en-BD")}
            </p>
          ) : (
            <div className="shimmer-skeleton mt-2 h-7 w-24 rounded-lg" />
          )}
          <p className="mt-1 text-[11px] text-[#78716C]">
            Direct to your merchant account
          </p>
        </Card>
        <Card className="kpi-card border-[#E8E4DC] bg-white p-4">
          <p className="text-xs font-medium text-[#57534E]">Total Disbursed</p>
          {summary ? (
            <p className="mt-1.5 font-serif text-2xl font-bold text-[#166534]">
              ৳{summary.totalDisbursedBDT.toLocaleString("en-BD")}
            </p>
          ) : (
            <div className="shimmer-skeleton mt-2 h-7 w-24 rounded-lg" />
          )}
          <p className="mt-1 text-[11px] text-[#78716C]">
            Sent to your bKash/Bank
          </p>
        </Card>
        <Card className="kpi-card border-[#E8E4DC] bg-white p-4">
          <p className="text-xs font-medium text-[#57534E]">
            Pending Payout Due
          </p>
          {summary ? (
            <p className="mt-1.5 font-serif text-2xl font-bold text-[#B8581E]">
              ৳{summary.pendingDueBDT.toLocaleString("en-BD")}
            </p>
          ) : (
            <div className="shimmer-skeleton mt-2 h-7 w-24 rounded-lg" />
          )}
          <p className="mt-1 text-[11px] text-[#78716C]">
            Scheduled for next weekly payout
          </p>
        </Card>
      </div>

      {/* Hybrid Payment Gateway Configuration */}
      <Card className="p-6">
        <div className="mb-5">
          <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-[#16181D]">
            <Wallet className="h-4 w-4 text-[#1B6B44]" />
            Course Payment Collection &amp; Payouts
          </h3>
          <p className="mt-1 text-xs text-[#57534E]">
            Choose whether to collect student payments using ShikhaiBD&apos;s
            built-in gateway (weekly payout to your bKash/Bank) or connect your
            own SSLCommerz / EPS merchant credentials.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          {/* Mode Selector */}
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMode("platform")}
              className={cn(
                "flex cursor-pointer flex-col items-start rounded-xl border p-4 text-left transition",
                mode === "platform"
                  ? "border-[#1B6B44] bg-[#E7F3EC]/70"
                  : "border-[#E8E4DC] bg-[#FAF8F5] hover:border-[#1B6B44]/40"
              )}
            >
              <div className="flex w-full items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-[#16181D]">
                  <ShieldCheck className="h-4 w-4 text-[#1B6B44]" />
                  ShikhaiBD Managed Gateway
                </span>
                {mode === "platform" && (
                  <CheckCircle2 className="h-4 w-4 text-[#1B6B44]" />
                )}
              </div>
              <p className="mt-1 text-xs text-[#57534E]">
                No trade license needed. Students pay via bKash/Nagad/Cards, and
                you receive 100% of your course fee via weekly disbursement.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode("custom")}
              className={cn(
                "flex cursor-pointer flex-col items-start rounded-xl border p-4 text-left transition",
                mode === "custom"
                  ? "border-[#1B6B44] bg-[#E7F3EC]/70"
                  : "border-[#E8E4DC] bg-[#FAF8F5] hover:border-[#1B6B44]/40"
              )}
            >
              <div className="flex w-full items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-[#16181D]">
                  <Building2 className="h-4 w-4 text-[#1B6B44]" />
                  Own Merchant Gateway
                </span>
                {mode === "custom" && (
                  <CheckCircle2 className="h-4 w-4 text-[#1B6B44]" />
                )}
              </div>
              <p className="mt-1 text-xs text-[#57534E]">
                Connect your own SSLCommerz or EPS merchant credentials. Funds
                settle directly into your own merchant bank account.
              </p>
            </button>
          </div>

          {/* Payout Account (Always useful for Managed mode) */}
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
            <p className="text-xs font-semibold text-indigo-300">
              Weekly Disbursement Account (For Managed Gateway Payouts)
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <Label htmlFor="pay-method">Payout Method</Label>
                <select
                  id="pay-method"
                  value={payoutMethod}
                  onChange={(e) =>
                    setPayoutMethod(
                      e.target.value as "bkash" | "nagad" | "bank"
                    )
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-black/60 px-3 text-sm text-white outline-none focus:border-indigo-500"
                >
                  <option value="bkash">bKash</option>
                  <option value="nagad">Nagad</option>
                  <option value="bank">Bank Transfer</option>
                </select>
              </div>
              <div>
                <Label htmlFor="pay-acc">Account / Wallet Number</Label>
                <Input
                  id="pay-acc"
                  value={payoutAccountNumber}
                  onChange={(e) => setPayoutAccountNumber(e.target.value)}
                  placeholder="017XXXXXXXX or Bank A/C"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="pay-holder">Account Holder Name</Label>
                <Input
                  id="pay-holder"
                  value={payoutAccountName}
                  onChange={(e) => setPayoutAccountName(e.target.value)}
                  placeholder="Your full name / Academy"
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          {/* Own Gateway Credentials (Shown when mode === "custom") */}
          {mode === "custom" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-black/40 p-4 space-y-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <CreditCard className="h-3.5 w-3.5 text-indigo-400" />
                  Own SSLCommerz Credentials (Encrypted)
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <Label htmlFor="ssl-id">Store ID</Label>
                    <Input
                      id="ssl-id"
                      value={sslStoreId}
                      onChange={(e) => setSslStoreId(e.target.value)}
                      placeholder="your_store_id"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ssl-pass">Store Password</Label>
                    <Input
                      id="ssl-pass"
                      type="password"
                      value={sslStorePass}
                      onChange={(e) => setSslStorePass(e.target.value)}
                      placeholder="Leave blank to keep saved"
                      className="mt-1"
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
                      <input
                        type="checkbox"
                        checked={sslIsLive}
                        onChange={(e) => setSslIsLive(e.target.checked)}
                        className="h-4 w-4 accent-indigo-500"
                      />
                      Live Mode (Production)
                    </label>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-black/40 p-4 space-y-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <CreditCard className="h-3.5 w-3.5 text-cyan-400" />
                  Own EPS Credentials (Encrypted)
                </p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <Label htmlFor="eps-url">API Base URL</Label>
                    <Input
                      id="eps-url"
                      value={epsBaseUrl}
                      onChange={(e) => setEpsBaseUrl(e.target.value)}
                      placeholder="https://pgapi.eps.com.bd"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="eps-user">Username</Label>
                    <Input
                      id="eps-user"
                      value={epsUsername}
                      onChange={(e) => setEpsUsername(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="eps-pass">Password</Label>
                    <Input
                      id="eps-pass"
                      type="password"
                      value={epsPassword}
                      onChange={(e) => setEpsPassword(e.target.value)}
                      placeholder="Leave blank to keep saved"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="eps-hash">Hash Key</Label>
                    <Input
                      id="eps-hash"
                      type="password"
                      value={epsHashKey}
                      onChange={(e) => setEpsHashKey(e.target.value)}
                      placeholder="Leave blank to keep saved"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="eps-mid">Merchant ID</Label>
                    <Input
                      id="eps-mid"
                      value={epsMerchantId}
                      onChange={(e) => setEpsMerchantId(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="eps-sid">Store ID</Label>
                    <Input
                      id="eps-sid"
                      value={epsStoreId}
                      onChange={(e) => setEpsStoreId(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          <Button type="submit" variant="animated" disabled={saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Payment Settings
          </Button>
        </form>
      </Card>

      {/* Recent Payouts History */}
      {summary && summary.payouts.length > 0 && (
        <Card className="overflow-hidden p-0">
          <div className="border-b border-white/10 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-white">
              Disbursement History
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 bg-white/[0.03] uppercase text-zinc-400">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Method &amp; Account</th>
                  <th className="px-4 py-3">Reference ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {summary.payouts.map((p) => (
                  <tr key={p._id}>
                    <td className="px-4 py-3 text-zinc-300">
                      {new Date(p.paidAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 font-semibold text-emerald-400">
                      ৳{p.amountBDT.toLocaleString("en-BD")}
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      <Badge variant="muted" className="mr-1.5 uppercase">
                        {p.method}
                      </Badge>
                      {p.accountNumber}
                    </td>
                    <td className="px-4 py-3 font-mono text-cyan-300">
                      {p.referenceId}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
