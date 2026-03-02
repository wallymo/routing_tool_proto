"use client";

import { useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { useParams } from "next/navigation";
import { ActivityLog } from "@/components/shared/activity-log";
import { Activity } from "lucide-react";

export default function BrandActivityPage() {
  const params = useParams();
  const brandId = params.brandId as string;

  const allEvents = useAppStore((s) => s.activityEvents);

  // Filter activity events that belong to this brand
  // Match on brandId directly, or via projectId -> brand mapping
  const allProjects = useAppStore((s) => s.projects);
  const projects = useMemo(
    () => allProjects.filter((p) => p.brandId === brandId),
    [allProjects, brandId]
  );
  const projectIds = new Set(projects.map((p) => p.id));

  const filteredEvents = allEvents.filter(
    (event) =>
      event.brandId === brandId ||
      (event.projectId && projectIds.has(event.projectId))
  );

  return (
    <div>
      {/* Section header */}
      <div className="flex items-center gap-2 mb-5">
        <Activity size={16} style={{ color: "var(--accent)" }} />
        <span
          className="text-sm font-medium"
          style={{ color: "var(--text-primary)" }}
        >
          Activity
        </span>
        <span
          className="text-caption px-2 py-0.5 rounded-full"
          style={{
            background: "var(--accent-subtle)",
            color: "var(--accent)",
            fontFamily: "var(--font-mono)",
          }}
        >
          {filteredEvents.length}
        </span>
      </div>

      {filteredEvents.length === 0 ? (
        <div
          className="rounded-lg p-12 text-center"
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          <Activity
            size={32}
            className="mx-auto mb-3"
            style={{ color: "var(--text-disabled)" }}
          />
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            No activity recorded for this brand yet.
          </p>
        </div>
      ) : (
        <div
          className="rounded-lg overflow-hidden"
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          <ActivityLog events={filteredEvents} maxHeight="600px" />
        </div>
      )}
    </div>
  );
}
