"use client";

import { useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { useParams } from "next/navigation";
import { Users } from "lucide-react";

const roleBadgeConfig: Record<string, { bg: string; color: string; label: string }> = {
  pm: {
    bg: "var(--accent-subtle)",
    color: "var(--accent)",
    label: "Project Manager",
  },
  "content-art": {
    bg: "color-mix(in srgb, var(--warning) 12%, transparent)",
    color: "var(--warning)",
    label: "Content / Art",
  },
  "review-only": {
    bg: "color-mix(in srgb, var(--success) 12%, transparent)",
    color: "var(--success)",
    label: "Review Only",
  },
};

export default function BrandPeoplePage() {
  const params = useParams();
  const brandId = params.brandId as string;

  const users = useAppStore((s) => s.users);
  const allProjects = useAppStore((s) => s.projects);
  const projects = useMemo(
    () => allProjects.filter((p) => p.brandId === brandId),
    [allProjects, brandId]
  );

  // Collect unique user IDs from all projects under this brand
  const memberIds = new Set<string>();
  projects.forEach((project) => {
    project.memberIds.forEach((id) => memberIds.add(id));
  });

  const members = users.filter((u) => memberIds.has(u.id));

  return (
    <div>
      {/* Section header */}
      <div className="flex items-center gap-2 mb-5">
        <Users size={16} style={{ color: "var(--accent)" }} />
        <span
          className="text-sm font-medium"
          style={{ color: "var(--text-primary)" }}
        >
          Team Members
        </span>
        <span
          className="text-caption px-2 py-0.5 rounded-full"
          style={{
            background: "var(--accent-subtle)",
            color: "var(--accent)",
            fontFamily: "var(--font-mono)",
          }}
        >
          {members.length}
        </span>
      </div>

      {members.length === 0 ? (
        <div
          className="rounded-lg p-12 text-center"
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          <Users
            size={32}
            className="mx-auto mb-3"
            style={{ color: "var(--text-disabled)" }}
          />
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            No team members assigned to this brand yet.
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
          {members.map((member, idx) => {
            const badge = roleBadgeConfig[member.role] || roleBadgeConfig["review-only"];
            return (
              <div
                key={member.id}
                className="flex items-center gap-4 px-5 py-4"
                style={{
                  borderBottom:
                    idx < members.length - 1
                      ? "1px solid var(--border-subtle)"
                      : "none",
                }}
              >
                {/* Avatar */}
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0"
                  style={{
                    background: "var(--accent-subtle)",
                    color: "var(--accent)",
                    fontFamily: "var(--font-display)",
                  }}
                >
                  {member.initials}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="text-sm font-medium"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {member.name}
                    </span>
                    <span
                      className="text-caption font-medium px-2 py-0.5 rounded-sm"
                      style={{ background: badge.bg, color: badge.color }}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <div
                    className="text-xs mt-0.5"
                    style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}
                  >
                    {member.email}
                  </div>
                </div>

                {/* Project count for this member under this brand */}
                <div
                  className="text-xs flex-shrink-0"
                  style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)" }}
                >
                  {projects.filter((p) => p.memberIds.includes(member.id)).length} projects
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
