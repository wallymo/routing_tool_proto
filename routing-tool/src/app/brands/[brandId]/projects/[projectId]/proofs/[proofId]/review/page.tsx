"use client";

import { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  X,
  MessageSquare,
  Send,
  FileText,
  Film,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowLeft,
  PanelRightOpen,
  PanelRightClose,
  Eye,
} from "lucide-react";
import type { Comment, DecisionState, User } from "@/lib/types";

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
          className="ml-7"
          style={{ borderLeft: "2px solid var(--border-subtle)" }}
        >
          {replies.map((reply) => {
            const replyAuthor = getUserById(reply.userId);
            return (
              <div
                key={reply.id}
                id={`review-comment-${reply.id}`}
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

// ── Review Mode Page ─────────────────────────────────────────

export default function ProofReviewPage() {
  const params = useParams();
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

  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(
    null
  );
  const [panelOpen, setPanelOpen] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");

  const getUserById = (id: string) => users.find((u) => u.id === id);

  if (!proof) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--bg-deep)" }}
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

  // Current user assignee status
  const currentUserAssignment = proof.assignees.find(
    (a) => a.userId === currentUserId
  );

  // Top-level and replies
  const topLevelComments = versionComments.filter((c) => c.parentId === null);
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

  // Annotations
  const annotationComments = versionComments.filter((c) => c.annotation);

  const handleDecision = (decision: DecisionState) => {
    updateDecision(proofId, currentUserId, decision);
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

  const scrollToComment = (commentId: string) => {
    if (!panelOpen) setPanelOpen(true);
    setTimeout(() => {
      const el = document.getElementById(`review-comment-${commentId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.style.outline = "2px solid var(--accent)";
        setTimeout(() => {
          el.style.outline = "none";
        }, 2000);
      }
    }, 100);
  };

  const overviewPath = `/brands/${brandId}/projects/${projectId}/proofs/${proofId}`;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "var(--bg-deep)" }}
    >
      {/* ═══════ Top Bar ═══════ */}
      <header
        className="flex items-center justify-between h-12 px-4 flex-shrink-0 z-40"
        style={{
          background: "var(--topbar-bg)",
          borderBottom: "1px solid var(--topbar-border)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-center gap-3">
          <Link
            href={overviewPath}
            className="flex items-center gap-2 text-sm no-underline"
            style={{ color: "var(--text-muted)" }}
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Back</span>
          </Link>
          <div
            className="w-px h-5"
            style={{ background: "var(--border-subtle)" }}
          />
          <div className="flex items-center gap-2">
            <Eye size={14} style={{ color: "var(--accent)" }} />
            <span
              className="text-sm font-medium"
              style={{
                color: "var(--text-primary)",
                fontFamily: "var(--font-display)",
              }}
            >
              {proof.name}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Version selector */}
          <Select
            value={activeVersionId}
            onValueChange={(v) => setSelectedVersionId(v)}
          >
            <SelectTrigger
              className="h-7 text-xs"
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
                    v{v.versionNumber} &mdash; {v.fileName}
                    {v.id === proof.currentVersionId && (
                      <span
                        className="text-caption px-1 py-0.5 rounded-full"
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

          {/* Toggle comment panel */}
          <button
            onClick={() => setPanelOpen(!panelOpen)}
            className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-md"
            style={{
              background: panelOpen
                ? "var(--accent-subtle)"
                : "transparent",
              color: panelOpen ? "var(--accent)" : "var(--text-muted)",
              border: "1px solid var(--border-subtle)",
              cursor: "pointer",
            }}
          >
            {panelOpen ? (
              <PanelRightClose size={14} />
            ) : (
              <PanelRightOpen size={14} />
            )}
            <MessageSquare size={12} />
            <span
              className="text-caption px-1 py-0.5 rounded-full"
              style={{
                background: "var(--bg-overlay)",
                color: "var(--text-secondary)",
                fontFamily: "var(--font-mono)",
              }}
            >
              {topLevelComments.length}
            </span>
          </button>
        </div>
      </header>

      {/* ═══════ Main Content Area ═══════ */}
      <div className="flex flex-1 overflow-hidden">
        {/* Document preview */}
        <div className="flex-1 overflow-auto flex items-center justify-center p-6">
          <div
            className="relative w-full max-w-3xl rounded-lg overflow-hidden"
            style={{
              background: "var(--bg-inset)",
              border: "1px solid var(--border-subtle)",
              aspectRatio: "8.5 / 11",
              maxHeight: "calc(100vh - 48px - 64px)",
            }}
          >
            {/* Document page */}
            <div className="absolute inset-0 flex items-center justify-center p-6">
              <div
                className="relative w-full h-full rounded shadow-xl"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-default)",
                  boxShadow: "var(--shadow-lg)",
                }}
              >
                {/* Simulated document content */}
                <div className="p-10">
                  {/* Title */}
                  <div
                    className="h-7 w-3/5 rounded mb-6"
                    style={{ background: "var(--border-default)" }}
                  />

                  {/* Paragraph block 1 */}
                  <div className="mb-5">
                    <div
                      className="h-3 w-full rounded mb-2"
                      style={{ background: "var(--border-subtle)" }}
                    />
                    <div
                      className="h-3 w-[95%] rounded mb-2"
                      style={{ background: "var(--border-subtle)" }}
                    />
                    <div
                      className="h-3 w-[90%] rounded mb-2"
                      style={{ background: "var(--border-subtle)" }}
                    />
                    <div
                      className="h-3 w-[85%] rounded"
                      style={{ background: "var(--border-subtle)" }}
                    />
                  </div>

                  {/* Subheading */}
                  <div
                    className="h-5 w-2/5 rounded mb-4"
                    style={{ background: "var(--border-default)" }}
                  />

                  {/* Paragraph block 2 */}
                  <div className="mb-5">
                    <div
                      className="h-3 w-full rounded mb-2"
                      style={{ background: "var(--border-subtle)" }}
                    />
                    <div
                      className="h-3 w-[92%] rounded mb-2"
                      style={{ background: "var(--border-subtle)" }}
                    />
                    <div
                      className="h-3 w-[88%] rounded"
                      style={{ background: "var(--border-subtle)" }}
                    />
                  </div>

                  {/* Image/chart area */}
                  <div
                    className="w-full h-32 rounded mb-6 flex items-center justify-center"
                    style={{
                      background: "var(--bg-elevated)",
                      border: "1px dashed var(--border-default)",
                    }}
                  >
                    <div className="text-center">
                      {activeVersion?.fileType === "video" ? (
                        <Film
                          size={32}
                          style={{ color: "var(--text-disabled)", margin: "0 auto 8px" }}
                        />
                      ) : (
                        <ImageIcon
                          size={32}
                          style={{ color: "var(--text-disabled)", margin: "0 auto 8px" }}
                        />
                      )}
                      <span
                        className="text-xs"
                        style={{
                          color: "var(--text-meta)",
                          fontFamily: "var(--font-mono)",
                        }}
                      >
                        {activeVersion?.fileType === "video"
                          ? "Video Content"
                          : "Visual Asset"}
                      </span>
                    </div>
                  </div>

                  {/* Paragraph block 3 */}
                  <div className="mb-5">
                    <div
                      className="h-3 w-full rounded mb-2"
                      style={{ background: "var(--border-subtle)" }}
                    />
                    <div
                      className="h-3 w-[93%] rounded mb-2"
                      style={{ background: "var(--border-subtle)" }}
                    />
                    <div
                      className="h-3 w-[87%] rounded mb-2"
                      style={{ background: "var(--border-subtle)" }}
                    />
                    <div
                      className="h-3 w-[78%] rounded"
                      style={{ background: "var(--border-subtle)" }}
                    />
                  </div>

                  {/* Small table placeholder */}
                  <div
                    className="w-3/4 h-16 rounded flex items-center justify-center"
                    style={{
                      background: "var(--bg-elevated)",
                      border: "1px dashed var(--border-default)",
                    }}
                  >
                    <span
                      className="text-caption"
                      style={{
                        color: "var(--text-meta)",
                        fontFamily: "var(--font-mono)",
                      }}
                    >
                      Data Table
                    </span>
                  </div>
                </div>

                {/* Annotation overlays */}
                {annotationComments.map((c) => {
                  if (!c.annotation) return null;
                  const a = c.annotation;
                  const scaleX = 0.85;
                  const scaleY = 0.55;
                  return (
                    <div
                      key={c.id}
                      className="absolute cursor-pointer"
                      onClick={() => scrollToComment(c.id)}
                      style={{
                        left: `${a.x * scaleX * 0.15}%`,
                        top: `${a.y * scaleY * 0.1}%`,
                        width: a.width
                          ? `${a.width * scaleX * 0.15}%`
                          : "40px",
                        height: a.height
                          ? `${a.height * scaleY * 0.1}%`
                          : "40px",
                        background:
                          a.type === "highlight"
                            ? `${a.color}30`
                            : "transparent",
                        border:
                          a.type === "box"
                            ? `2px solid ${a.color}80`
                            : a.type === "highlight"
                              ? `1px solid ${a.color}50`
                              : "none",
                        borderRadius: "3px",
                        zIndex: 10,
                        transition: "box-shadow 0.2s var(--ease-default)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow = "0 0 0 2px var(--accent)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow = "none";
                      }}
                      title={`Annotation by ${getUserById(c.userId)?.name ?? "Unknown"}`}
                    >
                      {a.type === "arrow" && (
                        <div
                          className="absolute -top-1 -left-1 w-3 h-3 rounded-full"
                          style={{ background: a.color }}
                        />
                      )}
                    </div>
                  );
                })}

                {/* Page indicator */}
                <div
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 text-caption px-2.5 py-1 rounded-full"
                  style={{
                    background: "var(--bg-elevated)",
                    color: "var(--text-muted)",
                    fontFamily: "var(--font-mono)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  Page 1 of 1
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════ Floating Comment Panel ═══════ */}
        {panelOpen && (
          <div
            className="flex-shrink-0 flex flex-col overflow-hidden"
            style={{
              width: "360px",
              background: "var(--bg-surface)",
              borderLeft: "1px solid var(--border-subtle)",
            }}
          >
            {/* Panel header */}
            <div
              className="flex items-center justify-between px-4 py-3 flex-shrink-0"
              style={{
                borderBottom: "1px solid var(--border-subtle)",
              }}
            >
              <div className="flex items-center gap-2">
                <MessageSquare
                  size={14}
                  style={{ color: "var(--accent)" }}
                />
                <span
                  className="text-sm font-medium"
                  style={{
                    color: "var(--text-primary)",
                    fontFamily: "var(--font-display)",
                  }}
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
                  {topLevelComments.length}
                </span>
              </div>
              <button
                onClick={() => setPanelOpen(false)}
                className="w-6 h-6 rounded flex items-center justify-center"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--text-muted)",
                  cursor: "pointer",
                }}
              >
                <X size={14} />
              </button>
            </div>

            {/* Comment list */}
            <ScrollArea className="flex-1">
              {topLevelComments.length === 0 ? (
                <div className="py-12 text-center">
                  <MessageSquare
                    size={24}
                    style={{
                      color: "var(--text-disabled)",
                      margin: "0 auto 8px",
                    }}
                  />
                  <p
                    className="text-sm"
                    style={{ color: "var(--text-muted)" }}
                  >
                    No comments on this version
                  </p>
                  <p
                    className="text-xs mt-1"
                    style={{ color: "var(--text-meta)" }}
                  >
                    Start the conversation below
                  </p>
                </div>
              ) : (
                <div>
                  {topLevelComments.map((comment) => {
                    const author = getUserById(comment.userId);
                    const replies = repliesByParent[comment.id] ?? [];
                    return (
                      <div
                        key={comment.id}
                        id={`review-comment-${comment.id}`}
                        style={{
                          borderBottom:
                            "1px solid var(--border-subtle)",
                          transition:
                            "outline 0.3s var(--ease-default)",
                        }}
                      >
                        <div className="px-4 py-3">
                          <div className="flex items-start gap-2.5">
                            <div className="flex-1 min-w-0">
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
                              <p
                                className="text-sm leading-relaxed"
                                style={{ color: "var(--text-secondary)" }}
                              >
                                {comment.content}
                              </p>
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
                                {replies.length > 0 &&
                                  ` (${replies.length})`}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Replies */}
                        {replies.length > 0 && (
                          <CollapsibleReplies replies={replies} getUserById={getUserById} />
                        )}

                        {/* Reply form */}
                        {replyTo === comment.id && (
                          <div
                            className="ml-7 px-4 py-2.5"
                            style={{
                              background: "var(--bg-elevated)",
                            }}
                          >
                            <div className="flex gap-2">
                              <input
                                value={replyContent}
                                onChange={(e) =>
                                  setReplyContent(e.target.value)
                                }
                                onKeyDown={(e) => {
                                  if (
                                    e.key === "Enter" &&
                                    !e.shiftKey
                                  ) {
                                    e.preventDefault();
                                    handleReply(comment.id);
                                  }
                                }}
                                placeholder="Write a reply..."
                                autoFocus
                                className="flex-1 text-xs px-2.5 py-1.5 rounded-md outline-none"
                                style={{
                                  background:
                                    "var(--bg-surface)",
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
                                  background:
                                    replyContent.trim()
                                      ? "var(--accent)"
                                      : "var(--bg-overlay)",
                                  color: replyContent.trim()
                                    ? "var(--bg-surface)"
                                    : "var(--text-disabled)",
                                  border: "none",
                                  cursor:
                                    replyContent.trim()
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
            </ScrollArea>

            {/* Add comment form */}
            <div
              className="px-4 py-3 flex-shrink-0"
              style={{
                borderTop: "1px solid var(--border-subtle)",
                background: "var(--bg-elevated)",
              }}
            >
              <div className="flex gap-2">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-caption font-medium flex-shrink-0 mt-0.5"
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
                      if (
                        e.key === "Enter" &&
                        (e.metaKey || e.ctrlKey)
                      ) {
                        e.preventDefault();
                        handleAddComment();
                      }
                    }}
                    placeholder="Add a comment..."
                    rows={2}
                    className="w-full text-sm px-3 py-2 rounded-md outline-none resize-none"
                    style={{
                      background: "var(--bg-surface)",
                      border: "1px solid var(--border-default)",
                      color: "var(--text-primary)",
                    }}
                  />
                  <div className="flex items-center justify-end mt-2">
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
        )}
      </div>

      {/* ═══════ Decision Bar (bottom fixed) ═══════ */}
      <div
        className="flex items-center justify-between h-14 px-6 flex-shrink-0 z-40"
        style={{
          background: "var(--bg-surface)",
          borderTop: "1px solid var(--border-subtle)",
        }}
      >
        <div className="flex items-center gap-3">
          {/* Status indicator */}
          <span
            className="text-xs"
            style={{ color: "var(--text-muted)" }}
          >
            Viewing{" "}
            <span
              style={{
                color: "var(--text-primary)",
                fontWeight: 500,
              }}
            >
              v{activeVersion?.versionNumber}
            </span>
            {activeVersion?.id !== proof.currentVersionId && (
              <span
                className="ml-2 text-caption px-1.5 py-0.5 rounded-full"
                style={{
                  background: "var(--warning-subtle)",
                  color: "var(--warning-text)",
                }}
              >
                Not latest
              </span>
            )}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {currentUserAssignment && (
            <>
              <span
                className="text-xs mr-2"
                style={{ color: "var(--text-muted)" }}
              >
                Your decision:
              </span>
              <button
                onClick={() => handleDecision("approved")}
                className="flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-md"
                style={{
                  background:
                    currentUserAssignment.decision === "approved"
                      ? "var(--success)"
                      : "var(--success-subtle)",
                  color:
                    currentUserAssignment.decision === "approved"
                      ? "#fff"
                      : "var(--success)",
                  border:
                    currentUserAssignment.decision === "approved"
                      ? "none"
                      : "1px solid var(--success)",
                  cursor: "pointer",
                }}
              >
                <CheckCircle2 size={16} />
                Approve
              </button>
              <button
                onClick={() => handleDecision("changes-requested")}
                className="flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-md"
                style={{
                  background:
                    currentUserAssignment.decision ===
                    "changes-requested"
                      ? "var(--error)"
                      : "var(--error-subtle)",
                  color:
                    currentUserAssignment.decision ===
                    "changes-requested"
                      ? "#fff"
                      : "var(--error)",
                  border:
                    currentUserAssignment.decision ===
                    "changes-requested"
                      ? "none"
                      : "1px solid var(--error)",
                  cursor: "pointer",
                }}
              >
                <XCircle size={16} />
                Request Changes
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
