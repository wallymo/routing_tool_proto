"use client";

import { useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Plus, FileText, Clock, CheckCircle2, AlertCircle } from "lucide-react";

const statusConfig: Record<string, { bg: string; color: string; label: string }> = {
  active: {
    bg: "var(--success-subtle)",
    color: "var(--success-text)",
    label: "Active",
  },
  draft: {
    bg: "var(--bg-overlay)",
    color: "var(--text-muted)",
    label: "Draft",
  },
  archived: {
    bg: "var(--bg-overlay)",
    color: "var(--text-meta)",
    label: "Archived",
  },
};

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function BrandProjectsPage() {
  const params = useParams();
  const brandId = params.brandId as string;

  const currentRole = useAppStore((s) => s.currentRole);
  const allProjects = useAppStore((s) => s.projects);
  const projects = useMemo(
    () => allProjects.filter((p) => p.brandId === brandId),
    [allProjects, brandId]
  );
  const users = useAppStore((s) => s.users);

  return (
    <div>
      {/* Section header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <FileText size={16} style={{ color: "var(--accent)" }} />
          <span
            className="text-sm font-medium"
            style={{ color: "var(--text-primary)" }}
          >
            Projects
          </span>
          <span
            className="text-caption px-2 py-0.5 rounded-full"
            style={{
              background: "var(--accent-subtle)",
              color: "var(--accent)",
              fontFamily: "var(--font-mono)",
            }}
          >
            {projects.length}
          </span>
        </div>
        {currentRole === "pm" && (
          <button
            className="flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-md transition-colors"
            style={{
              background: "var(--accent)",
              color: "var(--bg-surface)",
              border: "none",
              cursor: "pointer",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.opacity = "0.9")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.opacity = "1")
            }
          >
            <Plus size={14} />
            New Project
          </button>
        )}
      </div>

      {/* Projects list */}
      {projects.length === 0 ? (
        <div
          className="rounded-lg p-12 text-center"
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          <FileText
            size={32}
            className="mx-auto mb-3"
            style={{ color: "var(--text-disabled)" }}
          />
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            No projects yet. Create your first project to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((project) => {
            const pm = users.find((u) => u.id === project.pmId);
            const sc = statusConfig[project.status] || statusConfig.draft;

            return (
              <Link
                key={project.id}
                href={`/brands/${brandId}/projects/${project.id}`}
                className="block rounded-lg p-5 transition-colors no-underline"
                style={{
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border-subtle)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--border-default)";
                  e.currentTarget.style.background = "var(--bg-surface)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--border-subtle)";
                  e.currentTarget.style.background = "var(--bg-elevated)";
                }}
              >
                {/* Project name + status */}
                <div className="flex items-start justify-between mb-2">
                  <div
                    className="text-sm font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {project.name}
                  </div>
                  <span
                    className="text-caption font-medium px-2 py-0.5 rounded-sm flex items-center gap-1 flex-shrink-0 ml-2"
                    style={{ background: sc.bg, color: sc.color }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ background: sc.color }}
                    />
                    {sc.label}
                  </span>
                </div>

                {/* Description */}
                <p
                  className="text-xs mb-3 line-clamp-2"
                  style={{ color: "var(--text-muted)", lineHeight: 1.5 }}
                >
                  {project.description}
                </p>

                {/* Divider */}
                <div
                  className="mb-3"
                  style={{ borderTop: "1px solid var(--border-subtle)" }}
                />

                {/* Meta row */}
                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1.5">
                    <FileText size={12} style={{ color: "var(--text-disabled)" }} />
                    <span
                      style={{
                        color: "var(--text-muted)",
                        fontFamily: "var(--font-mono)",
                      }}
                    >
                      {project.proofCount} proofs
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {pm && (
                      <div
                        className="w-4 h-4 rounded-full flex items-center justify-center"
                        style={{
                          background: "var(--accent-subtle)",
                          fontSize: "7px",
                          fontWeight: 600,
                          color: "var(--accent)",
                        }}
                      >
                        {pm.initials}
                      </div>
                    )}
                    <span style={{ color: "var(--text-muted)" }}>
                      {pm?.name || "Unassigned"}
                    </span>
                  </div>
                  <div
                    className="ml-auto flex items-center gap-1"
                    style={{
                      color: "var(--text-meta)",
                      fontFamily: "var(--font-mono)",
                    }}
                  >
                    <Clock size={11} />
                    {formatTimeAgo(project.updatedAt)}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
