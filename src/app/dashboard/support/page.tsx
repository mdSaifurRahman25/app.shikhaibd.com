"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  LifeBuoy,
  Loader2,
  Send,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SoftBackdrop from "@/components/ui/SoftBackdrop";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type { SupportTicketItem } from "@/types/dashboard.types";

function SupportDeskContent() {
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<SupportTicketItem["category"]>("general");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<SupportTicketItem[]>("/support/my");
      setTickets(res.data ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      await api.post("/support", {
        subject: subject.trim(),
        category,
        message: message.trim(),
      });
      setSubject("");
      setMessage("");
      setSuccess("Your support ticket has been submitted. Our team will reply shortly.");
      toast.success("Support ticket submitted!");
      await loadTickets();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not submit support ticket.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-black text-white">
      <SoftBackdrop />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/dashboard/student"
          className="mb-5 inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <Badge variant="cyan" className="mb-2">
            <LifeBuoy className="mr-1 h-3.5 w-3.5" />
            ShikhaiBD Support Desk
          </Badge>
          <h1 className="text-2xl font-bold sm:text-3xl">Help &amp; Support</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Need help with billing, custom domains, or course access? Open a
            ticket below.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Submit New Ticket */}
          <Card className="p-6 lg:col-span-2">
            <h2 className="text-base font-semibold">Open a New Ticket</h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <Label htmlFor="ticketSubject">Subject</Label>
                <Input
                  id="ticketSubject"
                  required
                  minLength={4}
                  placeholder="e.g. Custom domain DNS verification"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="ticketCategory">Category</Label>
                <select
                  id="ticketCategory"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as SupportTicketItem["category"])
                  }
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-zinc-950 px-3 text-sm text-white focus:border-indigo-400 focus:outline-none"
                >
                  <option value="general">General Support</option>
                  <option value="billing">Billing &amp; Payments</option>
                  <option value="technical">Technical Issue</option>
                  <option value="custom_domain">Custom Domain Setup</option>
                </select>
              </div>

              <div>
                <Label htmlFor="ticketMessage">Message</Label>
                <textarea
                  id="ticketMessage"
                  required
                  minLength={10}
                  rows={4}
                  placeholder="Describe your question or issue in detail..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-400 focus:outline-none"
                />
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{success}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="animated"
                disabled={submitting}
                className="w-full gap-2"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Submit Ticket
              </Button>
            </form>
          </Card>

          {/* My Tickets List */}
          <div className="space-y-4 lg:col-span-3">
            <h2 className="text-base font-semibold">
              My Support Tickets ({tickets.length})
            </h2>

            {loading ? (
              <div className="h-40 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]" />
            ) : tickets.length === 0 ? (
              <Card className="p-8 text-center text-sm text-zinc-400">
                You have not submitted any support tickets yet.
              </Card>
            ) : (
              tickets.map((t) => (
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
                  <p className="mt-1 text-xs uppercase tracking-wider text-zinc-500">
                    {t.category.replace("_", " ")} •{" "}
                    {new Date(t.createdAt).toLocaleDateString("en-GB")}
                  </p>
                  <p className="mt-3 text-sm text-zinc-300">{t.message}</p>

                  {t.adminReply && (
                    <div className="mt-4 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3.5 text-sm">
                      <p className="text-xs font-semibold text-indigo-300">
                        Support Team Reply
                      </p>
                      <p className="mt-1 text-zinc-200">{t.adminReply}</p>
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function SupportPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-black text-zinc-400">
          Loading support desk...
        </div>
      }
    >
      <ProtectedRoute>
        <SupportDeskContent />
      </ProtectedRoute>
    </Suspense>
  );
}
