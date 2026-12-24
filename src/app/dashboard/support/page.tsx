"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  BookOpen,
  ImagePlus,
  LayoutDashboard,
  LifeBuoy,
  Loader2,
  Send,
  User as UserIcon,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import WorkspaceShell, {
  type WorkspaceNavItem,
} from "@/components/layout/WorkspaceShell";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import SupportTicketThreadCard from "@/components/dashboard/SupportTicketThreadCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { getDashboardPathByRole, useAuth } from "@/context/AuthContext";
import { useTenantBrand } from "@/hooks/useTenantBrand";
import type { SupportTicketItem } from "@/types/dashboard.types";

function SupportDeskContent() {
  const { user } = useAuth();
  const { isTenant, brand, displayName } = useTenantBrand();
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [subject, setSubject] = useState("");
  const [category, setCategory] =
    useState<SupportTicketItem["category"]>("general");
  const [message, setMessage] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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

  const handleUploadImages = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remaining = Math.max(0, 6 - images.length);
    if (remaining === 0) {
      toast.error("You can attach up to 6 images per ticket.");
      return;
    }

    setUploadingImages(true);
    try {
      const uploaded: string[] = [];
      for (const file of files.slice(0, remaining)) {
        const res = await api.uploadImage(file);
        if (res.url) uploaded.push(res.url);
      }
      if (uploaded.length > 0) {
        setImages((prev) => [...prev, ...uploaded]);
        toast.success(`${uploaded.length} image(s) attached.`);
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not upload image."
      );
    } finally {
      setUploadingImages(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/support", {
        subject: subject.trim(),
        category,
        message: message.trim(),
        images,
      });
      setSubject("");
      setMessage("");
      setImages([]);
      toast.success("Support ticket submitted! We will reply shortly.");
      await loadTickets();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit support ticket."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const backPath = user
    ? getDashboardPathByRole(user.role, { isTenant })
    : isTenant
      ? "/portal"
      : "/dashboard/student";

  const navItems: WorkspaceNavItem[] = [
    {
      id: "overview",
      label: user?.role === "student" ? "My Learning" : "Dashboard",
      icon: <LayoutDashboard className="h-4 w-4" />,
      href: backPath,
      sectionLabel: user?.role === "student" ? "Learn" : "Workspace",
    },
    ...(user?.role === "student"
      ? [
          {
            id: "courses",
            label: "Browse Courses",
            icon: <BookOpen className="h-4 w-4" />,
            href: "/courses",
          },
        ]
      : []),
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
      brandTitle={isTenant ? displayName : "ShikhaiBD"}
      brandSubtitle="Help & Support"
      brandLogoUrl={brand?.logoUrl}
      isWhiteLabel={isTenant}
      navItems={navItems}
      activeId="support"
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="mb-6">
          <Badge variant="default" className="mb-2">
            <LifeBuoy className="mr-1 h-3.5 w-3.5" />
            {isTenant ? `${displayName} Support` : "ShikhaiBD Support Desk"}
          </Badge>
          <h1 className="font-serif text-2xl font-bold sm:text-3xl">
            Help &amp; Support
          </h1>
          <p className="mt-1 text-sm text-[#57534E]">
            {isTenant
              ? "Need help with course enrollment, lessons, or payment receipts? Open a ticket or attach screenshots below."
              : "Need help with billing, custom domains, or course access? Open a ticket below."}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="p-6 lg:col-span-2">
            <h2 className="text-base font-semibold">Open a New Ticket</h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <Label htmlFor="ticketSubject">Subject</Label>
                <Input
                  id="ticketSubject"
                  required
                  minLength={4}
                  placeholder="e.g. Course video or payment help"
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
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-black/70 px-3 text-sm text-white outline-none focus:border-indigo-500"
                >
                  <option value="general">General Support</option>
                  <option value="billing">Billing &amp; Payments</option>
                  <option value="technical">Technical Issue</option>
                  {!isTenant && (
                    <option value="custom_domain">Custom Domain</option>
                  )}
                </select>
              </div>

              <div>
                <Label htmlFor="ticketMessage">Message</Label>
                <textarea
                  id="ticketMessage"
                  required
                  minLength={5}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your issue or paste any helpful links..."
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/60 p-3 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              {/* Multi-image upload */}
              <div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-indigo-500/40 hover:bg-indigo-500/10">
                  {uploadingImages ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="h-3.5 w-3.5 text-cyan-400" />
                  )}
                  <span>
                    {uploadingImages
                      ? "Uploading..."
                      : "Attach Screenshots (Multiple)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    disabled={uploadingImages || submitting}
                    onChange={(e) => void handleUploadImages(e)}
                  />
                </label>

                {images.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {images.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="relative h-14 w-20 overflow-hidden rounded-lg border border-indigo-500/40"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt="Screenshot"
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setImages((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="absolute right-1 top-1 rounded-full bg-black/80 p-0.5 text-white hover:bg-rose-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Button
                type="submit"
                variant="animated"
                disabled={submitting || uploadingImages}
                className="w-full"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Submit Support Ticket
              </Button>
            </form>
          </Card>

          <div className="space-y-4 lg:col-span-3">
            <h2 className="text-base font-semibold">
              My Tickets ({tickets.length})
            </h2>
            {loading ? (
              <Card className="p-8 text-center text-sm text-zinc-400">
                Loading your support tickets...
              </Card>
            ) : tickets.length === 0 ? (
              <Card className="p-8 text-center text-sm text-zinc-400">
                You have not opened any support tickets yet.
              </Card>
            ) : (
              tickets.map((t) => (
                <SupportTicketThreadCard
                  key={t._id}
                  ticket={t}
                  mode="author"
                  onUpdated={loadTickets}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}

export default function SupportPage() {
  return (
    <ProtectedRoute
      allowedRoles={["student", "instructor", "moderator", "support", "admin"]}
    >
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0] text-[#57534E]">
            Loading support desk...
          </div>
        }
      >
        <SupportDeskContent />
      </Suspense>
    </ProtectedRoute>
  );
}
