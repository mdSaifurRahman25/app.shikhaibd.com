"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, Mail, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type { NavLinkItem } from "@/types/cms.types";

export function StorefrontMobileNav({
  links,
  isDarkHeader,
  primaryBtnClass,
}: {
  links: NavLinkItem[];
  isDarkHeader: boolean;
  primaryBtnClass: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle navigation menu"
        className={`inline-flex items-center justify-center rounded-lg p-2 cursor-pointer transition-colors ${
          isDarkHeader
            ? "text-white hover:bg-white/10"
            : "text-slate-800 hover:bg-black/5"
        }`}
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open && (
        <div
          className={`absolute left-0 right-0 top-full z-50 border-b px-4 py-4 shadow-xl ${
            isDarkHeader
              ? "border-white/10 bg-[#0B1120] text-white"
              : "border-slate-200 bg-white text-slate-900"
          }`}
        >
          <div className="flex flex-col gap-2">
            {links.map((item) => (
              <Link
                key={`${item.label}-${item.href}`}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-black/5"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center gap-2 border-t border-current/10 pt-3">
              <Link
                href="/login"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-lg border border-current/20 px-3 py-2 text-center text-sm font-semibold"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className={`flex-1 rounded-lg px-3 py-2 text-center text-sm font-semibold ${primaryBtnClass}`}
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function StorefrontNewsletterForm({
  academySlug,
  primaryBtnClass,
}: {
  academySlug?: string;
  primaryBtnClass: string;
}) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      await api.post("/cms/public/leads", {
        academySlug,
        host: typeof window !== "undefined" ? window.location.host : undefined,
        type: "newsletter",
        email: email.trim(),
        sourcePath:
          typeof window !== "undefined" ? window.location.pathname : "/",
      });
      setDone(true);
      setEmail("");
      toast.success("Subscribed! You will receive new course updates.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not subscribe right now."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/15 px-4 py-2.5 text-sm font-medium text-emerald-300">
        <CheckCircle2 className="h-4 w-4" />
        Thanks for subscribing!
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-md flex-col gap-2 sm:flex-row"
    >
      <div className="relative flex-1">
        <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email for updates..."
          className="w-full rounded-xl border border-white/15 bg-white/10 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-white/50 focus:border-white/40 focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 ${primaryBtnClass}`}
      >
        {submitting ? "Joining..." : "Subscribe"}
      </button>
    </form>
  );
}
