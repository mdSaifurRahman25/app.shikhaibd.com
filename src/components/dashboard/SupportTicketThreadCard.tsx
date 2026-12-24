"use client";

import { useState, type ChangeEvent } from "react";
import { ImagePlus, Loader2, Send, X } from "lucide-react";
import toast from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";
import type {
  SupportMessageItem,
  SupportTicketItem,
} from "@/types/dashboard.types";

interface SupportTicketThreadCardProps {
  ticket: SupportTicketItem;
  mode: "author" | "platform_staff" | "academy_staff";
  onUpdated: () => Promise<void> | void;
}

export default function SupportTicketThreadCard({
  ticket,
  mode,
  onUpdated,
}: SupportTicketThreadCardProps) {
  const [replyText, setReplyText] = useState("");
  const [replyImages, setReplyImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  // Build normalized thread (supports legacy tickets created before messages[])
  const thread: SupportMessageItem[] =
    ticket.messages && ticket.messages.length > 0
      ? ticket.messages
      : [
          {
            senderId: ticket.userId?._id || "author",
            senderName: ticket.userId?.name || "User",
            senderRole: ticket.userId?.role || "user",
            message: ticket.message,
            images: ticket.images || [],
            createdAt: ticket.createdAt,
          },
          ...(ticket.adminReply
            ? [
                {
                  senderId: "support",
                  senderName: "Support Team",
                  senderRole: "support",
                  message: ticket.adminReply,
                  images: [],
                  createdAt: ticket.repliedAt || ticket.createdAt,
                },
              ]
            : []),
        ];

  const handleUploadImages = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remaining = Math.max(0, 6 - replyImages.length);
    if (remaining === 0) {
      toast.error("You can attach up to 6 images per reply.");
      return;
    }

    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files.slice(0, remaining)) {
        const res = await api.uploadImage(file);
        if (res.url) uploadedUrls.push(res.url);
      }
      if (uploadedUrls.length > 0) {
        setReplyImages((prev) => [...prev, ...uploadedUrls]);
        toast.success(`${uploadedUrls.length} image(s) attached.`);
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not upload image."
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSendAuthorFollowUp = async () => {
    const trimmed = replyText.trim();
    if (!trimmed) {
      toast.error("Please write a message before sending.");
      return;
    }

    setSending(true);
    try {
      await api.post(`/support/${ticket._id}/messages`, {
        message: trimmed,
        images: replyImages,
      });
      setReplyText("");
      setReplyImages([]);
      toast.success("Reply sent!");
      await onUpdated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send reply.");
    } finally {
      setSending(false);
    }
  };

  const handleSendStaffReply = async (status: "In Progress" | "Resolved") => {
    const trimmed = replyText.trim();
    if (!trimmed) {
      toast.error("Please write a reply message first.");
      return;
    }

    setSending(true);
    try {
      const endpoint =
        mode === "academy_staff"
          ? `/support/academy/${ticket._id}/reply`
          : `/support/${ticket._id}/reply`;

      await api.patch(endpoint, {
        status,
        adminReply: trimmed,
        images: replyImages,
      });
      setReplyText("");
      setReplyImages([]);
      toast.success(`Ticket updated to ${status}.`);
      await onUpdated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send reply.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h4 className="font-semibold text-white">{ticket.subject}</h4>
            <p className="mt-0.5 text-xs text-zinc-400">
              {ticket.userId?.name && (
                <>
                  From <span className="text-zinc-200">{ticket.userId.name}</span>
                  {ticket.userId.academyName
                    ? ` (${ticket.userId.academyName})`
                    : ""}{" "}
                  • {ticket.userId.email} •{" "}
                </>
              )}
              <span className="capitalize">{ticket.category.replace("_", " ")}</span>{" "}
              • {new Date(ticket.createdAt).toLocaleDateString("en-GB")}
            </p>
          </div>
          <Badge
            variant={
              ticket.status === "Resolved"
                ? "success"
                : ticket.status === "In Progress"
                  ? "cyan"
                  : "warning"
            }
          >
            {ticket.status}
          </Badge>
        </div>

        {/* Full Conversation Thread */}
        <div className="mt-4 space-y-3">
          {thread.map((msg, idx) => {
            const isSupportSide =
              msg.senderRole === "admin" ||
              msg.senderRole === "support" ||
              msg.senderRole === "moderator" ||
              (mode === "author" && msg.senderId !== ticket.userId?._id);

            return (
              <div
                key={msg._id || `${idx}-${msg.createdAt}`}
                className={
                  isSupportSide
                    ? "rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-3.5"
                    : "rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                }
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-white">
                    {msg.senderName}{" "}
                    <span className="font-normal uppercase text-zinc-400">
                      ({msg.senderRole})
                    </span>
                  </span>
                  <span className="text-zinc-500">
                    {new Date(msg.createdAt).toLocaleString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="mt-1.5 whitespace-pre-wrap text-sm text-zinc-200">
                  {msg.message}
                </p>
                {msg.images && msg.images.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {msg.images.map((url, imgIdx) => (
                      <button
                        key={`${url}-${imgIdx}`}
                        type="button"
                        onClick={() => setZoomImage(url)}
                        className="group relative h-16 w-24 cursor-pointer overflow-hidden rounded-lg border border-white/15 bg-black/50"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={`Attachment ${imgIdx + 1}`}
                          className="h-full w-full object-cover transition group-hover:scale-105"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Reply Composer (Supports Multiple Images + Links) */}
        <div className="mt-4 space-y-2.5 border-t border-white/10 pt-4">
          {replyImages.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {replyImages.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="relative h-14 w-20 overflow-hidden rounded-lg border border-indigo-500/40"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt="Upload preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Remove image"
                    onClick={() =>
                      setReplyImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute right-1 top-1 rounded-full bg-black/80 p-0.5 text-white hover:bg-rose-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={
                mode === "author"
                  ? "Write a follow-up reply or paste a link..."
                  : "Write a support reply or paste a link..."
              }
              className="h-9 flex-1 rounded-xl border border-white/15 bg-black/60 px-3 text-xs text-white outline-none focus:border-indigo-500"
            />

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-xs font-medium text-zinc-200 transition hover:border-indigo-500/40 hover:bg-indigo-500/10">
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="h-3.5 w-3.5 text-cyan-400" />
                )}
                <span>Images</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  disabled={uploading || sending}
                  onChange={(e) => void handleUploadImages(e)}
                />
              </label>

              {mode === "author" ? (
                <Button
                  size="sm"
                  variant="animated"
                  disabled={sending || uploading}
                  onClick={() => void handleSendAuthorFollowUp()}
                >
                  <Send className="h-3.5 w-3.5" />
                  Send Reply
                </Button>
              ) : (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={sending || uploading}
                    onClick={() => void handleSendStaffReply("In Progress")}
                  >
                    In Progress
                  </Button>
                  <Button
                    size="sm"
                    variant="animated"
                    disabled={sending || uploading}
                    onClick={() => void handleSendStaffReply("Resolved")}
                  >
                    <Send className="h-3.5 w-3.5" />
                    Resolve
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Lightbox for zoomed attachment */}
      {zoomImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setZoomImage(null)}
        >
          <button
            type="button"
            aria-label="Close preview"
            onClick={() => setZoomImage(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={zoomImage}
            alt="Full screenshot"
            className="max-h-[88vh] max-w-[92vw] rounded-xl border border-white/15 object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
