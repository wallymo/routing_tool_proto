"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useAppStore } from "@/lib/store";
import {
  ShieldX,
  Clock,
  Mail,
  Send,
  MessageSquare,
  CheckCircle2,
  FileText,
} from "lucide-react";

export default function GuestReviewPage() {
  const { token } = useParams<{ token: string }>();

  const guestSession = useAppStore((s) =>
    s.guestSessions.find((gs) => gs.token === token)
  );
  const proof = useAppStore((s) =>
    s.proofs.find((p) => p.id === guestSession?.proofId)
  );
  const comments = useAppStore((s) => s.comments);
  const users = useAppStore((s) => s.users);
  const setGuestEmail = useAppStore((s) => s.setGuestEmail);
  const addComment = useAppStore((s) => s.addComment);
  const whiteLabel = useAppStore((s) => s.whiteLabel);

  const whiteLabelActive = whiteLabel.mode === "custom" && whiteLabel.isApplied;
  const brandLabel = whiteLabelActive
    ? whiteLabel.brandName || "Your Brand"
    : "Hedgehox";
  const brandLogo = whiteLabelActive ? whiteLabel.logoDataUrl : null;

  // ── Gate: invalid token ──────────────────────────────────
  if (!guestSession) {
    return <InvalidTokenState brandLabel={brandLabel} />;
  }

  // ── Gate: expired ────────────────────────────────────────
  const isExpired = new Date(guestSession.expiresAt) < new Date();
  if (isExpired) {
    return <ExpiredState brandLabel={brandLabel} />;
  }

  // ── Gate: email not captured yet ─────────────────────────
  if (!guestSession.email) {
    return (
      <EmailCaptureState
        proofName={proof?.name ?? "Document"}
        brandLabel={brandLabel}
        brandLogo={brandLogo}
        onSubmit={(email) => setGuestEmail(token, email)}
      />
    );
  }

  // ── Main review view ─────────────────────────────────────
  const versionComments = comments.filter(
    (c) =>
      c.proofId === guestSession.proofId &&
      c.versionId === guestSession.versionId
  );

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--bg-base)" }}>
      {/* Top Bar */}
      <header
        className="flex items-center h-12 px-5 gap-3 flex-shrink-0"
        style={{
          background: "var(--bg-surface)",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div
          className="w-6 h-6 rounded flex items-center justify-center text-caption font-bold"
          style={{ background: "var(--accent)", color: "var(--bg-surface)" }}
        >
          {brandLogo ? (
            <img
              src={brandLogo}
              alt={`${brandLabel} logo`}
              className="w-4 h-4 object-contain"
            />
          ) : (
            brandLabel.slice(0, 1).toUpperCase()
          )}
        </div>
        <span
          className="text-xs font-medium"
          style={{ color: "var(--text-muted)" }}
        >
          Guest Review
        </span>
        <div
          className="w-px h-4"
          style={{ background: "var(--border-subtle)" }}
        />
        <span
          className="text-sm font-medium truncate"
          style={{
            color: "var(--text-primary)",
            fontFamily: "var(--font-display)",
            letterSpacing: "-0.2px",
          }}
        >
          {proof?.name}
        </span>
        <div className="ml-auto flex items-center gap-2">
          <span
            className="text-meta px-2 py-0.5 rounded"
            style={{
              background: "var(--accent-subtle)",
              color: "var(--accent)",
              fontFamily: "var(--font-mono)",
            }}
          >
            {guestSession.email}
          </span>
        </div>
      </header>

      {/* Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Document Preview */}
        <div className="flex-1 flex items-center justify-center p-6">
          <DocumentPreview
            fileType={
              proof?.versions.find((v) => v.id === guestSession.versionId)
                ?.fileType ?? "pdf"
            }
            fileName={
              proof?.versions.find((v) => v.id === guestSession.versionId)
                ?.fileName ?? "document.pdf"
            }
          />
        </div>

        {/* Comments Panel */}
        <div
          className="w-80 flex-shrink-0 flex flex-col"
          style={{
            background: "var(--bg-elevated)",
            borderLeft: "1px solid var(--border-subtle)",
          }}
        >
          <div
            className="flex items-center gap-2 px-4 py-3"
            style={{ borderBottom: "1px solid var(--border-subtle)" }}
          >
            <MessageSquare size={14} style={{ color: "var(--accent)" }} />
            <span
              className="text-sm font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Comments
            </span>
            <span
              className="text-caption px-1.5 py-0.5 rounded-full"
              style={{
                background: "var(--accent-subtle)",
                color: "var(--accent)",
                fontFamily: "var(--font-mono)",
              }}
            >
              {versionComments.length}
            </span>
          </div>

          {/* Comment List */}
          <div className="flex-1 overflow-y-auto">
            {versionComments.length === 0 ? (
              <div
                className="px-4 py-10 text-center text-sm"
                style={{ color: "var(--text-muted)" }}
              >
                No comments yet. Be the first to leave feedback.
              </div>
            ) : (
              <div className="flex flex-col">
                {versionComments
                  .filter((c) => c.parentId === null)
                  .map((comment) => {
                    const replies = versionComments.filter(
                      (c) => c.parentId === comment.id
                    );
                    return (
                      <CommentThread
                        key={comment.id}
                        comment={comment}
                        replies={replies}
                        users={users}
                      />
                    );
                  })}
              </div>
            )}
          </div>

          {/* Add Comment */}
          <AddCommentForm
            proofId={guestSession.proofId}
            versionId={guestSession.versionId}
            guestEmail={guestSession.email!}
            addComment={addComment}
          />
        </div>
      </div>

      {/* Footer */}
      <footer
        className="flex items-center justify-center py-3 flex-shrink-0"
        style={{
          borderTop: "1px solid var(--border-subtle)",
          background: "var(--bg-surface)",
        }}
      >
        <span className="text-meta" style={{ color: "var(--text-meta)" }}>
          Shared via {brandLabel}
        </span>
      </footer>
    </div>
  );
}

