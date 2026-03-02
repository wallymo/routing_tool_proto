"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { ActivityLog } from "@/components/shared/activity-log";
import { Activity } from "lucide-react";

export default function ProjectActivityPage() {
  const params = useParams();
  const projectId = params.projectId as string;

  const allEvents = useAppStore((s) => s.activityEvents);
  const events = useMemo(
    () => allEvents.filter((e) => e.projectId === projectId),
    [allEvents, projectId]
  );

  return (
    <div className="px-6 py-6">
      <div className="flex items-center gap-2 mb-5">
        <Activity size={16} style={{ color: "var(--accent)" }} />
        <h2
          className="text-sm font-medium"
          style={{ color: "var(--text-primary)" }}
        >
          Audit Trail
        </h2>
        <span
          className="text-caption px-2 py-0.5 rounded-full"
          style={{
            background: "var(--accent-subtle)",
            color: "var(--accent)",
            fontFamily: "var(--font-mono)",
          }}
        >
          {events.length}
        </span>
      </div>

      <div
        className="rounded-lg overflow-hidden"
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-subtle)",
        }}
      >
        {events.length > 0 ? (
          <ActivityLog events={events} maxHeight="calc(100vh - 260px)" />
        ) : (
          <div
            className="py-16 text-center text-sm"
            style={{ color: "var(--text-muted)" }}
          >
            No audit events recorded for this project yet.
          </div>
        )}
      </div>
    </div>
  );
}
