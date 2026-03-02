"use client";

import { AppShell } from "@/components/layout/app-shell";
import { useAppStore } from "@/lib/store";
import Link from "next/link";
import {
  MessageSquare,
  Eye,
  CheckCircle2,
  Upload,
  FilePlus,
  Layers,
  Pencil,
  Trash2,
  Link as LinkIcon,
  AtSign,
} from "lucide-react";

const eventIcons: Record<string, typeof MessageSquare> = {
  "message-sent": MessageSquare,
  "proof-opened": Eye,
  "decision-made": CheckCircle2,
  mention: AtSign,
  "file-uploaded": Upload,
  "proof-created": FilePlus,
  "version-added": Layers,
  "comment-added": MessageSquare,
  "assignment-added": CheckCircle2,
  "guest-link-created": LinkIcon,
  "proof-renamed": Pencil,
  "proof-deleted": Trash2,
};

export default function RecentPage() {
  const events = useAppStore((s) => s.activityEvents);
  const users = useAppStore((s) => s.users);
  const proofs = useAppStore((s) => s.proofs);
  const projects = useAppStore((s) => s.projects);
  const brands = useAppStore((s) => s.brands);

  const sorted = [...events].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  // Group by day
  const grouped: Record<string, typeof sorted> = {};
  for (const event of sorted) {
    const day = new Date(event.createdAt).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    if (!grouped[day]) grouped[day] = [];
    grouped[day].push(event);
  }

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
              Recent Activity
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
              Everything that&apos;s happened across your projects.
            </p>
          </div>

          <div className="flex flex-col gap-6">
            {Object.entries(grouped).map(([day, dayEvents]) => (
              <div key={day}>
                <div
                  className="text-xs font-medium uppercase tracking-wider mb-3 px-1"
                  style={{ color: "var(--text-meta)" }}
                >
                  {day}
                </div>
                <div
                  className="rounded-lg overflow-hidden"
                  style={{
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  {dayEvents.map((event) => {
                    const Icon = eventIcons[event.type] || MessageSquare;
                    const user = users.find((u) => u.id === event.userId);
                    const proof = event.proofId
                      ? proofs.find((p) => p.id === event.proofId)
                      : null;
                    const project = event.projectId
                      ? projects.find((p) => p.id === event.projectId)
                      : proof
                      ? projects.find((p) => p.id === proof.projectId)
                      : null;
                    const brand = project
                      ? brands.find((b) => b.id === project.brandId)
                      : null;

                    const linkHref =
                      proof && project
                        ? `/brands/${project.brandId}/projects/${project.id}/proofs/${proof.id}`
                        : project
                        ? `/brands/${project.brandId}/projects/${project.id}`
                        : null;

                    const content = (
                      <div
                        className="flex gap-3 px-4 py-3 transition-colors"
                        style={{
                          borderBottom: "1px solid var(--border-subtle)",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.background = "var(--bg-overlay)")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.background = "transparent")
                        }
                      >
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                          style={{
                            background: "var(--bg-overlay)",
                            color: "var(--text-muted)",
                          }}
                        >
                          <Icon size={14} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div
                            className="text-sm"
                            style={{ color: "var(--text-secondary)" }}
                          >
                            <span
                              className="font-medium"
                              style={{ color: "var(--text-primary)" }}
                            >
                              {user?.name || "Unknown"}
                            </span>{" "}
                            {event.message.replace(user?.name || "", "").trim()}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            {brand && (
                              <span
                                className="text-caption"
                                style={{
                                  color: "var(--text-meta)",
                                }}
                              >
                                {brand.name}
                                {project ? ` / ${project.name}` : ""}
                              </span>
                            )}
                            <span
                              className="text-caption"
                              style={{
                                color: "var(--text-meta)",
                                fontFamily: "var(--font-mono)",
                              }}
                            >
                              {formatTime(event.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );

                    if (linkHref) {
                      return (
                        <Link
                          key={event.id}
                          href={linkHref}
                          className="block no-underline"
                        >
                          {content}
                        </Link>
                      );
                    }
                    return <div key={event.id}>{content}</div>;
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}
