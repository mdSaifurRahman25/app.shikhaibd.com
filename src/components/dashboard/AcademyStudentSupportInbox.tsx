"use client";

import { useCallback, useEffect, useState } from "react";
import { LifeBuoy, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/ui/Skeleton";
import SupportTicketListView from "@/components/dashboard/SupportTicketListView";
import { api } from "@/lib/api";
import type { SupportTicketItem } from "@/types/dashboard.types";

export default function AcademyStudentSupportInbox() {
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadStudentTickets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<SupportTicketItem[]>("/support/academy");
      setTickets(res.data ?? []);
    } catch {
      // ignore silently if unauthorized
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStudentTickets();
  }, [loadStudentTickets]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <LifeBuoy className="h-5 w-5 text-[#1B6B44]" />
            <h2 className="font-serif text-xl font-bold text-[#16181D]">
              Student Support ({tickets.length})
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#57534E]">
            Support tickets submitted by your academy&apos;s students come here
            so you and your team can reply with text, links, or screenshots.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={loading}
          onClick={() => void loadStudentTickets()}
          className="gap-1.5"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {loading ? (
        <TableSkeleton rows={2} />
      ) : (
        <SupportTicketListView
          tickets={tickets}
          mode="academy_staff"
          showSenderMeta={true}
          emptyMessage="No student support tickets right now."
          onUpdated={loadStudentTickets}
        />
      )}
    </div>
  );
}
