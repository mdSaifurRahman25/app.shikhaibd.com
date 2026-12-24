"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Send, Wallet } from "lucide-react";
import toast from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";

interface AdminLedgerRow {
  instructorId: string;
  name: string;
  email: string;
  academyName: string;
  academySlug?: string;
  gatewayMode: "platform" | "custom";
  payoutMethod: "bkash" | "nagad" | "bank";
  payoutAccountNumber: string;
  payoutAccountName: string;
  totalCollectedBDT: number;
  platformProfitBDT: number;
  ownerPayableBDT: number;
  alreadyDisbursedBDT: number;
  dueNowBDT: number;
  salesCount: number;
}

interface AdminLedgerData {
  totalPlatformProfitBDT: number;
  totalDueAllAcademiesBDT: number;
  ledger: AdminLedgerRow[];
}

export default function AdminPayoutsPanel() {
  const [data, setData] = useState<AdminLedgerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeRow, setActiveRow] = useState<AdminLedgerRow | null>(null);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<"bkash" | "nagad" | "bank">("bkash");
  const [accountNumber, setAccountNumber] = useState("");
  const [referenceId, setReferenceId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadLedger = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<AdminLedgerData>("/payouts/admin/ledger");
      setData(res.data ?? null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load payout ledger."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLedger();
  }, [loadLedger]);

  const startDisburse = (row: AdminLedgerRow) => {
    setActiveRow(row);
    setAmount(String(row.dueNowBDT));
    setMethod(row.payoutMethod || "bkash");
    setAccountNumber(row.payoutAccountNumber || "");
    setReferenceId("");
  };

  const handleDisburse = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeRow) return;
    setSubmitting(true);
    try {
      await api.post("/payouts/admin/disburse", {
        instructorId: activeRow.instructorId,
        amountBDT: Number(amount),
        method,
        accountNumber: accountNumber.trim(),
        referenceId: referenceId.trim(),
      });
      toast.success(
        `Disbursed ৳${Number(amount).toLocaleString("en-BD")} to ${activeRow.academyName}!`
      );
      setActiveRow(null);
      await loadLedger();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not record disbursement."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <TableSkeleton rows={4} />;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="kpi-card border-[#E8E4DC] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#57534E]">
            <span>ShikhaiBD Managed Gateway Profit (+1%)</span>
            <span className="kpi-icon-tile flex h-8 w-8 items-center justify-center rounded-xl bg-[#E7F3EC] text-[#166534]">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-serif text-[26px] font-bold text-[#166534]">
            ৳{(data?.totalPlatformProfitBDT || 0).toLocaleString("en-BD")}
          </p>
        </Card>
        <Card className="kpi-card border-[#E8E4DC] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#57534E]">
            <span>Total Pending Disbursements Due</span>
            <span className="kpi-icon-tile flex h-8 w-8 items-center justify-center rounded-xl bg-[#FDF2E9] text-[#B8581E]">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-serif text-[26px] font-bold text-[#B8581E]">
            ৳{(data?.totalDueAllAcademiesBDT || 0).toLocaleString("en-BD")}
          </p>
        </Card>
      </div>

      {activeRow && (
        <Card className="border-indigo-500/35 p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Wallet className="h-4 w-4 text-cyan-400" />
              Record Disbursement — {activeRow.academyName}
            </h3>
            <button
              type="button"
              onClick={() => setActiveRow(null)}
              className="text-xs text-zinc-400 hover:text-white"
            >
              Cancel
            </button>
          </div>
          <form
            onSubmit={handleDisburse}
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
          >
            <div>
              <Label>Amount (৳)</Label>
              <Input
                type="number"
                min={1}
                max={activeRow.dueNowBDT}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Method</Label>
              <select
                value={method}
                onChange={(e) =>
                  setMethod(e.target.value as "bkash" | "nagad" | "bank")
                }
                className="mt-1 h-10 w-full cursor-pointer rounded-xl border border-[#DDD8CE] bg-white px-3 text-sm text-[#16181D] outline-none focus:border-[#1B6B44]"
              >
                <option value="bkash">bKash</option>
                <option value="nagad">Nagad</option>
                <option value="bank">Bank</option>
              </select>
            </div>
            <div>
              <Label>Account Number</Label>
              <Input
                required
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="017XXXXXXXX"
                className="mt-1"
              />
            </div>
            <div>
              <Label>TrxID / Bank Ref</Label>
              <Input
                required
                value={referenceId}
                onChange={(e) => setReferenceId(e.target.value)}
                placeholder="e.g. BKASH9X821A"
                className="mt-1"
              />
            </div>
            <div className="flex items-end">
              <Button
                type="submit"
                variant="animated"
                disabled={submitting}
                className="w-full"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Mark as Paid
              </Button>
            </div>
          </form>
        </Card>
      )}

      {!data?.ledger.length ? (
        <Card className="p-8 text-center text-sm text-zinc-400">
          No managed-gateway academy sales recorded yet.
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase text-zinc-400">
              <tr>
                <th className="px-4 py-3">Academy</th>
                <th className="px-4 py-3">Payout Account</th>
                <th className="px-4 py-3">Sales / Payable</th>
                <th className="px-4 py-3">Your Profit</th>
                <th className="px-4 py-3">Due Now</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {data.ledger.map((row) => (
                <tr key={row.instructorId} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{row.academyName}</p>
                    <p className="text-xs text-zinc-400">{row.email}</p>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">
                    {row.payoutAccountNumber ? (
                      <>
                        <Badge variant="muted" className="mr-1 uppercase">
                          {row.payoutMethod}
                        </Badge>
                        {row.payoutAccountNumber}
                      </>
                    ) : (
                      <span className="text-zinc-500">Not set</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-zinc-300">
                    ৳{row.ownerPayableBDT.toLocaleString("en-BD")} (
                    {row.salesCount})
                  </td>
                  <td className="px-4 py-3 font-medium text-emerald-400">
                    +৳{row.platformProfitBDT.toLocaleString("en-BD")}
                  </td>
                  <td className="px-4 py-3 font-bold text-amber-300">
                    ৳{row.dueNowBDT.toLocaleString("en-BD")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {row.dueNowBDT > 0 ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => startDisburse(row)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        Disburse
                      </Button>
                    ) : (
                      <Badge variant="success">Settled</Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
