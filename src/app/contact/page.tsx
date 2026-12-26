"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  LifeBuoy,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import TenantTemplateShell, {
  useTenantTemplate,
} from "@/templates/TenantTemplateShell";

function ContactPageContent() {
  const { template, settings, siteName, academySlug } = useTenantTemplate();
  const s = template.styles;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !message.trim()) {
      toast.error("Please enter your email and message.");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/cms/public/leads", {
        host: typeof window !== "undefined" ? window.location.host : undefined,
        academySlug: academySlug || undefined,
        type: "contact",
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: subject.trim() || "General Inquiry",
        message: message.trim(),
        sourcePath: "/contact",
        company,
      });
      setSent(true);
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
      toast.success("Your message has been sent! We will reply shortly.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not send message."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = `w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
    template.isDark
      ? "border-white/15 bg-white/5 text-white placeholder:text-white/40 focus:border-white/40"
      : "border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-slate-500"
  }`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${s.badgeBg} ${s.badgeText}`}
        >
          Contact Us
        </span>
        <h1 className={`mt-3 text-3xl font-bold sm:text-4xl ${s.headingFont}`}>
          Get in Touch with {siteName}
        </h1>
        <p className={`mt-2 text-sm sm:text-base ${s.textMuted}`}>
          Have questions about courses, admission, or payments? Send us a
          message and our team will reply directly to your email.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        {/* Contact Form (3 cols) */}
        <div
          className={`rounded-3xl border p-6 sm:p-8 lg:col-span-3 ${s.cardBg} ${s.cardBorder}`}
        >
          {sent ? (
            <div className="py-10 text-center">
              <CheckCircle2
                className={`mx-auto h-12 w-12 ${s.accentText}`}
              />
              <h2 className="mt-4 text-xl font-bold">Message Received!</h2>
              <p className={`mt-2 text-sm ${s.textMuted}`}>
                Thank you for contacting {siteName}. We have notified our team
                and will reply to your email soon.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className={`mt-6 rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer ${s.primaryBtn}`}
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Hidden honeypot field */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Md. Rahim"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">
                    Phone / WhatsApp (Optional)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+8801XXXXXXXXX"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Course inquiry / Admission"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold">
                  Your Message *
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your question or inquiry in detail..."
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 sm:w-auto ${s.primaryBtn}`}
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </div>

        {/* Contact Info Cards (2 cols) */}
        <div className="space-y-4 lg:col-span-2">
          {settings?.supportEmail && (
            <div
              className={`rounded-2xl border p-5 ${s.cardBg} ${s.cardBorder}`}
            >
              <Mail className={`h-5 w-5 ${s.accentText}`} />
              <h3 className="mt-3 text-sm font-bold">Email Support</h3>
              <p className={`mt-1 text-sm ${s.textMuted}`}>
                {settings.supportEmail}
              </p>
            </div>
          )}

          {settings?.whatsappNumber && (
            <div
              className={`rounded-2xl border p-5 ${s.cardBg} ${s.cardBorder}`}
            >
              <MessageCircle className={`h-5 w-5 ${s.accentText}`} />
              <h3 className="mt-3 text-sm font-bold">WhatsApp &amp; Helpline</h3>
              <p className={`mt-1 text-sm ${s.textMuted}`}>
                {settings.whatsappNumber}
              </p>
            </div>
          )}

          {settings?.address && (
            <div
              className={`rounded-2xl border p-5 ${s.cardBg} ${s.cardBorder}`}
            >
              <MapPin className={`h-5 w-5 ${s.accentText}`} />
              <h3 className="mt-3 text-sm font-bold">Academy Address</h3>
              <p className={`mt-1 text-sm ${s.textMuted}`}>
                {settings.address}
              </p>
            </div>
          )}

          <div className={`rounded-2xl border p-5 ${s.cardBg} ${s.cardBorder}`}>
            <LifeBuoy className={`h-5 w-5 ${s.accentText}`} />
            <h3 className="mt-3 text-sm font-bold">Enrolled Student?</h3>
            <p className={`mt-1 text-xs leading-relaxed ${s.textMuted}`}>
              Sign in to your Student Portal to open a priority support ticket
              or chat with the AI Study Tutor.
            </p>
            <Link
              href="/login"
              className={`mt-3 inline-flex text-xs font-semibold ${s.accentText} hover:underline`}
            >
              Sign In to Student Portal →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TenantContactPage() {
  return (
    <Suspense fallback={null}>
      <TenantTemplateShell>
        <ContactPageContent />
      </TenantTemplateShell>
    </Suspense>
  );
}
