"use client";

import { useState, useRef, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import { EmailMockPreviewCompact } from '@/components/email-mock-preview';
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pencil,
  Copy,
  MoreVertical,
  UserCog,
  MessageSquare,
  Upload,
  Download,
  FileText,
  Film,
  Image as ImageIcon,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Send,
  Eye,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import type { Comment, DecisionState, ReviewDecision, User } from "@/lib/types";

// ── Helpers ──────────────────────────────────────────────────

function timeAgo(dateStr: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(dateStr).getTime()) / 1000
  );
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function fileIcon(type: string) {
  switch (type) {
    case "video":
      return <Film size={14} />;
    case "jpg":
    case "png":
      return <ImageIcon size={14} />;
    default:
      return <FileText size={14} />;
  }
}

const statusConfig: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  draft: {
    label: "Draft",
    color: "var(--text-muted)",
    bg: "var(--bg-overlay)",
  },
  "in-review": {
    label: "In Review",
    color: "var(--warning-text)",
    bg: "var(--warning-subtle)",
  },
  approved: {
    label: "Approved",
    color: "var(--success-text)",
    bg: "var(--success-subtle)",
  },
  "changes-requested": {
    label: "Changes Requested",
    color: "var(--error-text)",
    bg: "var(--error-subtle)",
  },
};

const decisionIcons: Record<DecisionState, React.ReactNode> = {
  pending: <Clock size={14} style={{ color: "var(--text-muted)" }} />,
  approved: <CheckCircle2 size={14} style={{ color: "var(--success)" }} />,
  "approved-with-changes": (
    <CheckCircle2 size={14} style={{ color: "var(--warning)" }} />
  ),
  "changes-requested": (
    <XCircle size={14} style={{ color: "var(--error)" }} />
  ),
};

// ── Collapsible Replies ──────────────────────────────────────

