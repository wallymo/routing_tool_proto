"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { SecondaryTabs } from "@/components/layout/secondary-tabs";
import { useAppStore } from "@/lib/store";

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const brandId = params.brandId as string;
  const projectId = params.projectId as string;

  const brand = useAppStore((s) => s.brands.find((b) => b.id === brandId));
  const project = useAppStore((s) => s.projects.find((p) => p.id === projectId));
  const allProofs = useAppStore((s) => s.proofs);
  const projectProofs = useMemo(
    () => allProofs.filter((proof) => proof.projectId === projectId),
    [allProofs, projectId]
  );

  const basePath = `/brands/${brandId}/projects/${projectId}`;

  const tabs = [
    { label: "Review Queue", href: basePath },
    { label: "File Library", href: `${basePath}/files` },
    { label: "Audit Trail", href: `${basePath}/activity` },
  ];

  const pendingAssignments = projectProofs.reduce(
    (total, proof) =>
      total + proof.assignees.filter((assignee) => assignee.decision === "pending").length,
    0
  );

  return (
    <div>
      {/* Project Header */}
      <div
        className="px-6 pt-4 pb-3"
        style={{ background: "var(--bg-base)" }}
      >
        <div className="flex flex-wrap items-center gap-2.5 mb-2">
          <div className="flex items-center gap-2">
            <div
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ background: brand?.color || "var(--accent)" }}
            />
            <span
              className="text-xs uppercase tracking-wider"
              style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}
            >
              {brand?.name || "Brand"}
            </span>
            <span className="text-xs" style={{ color: "var(--text-meta)" }}>
              /
            </span>
          </div>
          <h1
            className="text-lg font-medium"
            style={{
              color: "var(--text-primary)",
              fontFamily: "var(--font-display)",
              letterSpacing: "-0.3px",
              margin: 0,
            }}
          >
            {project?.name || "Project"}
          </h1>
          <span
            className="text-caption px-2 py-0.5 rounded-sm uppercase tracking-wide"
            style={{
              background:
                project?.status === "active"
                  ? "var(--success-subtle)"
                  : project?.status === "draft"
                  ? "var(--warning-subtle)"
                  : "var(--bg-overlay)",
              color:
                project?.status === "active"
                  ? "var(--success-text)"
                  : project?.status === "draft"
                  ? "var(--warning-text)"
                  : "var(--text-muted)",
              fontFamily: "var(--font-mono)",
            }}
          >
            {project?.status || "draft"}
          </span>
          {pendingAssignments > 0 && (
            <span
              className="text-caption px-2 py-0.5 rounded-sm"
              style={{
                background: "var(--warning-subtle)",
                color: "var(--warning-text)",
                fontFamily: "var(--font-mono)",
              }}
            >
              {pendingAssignments} pending
            </span>
          )}
        </div>
      </div>

      {/* Secondary Tabs */}
      <SecondaryTabs tabs={tabs} />

      {/* Page Content */}
      {children}
    </div>
  );
}
