"use client";

import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  FolderOpen,
  FolderClosed,
  ChevronRight,
  ChevronDown,
  Plus,
  ArrowUpDown,
  Layers,
  ExternalLink,
  Pencil,
  Copy,
  Trash2,
  Inbox,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAppStore } from "@/lib/store";
import type { Folder, Proof, ProofFileType } from "@/lib/types";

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

// -- Assignee Avatars ----------------------------------------------------------

function AssigneeAvatars({ proof }: { proof: Proof }) {
  const users = useAppStore((s) => s.users);
  const assignees = proof.assignees.slice(0, 3);
  const overflow = proof.assignees.length - 3;

  return (
    <div className="flex items-center -space-x-1.5">
      {assignees.map((a) => {
        const user = users.find((u) => u.id === a.userId);
        return (
          <div
            key={a.userId}
            className="w-6 h-6 rounded-full flex items-center justify-center text-caption font-medium flex-shrink-0"
            style={{
              background: "var(--bg-overlay)",
              color: "var(--text-muted)",
              border: "2px solid var(--bg-elevated)",
            }}
            title={`${user?.name || "Unknown"} (${a.role})`}
          >
            {user?.initials || "?"}
          </div>
        );
      })}
      {overflow > 0 && (
        <div
          className="w-6 h-6 rounded-full flex items-center justify-center text-caption flex-shrink-0"
          style={{
            background: "var(--bg-overlay)",
            color: "var(--text-meta)",
            border: "2px solid var(--bg-elevated)",
            fontFamily: "var(--font-mono)",
          }}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}

// -- Folder Tree Node ----------------------------------------------------------

function FolderTreeNode({
  folder,
  allFolders,
  depth,
  selectedFolderId,
  expandedIds,
  onSelect,
  onToggleExpand,
}: {
  folder: Folder;
  allFolders: Folder[];
  depth: number;
  selectedFolderId: string | null;
  expandedIds: Set<string>;
  onSelect: (id: string | null) => void;
  onToggleExpand: (id: string) => void;
}) {
  const children = allFolders
    .filter((f) => f.parentId === folder.id)
    .sort((a, b) => a.order - b.order);
  const hasChildren = children.length > 0;
  const isExpanded = expandedIds.has(folder.id);
  const isSelected = selectedFolderId === folder.id;

  return (
    <div>
      <button
        onClick={() => {
          onSelect(folder.id);
          if (hasChildren && !isExpanded) {
            onToggleExpand(folder.id);
          }
        }}
        className="w-full flex items-center gap-2 py-1.5 px-2 rounded-md text-left text-sm transition-colors"
        style={{
          paddingLeft: `${8 + depth * 16}px`,
          background: isSelected ? "var(--accent-subtle)" : "transparent",
          color: isSelected ? "var(--text-primary)" : "var(--text-secondary)",
          border: "none",
          cursor: "pointer",
        }}
        onMouseEnter={(e) => {
          if (!isSelected) e.currentTarget.style.background = "var(--bg-overlay)";
        }}
        onMouseLeave={(e) => {
          if (!isSelected) e.currentTarget.style.background = "transparent";
        }}
      >
        {/* Expand toggle */}
        {hasChildren ? (
          <span
            className="flex items-center justify-center w-4 h-4 flex-shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(folder.id);
            }}
            style={{ color: "var(--text-disabled)", cursor: "pointer" }}
          >
            {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </span>
        ) : (
          <span className="w-4 flex-shrink-0" />
        )}

        {/* Folder icon */}
        {isExpanded && hasChildren ? (
          <FolderOpen
            size={14}
            style={{ color: isSelected ? "var(--accent)" : "var(--text-muted)", flexShrink: 0 }}
          />
        ) : (
          <FolderClosed
            size={14}
            style={{ color: isSelected ? "var(--accent)" : "var(--text-muted)", flexShrink: 0 }}
          />
        )}

        <span className="truncate">{folder.name}</span>
      </button>

      {/* Render children if expanded */}
      {isExpanded &&
        children.map((child) => (
          <FolderTreeNode
            key={child.id}
            folder={child}
            allFolders={allFolders}
            depth={depth + 1}
            selectedFolderId={selectedFolderId}
            expandedIds={expandedIds}
            onSelect={onSelect}
            onToggleExpand={onToggleExpand}
          />
        ))}
    </div>
  );
}

// -- Detail Panel (Right Side) -------------------------------------------------

function DetailPanel({
  proof,
  brandId,
  projectId,
  onClose,
}: {
  proof: Proof;
  brandId: string;
  projectId: string;
  onClose: () => void;
}) {
  const users = useAppStore((s) => s.users);
  const renameProof = useAppStore((s) => s.renameProof);
  const deleteProof = useAppStore((s) => s.deleteProof);
  const duplicateProof = useAppStore((s) => s.duplicateProof);
  const currentRole = useAppStore((s) => s.currentRole);

  const currentVersion = proof.versions.find((v) => v.id === proof.currentVersionId) ||
    proof.versions[proof.versions.length - 1];

  const handleRename = () => {
    const newName = prompt("Enter new name:", proof.name);
    if (newName && newName.trim() && newName !== proof.name) {
      renameProof(proof.id, newName.trim());
    }
  };

  const handleDelete = () => {
    if (confirm(`Delete "${proof.name}"? This cannot be undone.`)) {
      deleteProof(proof.id);
      onClose();
    }
  };

  const handleDuplicate = () => {
    duplicateProof(proof.id, false);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="px-4 py-3 flex items-center justify-between"
        style={{ borderBottom: "1px solid var(--border-subtle)" }}
      >
        <span
          className="text-xs uppercase tracking-wider"
          style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}
        >
          Quick Info
        </span>
        <button
          onClick={onClose}
          className="text-xs px-2 py-0.5 rounded"
          style={{
            color: "var(--text-meta)",
            background: "transparent",
            border: "none",
            cursor: "pointer",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-meta)")}
        >
          Close
        </button>
      </div>

      <ScrollArea className="flex-1">
        <div className="px-4 py-4 flex flex-col gap-4">
          {/* File type badge + name */}
          <div className="flex items-start gap-3">
            <FileTypeIcon type={currentVersion?.fileType || "pdf"} />
            <div className="min-w-0">
              <div
                className="text-sm font-medium leading-tight"
                style={{ color: "var(--text-primary)" }}
              >
                {proof.name}
              </div>
              <div
                className="text-meta mt-0.5"
                style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)" }}
              >
                {currentVersion?.fileName}
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="flex items-center justify-between">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              Status
            </span>
            <StatusBadge status={proof.status} />
          </div>

          {/* Version */}
          <div className="flex items-center justify-between">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              Version
            </span>
            <span
              className="text-xs"
              style={{ color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}
            >
              v{currentVersion?.versionNumber || 1} of {proof.versions.length}
            </span>
          </div>

          {/* File Size */}
          <div className="flex items-center justify-between">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              Size
            </span>
            <span
              className="text-xs"
              style={{ color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}
            >
              {currentVersion?.fileSize || "--"}
            </span>
          </div>

          {/* Updated */}
          <div className="flex items-center justify-between">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              Updated
            </span>
            <span
              className="text-xs"
              style={{ color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}
            >
              {formatRelativeDate(proof.updatedAt)}
            </span>
          </div>

          {/* Assignees list */}
          <div>
            <span
              className="text-xs block mb-2"
              style={{ color: "var(--text-muted)" }}
            >
              Assignees ({proof.assignees.length})
            </span>
            <div className="flex flex-col gap-1.5">
              {proof.assignees.map((a) => {
                const user = users.find((u) => u.id === a.userId);
                const decisionColor =
                  a.decision === "approved"
                    ? "var(--success)"
                    : a.decision === "changes-requested"
                    ? "var(--error)"
                    : "var(--text-meta)";
                return (
                  <div
                    key={a.userId}
                    className="flex items-center gap-2 px-2 py-1.5 rounded"
                    style={{ background: "var(--bg-surface)" }}
                  >
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-medium flex-shrink-0"
                      style={{
                        background: "var(--accent-subtle)",
                        color: "var(--accent)",
                      }}
                    >
                      {user?.initials || "?"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div
                        className="text-meta truncate"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {user?.name || "Unknown"}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <span
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{ background: decisionColor }}
                      />
                      <span
                        className="text-caption capitalize"
                        style={{ color: decisionColor, fontFamily: "var(--font-mono)" }}
                      >
                        {a.role}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div
            className="pt-3 flex flex-col gap-1.5"
            style={{ borderTop: "1px solid var(--border-subtle)" }}
          >
            <Link
              href={`/brands/${brandId}/projects/${projectId}/proofs/${proof.id}`}
              className="flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium transition-colors no-underline"
              style={{
                background: "var(--accent)",
                color: "var(--bg-surface)",
              }}
            >
              <ExternalLink size={12} />
              Open Proof
            </Link>

            {currentRole === "pm" && (
              <>
                <button
                  onClick={handleRename}
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-xs transition-colors w-full text-left"
                  style={{
                    background: "transparent",
                    color: "var(--text-secondary)",
                    border: "none",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--bg-overlay)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  <Pencil size={12} />
                  Rename
                </button>
                <button
                  onClick={handleDuplicate}
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-xs transition-colors w-full text-left"
                  style={{
                    background: "transparent",
                    color: "var(--text-secondary)",
                    border: "none",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--bg-overlay)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  <Copy size={12} />
                  Duplicate
                </button>
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-xs transition-colors w-full text-left"
                  style={{
                    background: "transparent",
                    color: "var(--error)",
                    border: "none",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--error-subtle)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  <Trash2 size={12} />
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

// -- Main File Library Page ----------------------------------------------------

export default function FileLibraryPage() {
  const params = useParams();
  const brandId = params.brandId as string;
  const projectId = params.projectId as string;

  // Store data
  const allFolders = useAppStore((s) => s.folders);
  const allProofs = useAppStore((s) => s.proofs);
  const currentRole = useAppStore((s) => s.currentRole);

  const folders = useMemo(
    () => allFolders.filter((f) => f.projectId === projectId),
    [allFolders, projectId]
  );
  const proofs = useMemo(
    () => allProofs.filter((p) => p.projectId === projectId),
    [allProofs, projectId]
  );

  // Local state
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    return new Set(folders.map((f) => f.id));
  });
  const [selectedProofId, setSelectedProofId] = useState<string | null>(null);
  const [hoveredProofId, setHoveredProofId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"name" | "updated">("updated");

  // Derived data
  const rootFolders = useMemo(
    () =>
      folders
        .filter((f) => f.parentId === null)
        .sort((a, b) => a.order - b.order),
    [folders]
  );

  const filteredProofs = useMemo(() => {
    const filtered =
      selectedFolderId === null
        ? proofs
        : proofs.filter((p) => p.folderId === selectedFolderId);

    return [...filtered].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [proofs, selectedFolderId, sortBy]);

  const selectedFolder = folders.find((f) => f.id === selectedFolderId);
  const detailProof = proofs.find(
    (p) => p.id === (selectedProofId || hoveredProofId)
  );

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Resizable sidebar
  const [sidebarWidth, setSidebarWidth] = useState(224);
  const isResizing = useRef(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  const startResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing.current || !sidebarRef.current) return;
      const containerLeft = sidebarRef.current.parentElement?.getBoundingClientRect().left ?? 0;
      const newWidth = Math.min(400, Math.max(140, e.clientX - containerLeft));
      setSidebarWidth(newWidth);
    };
    const handleMouseUp = () => {
      if (isResizing.current) {
        isResizing.current = false;
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      }
    };
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  return (
    <div className="flex flex-col min-h-0" style={{ height: "calc(100vh - 300px)" }}>
      <div className="flex flex-1 min-h-0">
        {/* -- Left Nav: Folders -------------------------------------------- */}
        <div
          ref={sidebarRef}
          className="flex-shrink-0 flex flex-col"
          style={{
            width: `${sidebarWidth}px`,
            background: "var(--bg-base)",
          }}
        >
          <ScrollArea className="flex-1">
            <div className="py-2 px-1.5">
              {/* All Files */}
              <button
                onClick={() => setSelectedFolderId(null)}
                className="w-full flex items-center gap-2 py-1.5 px-2 rounded-md text-left text-sm transition-colors"
                style={{
                  background: selectedFolderId === null ? "var(--accent-subtle)" : "transparent",
                  color: selectedFolderId === null ? "var(--text-primary)" : "var(--text-secondary)",
                  border: "none",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  if (selectedFolderId !== null) e.currentTarget.style.background = "var(--bg-overlay)";
                }}
                onMouseLeave={(e) => {
                  if (selectedFolderId !== null) e.currentTarget.style.background = "transparent";
                }}
              >
                <span className="w-4 flex-shrink-0" />
                <Layers
                  size={14}
                  style={{
                    color: selectedFolderId === null ? "var(--accent)" : "var(--text-muted)",
                    flexShrink: 0,
                  }}
                />
                <span className="truncate">All Files</span>
                <span
                  className="ml-auto text-caption flex-shrink-0"
                  style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)" }}
                >
                  {proofs.length}
                </span>
              </button>

              {/* Folder tree */}
              {rootFolders.map((folder) => (
                <FolderTreeNode
                  key={folder.id}
                  folder={folder}
                  allFolders={folders}
                  depth={0}
                  selectedFolderId={selectedFolderId}
                  expandedIds={expandedIds}
                  onSelect={setSelectedFolderId}
                  onToggleExpand={toggleExpand}
                />
              ))}
            </div>
          </ScrollArea>

          {/* New Folder button (PM only) */}
          {currentRole === "pm" && (
            <div
              className="px-3 py-2.5"
              style={{ borderTop: "1px solid var(--border-subtle)" }}
            >
              <button
                onClick={() => alert("Folder creation is not yet implemented in this prototype.")}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs transition-colors"
                style={{
                  background: "transparent",
                  color: "var(--text-muted)",
                  border: "1px dashed var(--border-default)",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--accent)";
                  e.currentTarget.style.color = "var(--accent)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--border-default)";
                  e.currentTarget.style.color = "var(--text-muted)";
                }}
              >
                <Plus size={12} />
                New Folder
              </button>
            </div>
          )}
        </div>

        {/* -- Resize Handle ----------------------------------------------- */}
        <div
          onMouseDown={startResize}
          style={{
            width: "4px",
            cursor: "col-resize",
            background: "var(--border-subtle)",
            flexShrink: 0,
            transition: "background 0.15s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--accent)")}
          onMouseLeave={(e) => {
            if (!isResizing.current) e.currentTarget.style.background = "var(--border-subtle)";
          }}
        />

        {/* -- Center Panel: Files List ------------------------------------- */}
        <div className="flex-1 flex flex-col min-w-0" style={{ background: "var(--bg-base)" }}>
          {/* Top toolbar */}
          <div
            className="px-4 py-2.5 flex items-center justify-between flex-shrink-0"
            style={{ borderBottom: "1px solid var(--border-subtle)" }}
          >
            <div className="flex items-center gap-2">
              <FolderOpen size={14} style={{ color: "var(--text-muted)" }} />
              <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                {selectedFolder ? selectedFolder.name : "All Files"}
              </span>
              <span
                className="text-caption px-1.5 py-0.5 rounded-full"
                style={{
                  background: "var(--bg-overlay)",
                  color: "var(--text-meta)",
                  fontFamily: "var(--font-mono)",
                }}
              >
                {filteredProofs.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Sort toggle */}
              <button
                onClick={() => setSortBy((prev) => (prev === "name" ? "updated" : "name"))}
                className="flex items-center gap-1 px-2 py-1 rounded text-caption transition-colors"
                style={{
                  background: "transparent",
                  color: "var(--text-muted)",
                  border: "1px solid var(--border-subtle)",
                  cursor: "pointer",
                  fontFamily: "var(--font-mono)",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.borderColor = "var(--border-default)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.borderColor = "var(--border-subtle)")
                }
              >
                <ArrowUpDown size={10} />
                {sortBy === "name" ? "Name" : "Updated"}
              </button>
            </div>
          </div>

          {/* Column headers */}
          <div
            className="grid px-4 py-2 text-caption uppercase tracking-wider flex-shrink-0"
            style={{
              gridTemplateColumns: "1fr 100px 60px 80px 90px",
              color: "var(--text-meta)",
              fontFamily: "var(--font-mono)",
              borderBottom: "1px solid var(--border-subtle)",
              background: "var(--bg-surface)",
            }}
          >
            <span>Name</span>
            <span>Status</span>
            <span className="text-center">Ver.</span>
            <span>Assignees</span>
            <span className="text-right">Updated</span>
          </div>

          {/* File rows */}
          <ScrollArea className="flex-1">
            {filteredProofs.length === 0 ? (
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
                <h3
                  className="text-sm font-medium mb-1"
                  style={{ color: "var(--text-primary)" }}
                >
                  No proofs yet
                </h3>
                <p
                  className="text-xs max-w-xs text-center"
                  style={{ color: "var(--text-muted)", lineHeight: 1.6 }}
                >
                  {selectedFolder
                    ? `No proofs in "${selectedFolder.name}". Create one to get started.`
                    : "This project has no proofs. Create one to begin your review workflow."}
                </p>
              </div>
            ) : (
              <div>
                {filteredProofs.map((proof) => {
                  const currentVersion =
                    proof.versions.find((v) => v.id === proof.currentVersionId) ||
                    proof.versions[proof.versions.length - 1];
                  const isSelected = selectedProofId === proof.id;
                  const isHovered = hoveredProofId === proof.id;

                  return (
                    <Link
                      key={proof.id}
                      href={`/brands/${brandId}/projects/${projectId}/proofs/${proof.id}`}
                      className="grid items-center px-4 py-2.5 text-sm transition-colors no-underline"
                      style={{
                        gridTemplateColumns: "1fr 100px 60px 80px 90px",
                        borderBottom: "1px solid var(--border-subtle)",
                        background: isSelected
                          ? "var(--accent-subtle)"
                          : isHovered
                          ? "var(--bg-overlay)"
                          : "transparent",
                        cursor: "pointer",
                      }}
                      onMouseEnter={() => setHoveredProofId(proof.id)}
                      onMouseLeave={() => setHoveredProofId(null)}
                      onClick={(e) => {
                        if (!selectedProofId || selectedProofId !== proof.id) {
                          e.preventDefault();
                          setSelectedProofId(proof.id);
                        }
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <FileTypeIcon type={currentVersion?.fileType || "pdf"} />
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate" style={{ color: "var(--text-secondary)" }}>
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

                      <div>
                        <StatusBadge status={proof.status} />
                      </div>

                      <div className="text-center">
                        <span
                          className="text-xs"
                          style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}
                        >
                          v{currentVersion?.versionNumber || 1}
                          {proof.versions.length > 1 && (
                            <span style={{ color: "var(--text-meta)" }}>
                              /{proof.versions.length}
                            </span>
                          )}
                        </span>
                      </div>

                      <div>
                        <AssigneeAvatars proof={proof} />
                      </div>

                      <div className="text-right">
                        <span
                          className="text-meta"
                          style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)" }}
                        >
                          {formatRelativeDate(proof.updatedAt)}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* -- Right Panel: Detail / Quick Info ----------------------------- */}
        {detailProof && (
          <div
            className="w-64 flex-shrink-0"
            style={{
              borderLeft: "1px solid var(--border-subtle)",
              background: "var(--bg-elevated)",
            }}
          >
            <DetailPanel
              proof={detailProof}
              brandId={brandId}
              projectId={projectId}
              onClose={() => {
                setSelectedProofId(null);
                setHoveredProofId(null);
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