// ── Sub-components ──────────────────────────────────────────

function InvalidTokenState({
  brandLabel,
}: {
  brandLabel: string;
}) {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: "var(--bg-base)" }}
    >
      <div
        className="flex flex-col items-center gap-5 p-8 rounded-xl max-w-sm w-full text-center"
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-subtle)",
        }}
      >
        <div
          className="w-12 h-12 rounded-lg flex items-center justify-center"
          style={{ background: "var(--error-subtle)" }}
        >
          <ShieldX size={24} style={{ color: "var(--error)" }} />
        </div>
        <div>
          <h1
            className="text-lg font-medium"
            style={{
              color: "var(--text-primary)",
              fontFamily: "var(--font-display)",
              letterSpacing: "-0.3px",
            }}
          >
            Link Not Found
          </h1>
          <p
            className="text-sm mt-2 leading-relaxed"
            style={{ color: "var(--text-muted)" }}
          >
            This guest review link is not valid. It may have been revoked or the
            URL may be incorrect.
          </p>
        </div>
      </div>
      <p className="text-xs mt-8" style={{ color: "var(--text-meta)" }}>
        Shared via {brandLabel}
      </p>
    </div>
  );
}

function ExpiredState({ brandLabel }: { brandLabel: string }) {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: "var(--bg-base)" }}
    >
      <div
        className="flex flex-col items-center gap-5 p-8 rounded-xl max-w-sm w-full text-center"
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-subtle)",
        }}
      >
        <div
          className="w-12 h-12 rounded-lg flex items-center justify-center"
          style={{ background: "var(--warning-subtle)" }}
        >
          <Clock size={24} style={{ color: "var(--warning)" }} />
        </div>
        <div>
          <h1
            className="text-lg font-medium"
            style={{
              color: "var(--text-primary)",
              fontFamily: "var(--font-display)",
              letterSpacing: "-0.3px",
            }}
          >
            Link Expired
          </h1>
          <p
            className="text-sm mt-2 leading-relaxed"
            style={{ color: "var(--text-muted)" }}
          >
            This guest review link has expired. Please contact the person who
            shared it to request a new link.
          </p>
        </div>
      </div>
      <p className="text-xs mt-8" style={{ color: "var(--text-meta)" }}>
        Shared via {brandLabel}
      </p>
    </div>
  );
}

