"use client";

import { useParams } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { Settings } from "lucide-react";

export default function ProjectSettingsPage() {
  const params = useParams();
  const projectId = params.projectId as string;

  const project = useAppStore((s) => s.projects.find((p) => p.id === projectId));
  const brand = useAppStore((s) => s.brands.find((b) => b.id === project?.brandId));
  const users = useAppStore((s) => s.users);
  const members = users.filter((u) => project?.memberIds.includes(u.id));
  const pm = users.find((u) => u.id === project?.pmId);

  if (!project) {
    return (
      <div
        className="py-16 text-center text-sm"
        style={{ color: "var(--text-muted)" }}
      >
        Project not found.
      </div>
    );
  }

  const fields = [
    { label: "Project Name", value: project.name },
    { label: "Description", value: project.description },
    { label: "Brand", value: brand?.name || "Unknown" },
    { label: "Status", value: project.status.charAt(0).toUpperCase() + project.status.slice(1) },
    { label: "Project Manager", value: pm?.name || "Unassigned" },
    { label: "Proof Count", value: String(project.proofCount) },
    { label: "Created", value: new Date(project.createdAt).toLocaleDateString() },
    { label: "Last Updated", value: new Date(project.updatedAt).toLocaleDateString() },
  ];

  return (
    <div className="max-w-2xl mx-auto px-6 py-6">
      <div className="flex items-center gap-2 mb-5">
        <Settings size={16} style={{ color: "var(--accent)" }} />
        <h2
          className="text-sm font-medium"
          style={{ color: "var(--text-primary)" }}
        >
          Project Settings
        </h2>
      </div>

      {/* Info Card */}
      <div
        className="rounded-lg overflow-hidden"
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-subtle)",
        }}
      >
        {fields.map((field, idx) => (
          <div
            key={field.label}
            className="flex items-center justify-between px-5 py-3"
            style={{
              borderBottom:
                idx < fields.length - 1 ? "1px solid var(--border-subtle)" : "none",
            }}
          >
            <span
              className="text-xs uppercase tracking-wider"
              style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}
            >
              {field.label}
            </span>
            <span
              className="text-sm"
              style={{ color: "var(--text-primary)" }}
            >
              {field.value}
            </span>
          </div>
        ))}
      </div>

      {/* Members Section */}
      <div className="mt-6">
        <h3
          className="text-xs uppercase tracking-wider mb-3"
          style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}
        >
          Team Members
        </h3>
        <div
          className="rounded-lg overflow-hidden"
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          {members.map((member, idx) => (
            <div
              key={member.id}
              className="flex items-center gap-3 px-5 py-3"
              style={{
                borderBottom:
                  idx < members.length - 1 ? "1px solid var(--border-subtle)" : "none",
              }}
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-medium flex-shrink-0"
                style={{
                  background: "var(--accent-subtle)",
                  color: "var(--accent)",
                }}
              >
                {member.initials}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm" style={{ color: "var(--text-primary)" }}>
                  {member.name}
                </div>
                <div
                  className="text-[11px]"
                  style={{ color: "var(--text-disabled)" }}
                >
                  {member.email}
                </div>
              </div>
              <span
                className="text-[10px] px-2 py-0.5 rounded-sm"
                style={{
                  background: member.id === project.pmId ? "var(--accent-subtle)" : "var(--bg-overlay)",
                  color: member.id === project.pmId ? "var(--accent)" : "var(--text-muted)",
                }}
              >
                {member.id === project.pmId ? "PM" : member.role === "pm" ? "PM" : member.role === "content-art" ? "Content/Art" : "Reviewer"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Placeholder Note */}
      <div
        className="mt-6 px-4 py-3 rounded-md text-xs"
        style={{
          background: "var(--bg-overlay)",
          border: "1px solid var(--border-subtle)",
          color: "var(--text-disabled)",
        }}
      >
        Settings editing is disabled in this prototype. These fields are read-only.
      </div>
    </div>
  );
}