function CollapsibleReplies({
  replies,
  getUserById,
}: {
  replies: Comment[];
  getUserById: (id: string) => User | undefined;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
        className="text-caption font-medium px-4 py-1.5"
        style={{
          color: "var(--text-muted)",
          background: "none",
          border: "none",
          cursor: "pointer",
        }}
      >
        {expanded ? "Hide" : "Show"} {replies.length} {replies.length === 1 ? "reply" : "replies"}
      </button>
      {expanded && (
        <div
          className="ml-8"
          style={{ borderLeft: "2px solid var(--border-subtle)" }}
        >
          {replies.map((reply) => {
            const replyAuthor = getUserById(reply.userId);
            return (
              <div
                key={reply.id}
                id={`comment-${reply.id}`}
                className="px-4 py-2.5"
                style={{ borderBottom: "1px solid var(--border-subtle)" }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div
                    className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-medium"
                    style={{ background: "var(--bg-overlay)", color: "var(--text-muted)" }}
                  >
                    {replyAuthor?.initials ?? "?"}
                  </div>
                  <span className="text-xs font-medium" style={{ color: "var(--text-primary)" }}>
                    {replyAuthor?.name ?? "Unknown"}
                  </span>
                  <span className="text-caption" style={{ color: "var(--text-meta)" }}>
                    {timeAgo(reply.createdAt)}
                  </span>
                </div>
                <p className="text-xs leading-relaxed ml-6" style={{ color: "var(--text-secondary)" }}>
                  {reply.content}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────

export default function ProofOverviewPage() {
  const params = useParams();
  const router = useRouter();
  const proofId = params.proofId as string;
  const brandId = params.brandId as string;
  const projectId = params.projectId as string;

  const proof = useAppStore((s) => s.proofs.find((p) => p.id === proofId));
  const users = useAppStore((s) => s.users);
  const allComments = useAppStore((s) => s.comments);
  const comments = useMemo(
    () => allComments.filter((c) => c.proofId === proofId),
    [allComments, proofId]
  );
  const currentUserId = useAppStore((s) => s.currentUserId);
  const addComment = useAppStore((s) => s.addComment);
  const updateDecision = useAppStore((s) => s.updateDecision);
  const updatePipelineDecision = useAppStore((s) => s.updatePipelineDecision);
  const sendCustomMessage = useAppStore((s) => s.sendCustomMessage);
  const changeProofPm = useAppStore((s) => s.changeProofPm);
  const reviewPipelines = useAppStore((s) => s.reviewPipelines);
  const renameProof = useAppStore((s) => s.renameProof);
  const addVersion = useAppStore((s) => s.addVersion);
  const deleteProof = useAppStore((s) => s.deleteProof);
  const duplicateProof = useAppStore((s) => s.duplicateProof);
  const sendForReview = useAppStore((s) => s.sendForReview);
  const currentRole = useAppStore((s) => s.currentRole);

  // Local state
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(
    null
  );
  const [newComment, setNewComment] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [versionHistoryOpen, setVersionHistoryOpen] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const commentsPanelRef = useRef<HTMLDivElement>(null);
  const [sentConfirmation, setSentConfirmation] = useState(false);
  const [messageTarget, setMessageTarget] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const [sentMessages, setSentMessages] = useState<{userId: string; message: string}[]>([]);
  const [showPmDropdown, setShowPmDropdown] = useState(false);

  const getUserById = (id: string) => users.find((u) => u.id === id);

  if (!proof) {
    return (
      <div
        style={{
          background: "var(--bg-base)",
          minHeight: "100%",
        }}
        className="flex items-center justify-center"
      >
        <div className="text-center">
          <AlertCircle
            size={48}
            style={{ color: "var(--text-disabled)", margin: "0 auto 16px" }}
          />
          <h2
            className="text-lg font-medium mb-2"
            style={{ color: "var(--text-primary)" }}
          >
            Proof not found
          </h2>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            This proof may have been deleted or moved.
          </p>
        </div>
      </div>
    );
  }

  const activeVersionId = selectedVersionId || proof.currentVersionId;
  const activeVersion = proof.versions.find((v) => v.id === activeVersionId);
  const versionComments = comments.filter(
    (c) => c.versionId === activeVersionId
  );
  const status = statusConfig[proof.status];
  const pipeline = reviewPipelines.find((p) => p.proofId === proofId);
  const pmUsers = users.filter((u) => u.role === "pm");

  // Decision progress
  const totalAssignees = proof.assignees.length;
  const decidedCount = proof.assignees.filter(
    (a) => a.decision !== "pending"
  ).length;
  const progressPercent =
    totalAssignees > 0 ? (decidedCount / totalAssignees) * 100 : 0;

  // Group replies by parentId
  const repliesByParent = versionComments.reduce(
    (acc, c) => {
      if (c.parentId) {
        if (!acc[c.parentId]) acc[c.parentId] = [];
        acc[c.parentId].push(c);
      }
      return acc;
    },
    {} as Record<string, Comment[]>
  );

  // Handlers
  const handleRename = () => {
    const newName = prompt("Enter new name:", proof.name);
    if (newName && newName.trim() && newName !== proof.name) {
      renameProof(proofId, newName.trim());
    }
  };

  const handleDuplicate = () => {
    duplicateProof(proofId, false);
  };

  const handleAddComment = () => {
    if (!newComment.trim() || !activeVersion) return;
    addComment({
      proofId,
      versionId: activeVersion.id,
      parentId: null,
      userId: currentUserId,
      content: newComment.trim(),
      mentions: [],
      isCompleted: false,
    });
    setNewComment("");
  };

  const handleReply = (parentId: string) => {
    if (!replyContent.trim() || !activeVersion) return;
    addComment({
      proofId,
      versionId: activeVersion.id,
      parentId,
      userId: currentUserId,
      content: replyContent.trim(),
      mentions: [],
      isCompleted: false,
    });
    setReplyContent("");
    setReplyTo(null);
  };

  const handleDecision = (decision: DecisionState) => {
    if (pipeline) {
      const reviewDecision: ReviewDecision =
        decision === "approved"
          ? "approved"
          : decision === "changes-requested"
            ? "changes-required"
            : "approved-with-changes";
      updatePipelineDecision(pipeline.id, currentUserId, reviewDecision);
    } else {
      updateDecision(proofId, currentUserId, decision);
    }
  };

  const handleUploadVersion = () => {
    if (!activeVersion) return;
    const nextVersion = proof.versions.length + 1;
    addVersion(proofId, {
      proofId,
      versionNumber: nextVersion,
      fileType: activeVersion.fileType,
      fileName: `${proof.name.replace(/\s+/g, "_")}_v${nextVersion}.${activeVersion.fileType}`,
      fileSize: `${(1 + nextVersion * 0.8).toFixed(1)} MB`,
      uploadedBy: currentUserId,
      uploadedAt: new Date().toISOString(),
    });
    setShowUploadForm(false);
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this proof?")) {
      deleteProof(proofId);
      router.push(`/brands/${brandId}/projects/${projectId}`);
    }
  };

  const handleSendForReview = () => {
    sendForReview(proofId);
    setSentConfirmation(true);
    setTimeout(() => setSentConfirmation(false), 2000);
  };

  const pendingAssigneeCount = proof.assignees.filter((a) => a.decision === 'pending').length;

  return (
    <div
      style={{
        background: "var(--bg-base)",
        minHeight: "100%",
      }}
    >
        {/* Top bar with back link and actions */}
        <div
          className="px-6 py-3 flex items-center justify-between"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}
        >
          <Link
            href={`/brands/${brandId}/projects/${projectId}`}
            className="flex items-center gap-2 text-sm no-underline"
            style={{ color: "var(--text-muted)" }}
          >
            <ArrowLeft size={16} />
            Back to Project
          </Link>
          <div className="flex items-center gap-2">
            {currentRole === 'pm' && pendingAssigneeCount > 0 && (
              <button
                onClick={handleSendForReview}
                disabled={sentConfirmation}
                className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md"
                style={{
                  background: sentConfirmation ? 'var(--success-subtle)' : 'var(--accent-subtle)',
                  color: sentConfirmation ? 'var(--success)' : 'var(--accent)',
                  border: sentConfirmation ? '1px solid var(--success)' : '1px solid var(--accent)',
                  cursor: sentConfirmation ? 'default' : 'pointer',
                }}
              >
                <Send size={14} />
                {sentConfirmation ? 'Sent!' : `Send for Review (${pendingAssigneeCount})`}
              </button>
            )}
            <Link
              href={`/brands/${brandId}/projects/${projectId}/proofs/${proofId}/review`}
              className="flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-md no-underline"
              style={{
                background: "var(--accent)",
                color: "var(--bg-surface)",
              }}
            >
              <Eye size={14} />
              Open Review Mode
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex items-center justify-center w-8 h-8 rounded-md"
                  style={{
                    background: "transparent",
                    border: "1px solid var(--border-subtle)",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                  }}
                >
                  <MoreVertical size={14} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                style={{
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <DropdownMenuItem onClick={handleRename} style={{ color: "var(--text-secondary)", cursor: "pointer" }}>
                  <Pencil size={12} className="mr-2" />
                  Rename
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDuplicate} style={{ color: "var(--text-secondary)", cursor: "pointer" }}>
                  <Copy size={12} className="mr-2" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDelete} style={{ color: "var(--error)", cursor: "pointer" }}>
                  <Trash2 size={12} className="mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Two-column layout */}
        <div className="flex" style={{ height: "calc(100vh - 56px - 49px)" }}>
          {/* ═══════ Main Area (left ~65%) ═══════ */}
          <div
            className="flex-1 overflow-auto"
            style={{ borderRight: "1px solid var(--border-subtle)" }}
          >
            <div className="p-6">
              {/* Proof name */}
              <h1
                className="text-xl font-semibold mb-6"
                style={{
                  color: "var(--text-primary)",
                  fontFamily: "var(--font-display)",
                  letterSpacing: "-0.3px",
                }}
              >
                {proof.name}
              </h1>

              {/* Version selector */}
              <div className="flex items-center gap-3 mb-4">
                <Select
                  value={activeVersionId}
                  onValueChange={(v) => setSelectedVersionId(v)}
                >
                  <SelectTrigger
                    className="h-8 text-xs"
                    style={{
                      background: "var(--bg-elevated)",
                      borderColor: "var(--border-subtle)",
                      color: "var(--text-primary)",
                    }}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent
                    style={{
                      background: "var(--bg-elevated)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    {proof.versions.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        <span
                          className="flex items-center gap-2"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {fileIcon(v.fileType)}
                          <span>
                            Version {v.versionNumber} &mdash; {v.fileName}
                          </span>
                          {v.id === proof.currentVersionId && (
                            <span
                              className="text-caption px-1.5 py-0.5 rounded-full"
                              style={{
                                background: "var(--accent-subtle)",
                                color: "var(--accent)",
                              }}
                            >
                              Latest
                            </span>
                          )}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <button
                  onClick={() => setVersionHistoryOpen(true)}
                  className="text-meta font-medium"
                  style={{
                    color: "var(--text-muted)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    textDecoration: "underline",
                    textUnderlineOffset: "2px",
                  }}
                >
                  View all versions
                </button>
              </div>

              {/* Document preview area */}
              <div
                className="relative rounded-lg overflow-hidden mb-6"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-subtle)",
                  aspectRatio: "8.5 / 11",
                  maxHeight: "600px",
                }}
              >
                {/* Simulated PDF page */}
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center"
                  style={{ background: "var(--bg-inset)" }}
                >
                  {/* Document inner page */}
                  <div
                    className="relative w-[85%] h-[92%] rounded shadow-lg"
                    style={{
                      background: "var(--bg-surface)",
                      border: "1px solid var(--border-default)",
                    }}
                  >
                    {/* Simulated content lines */}
                    <div className="p-8">
                      {/* Header block */}
                      <div
                        className="h-6 w-2/3 rounded mb-4"
                        style={{ background: "var(--border-default)" }}
                      />
                      <div
                        className="h-3 w-full rounded mb-2"
                        style={{ background: "var(--border-subtle)" }}
                      />
                      <div
                        className="h-3 w-[90%] rounded mb-2"
                        style={{ background: "var(--border-subtle)" }}
                      />
                      <div
                        className="h-3 w-[95%] rounded mb-2"
                        style={{ background: "var(--border-subtle)" }}
                      />
                      <div
                        className="h-3 w-[80%] rounded mb-6"
                        style={{ background: "var(--border-subtle)" }}
                      />

                      {/* Image placeholder */}
                      <div
                        className="w-full h-24 rounded mb-6 flex items-center justify-center"
                        style={{
                          background: "var(--bg-elevated)",
                          border: "1px dashed var(--border-default)",
                        }}
                      >
                        <ImageIcon
                          size={24}
                          style={{ color: "var(--text-disabled)" }}
                        />
                      </div>

                      {/* More text lines */}
                      <div
                        className="h-3 w-full rounded mb-2"
                        style={{ background: "var(--border-subtle)" }}
                      />
                      <div
                        className="h-3 w-[88%] rounded mb-2"
                        style={{ background: "var(--border-subtle)" }}
                      />
                      <div
                        className="h-3 w-[92%] rounded mb-2"
                        style={{ background: "var(--border-subtle)" }}
                      />
                      <div
                        className="h-3 w-[75%] rounded mb-6"
                        style={{ background: "var(--border-subtle)" }}
                      />

                      {/* Table/chart placeholder */}
                      <div
                        className="w-full h-20 rounded flex items-center justify-center"
                        style={{
                          background: "var(--bg-elevated)",
                          border: "1px dashed var(--border-default)",
                        }}
                      >
                        <span
                          className="text-xs"
                          style={{
                            color: "var(--text-meta)",
                            fontFamily: "var(--font-mono)",
                          }}
                        >
                          {activeVersion?.fileType === "video"
                            ? "Video Player"
                            : "Document Content"}
                        </span>
                      </div>
                    </div>

                    {/* Page number */}
                    <div
                      className="absolute bottom-3 left-1/2 -translate-x-1/2 text-caption px-2 py-0.5 rounded"
                      style={{
                        background: "var(--bg-elevated)",
                        color: "var(--text-muted)",
                        fontFamily: "var(--font-mono)",
                      }}
                    >
                      Page 1
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* ═══════ Sidebar (right ~35%) ═══════ */}
          <div
            className="flex flex-col overflow-hidden"
            style={{ width: "380px", minWidth: "340px" }}
          >
            <ScrollArea className="flex-1">
              <div className="p-5">
                {/* ── Decision Hub (merged Status + Assignees) ── */}
                <div
                  className="rounded-lg p-4 mb-4"
                  style={{
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className="text-xs font-medium uppercase tracking-wider"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Decision Hub
                    </span>
                    {currentRole === "pm" && pmUsers.length > 0 && (
                      <div className="relative">
                        <button
                          onClick={() => setShowPmDropdown((v) => !v)}
                          className="flex items-center gap-1 text-caption px-2 py-1 rounded"
                          style={{
                            background: "var(--bg-elevated)",
                            border: "1px solid var(--border-subtle)",
                            color: "var(--text-muted)",
                            cursor: "pointer",
                          }}
                        >
                          <UserCog size={10} />
                          Reassign PM
                        </button>
                        {showPmDropdown && (
                          <div
                            className="absolute right-0 mt-1 min-w-[170px] rounded-md p-1 z-10"
                            style={{
                              background: "var(--bg-surface)",
                              border: "1px solid var(--border-subtle)",
                              boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
                            }}
                          >
                            {pmUsers.map((pm) => (
                              <button
                                key={pm.id}
                                onClick={() => {
                                  changeProofPm(proofId, pm.id);
                                  setShowPmDropdown(false);
                                }}
                                className="w-full text-left text-xs px-2 py-1.5 rounded"
                                style={{
                                  background:
                                    proof.createdBy === pm.id
                                      ? "var(--accent-subtle)"
                                      : "transparent",
                                  color:
                                    proof.createdBy === pm.id
                                      ? "var(--accent)"
                                      : "var(--text-secondary)",
                                  border: "none",
                                  cursor: "pointer",
                                }}
                              >
                                {pm.name}
                                {proof.createdBy === pm.id ? " (Current)" : ""}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Status badge + progress bar on same line */}
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className="text-xs font-medium px-2.5 py-1 rounded-full"
                      style={{ background: status.bg, color: status.color }}
                    >
                      {status.label}
                    </span>
                    <div className="flex-1">
                      <div
                        className="h-1.5 rounded-full overflow-hidden"
                        style={{ background: "var(--bg-overlay)" }}
                      >
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${progressPercent}%`,
                            background: progressPercent === 100 ? "var(--success)" : "var(--accent)",
                          }}
                        />
                      </div>
                    </div>
                    <span
                      className="text-xs flex-shrink-0"
                      style={{ color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}
                    >
                      {decidedCount}/{totalAssignees}
                    </span>
                  </div>

                  {/* Assignee list with compact role labels */}
                  <div className="flex flex-col gap-2.5">
                    {proof.assignees.map((assignment) => {
                      const user = getUserById(assignment.userId);
                      if (!user) return null;
                      const isCurrentUser = assignment.userId === currentUserId;
                      return (
                        <div key={assignment.userId}>
                          <div className="flex items-center gap-3">
                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0"
                              style={{
                                background: "var(--accent-muted)",
                                color: "var(--accent)",
                                fontFamily: "var(--font-mono)",
                              }}
                            >
                              {user.initials}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span
                                  className="text-sm font-medium truncate"
                                  style={{ color: "var(--text-primary)" }}
                                >
                                  {user.name}
                                </span>
                                <span
                                  className="text-caption px-1.5 py-0.5 rounded-full flex-shrink-0"
                                  style={{
                                    background: assignment.role === "approver" ? "var(--cyan-subtle)" : "var(--bg-overlay)",
                                    color: assignment.role === "approver" ? "var(--cyan-vivid)" : "var(--text-muted)",
                                  }}
                                >
                                  {assignment.role}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                {decisionIcons[assignment.decision]}
                                <span
                                  className="text-xs"
                                  style={{
                                    color: assignment.decision === "approved"
                                      ? "var(--success)"
                                      : assignment.decision === "approved-with-changes"
                                        ? "var(--warning)"
                                        : assignment.decision === "changes-requested"
                                          ? "var(--error)"
                                          : "var(--text-muted)",
                                  }}
                                >
                                  {assignment.decision === "pending"
                                    ? "Pending"
                                    : assignment.decision === "approved"
                                      ? "Approved"
                                      : assignment.decision === "approved-with-changes"
                                        ? "Approved w/ Changes"
                                        : "Changes Requested"}
                                </span>
                                {pipeline && (() => {
                                  const step = pipeline.steps.find(
                                    (s) => s.assigneeId === assignment.userId
                                  );
                                  if (!step) return null;
                                  return (
                                    <span
                                      className="text-caption px-1.5 py-0.5 rounded ml-2"
                                      style={{
                                        background:
                                          step.status === "active"
                                            ? "var(--accent-subtle)"
                                            : step.status === "completed"
                                              ? "var(--success-subtle)"
                                              : "var(--bg-overlay)",
                                        color:
                                          step.status === "active"
                                            ? "var(--accent)"
                                            : step.status === "completed"
                                              ? "var(--success-text)"
                                              : "var(--text-meta)",
                                        fontFamily: "var(--font-mono)",
                                      }}
                                    >
                                      {step.status === "active"
                                        ? "Their Turn"
                                        : step.status}
                                    </span>
                                  );
                                })()}
                              </div>
                            </div>
                          </div>
                          {/* Decision buttons for current user */}
                          {isCurrentUser && (
                            <div className="flex gap-2 mt-2 ml-11">
                              <button
                                onClick={() => handleDecision("approved")}
                                className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md"
                                style={{
                                  background: assignment.decision === "approved" ? "var(--success)" : "var(--success-subtle)",
                                  color: assignment.decision === "approved" ? "#fff" : "var(--success)",
                                  border: "none",
                                  cursor: "pointer",
                                }}
                              >
                                <CheckCircle2 size={12} />
                                Approve
                              </button>
                              <button
                                onClick={() => handleDecision("approved-with-changes")}
                                className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md"
                                style={{
                                  background:
                                    assignment.decision === "approved-with-changes"
                                      ? "var(--warning)"
                                      : "var(--warning-subtle)",
                                  color:
                                    assignment.decision === "approved-with-changes"
                                      ? "#fff"
                                      : "var(--warning)",
                                  border: "none",
                                  cursor: "pointer",
                                }}
                              >
                                <CheckCircle2 size={12} />
                                Approved w/ Changes
                              </button>
                              <button
                                onClick={() => handleDecision("changes-requested")}
                                className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md"
                                style={{
                                  background: assignment.decision === "changes-requested" ? "var(--error)" : "var(--error-subtle)",
                                  color: assignment.decision === "changes-requested" ? "#fff" : "var(--error)",
                                  border: "none",
                                  cursor: "pointer",
                                }}
                              >
                                <XCircle size={12} />
                                Request Changes
                              </button>
                            </div>
                          )}
                          <div className="ml-11 mt-1">
                            {messageTarget === assignment.userId ? (
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={messageText}
                                  onChange={(e) => setMessageText(e.target.value)}
                                  placeholder={`Message ${getUserById(assignment.userId)?.name?.split(" ")[0] ?? ""}...`}
                                  className="flex-1 px-3 py-1.5 rounded-md text-xs outline-none"
                                  style={{
                                    background: "var(--bg-surface)",
                                    border: "1px solid var(--border-default)",
                                    color: "var(--text-primary)",
                                  }}
                                  autoFocus
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" && messageText.trim()) {
                                      sendCustomMessage(
                                        proofId,
                                        assignment.userId,
                                        messageText.trim()
                                      );
                                      setSentMessages(prev => [...prev, { userId: assignment.userId, message: messageText.trim() }]);
                                      setMessageTarget(null);
                                      setMessageText("");
                                    }
                                  }}
                                />
                                <button
                                  onClick={() => {
                                    if (messageText.trim()) {
                                      sendCustomMessage(
                                        proofId,
                                        assignment.userId,
                                        messageText.trim()
                                      );
                                      setSentMessages(prev => [...prev, { userId: assignment.userId, message: messageText.trim() }]);
                                      setMessageTarget(null);
                                      setMessageText("");
                                    }
                                  }}
                                  className="p-1.5 rounded"
                                  style={{
                                    background: messageText.trim()
                                      ? "var(--accent)"
                                      : "var(--bg-elevated)",
                                    color: messageText.trim()
                                      ? "#fff"
                                      : "var(--text-disabled)",
                                    border: "none",
                                    cursor: messageText.trim()
                                      ? "pointer"
                                      : "not-allowed",
                                  }}
                                >
                                  <Send size={12} />
                                </button>
                                <button
                                  onClick={() => {
                                    setMessageTarget(null);
                                    setMessageText("");
                                  }}
                                  className="p-1.5 rounded"
                                  style={{
                                    background: "var(--bg-elevated)",
                                    border: "1px solid var(--border-subtle)",
                                    color: "var(--text-muted)",
                                    cursor: "pointer",
                                  }}
                                >
                                  <XCircle size={12} />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setMessageTarget(assignment.userId)}
                                className="flex items-center gap-1 text-caption px-2 py-1 rounded"
                                style={{
                                  background: "var(--bg-elevated)",
                                  border: "1px solid var(--border-subtle)",
                                  color: "var(--text-muted)",
                                  cursor: "pointer",
                                }}
                              >
                                <MessageSquare size={10} />
                                Send Message
                              </button>
                            )}
                            {sentMessages
                              .filter((m) => m.userId === assignment.userId)
                              .map((m, i) => (
                                <div key={i} className='mt-2'>
                                  <EmailMockPreviewCompact
                                    toName={getUserById(assignment.userId)?.name ?? 'Reviewer'}
                                    proofName={proof.name}
                                    message={m.message}
                                  />
                                </div>
                              ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* ── Comments Panel ── */}
                <div
                  className="rounded-lg mb-4"
                  style={{
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  {/* Comments header */}
                  <div
                    className="flex items-center px-4 py-3"
                    style={{
                      borderBottom: "1px solid var(--border-subtle)",
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <MessageSquare
                        size={14}
                        style={{ color: "var(--text-muted)" }}
                      />
                      <span
                        className="text-xs font-medium uppercase tracking-wider"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Comments
                      </span>
                      <span
                        className="text-caption px-1.5 py-0.5 rounded-full"
                        style={{
                          background: "var(--bg-overlay)",
                          color: "var(--text-secondary)",
                          fontFamily: "var(--font-mono)",
                        }}
                      >
                        {versionComments.filter((c) => !c.parentId).length}
                      </span>
                    </div>
                  </div>

                  {/* Comment list */}
                  <div
                    ref={commentsPanelRef}
                    className="max-h-[400px] overflow-y-auto"
                  >
                    {versionComments.filter((c) => c.parentId === null).length === 0 ? (
                      <div className="py-8 text-center">
                        <MessageSquare
                          size={20}
                          style={{
                            color: "var(--text-disabled)",
                            margin: "0 auto 8px",
                          }}
                        />
                        <p
                          className="text-xs"
                          style={{ color: "var(--text-muted)" }}
                        >
                          No comments yet
                        </p>
                      </div>
                    ) : (
                      <div>
                        {versionComments.filter((c) => c.parentId === null).map((comment) => {
                          const author = getUserById(comment.userId);
                          const replies =
                            repliesByParent[comment.id] ?? [];
                          return (
                            <div
                              key={comment.id}
                              id={`comment-${comment.id}`}
                              style={{
                                borderBottom:
                                  "1px solid var(--border-subtle)",
                                transition:
                                  "outline 0.3s var(--ease-default)",
                              }}
                            >
                              {/* Main comment */}
                              <div className="px-4 py-3">
                                <div className="flex-1 min-w-0">
                                  {/* Author + time */}
                                  <div className="flex items-center gap-2 mb-1">
                                    <div
                                      className="w-5 h-5 rounded-full flex items-center justify-center text-caption font-medium flex-shrink-0"
                                      style={{
                                        background:
                                          "var(--accent-muted)",
                                        color: "var(--accent)",
                                      }}
                                    >
                                      {author?.initials ?? "?"}
                                    </div>
                                    <span
                                      className="text-xs font-medium"
                                      style={{
                                        color:
                                          "var(--text-primary)",
                                      }}
                                    >
                                      {author?.name ?? "Unknown"}
                                    </span>
                                    <span
                                      className="text-caption"
                                      style={{
                                        color:
                                          "var(--text-meta)",
                                      }}
                                    >
                                      {timeAgo(comment.createdAt)}
                                    </span>
                                  </div>

                                  {/* Content */}
                                  <p
                                    className="text-sm leading-relaxed"
                                    style={{
                                      color: "var(--text-secondary)",
                                      textDecoration: "none",
                                    }}
                                  >
                                    {comment.content}
                                  </p>

                                  {/* Reply button */}
                                  <button
                                    onClick={() =>
                                      setReplyTo(
                                        replyTo === comment.id
                                          ? null
                                          : comment.id
                                      )
                                    }
                                    className="text-caption font-medium mt-1.5"
                                    style={{
                                      color: "var(--text-muted)",
                                      background: "none",
                                      border: "none",
                                      cursor: "pointer",
                                    }}
                                  >
                                    Reply
                                  </button>
                                </div>
                              </div>

                              {/* Collapsible threaded replies */}
                              {replies.length > 0 && (
                                <CollapsibleReplies replies={replies} getUserById={getUserById} />
                              )}

                              {/* Reply form */}
                              {replyTo === comment.id && (
                                <div
                                  className="ml-8 px-4 py-3"
                                  style={{
                                    background: "var(--bg-surface)",
                                  }}
                                >
                                  <div className="flex gap-2">
                                    <input
                                      value={replyContent}
                                      onChange={(e) =>
                                        setReplyContent(e.target.value)
                                      }
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter" && !e.shiftKey) {
                                          e.preventDefault();
                                          handleReply(comment.id);
                                        }
                                      }}
                                      placeholder="Write a reply..."
                                      autoFocus
                                      className="flex-1 text-xs px-2.5 py-1.5 rounded-md outline-none"
                                      style={{
                                        background:
                                          "var(--bg-elevated)",
                                        border:
                                          "1px solid var(--border-default)",
                                        color:
                                          "var(--text-primary)",
                                      }}
                                    />
                                    <button
                                      onClick={() =>
                                        handleReply(comment.id)
                                      }
                                      disabled={!replyContent.trim()}
                                      className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0"
                                      style={{
                                        background: replyContent.trim()
                                          ? "var(--accent)"
                                          : "var(--bg-overlay)",
                                        color: replyContent.trim()
                                          ? "var(--bg-surface)"
                                          : "var(--text-disabled)",
                                        border: "none",
                                        cursor: replyContent.trim()
                                          ? "pointer"
                                          : "default",
                                      }}
                                    >
                                      <Send size={12} />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Add comment form */}
                  <div
                    className="px-4 py-3"
                    style={{
                      borderTop: "1px solid var(--border-subtle)",
                    }}
                  >
                    <div className="flex gap-2">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-caption font-medium flex-shrink-0 mt-0.5"
                        style={{
                          background: "var(--accent-muted)",
                          color: "var(--accent)",
                        }}
                      >
                        {getUserById(currentUserId)?.initials ?? "?"}
                      </div>
                      <div className="flex-1">
                        <textarea
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                              e.preventDefault();
                              handleAddComment();
                            }
                          }}
                          placeholder="Add a comment..."
                          rows={2}
                          className="w-full text-sm px-3 py-2 rounded-md outline-none resize-none"
                          style={{
                            background: "var(--bg-surface)",
                            border:
                              "1px solid var(--border-default)",
                            color: "var(--text-primary)",
                          }}
                        />
                        <div className="flex items-center justify-between mt-2">
                          <span
                            className="text-caption"
                            style={{ color: "var(--text-meta)" }}
                          >
                            Cmd+Enter to send
                          </span>
                          <button
                            onClick={handleAddComment}
                            disabled={!newComment.trim()}
                            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md"
                            style={{
                              background: newComment.trim()
                                ? "var(--accent)"
                                : "var(--bg-overlay)",
                              color: newComment.trim()
                                ? "var(--bg-surface)"
                                : "var(--text-disabled)",
                              border: "none",
                              cursor: newComment.trim()
                                ? "pointer"
                                : "default",
                            }}
                          >
                            <Send size={12} />
                            Comment
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </ScrollArea>
          </div>
        </div>

      <Dialog open={versionHistoryOpen} onOpenChange={setVersionHistoryOpen}>
        <DialogContent
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border-subtle)",
            color: "var(--text-primary)",
            maxWidth: "540px",
            maxHeight: "80vh",
            overflow: "auto",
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
              Version History
            </DialogTitle>
          </DialogHeader>
          <div className="mt-2 flex flex-col gap-0">
            {[...proof.versions].reverse().map((v) => {
              const uploader = getUserById(v.uploadedBy);
              return (
                <div
                  key={v.id}
                  className="flex items-center gap-3 px-1 py-3"
                  style={{
                    borderBottom: "1px solid var(--border-subtle)",
                    background: v.id === activeVersionId ? "var(--accent-subtle)" : "transparent",
                  }}
                >
                  <div
                    className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0"
                    style={{
                      background: "var(--bg-surface)",
                      border: "1px solid var(--border-subtle)",
                      color: "var(--text-muted)",
                    }}
                  >
                    {fileIcon(v.fileType)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                        Version {v.versionNumber}
                      </span>
                      {v.id === proof.currentVersionId && (
                        <span
                          className="text-caption px-1.5 py-0.5 rounded-full"
                          style={{ background: "var(--accent-subtle)", color: "var(--accent)" }}
                        >
                          Latest
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span
                        className="text-caption truncate"
                        style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}
                      >
                        {v.fileName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-caption" style={{ color: "var(--text-meta)" }}>
                        {v.fileSize} · {uploader?.name ?? "Unknown"} · {timeAgo(v.uploadedAt)}
                      </span>
                    </div>
                  </div>
                  <button
                    title="Download"
                    className="p-1 rounded"
                    style={{
                      background: "var(--bg-elevated)",
                      border: "1px solid var(--border-subtle)",
                      color: "var(--text-muted)",
                      cursor: "pointer",
                    }}
                  >
                    <Download size={12} />
                  </button>
                </div>
              );
            })}

            {/* Upload new version */}
            <div className="py-3">
              {showUploadForm ? (
                <div>
                  <div
                    className="rounded-md p-4 mb-3 flex flex-col items-center gap-2"
                    style={{ border: "2px dashed var(--border-default)", background: "var(--bg-surface)" }}
                  >
                    <Upload size={20} style={{ color: "var(--text-muted)" }} />
                    <p className="text-xs text-center" style={{ color: "var(--text-muted)" }}>
                      Drag and drop or click to upload
                    </p>
                    <p className="text-caption" style={{ color: "var(--text-meta)" }}>
                      PDF, PPTX, JPG, PNG, or Video
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleUploadVersion}
                      className="flex-1 text-xs font-medium py-1.5 rounded-md"
                      style={{ background: "var(--accent)", color: "var(--bg-surface)", border: "none", cursor: "pointer" }}
                    >
                      Upload Version {proof.versions.length + 1}
                    </button>
                    <button
                      onClick={() => setShowUploadForm(false)}
                      className="text-xs font-medium px-3 py-1.5 rounded-md"
                      style={{ background: "transparent", color: "var(--text-muted)", border: "1px solid var(--border-subtle)", cursor: "pointer" }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowUploadForm(true)}
                  className="w-full flex items-center justify-center gap-2 text-xs font-medium py-2 rounded-md"
                  style={{ background: "transparent", border: "1px dashed var(--border-default)", color: "var(--text-muted)", cursor: "pointer" }}
                >
                  <Upload size={12} />
                  Upload New Version
                </button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