function EmailCaptureState({
  proofName,
  brandLabel,
  brandLogo,
  onSubmit,
}: {
  proofName: string;
  brandLabel: string;
  brandLogo: string | null;
  onSubmit: (email: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    onSubmit(email.trim());
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: "var(--bg-base)" }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2 mb-8">
        <div
          className="w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold"
          style={{ background: "var(--accent)", color: "var(--bg-surface)" }}
        >
          {brandLogo ? (
            <img
              src={brandLogo}
              alt={`${brandLabel} logo`}
              className="w-5 h-5 object-contain"
            />
          ) : (
            brandLabel.slice(0, 1).toUpperCase()
          )}
        </div>
        <span
          className="text-sm font-semibold"
          style={{ color: "var(--text-primary)", letterSpacing: "-0.2px" }}
        >
          {brandLabel}
        </span>
      </div>

      <div
        className="flex flex-col gap-5 p-8 rounded-xl max-w-sm w-full"
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-subtle)",
        }}
      >
        <div className="text-center">
          <h1
            className="text-lg font-medium"
            style={{
              color: "var(--text-primary)",
              fontFamily: "var(--font-display)",
              letterSpacing: "-0.3px",
            }}
          >
            You&apos;re invited to review
          </h1>
          <p
            className="text-sm mt-1"
            style={{ color: "var(--accent)", fontFamily: "var(--font-sans)" }}
          >
            {proofName}
          </p>
          <p
            className="text-xs mt-3 leading-relaxed"
            style={{ color: "var(--text-muted)" }}
          >
            Enter your email to continue. This helps the team know who left
            feedback.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="relative">
            <Mail
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: "var(--text-disabled)" }}
            />
            <input
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
              className="w-full pl-10 pr-4 py-2.5 rounded-md text-sm outline-none"
              style={{
                background: "var(--bg-surface)",
                border: `1px solid ${error ? "var(--error)" : "var(--border-default)"}`,
                color: "var(--text-primary)",
                fontFamily: "var(--font-sans)",
              }}
              onFocus={(e) => {
                if (!error) e.currentTarget.style.borderColor = "var(--border-focus)";
              }}
              onBlur={(e) => {
                if (!error) e.currentTarget.style.borderColor = "var(--border-default)";
              }}
            />
          </div>
          {error && (
            <p className="text-xs" style={{ color: "var(--error)" }}>
              {error}
            </p>
          )}
          <button
            type="submit"
            className="w-full py-2.5 rounded-md text-sm font-medium transition-colors"
            style={{
              background: "var(--accent)",
              color: "var(--bg-deep)",
              border: "none",
              cursor: "pointer",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "var(--accent-hover)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "var(--accent)")
            }
          >
            Continue
          </button>
        </form>
      </div>

      <p className="text-xs mt-8" style={{ color: "var(--text-meta)" }}>
        Shared via {brandLabel}
      </p>
    </div>
  );
}

function DocumentPreview({
  fileType,
  fileName,
}: {
  fileType: string;
  fileName: string;
}) {
  return (
    <div
      className="w-full max-w-2xl rounded-lg overflow-hidden"
      style={{
        background: "var(--bg-elevated)",
        border: "1px solid var(--border-subtle)",
      }}
    >
      {/* Toolbar */}
      <div
        className="flex items-center gap-3 px-4 py-2.5"
        style={{ borderBottom: "1px solid var(--border-subtle)" }}
      >
        <FileText size={14} style={{ color: "var(--text-muted)" }} />
        <span
          className="text-xs font-medium truncate"
          style={{ color: "var(--text-secondary)" }}
        >
          {fileName}
        </span>
        <span
          className="text-caption px-1.5 py-0.5 rounded uppercase"
          style={{
            background: "var(--bg-overlay)",
            color: "var(--text-meta)",
            fontFamily: "var(--font-mono)",
          }}
        >
          {fileType}
        </span>
      </div>
      {/* Preview Area */}
      <div
        className="flex flex-col items-center justify-center"
        style={{
          background: "var(--bg-inset)",
          height: "calc(100vh - 220px)",
          minHeight: 400,
        }}
      >
        <div
          className="w-[320px] rounded-sm"
          style={{
            background: "var(--bg-overlay)",
            border: "1px solid var(--border-subtle)",
            aspectRatio: "8.5 / 11",
            maxHeight: "80%",
          }}
        >
          {/* Simulated document lines */}
          <div className="p-6 flex flex-col gap-3">
            <div
              className="h-5 rounded"
              style={{ background: "var(--border-default)", width: "60%" }}
            />
            <div
              className="h-3 rounded"
              style={{ background: "var(--border-subtle)", width: "90%" }}
            />
            <div
              className="h-3 rounded"
              style={{ background: "var(--border-subtle)", width: "85%" }}
            />
            <div
              className="h-3 rounded"
              style={{ background: "var(--border-subtle)", width: "75%" }}
            />
            <div className="h-5" />
            <div
              className="h-3 rounded"
              style={{ background: "var(--border-subtle)", width: "95%" }}
            />
            <div
              className="h-3 rounded"
              style={{ background: "var(--border-subtle)", width: "80%" }}
            />
            <div
              className="h-3 rounded"
              style={{ background: "var(--border-subtle)", width: "88%" }}
            />
            <div
              className="h-3 rounded"
              style={{ background: "var(--border-subtle)", width: "70%" }}
            />
            <div className="h-5" />
            <div
              className="h-20 rounded"
              style={{ background: "var(--border-subtle)", width: "100%" }}
            />
            <div className="h-3" />
            <div
              className="h-3 rounded"
              style={{ background: "var(--border-subtle)", width: "92%" }}
            />
            <div
              className="h-3 rounded"
              style={{ background: "var(--border-subtle)", width: "65%" }}
            />
          </div>
        </div>
        <p
          className="text-meta mt-4"
          style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)" }}
        >
          Page 1 of 4 &mdash; Preview only
        </p>
      </div>
    </div>
  );
}

