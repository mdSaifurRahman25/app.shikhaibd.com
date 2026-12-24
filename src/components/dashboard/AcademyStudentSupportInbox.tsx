"use client";

import { useCallback, useEffect, useState } from "react";
import { LifeBuoy, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TableSkeleton } from "@/components/ui/Skeleton";
import SupportTicketThreadCard from "@/components/dashboard/SupportTicketThreadCard";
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
            <LifeBuoy className="h-5 w-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">
              Student Support ({tickets.length})
            </h2>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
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
      ) : tickets.length === 0 ? (
        <Card className="p-8 text-center text-sm text-zinc-400">
          No student support tickets right now.
        </Card>
      ) : (
        <div className="space-y-4">
          {tickets.map((t) => (
            <SupportTicketThreadCard
              key={t._id}
              ticket={t}
              mode="academy_staff"
              onUpdated={loadStudentTickets}
            />
          ))}
        </div>
      )}
    </div>
  );
}
