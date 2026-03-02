"use client";

import { AppShell } from "@/components/layout/app-shell";
import {
  Link2,
  Upload,
  BarChart3,
  Bell,
  FileSearch,
  GitCompare,
} from "lucide-react";

const tools = [
  {
    name: "Upload Links",
    description: "Create and manage upload links for external contributors to submit files.",
    icon: Upload,
    color: "var(--accent)",
    status: "Available",
  },
  {
    name: "Guest Links",
    description: "Generate shareable guest review links for external stakeholders.",
    icon: Link2,
    color: "var(--cyan-vivid)",
    status: "Available",
  },
  {
    name: "Notification Rules",
    description: "Configure automated notification rules for proof status changes and deadlines.",
    icon: Bell,
    color: "var(--warning)",
    status: "Coming Soon",
  },
  {
    name: "Analytics",
    description: "View approval turnaround times, reviewer load, and project velocity metrics.",
    icon: BarChart3,
    color: "var(--success)",
    status: "Coming Soon",
  },
  {
    name: "Audit Log",
    description: "Search and export a complete audit trail of all proof actions and decisions.",
    icon: FileSearch,
    color: "var(--amber)",
    status: "Coming Soon",
  },
  {
    name: "Version Compare",
    description: "Side-by-side visual diff between proof versions with change highlighting.",
    icon: GitCompare,
    color: "var(--info)",
    status: "Coming Soon",
  },
];

export default function ToolsPage() {
  return (
    <AppShell>
      <div style={{ background: "var(--bg-base)", minHeight: "100%" }}>
        <div className="px-6 py-6">
          <div className="mb-6">
            <h1
              className="text-2xl font-light"
              style={{
                color: "var(--text-primary)",
                letterSpacing: "-0.5px",
                fontFamily: "var(--font-display)",
              }}
            >
              Tools
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
              Utilities and integrations for your proofing workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tools.map((tool) => {
              const isAvailable = tool.status === "Available";
              return (
                <div
                  key={tool.name}
                  className="p-5 rounded-lg transition-colors"
                  style={{
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border-subtle)",
                    opacity: isAvailable ? 1 : 0.6,
                    cursor: isAvailable ? "pointer" : "default",
                  }}
                  onMouseEnter={(e) => {
                    if (isAvailable)
                      e.currentTarget.style.borderColor = "var(--border-default)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "var(--border-subtle)";
                  }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{
                        background: `color-mix(in srgb, ${tool.color} 12%, transparent)`,
                      }}
                    >
                      <tool.icon size={20} style={{ color: tool.color }} />
                    </div>
                    <span
                      className="text-caption font-medium px-2 py-0.5 rounded-full"
                      style={{
                        background: isAvailable
                          ? "var(--success-subtle)"
                          : "var(--bg-overlay)",
                        color: isAvailable
                          ? "var(--success-text)"
                          : "var(--text-disabled)",
                      }}
                    >
                      {tool.status}
                    </span>
                  </div>
                  <div
                    className="text-sm font-medium mb-1"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {tool.name}
                  </div>
                  <div
                    className="text-xs leading-relaxed"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {tool.description}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
