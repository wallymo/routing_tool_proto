"use client";

import { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  ExternalLink,
  Inbox,
  FolderPlus,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  SkipForward,
  Send,
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Trash2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ProofSetupDialog } from "@/components/proof-setup-dialog";
import { useAppStore } from "@/lib/store";
import type { Proof, ProofFileType, ReviewPipeline } from "@/lib/types";

// -- File Type Helpers ---------------------------------------------------------

const fileTypeConfig: Record<
  ProofFileType,
  { label: string; color: string; bg: string }
> = {
  pdf: { label: "PDF", color: "var(--error)", bg: "var(--error-subtle)" },
  pptx: { label: "PPTX", color: "var(--warning)", bg: "var(--warning-subtle)" },
  video: { label: "VID", color: "var(--cyan-vivid, #22d3ee)", bg: "color-mix(in srgb, var(--cyan-vivid, #22d3ee) 12%, transparent)" },
  jpg: { label: "JPG", color: "var(--success)", bg: "var(--success-subtle)" },
  png: { label: "PNG", color: "var(--success)", bg: "var(--success-subtle)" },
};

function FileTypeIcon({ type }: { type: ProofFileType }) {
  const cfg = fileTypeConfig[type] || fileTypeConfig.pdf;
  return (
    <div
      className="w-8 h-8 rounded flex items-center justify-center text-caption font-bold flex-shrink-0"
      style={{
        background: cfg.bg,
        color: cfg.color,
        fontFamily: "var(--font-mono)",
      }}
    >
      {cfg.label}
    </div>
  );
}

// -- Status Badge --------------------------------------------------------------

const statusConfig: Record<string, { bg: string; color: string; label: string }> = {
  "in-review": {
    bg: "var(--warning-subtle)",
    color: "var(--warning-text)",
    label: "In Review",
  },
  "changes-requested": {
    bg: "var(--error-subtle)",
    color: "var(--error-text)",
    label: "Changes Req.",
  },
  approved: {
    bg: "var(--success-subtle)",
    color: "var(--success-text)",
    label: "Approved",
  },
  draft: {
    bg: "var(--bg-overlay)",
    color: "var(--text-muted)",
    label: "Draft",
  },
};

const queueStatusOrder: Record<Proof["status"], number> = {
  "changes-requested": 0,
  "in-review": 1,
  draft: 2,
  approved: 3,
};

function StatusBadge({ status }: { status: string }) {
  const c = statusConfig[status] || statusConfig.draft;
  return (
    <span
      className="text-caption font-medium px-2 py-0.5 rounded-sm flex items-center gap-1 whitespace-nowrap"
      style={{ background: c.bg, color: c.color }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ background: c.color }}
      />
      {c.label}
    </span>
  );
}

// -- Time formatting -----------------------------------------------------------