function CommentThread({
  comment,
  replies,
  users,
}: {
  comment: {
    id: string;
    userId: string;
    content: string;
    isCompleted: boolean;
    createdAt: string;
  };
  replies: {
    id: string;
    userId: string;
    content: string;
    isCompleted: boolean;
    createdAt: string;
  }[];
  users: { id: string; name: string; initials: string }[];
}) {
  const getDisplayName = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) return user.name;
    if (userId.startsWith("guest-")) return userId.replace("guest-", "");
    return "Guest";
  };

  const getInitials = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) return user.initials;
    return "G";
  };

  return (
    <div style={{ borderBottom: "1px solid var(--border-subtle)" }}>
      <CommentItem
        userId={comment.userId}
        content={comment.content}
        isCompleted={comment.isCompleted}
        createdAt={comment.createdAt}
        getDisplayName={getDisplayName}
        getInitials={getInitials}
      />
      {replies.map((reply) => (
        <div key={reply.id} className="pl-5">
          <CommentItem
            userId={reply.userId}
            content={reply.content}
            isCompleted={reply.isCompleted}
            createdAt={reply.createdAt}
            getDisplayName={getDisplayName}
            getInitials={getInitials}
            isReply
          />
        </div>
      ))}
    </div>
  );
}

function CommentItem({
  userId,
  content,
  isCompleted,
  createdAt,
  getDisplayName,
  getInitials,
  isReply = false,
}: {
  userId: string;
  content: string;
  isCompleted: boolean;
  createdAt: string;
  getDisplayName: (id: string) => string;
  getInitials: (id: string) => string;
  isReply?: boolean;
}) {
  return (
    <div
      className={`flex gap-2.5 px-4 ${isReply ? "py-2" : "py-3"}`}
      style={{
        borderTop: isReply ? "1px solid var(--border-subtle)" : undefined,
      }}
    >
      <div
        className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-caption font-medium"
        style={{
          background: isCompleted ? "var(--success-subtle)" : "var(--bg-overlay)",
          color: isCompleted ? "var(--success)" : "var(--text-muted)",
        }}
      >
        {isCompleted ? (
          <CheckCircle2 size={12} />
        ) : (
          getInitials(userId)
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className="text-xs font-medium"
            style={{ color: "var(--text-secondary)" }}
          >
            {getDisplayName(userId)}
          </span>
          <span
            className="text-caption"
            style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)" }}
          >
            {formatTimeAgo(createdAt)}
          </span>
        </div>
        <p
          className="text-xs mt-1 leading-relaxed"
          style={{
            color: isCompleted ? "var(--text-muted)" : "var(--text-body)",
            textDecoration: isCompleted ? "line-through" : "none",
          }}
        >
          {content}
        </p>
      </div>
    </div>
  );
}

function AddCommentForm({
  proofId,
  versionId,
  guestEmail,
  addComment,
}: {
  proofId: string;
  versionId: string;
  guestEmail: string;
  addComment: (comment: {
    proofId: string;
    versionId: string;
    parentId: string | null;
    userId: string;
    content: string;
    mentions: string[];
    isCompleted: boolean;
  }) => void;
}) {
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    addComment({
      proofId,
      versionId,
      parentId: null,
      userId: `guest-${guestEmail}`,
      content: content.trim(),
      mentions: [],
      isCompleted: false,
    });
    setContent("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-2 p-3"
      style={{
        borderTop: "1px solid var(--border-subtle)",
        background: "var(--bg-surface)",
      }}
    >
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Add a comment..."
        rows={2}
        className="flex-1 resize-none rounded-md px-3 py-2 text-xs outline-none"
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-default)",
          color: "var(--text-primary)",
          fontFamily: "var(--font-sans)",
        }}
        onFocus={(e) =>
          (e.currentTarget.style.borderColor = "var(--border-focus)")
        }
        onBlur={(e) =>
          (e.currentTarget.style.borderColor = "var(--border-default)")
        }
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            handleSubmit(e);
          }
        }}
      />
      <button
        type="submit"
        disabled={!content.trim()}
        className="flex items-center justify-center w-8 h-8 rounded-md transition-colors flex-shrink-0"
        style={{
          background: content.trim() ? "var(--accent)" : "var(--bg-overlay)",
          color: content.trim() ? "var(--bg-deep)" : "var(--text-disabled)",
          border: "none",
          cursor: content.trim() ? "pointer" : "not-allowed",
        }}
      >
        <Send size={14} />
      </button>
    </form>
  );
}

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
