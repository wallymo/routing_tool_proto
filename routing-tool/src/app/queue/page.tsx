"use client";

import { AppShell } from "@/components/layout/app-shell";
import { useAppStore } from "@/lib/store";
import Link from "next/link";
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  ChevronRight,
} from "lucide-react";

export default function QueuePage() {
  const proofs = useAppStore((s) => s.proofs);
  const projects = useAppStore((s) => s.projects);
  const brands = useAppStore((s) => s.brands);
  const currentUserId = useAppStore((s) => s.currentUserId);
  const reviewPipelines = useAppStore((s) => s.reviewPipelines);

  // Proofs where current user is an assignee
  const myProofs = proofs.filter((p) =>
    p.assignees.some((a) => a.userId === currentUserId)
  );

  const pendingProofs = myProofs.filter((p) => {
    const myAssignment = p.assignees.find((a) => a.userId === currentUserId);
    return myAssignment?.decision === "pending";
  });

  const completedProofs = myProofs.filter((p) => {
    const myAssignment = p.assignees.find((a) => a.userId === currentUserId);
    return myAssignment?.decision !== "pending";
  });

  return (
    <AppShell>
      <div style={{ background: "var(--bg-base)", minHeight: "100%" }}>
        <div className="px-6 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1
                className="text-2xl font-light"
                style={{
                  color: "var(--text-primary)",
                  letterSpacing: "-0.5px",
                  fontFamily: "var(--font-display)",
                }}
              >
                My Queue
              </h1>
              <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
                Proofs assigned to you for review or approval.
              </p>
            </div>
          </div>

          {/* Pending Section */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <Clock size={16} style={{ color: "var(--warning)" }} />
              <span
                className="text-sm font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                Awaiting Your Decision
              </span>
              <span
                className="text-caption px-2 py-0.5 rounded-full"
                style={{
                  background: "var(--warning-subtle)",
                  color: "var(--warning)",
                  fontFamily: "var(--font-mono)",
                }}
              >
                {pendingProofs.length}
              </span>
            </div>
            <div
              className="rounded-lg overflow-hidden"
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              {pendingProofs.length === 0 ? (
                <div
                  className="px-5 py-10 text-center text-sm"
                  style={{ color: "var(--text-muted)" }}
                >
                  No proofs awaiting your decision. You&apos;re all caught up!
                </div>
              ) : (
                pendingProofs.map((proof) => {
                  const project = projects.find((p) => p.id === proof.projectId);
                  const brand = brands.find((b) => b.id === project?.brandId);
                  const myAssignment = proof.assignees.find(
                    (a) => a.userId === currentUserId
                  );
                  const pipeline = reviewPipelines.find(
                    (pipe) => pipe.proofId === proof.id
                  );
                  const isMyTurn =
                    pipeline?.steps.some(
                      (s) =>
                        s.assigneeId === currentUserId && s.status === "active"
                    ) ?? false;
                  const pipelineStep = pipeline?.steps.find(
                    (s) => s.assigneeId === currentUserId
                  );
                  const stepIndex =
                    pipeline?.steps.findIndex(
                      (s) => s.assigneeId === currentUserId
                    ) ?? -1;
                  return (
                    <Link
                      key={proof.id}
                      href={`/brands/${project?.brandId}/projects/${proof.projectId}/proofs/${proof.id}`}
                      className="flex items-center gap-4 px-5 py-3 transition-colors no-underline"
                      style={{ borderBottom: "1px solid var(--border-subtle)" }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = "var(--bg-overlay)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = "transparent")
                      }
                    >
                      <div
                        className="w-8 h-8 rounded flex items-center justify-center text-xs font-mono"
                        style={{
                          background: "var(--warning-subtle)",
                          color: "var(--warning)",
                        }}
                      >
                        <FileText size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div
                          className="text-sm font-medium flex items-center min-w-0"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          <span className="truncate">{proof.name}</span>
                          {isMyTurn && (
                            <span
                              className="inline-flex items-center gap-1 text-caption font-bold px-2 py-0.5 rounded-sm ml-2 flex-shrink-0"
                              style={{
                                background: "var(--accent)",
                                color: "#fff",
                                fontFamily: "var(--font-mono)",
                                fontSize: "10px",
                                letterSpacing: "0.5px",
                                animation: "pulse-badge 2s infinite",
                              }}
                            >
                              YOUR TURN
                            </span>
                          )}
                        </div>
                        <div
                          className="text-meta"
                          style={{ color: "var(--text-meta)" }}
                        >
                          {brand?.name} / {project?.name}
                        </div>
                        {pipeline && (
                          <div
                            className="text-caption mt-0.5"
                            style={{
                              color: "var(--text-meta)",
                              fontFamily: "var(--font-mono)",
                            }}
                          >
                            Step {stepIndex + 1} of {pipeline.steps.length}
                            {pipelineStep?.customMessage && (
                              <span
                                style={{
                                  color: "var(--text-muted)",
                                  fontStyle: "italic",
                                }}
                              >
                                {" \u2014 "}
                                {pipelineStep.customMessage.slice(0, 60)}
                                {pipelineStep.customMessage.length > 60
                                  ? "..."
                                  : ""}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className="text-caption font-medium px-2 py-0.5 rounded-sm"
                          style={{
                            background: "var(--accent-subtle)",
                            color: "var(--accent)",
                          }}
                        >
                          {myAssignment?.role}
                        </span>
                        {myAssignment?.dueDate && (
                          <span
                            className="text-caption"
                            style={{
                              color:
                                new Date(myAssignment.dueDate) < new Date()
                                  ? "var(--error)"
                                  : "var(--text-meta)",
                              fontFamily: "var(--font-mono)",
                            }}
                          >
                            {new Date(myAssignment.dueDate) < new Date()
                              ? "Overdue"
                              : `Due ${formatDate(myAssignment.dueDate)}`}
                          </span>
                        )}
                        <ChevronRight
                          size={14}
                          style={{ color: "var(--text-disabled)" }}
                        />
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          {/* Completed Section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 size={16} style={{ color: "var(--success)" }} />
              <span
                className="text-sm font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                Decided
              </span>
              <span
                className="text-caption px-2 py-0.5 rounded-full"
                style={{
                  background: "var(--bg-overlay)",
                  color: "var(--text-muted)",
                  fontFamily: "var(--font-mono)",
                }}
              >
                {completedProofs.length}
              </span>
            </div>
            <div
              className="rounded-lg overflow-hidden"
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              {completedProofs.length === 0 ? (
                <div
                  className="px-5 py-10 text-center text-sm"
                  style={{ color: "var(--text-muted)" }}
                >
                  No completed reviews yet.
                </div>
              ) : (
                completedProofs.map((proof) => {
                  const project = projects.find((p) => p.id === proof.projectId);
                  const brand = brands.find((b) => b.id === project?.brandId);
                  const myAssignment = proof.assignees.find(
                    (a) => a.userId === currentUserId
                  );
                  const isApproved = myAssignment?.decision === "approved";
                  return (
                    <Link
                      key={proof.id}
                      href={`/brands/${project?.brandId}/projects/${proof.projectId}/proofs/${proof.id}`}
                      className="flex items-center gap-4 px-5 py-3 transition-colors no-underline"
                      style={{ borderBottom: "1px solid var(--border-subtle)" }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = "var(--bg-overlay)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = "transparent")
                      }
                    >
                      <div
                        className="w-8 h-8 rounded flex items-center justify-center"
                        style={{
                          background: isApproved
                            ? "var(--success-subtle)"
                            : "var(--error-subtle)",
                          color: isApproved
                            ? "var(--success)"
                            : "var(--error)",
                        }}
                      >
                        {isApproved ? (
                          <CheckCircle2 size={16} />
                        ) : (
                          <AlertCircle size={16} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div
                          className="text-sm font-medium truncate"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {proof.name}
                        </div>
                        <div
                          className="text-meta"
                          style={{ color: "var(--text-meta)" }}
                        >
                          {brand?.name} / {project?.name}
                        </div>
                      </div>
                      <span
                        className="text-caption font-medium px-2 py-0.5 rounded-sm flex items-center gap-1"
                        style={{
                          background: isApproved
                            ? "var(--success-subtle)"
                            : "var(--error-subtle)",
                          color: isApproved
                            ? "var(--success-text)"
                            : "var(--error-text)",
                        }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{
                            background: isApproved
                              ? "var(--success-text)"
                              : "var(--error-text)",
                          }}
                        />
                        {isApproved ? "Approved" : "Changes Req."}
                      </span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </div>
        <style>{`
          @keyframes pulse-badge {
            0%,
            100% {
              opacity: 1;
            }
            50% {
              opacity: 0.7;
            }
          }
        `}</style>
      </div>
    </AppShell>
  );
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