function formatRelativeDate(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

// -- Create Folder Modal -------------------------------------------------------

function CreateFolderModal({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState<string | null>(null);

  const currentRole = useAppStore((s) => s.currentRole);
  const addFolder = useAppStore((s) => s.addFolder);
  const folders = useAppStore((s) => s.folders);
  const projectFolders = folders.filter((f) => f.projectId === projectId);

  if (currentRole !== "pm") return null;

  const handleCreate = () => {
    if (!name.trim()) return;
    const maxOrder = projectFolders.reduce((max, f) => Math.max(max, f.order), -1);
    addFolder({
      projectId,
      parentId,
      name: name.trim(),
      order: maxOrder + 1,
    });
    setName("");
    setParentId(null);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
          style={{
            background: "var(--bg-elevated)",
            color: "var(--text-secondary)",
            border: "1px solid var(--border-subtle)",
            cursor: "pointer",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--border-default)")}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border-subtle)")}
        >
          <FolderPlus size={14} />
          New Folder
        </button>
      </DialogTrigger>
      <DialogContent
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-subtle)",
          color: "var(--text-primary)",
        }}
      >
        <DialogHeader>
          <DialogTitle
            style={{
              color: "var(--text-primary)",
              fontFamily: "var(--font-display)",
              letterSpacing: "-0.3px",
            }}
          >
            Create New Folder
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 mt-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
              Folder Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Final Assets"
              className="w-full px-3 py-2 rounded-md text-sm outline-none"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-default)",
                color: "var(--text-primary)",
                fontFamily: "var(--font-sans)",
              }}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreate();
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border-default)")}
            />
          </div>

          {projectFolders.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                Parent Folder (optional)
              </label>
              <select
                value={parentId ?? ""}
                onChange={(e) => setParentId(e.target.value || null)}
                className="w-full px-3 py-2 rounded-md text-sm outline-none"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-default)",
                  color: "var(--text-primary)",
                }}
              >
                <option value="">None (root level)</option>
                {projectFolders.map((f) => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={handleCreate}
            disabled={!name.trim()}
            className="w-full py-2.5 rounded-md text-sm font-medium transition-colors mt-1"
            style={{
              background: name.trim() ? "var(--accent)" : "var(--bg-overlay)",
              color: name.trim() ? "var(--bg-surface)" : "var(--text-disabled)",
              border: "none",
              cursor: name.trim() ? "pointer" : "not-allowed",
            }}
          >
            Create Folder
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// -- Create Proof Modal --------------------------------------------------------

function CreateProofModal({
  projectId,
}: {
  projectId: string;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [fileType, setFileType] = useState<ProofFileType>("pdf");
  const [assigneeSelections, setAssigneeSelections] = useState<
    Record<string, { selected: boolean; role: "reviewer" | "approver" }>
  >({});
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);

  const currentUserId = useAppStore((s) => s.currentUserId);
  const currentRole = useAppStore((s) => s.currentRole);
  const addProof = useAppStore((s) => s.addProof);
  const project = useAppStore((s) => s.projects.find((p) => p.id === projectId));
  const users = useAppStore((s) => s.users);
  const folders = useAppStore((s) => s.folders);
  const projectFolders = folders.filter((f) => f.projectId === projectId);
  const projectMembers = users.filter(
    (u) => project?.memberIds.includes(u.id) && u.id !== currentUserId
  );

  if (currentRole !== "pm") return null;

  const handleCreate = () => {
    if (!name.trim()) return;

    const assignees = Object.entries(assigneeSelections)
      .filter(([, v]) => v.selected)
      .map(([userId, v]) => ({
        userId,
        role: v.role,
        decision: "pending" as const,
      }));

    const versionId = `pv_${Date.now().toString(36)}`;
    const mockFileName = `${name.replace(/\s+/g, "_")}.${fileType === "video" ? "mp4" : fileType}`;

    addProof({
      projectId,
      folderId: selectedFolderId,
      name: name.trim(),
      currentVersionId: versionId,
      versions: [
        {
          id: versionId,
          proofId: "", // Will be overwritten by store
          versionNumber: 1,
          fileType,
          fileName: mockFileName,
          fileSize: "1.0 MB",
          uploadedBy: currentUserId,
          uploadedAt: new Date().toISOString(),
        },
      ],
      assignees,
      status: assignees.length > 0 ? "in-review" : "draft",
      createdBy: currentUserId,
    });

    // Reset form and close
    setName("");
    setFileType("pdf");
    setSelectedFolderId(null);
    setAssigneeSelections({});
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
          style={{
            background: "var(--accent)",
            color: "var(--bg-surface)",
            border: "none",
            cursor: "pointer",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.9")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
        >
          <Plus size={14} />
          Create Proof
        </button>
      </DialogTrigger>
      <DialogContent
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-subtle)",
          color: "var(--text-primary)",
        }}
      >
        <DialogHeader>
          <DialogTitle
            style={{
              color: "var(--text-primary)",
              fontFamily: "var(--font-display)",
              letterSpacing: "-0.3px",
            }}
          >
            Create New Proof
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 mt-2">
          {/* Proof Name */}
          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-medium"
              style={{ color: "var(--text-muted)" }}
            >
              Proof Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Q2 Campaign Flyer"
              className="w-full px-3 py-2 rounded-md text-sm outline-none"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-default)",
                color: "var(--text-primary)",
                fontFamily: "var(--font-sans)",
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border-default)")}
            />
          </div>

          {/* File Type */}
          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-medium"
              style={{ color: "var(--text-muted)" }}
            >
              File Type
            </label>
            <div className="flex gap-2">
              {(["pdf", "video", "jpg", "png", "pptx"] as ProofFileType[]).map((ft) => {
                const isActive = fileType === ft;
                const cfg = fileTypeConfig[ft];
                return (
                  <button
                    key={ft}
                    onClick={() => setFileType(ft)}
                    className="px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
                    style={{
                      background: isActive ? cfg.bg : "var(--bg-surface)",
                      color: isActive ? cfg.color : "var(--text-muted)",
                      border: isActive
                        ? `1px solid ${cfg.color}`
                        : "1px solid var(--border-subtle)",
                      cursor: "pointer",
                      fontFamily: "var(--font-mono)",
                    }}
                  >
                    {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Folder */}
          {projectFolders.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <label
                className="text-xs font-medium"
                style={{ color: "var(--text-muted)" }}
              >
                Folder (optional)
              </label>
              <select
                value={selectedFolderId ?? ""}
                onChange={(e) => setSelectedFolderId(e.target.value || null)}
                className="w-full px-3 py-2 rounded-md text-sm outline-none"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-default)",
                  color: "var(--text-primary)",
                }}
              >
                <option value="">No folder</option>
                {projectFolders.map((f) => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Assignees */}
          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-medium"
              style={{ color: "var(--text-muted)" }}
            >
              Assignees
            </label>
            <div
              className="rounded-md overflow-hidden"
              style={{ border: "1px solid var(--border-subtle)" }}
            >
              {projectMembers.length === 0 ? (
                <div
                  className="px-3 py-3 text-xs"
                  style={{ color: "var(--text-meta)" }}
                >
                  No other team members in this project.
                </div>
              ) : (
                projectMembers.map((member, idx) => {
                  const sel = assigneeSelections[member.id] || {
                    selected: false,
                    role: "reviewer" as const,
                  };
                  return (
                    <div
                      key={member.id}
                      className="flex items-center gap-3 px-3 py-2.5"
                      style={{
                        background: sel.selected
                          ? "var(--bg-overlay)"
                          : "var(--bg-surface)",
                        borderBottom:
                          idx < projectMembers.length - 1
                            ? "1px solid var(--border-subtle)"
                            : "none",
                      }}
                    >
                      {/* Checkbox */}
                      <input
                        type="checkbox"
                        checked={sel.selected}
                        onChange={(e) =>
                          setAssigneeSelections((prev) => ({
                            ...prev,
                            [member.id]: {
                              ...sel,
                              selected: e.target.checked,
                            },
                          }))
                        }
                        style={{ accentColor: "var(--accent)" }}
                      />

                      {/* Avatar */}
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-caption font-medium flex-shrink-0"
                        style={{
                          background: "var(--accent-subtle)",
                          color: "var(--accent)",
                        }}
                      >
                        {member.initials}
                      </div>

                      {/* Name */}
                      <span
                        className="flex-1 text-sm truncate"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {member.name}
                      </span>

                      {/* Role selector */}
                      {sel.selected && (
                        <select
                          value={sel.role}
                          onChange={(e) =>
                            setAssigneeSelections((prev) => ({
                              ...prev,
                              [member.id]: {
                                ...sel,
                                role: e.target.value as "reviewer" | "approver",
                              },
                            }))
                          }
                          className="text-caption px-2 py-1 rounded-sm outline-none"
                          style={{
                            background: "var(--bg-elevated)",
                            border: "1px solid var(--border-subtle)",
                            color: "var(--text-muted)",
                            fontFamily: "var(--font-mono)",
                          }}
                        >
                          <option value="reviewer">Reviewer</option>
                          <option value="approver">Approver</option>
                        </select>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Create Button */}
          <button
            onClick={handleCreate}
            disabled={!name.trim()}
            className="w-full py-2.5 rounded-md text-sm font-medium transition-colors mt-1"
            style={{
              background: name.trim() ? "var(--accent)" : "var(--bg-overlay)",
              color: name.trim() ? "var(--bg-surface)" : "var(--text-disabled)",
              border: "none",
              cursor: name.trim() ? "pointer" : "not-allowed",
            }}
          >
            Create Proof
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ReviewStatusTab({ projectId, brandId }: { projectId: string; brandId: string }) {
  void brandId;
  // This component shows all pipelines for proofs in this project
  const proofs = useAppStore((s) => s.proofs);
  const users = useAppStore((s) => s.users);
  const reviewPipelines = useAppStore((s) => s.reviewPipelines);
  const skipPipelineStep = useAppStore((s) => s.skipPipelineStep);
  const sendCustomMessage = useAppStore((s) => s.sendCustomMessage);
  const [expandedPipeline, setExpandedPipeline] = useState<string | null>(null);
  const [messageTarget, setMessageTarget] = useState<{ proofId: string; userId: string } | null>(
    null
  );
  const [messageText, setMessageText] = useState("");

  const projectProofs = proofs.filter((p) => p.projectId === projectId);
  const projectPipelines = reviewPipelines.filter((pipe) =>
    projectProofs.some((proof) => proof.id === pipe.proofId)
  );

  const handleSendMessage = () => {
    if (!messageTarget || !messageText.trim()) return;
    sendCustomMessage(messageTarget.proofId, messageTarget.userId, messageText.trim());
    setMessageTarget(null);
    setMessageText("");
  };

  const getStatusMeta = (status: ReviewPipeline["status"]) => {
    if (status === "completed") {
      return {
        icon: <CheckCircle2 size={12} />,
        label: "Completed",
        background: "var(--success-subtle)",
        color: "var(--success-text)",
      };
    }
    if (status === "blocked") {
      return {
        icon: <XCircle size={12} />,
        label: "Blocked",
        background: "var(--error-subtle)",
        color: "var(--error-text)",
      };
    }
    if (status === "in-progress") {
      return {
        icon: <Clock size={12} />,
        label: "Active",
        background: "var(--warning-subtle)",
        color: "var(--warning-text)",
      };
    }
    return {
      icon: <AlertTriangle size={12} />,
      label: "Not Started",
      background: "var(--bg-overlay)",
      color: "var(--text-muted)",
    };
  };

  if (projectPipelines.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-6">
        <div
          className="w-14 h-14 rounded-xl flex items-center justify-center mb-4"
          style={{ background: "var(--accent-subtle)", border: "1px solid var(--border-subtle)" }}
        >
          <ArrowUpDown size={24} style={{ color: "var(--accent)" }} />
        </div>
        <h3 className="text-sm font-medium mb-1" style={{ color: "var(--text-primary)" }}>
          No review pipelines yet
        </h3>
        <p
          className="text-xs max-w-xs text-center"
          style={{ color: "var(--text-muted)", lineHeight: 1.6 }}
        >
          Set up a review pipeline on a proof to track approval progress here.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Table header */}
      <div
        className="grid px-4 py-2 text-caption uppercase tracking-wider"
        style={{
          gridTemplateColumns: "minmax(200px,1fr) 120px 140px 120px 100px",
          color: "var(--text-meta)",
          fontFamily: "var(--font-mono)",
          borderBottom: "1px solid var(--border-subtle)",
          background: "var(--bg-surface)",
        }}
      >
        <span>Proof</span>
        <span>Current Step</span>
        <span>Progress</span>
        <span>Status</span>
        <span className="text-right">Actions</span>
      </div>

      {projectPipelines.map((pipeline: ReviewPipeline) => {
        const proof = projectProofs.find((p) => p.id === pipeline.proofId);
        if (!proof) return null;
        const isExpanded = expandedPipeline === pipeline.id;
        const currentStep = pipeline.steps[pipeline.currentStepIndex];
        const currentStepUser = currentStep ? users.find((u) => u.id === currentStep.assigneeId) : null;
        const completedSteps = pipeline.steps.filter(
          (s) => s.status === "completed" || s.status === "skipped"
        ).length;
        const statusMeta = getStatusMeta(pipeline.status);
        const stepPosition = Math.min(pipeline.currentStepIndex + 1, pipeline.steps.length);

        return (
          <div key={pipeline.id}>
            {/* Main row */}
            <div
              className="grid items-center px-4 py-3 cursor-pointer"
              onClick={() => setExpandedPipeline(isExpanded ? null : pipeline.id)}
              style={{
                gridTemplateColumns: "minmax(200px,1fr) 120px 140px 120px 100px",
                borderBottom: "1px solid var(--border-subtle)",
                background: isExpanded ? "var(--bg-overlay)" : "transparent",
              }}
            >
              <div className="flex items-center gap-2">
                {isExpanded ? (
                  <ChevronDown size={14} style={{ color: "var(--text-meta)" }} />
                ) : (
                  <ChevronUp
                    size={14}
                    style={{ color: "var(--text-meta)", transform: "rotate(90deg)" }}
                  />
                )}
                <span className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
                  {proof.name}
                </span>
              </div>

              <div className="text-xs" style={{ color: "var(--text-secondary)" }}>
                {currentStepUser ? currentStepUser.name.split(" ")[0] : "—"}
                <div className="text-caption" style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)" }}>
                  Step {stepPosition}/{pipeline.steps.length}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Progress dots */}
                <div className="flex items-center gap-1">
                  {pipeline.steps.map((step, idx) => (
                    <div
                      key={idx}
                      className="w-2 h-2 rounded-full"
                      style={{
                        background:
                          step.status === "completed" && step.decision === "approved"
                            ? "var(--success)"
                            : step.status === "completed" && step.decision === "changes-required"
                              ? "var(--error)"
                              : step.status === "active"
                                ? "var(--accent)"
                                : step.status === "skipped"
                                  ? "var(--text-disabled)"
                                  : "var(--border-default)",
                      }}
                    />
                  ))}
                </div>
                <span className="text-caption" style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)" }}>
                  {completedSteps}/{pipeline.steps.length}
                </span>
              </div>

              <div>
                <span
                  className="text-caption px-2 py-0.5 rounded-sm inline-flex items-center gap-1"
                  style={{
                    background: statusMeta.background,
                    color: statusMeta.color,
                  }}
                >
                  {statusMeta.icon}
                  {statusMeta.label}
                </span>
              </div>

              <div
                className="text-right flex items-center justify-end gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                {pipeline.status === "in-progress" && (
                  <button
                    onClick={() => skipPipelineStep(pipeline.id)}
                    title="Skip current step"
                    className="p-1.5 rounded"
                    style={{
                      background: "var(--bg-elevated)",
                      border: "1px solid var(--border-subtle)",
                      color: "var(--text-muted)",
                      cursor: "pointer",
                    }}
                  >
                    <SkipForward size={12} />
                  </button>
                )}
              </div>
            </div>

            {/* Expanded detail */}
            {isExpanded && (
              <div
                className="px-6 py-4"
                style={{
                  background: "var(--bg-overlay)",
                  borderBottom: "1px solid var(--border-subtle)",
                }}
              >
                {pipeline.steps.map((step, idx) => {
                  const stepUser = users.find((u) => u.id === step.assigneeId);
                  const isMessageTarget =
                    messageTarget?.proofId === proof.id && messageTarget?.userId === step.assigneeId;

                  return (
                    <div
                      key={idx}
                      className="flex items-start gap-3 py-2"
                      style={{
                        borderBottom:
                          idx < pipeline.steps.length - 1 ? "1px solid var(--border-subtle)" : "none",
                      }}
                    >
                      <div
                        className="flex items-center justify-center w-6 h-6 rounded-full text-caption font-bold flex-shrink-0 mt-0.5"
                        style={{
                          background:
                            step.status === "completed"
                              ? "var(--success-subtle)"
                              : step.status === "active"
                                ? "var(--accent-subtle)"
                                : "var(--bg-elevated)",
                          color:
                            step.status === "completed"
                              ? "var(--success-text)"
                              : step.status === "active"
                                ? "var(--accent)"
                                : "var(--text-meta)",
                          border:
                            step.status === "active"
                              ? "2px solid var(--accent)"
                              : "1px solid var(--border-subtle)",
                        }}
                      >
                        {idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                            {stepUser?.name ?? "Unknown"}
                          </span>
                          <span
                            className="text-caption px-1.5 py-0.5 rounded"
                            style={{
                              background: "var(--bg-elevated)",
                              color: "var(--text-meta)",
                              fontFamily: "var(--font-mono)",
                            }}
                          >
                            {step.role}
                          </span>
                          <span
                            className="text-caption"
                            style={{
                              color:
                                step.status === "completed"
                                  ? "var(--success-text)"
                                  : step.status === "active"
                                    ? "var(--accent)"
                                    : "var(--text-meta)",
                              fontFamily: "var(--font-mono)",
                            }}
                          >
                            {step.status}
                            {step.decision ? " · " + step.decision : ""}
                          </span>
                          <button
                            onClick={() =>
                              setMessageTarget(
                                isMessageTarget ? null : { proofId: proof.id, userId: step.assigneeId }
                              )
                            }
                            className="ml-auto p-1 rounded"
                            style={{
                              background: "var(--bg-elevated)",
                              border: "1px solid var(--border-subtle)",
                              color: "var(--text-muted)",
                              cursor: "pointer",
                            }}
                          >
                            <MessageSquare size={12} />
                          </button>
                        </div>
                        {step.customMessage && (
                          <p className="text-xs mt-1" style={{ color: "var(--text-muted)", fontStyle: "italic" }}>
                            {step.customMessage}
                          </p>
                        )}
                        {/* Inline message composer */}
                        {isMessageTarget && (
                          <div className="flex items-center gap-2 mt-2">
                            <input
                              type="text"
                              value={messageText}
                              onChange={(e) => setMessageText(e.target.value)}
                              placeholder={"Message " + (stepUser?.name?.split(" ")[0] ?? "") + "..."}
                              className="flex-1 px-3 py-1.5 rounded-md text-sm outline-none"
                              style={{
                                background: "var(--bg-surface)",
                                border: "1px solid var(--border-default)",
                                color: "var(--text-primary)",
                              }}
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleSendMessage();
                              }}
                            />
                            <button
                              onClick={handleSendMessage}
                              disabled={!messageText.trim()}
                              className="p-1.5 rounded"
                              style={{
                                background: messageText.trim() ? "var(--accent)" : "var(--bg-elevated)",
                                color: messageText.trim() ? "var(--bg-surface)" : "var(--text-disabled)",
                                border: "none",
                                cursor: messageText.trim() ? "pointer" : "not-allowed",
                              }}
                            >
                              <Send size={12} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// -- Main Workspace Page -------------------------------------------------------

export default function ProjectWorkspacePage() {
  const params = useParams();
  const brandId = params.brandId as string;
  const projectId = params.projectId as string;

  // Store data
  const allProofs = useAppStore((s) => s.proofs);
  const reviewPipelines = useAppStore((s) => s.reviewPipelines);
  const users = useAppStore((s) => s.users);
  const currentRole = useAppStore((s) => s.currentRole);
  const skipPipelineStep = useAppStore((s) => s.skipPipelineStep);
  const sendCustomMessage = useAppStore((s) => s.sendCustomMessage);
  const deleteProof = useAppStore((s) => s.deleteProof);

  const proofs = useMemo(
    () => allProofs.filter((p) => p.projectId === projectId),
    [allProofs, projectId]
  );

  // Local state
  const [activeView, setActiveView] = useState<"files" | "review-status">("files");
  const [queueStatusFilter, setQueueStatusFilter] = useState<Proof["status"] | "all">("all");
  const reviewStatusVisible =
    currentRole === "pm" &&
    reviewPipelines.length >= 0 &&
    users.length >= 0 &&
    typeof skipPipelineStep === "function" &&
    typeof sendCustomMessage === "function";
  const resolvedView =
    reviewStatusVisible && activeView === "review-status" ? "review-status" : "files";

  // Derived data
  const queueProofs = useMemo(() => {
    const scopedProofs =
      queueStatusFilter === "all"
        ? proofs
        : proofs.filter((proof) => proof.status === queueStatusFilter);

    return [...scopedProofs].sort((a, b) => {
      if (a.status !== b.status) {
        return queueStatusOrder[a.status] - queueStatusOrder[b.status];
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [proofs, queueStatusFilter]);

  const queueStats = useMemo(
    () => ({
      total: proofs.length,
      inReview: proofs.filter((proof) => proof.status === "in-review").length,
      changesRequested: proofs.filter((proof) => proof.status === "changes-requested").length,
      approved: proofs.filter((proof) => proof.status === "approved").length,
      draft: proofs.filter((proof) => proof.status === "draft").length,
    }),
    [proofs]
  );

  const queueFilters: Array<{ id: Proof["status"] | "all"; label: string; count: number }> = [
    { id: "all", label: "All", count: queueStats.total },
    { id: "in-review", label: "In Review", count: queueStats.inReview },
    { id: "changes-requested", label: "Changes", count: queueStats.changesRequested },
    { id: "draft", label: "Draft", count: queueStats.draft },
    { id: "approved", label: "Approved", count: queueStats.approved },
  ];

  return (
    <div className="flex flex-col min-h-0" style={{ height: "calc(100vh - 300px)" }}>
      <div
        className="px-4 pt-3 pb-2 flex items-center"
        style={{
          borderBottom: "1px solid var(--border-subtle)",
          background: "var(--bg-surface)",
        }}
      >
        <div
          className="inline-flex items-center gap-1 p-1 rounded-md"
          style={{
            background: "var(--bg-overlay)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          <button
            onClick={() => setActiveView("files")}
            className="text-meta px-3 py-1 rounded-sm"
            style={{
              background: resolvedView === "files" ? "var(--accent-subtle)" : "transparent",
              color: resolvedView === "files" ? "var(--accent)" : "var(--text-muted)",
              border: "none",
              cursor: "pointer",
              fontFamily: "var(--font-mono)",
            }}
          >
            Files
          </button>
          {reviewStatusVisible && (
            <button
              onClick={() => setActiveView("review-status")}
              className="text-meta px-3 py-1 rounded-sm"
              style={{
                background: resolvedView === "review-status" ? "var(--accent-subtle)" : "transparent",
                color: resolvedView === "review-status" ? "var(--accent)" : "var(--text-muted)",
                border: "none",
                cursor: "pointer",
                fontFamily: "var(--font-mono)",
              }}
            >
              Review Status
            </button>
          )}
        </div>
      </div>

      {resolvedView === "files" ? (
        <>
          <div
            className="px-4 py-3 flex flex-wrap items-center gap-3 justify-between"
            style={{
              borderBottom: "1px solid var(--border-subtle)",
              background: "var(--bg-surface)",
            }}
          >
            <div className="flex items-center gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {queueFilters.map((filter) => {
                  const active = queueStatusFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      onClick={() => setQueueStatusFilter(filter.id)}
                      className="text-meta px-2.5 py-1 rounded-full"
                      style={{
                        border: active
                          ? "1px solid color-mix(in srgb, var(--accent) 34%, transparent)"
                          : "1px solid var(--border-subtle)",
                        background: active
                          ? "color-mix(in srgb, var(--accent) 14%, transparent)"
                          : "transparent",
                        color: active ? "var(--text-primary)" : "var(--text-muted)",
                        cursor: "pointer",
                        fontFamily: "var(--font-mono)",
                      }}
                    >
                      {filter.label} · {filter.count}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap justify-end">
              <CreateFolderModal projectId={projectId} />
              <ProofSetupDialog
                projectId={projectId}
                trigger={
                  <button
                    className='flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium'
                    style={{
                      background: 'var(--accent)',
                      color: 'var(--bg-surface)',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <Plus size={14} />
                    New Proof
                  </button>
                }
              />
            </div>
          </div>

          <div className="flex-1 min-h-0" style={{ background: "var(--bg-base)" }}>
            <div
              className="grid px-4 py-2 text-caption uppercase tracking-wider"
              style={{
                gridTemplateColumns: "minmax(260px,1fr) 120px 130px 110px",
                color: "var(--text-meta)",
                fontFamily: "var(--font-mono)",
                borderBottom: "1px solid var(--border-subtle)",
                background: "var(--bg-surface)",
              }}
            >
              <span>Proof</span>
              <span>Stage</span>
              <span>Decisions</span>
              <span className="text-right">Action</span>
            </div>
            <ScrollArea className="h-full">
              {queueProofs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 px-6">
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center mb-4"
                    style={{
                      background: "var(--accent-subtle)",
                      border: "1px solid var(--border-subtle)",
                    }}
                  >
                    <Inbox size={24} style={{ color: "var(--accent)" }} />
                  </div>
                  <h3 className="text-sm font-medium mb-1" style={{ color: "var(--text-primary)" }}>
                    No proofs in this view
                  </h3>
                  <p
                    className="text-xs max-w-xs text-center"
                    style={{ color: "var(--text-muted)", lineHeight: 1.6 }}
                  >
                    Change the queue filter or create a new proof to continue routing.
                  </p>
                </div>
              ) : (
                <div>
                  {queueProofs.map((proof) => {
                    const decidedCount = proof.assignees.filter(
                      (assignee) => assignee.decision !== "pending"
                    ).length;
                    const pendingCount = proof.assignees.length - decidedCount;
                    const currentVersion =
                      proof.versions.find((version) => version.id === proof.currentVersionId) ||
                      proof.versions[proof.versions.length - 1];

                    return (
                      <div
                        key={proof.id}
                        className="grid items-center px-4 py-3"
                        style={{
                          gridTemplateColumns: "minmax(260px,1fr) 120px 130px 110px",
                          borderBottom: "1px solid var(--border-subtle)",
                        }}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-3 min-w-0">
                            <FileTypeIcon type={currentVersion?.fileType || "pdf"} />
                            <div className="min-w-0">
                              <div
                                className="text-sm font-medium truncate"
                                style={{ color: "var(--text-primary)" }}
                                title={formatRelativeDate(proof.updatedAt)}
                              >
                                {proof.name}
                              </div>
                              <div
                                className="text-caption truncate"
                                style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)" }}
                              >
                                {currentVersion?.fileName}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div>
                          <StatusBadge status={proof.status} />
                        </div>

                        <div>
                          <div className="text-xs" style={{ color: "var(--text-secondary)" }}>
                            {decidedCount}/{proof.assignees.length} decided
                          </div>
                          <div
                            className="text-caption"
                            style={{
                              color: pendingCount > 0 ? "var(--warning-text)" : "var(--success-text)",
                              fontFamily: "var(--font-mono)",
                            }}
                          >
                            {pendingCount > 0 ? `${pendingCount} pending` : "Complete"}
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm(`Delete "${proof.name}"? This cannot be undone.`)) {
                                deleteProof(proof.id);
                              }
                            }}
                            className="inline-flex items-center justify-center w-7 h-7 rounded"
                            style={{
                              color: "var(--text-muted)",
                              background: "transparent",
                              border: "1px solid var(--border-subtle)",
                              cursor: "pointer",
                            }}
                            title="Delete proof"
                          >
                            <Trash2 size={12} />
                          </button>
                          <Link
                            href={`/brands/${brandId}/projects/${projectId}/proofs/${proof.id}`}
                            className="inline-flex items-center gap-1.5 text-meta px-2.5 py-1.5 rounded no-underline"
                            style={{
                              color: "var(--accent)",
                              background: "var(--accent-subtle)",
                              border: "1px solid color-mix(in srgb, var(--accent) 30%, transparent)",
                              fontFamily: "var(--font-mono)",
                            }}
                          >
                            <ExternalLink size={11} />
                            Open
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </div>
        </>
      ) : (
        <div className="flex-1 min-h-0" style={{ background: "var(--bg-base)" }}>
          <ScrollArea className="h-full">
            <ReviewStatusTab projectId={projectId} brandId={brandId} />
          </ScrollArea>
        </div>
      )}
    </div>
  );
}
