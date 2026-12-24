"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  MessageSquare,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import SupportTicketThreadCard from "@/components/dashboard/SupportTicketThreadCard";
import type { SupportTicketItem } from "@/types/dashboard.types";

interface SupportTicketListViewProps {
  tickets: SupportTicketItem[];
  mode: "author" | "academy_staff" | "platform_staff";
  showSenderMeta?: boolean;
  emptyMessage?: string;
  onUpdated: () => Promise<void> | void;
}

const statusBadgeVariant = (status: SupportTicketItem["status"]) => {
  if (status === "Resolved") return "success" as const;
  if (status === "In Progress") return "cyan" as const;
  return "warning" as const;
};

export default function SupportTicketListView({
  tickets,
  mode,
  showSenderMeta = false,
  emptyMessage = "No support tickets found.",
  onUpdated,
}: SupportTicketListViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedTicket = selectedId
    ? tickets.find((t) => t._id === selectedId) ?? null
    : null;

  if (selectedTicket) {
    return (
      <div key={selectedTicket._id} className="editorial-reveal space-y-4">
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSelectedId(null)}
            className="gap-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to All Tickets ({tickets.length})
          </Button>
        </div>

        <SupportTicketThreadCard
          ticket={selectedTicket}
          mode={mode}
          onUpdated={onUpdated}
        />
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <Card className="p-8 text-center text-sm text-[#57534E]">
        {emptyMessage}
      </Card>
    );
  }

  return (
    <div key="ticket-list" className="editorial-reveal space-y-2.5">
      {tickets.map((ticket) => {
        const messageCount =
          ticket.messages && ticket.messages.length > 0
            ? ticket.messages.length
            : ticket.adminReply
              ? 2
              : 1;
        const lastMessage =
          ticket.messages && ticket.messages.length > 0
            ? ticket.messages[ticket.messages.length - 1]?.message
            : ticket.adminReply || ticket.message;
        const senderName =
          typeof ticket.userId === "object" && ticket.userId
            ? ticket.userId.academyName || ticket.userId.name
            : null;
        const senderEmail =
          typeof ticket.userId === "object" && ticket.userId
            ? ticket.userId.email
            : null;

        return (
          <Card
            key={ticket._id}
            role="button"
            tabIndex={0}
            onClick={() => setSelectedId(ticket._id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setSelectedId(ticket._id);
              }
            }}
            className="group cursor-pointer border-[#E8E4DC] bg-white p-4 transition-all duration-150 hover:border-[#1B6B44]/50 hover:bg-[#FAF8F5]"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-sm font-semibold text-[#16181D] group-hover:text-[#1B6B44]">
                    {ticket.subject}
                  </h3>
                  <Badge variant={statusBadgeVariant(ticket.status)}>
                    {ticket.status}
                  </Badge>
                  <Badge variant="muted" className="capitalize">
                    {ticket.category}
                  </Badge>
                </div>

                {showSenderMeta && senderName && (
                  <p className="truncate text-xs text-[#57534E]">
                    From <span className="font-medium text-[#16181D]">{senderName}</span>
                    {senderEmail ? ` • ${senderEmail}` : ""}
                  </p>
                )}

                {lastMessage && (
                  <p className="line-clamp-1 text-xs text-[#78716C]">
                    {lastMessage}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-3 text-xs text-[#78716C]">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#E8E4DC] bg-[#FAF8F5] px-2.5 py-0.5 text-[11px] font-medium text-[#57534E]">
                  <MessageSquare className="h-3 w-3 text-[#1B6B44]" />
                  {messageCount} {messageCount === 1 ? "msg" : "msgs"}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px]">
                  <Clock className="h-3 w-3" />
                  {new Date(ticket.updatedAt || ticket.createdAt).toLocaleDateString("en-GB")}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#1B6B44] transition-transform group-hover:translate-x-0.5">
                  Open
                  <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
