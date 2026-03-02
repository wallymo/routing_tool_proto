"use client";

import React, { useMemo, useState } from "react";
import {
  Upload,
  Users,
  ArrowUpDown,
  Send,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  GripVertical,
  Check,
  Mail,
  Trash2,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { EmailMockPreview } from "@/components/email-mock-preview";
import { useAppStore } from "@/lib/store";
import type { ProofFileType, ReviewStep } from "@/lib/types";

interface ProofSetupDialogProps {
  projectId: string;
  existingProofId?: string;
  defaultFolderId?: string;
  trigger: React.ReactNode;
}

type ReviewerRole = "reviewer" | "approver";
type SelectedReviewer = {
  userId: string;
  role: ReviewerRole;
  customMessage: string;
};

const STEP_LABELS = [
  "Folder & Naming",
  "Add Reviewers",
  "Review Order",
  "Compose & Confirm",
] as const;

const FILE_TYPES: ProofFileType[] = ["pdf", "pptx", "video", "jpg", "png"];

function fileTypeLabel(type: ProofFileType): string {
  return type === "video" ? "Video" : type.toUpperCase();
}

function fileExtension(type: ProofFileType): string {
  return type === "video" ? "mp4" : type;
}

function roleColor(role: ReviewerRole): { bg: string; text: string } {
  if (role === "approver") {
    return { bg: "var(--warning-subtle)", text: "var(--warning)" };
  }
  return { bg: "var(--accent-subtle)", text: "var(--accent)" };
}

function getDefaultMessage(name: string, proofName: string): string {
  return `Hey ${name}, please review ${proofName}.`;
}

export function ProofSetupDialog({
  projectId,
  existingProofId,
  defaultFolderId,
  trigger,
}: ProofSetupDialogProps) {
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(false);
  const [proofName, setProofName] = useState("");
  const [fileType, setFileType] = useState<ProofFileType>("pdf");
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(
    defaultFolderId ?? null
  );
  const [selectedReviewers, setSelectedReviewers] = useState<SelectedReviewer[]>(
    []
  );
  const [newGroupName, setNewGroupName] = useState("");
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [startImmediately, setStartImmediately] = useState(true);

  const users = useAppStore((s) => s.users);
  const proofs = useAppStore((s) => s.proofs);
  const folders = useAppStore((s) => s.folders);
  const projects = useAppStore((s) => s.projects);
  const brands = useAppStore((s) => s.brands);
  const reviewerGroups = useAppStore((s) => s.reviewerGroups);
  const reviewPipelines = useAppStore((s) => s.reviewPipelines);
  const createPipeline = useAppStore((s) => s.createPipeline);
  const startPipeline = useAppStore((s) => s.startPipeline);
  const addProof = useAppStore((s) => s.addProof);
  const addReviewerGroup = useAppStore((s) => s.addReviewerGroup);
  const currentUserId = useAppStore((s) => s.currentUserId);

  const project = useMemo(
    () => projects.find((p) => p.id === projectId) ?? null,
    [projects, projectId]
  );
  const brand = useMemo(
    () => brands.find((b) => b.id === project?.brandId) ?? null,
    [brands, project]
  );

  const projectFolders = useMemo(
    () =>
      folders
        .filter((folder) => folder.projectId === projectId)
        .sort((a, b) => a.order - b.order),
    [folders, projectId]
  );

  const projectMembers = useMemo(() => {
    if (!project) return [];
    return users.filter(
      (user) => project.memberIds.includes(user.id) && user.id !== currentUserId
    );
  }, [users, project, currentUserId]);

  const existingProof = useMemo(
    () =>
      existingProofId
        ? proofs.find((proof) => proof.id === existingProofId) ?? null
        : null,
    [proofs, existingProofId]
  );

  const existingProofFileType = useMemo(() => {
    if (!existingProof) return null;
    const version =
      existingProof.versions.find((v) => v.id === existingProof.currentVersionId) ??
      existingProof.versions[existingProof.versions.length - 1];
    return version?.fileType ?? null;
  }, [existingProof]);

  const projectPipelineCount = useMemo(() => {
    return reviewPipelines.filter((pipeline) =>
      proofs.some(
        (proof) => proof.id === pipeline.proofId && proof.projectId === projectId
      )
    ).length;
  }, [reviewPipelines, proofs, projectId]);

  const selectedReviewerIdSet = useMemo(
    () => new Set(selectedReviewers.map((reviewer) => reviewer.userId)),
    [selectedReviewers]
  );

  const selectedFolderName = useMemo(
    () =>
      selectedFolderId
        ? projectFolders.find((folder) => folder.id === selectedFolderId)?.name ??
          "Unknown"
        : "No folder",
    [selectedFolderId, projectFolders]
  );

  const step0Valid = proofName.trim().length > 0;
  const step1Valid = selectedReviewers.length > 0;
  const canContinue =
    step === 0 ? step0Valid : step === 1 ? step1Valid : true;

  const initializeDialog = () => {
    const startingProofName = existingProof?.name ?? "";
    const startingFileType = existingProofFileType ?? "pdf";
    const preselectedFolderId =
      existingProof?.folderId ?? defaultFolderId ?? null;

    const seededReviewers: SelectedReviewer[] = existingProof
      ? existingProof.assignees.map((assignee) => {
          const reviewer = users.find((u) => u.id === assignee.userId);
          const reviewerName = reviewer?.name ?? "there";
          return {
            userId: assignee.userId,
            role: assignee.role,
            customMessage: getDefaultMessage(
              reviewerName,
              startingProofName || "this proof"
            ),
          };
        })
      : [];

    setStep(0);
    setProofName(startingProofName);
    setFileType(startingFileType);
    setSelectedFolderId(preselectedFolderId);
    setSelectedReviewers(seededReviewers);
    setNewGroupName("");
    setShowNewGroup(false);
    setStartImmediately(true);
  };

  const resetDialog = () => {
    setStep(0);
    setProofName("");
    setFileType("pdf");
    setSelectedFolderId(defaultFolderId ?? null);
    setSelectedReviewers([]);
    setNewGroupName("");
    setShowNewGroup(false);
    setStartImmediately(true);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      initializeDialog();
      return;
    }
    resetDialog();
  };

  const addReviewer = (userId: string, role: ReviewerRole = "reviewer") => {
    const user = users.find((u) => u.id === userId);
    const message = getDefaultMessage(
      user?.name ?? "there",
      proofName.trim() || "this proof"
    );

    setSelectedReviewers((prev) => {
      if (prev.some((r) => r.userId === userId)) {
        return prev.map((r) => (r.userId === userId ? { ...r, role } : r));
      }
      return [...prev, { userId, role, customMessage: message }];
    });
  };

  const removeReviewer = (userId: string) => {
    setSelectedReviewers((prev) => prev.filter((r) => r.userId !== userId));
  };

  const addGroupMembers = (memberIds: string[]) => {
    memberIds.forEach((memberId) => {
      const isProjectMember = projectMembers.some((member) => member.id === memberId);
      if (isProjectMember) {
        addReviewer(memberId, "reviewer");
      }
    });
  };

  const moveReviewer = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= selectedReviewers.length) return;

    setSelectedReviewers((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const ensureMessages = () => {
    setSelectedReviewers((prev) =>
      prev.map((reviewer) => {
        if (reviewer.customMessage.trim()) return reviewer;
        const user = users.find((u) => u.id === reviewer.userId);
        return {
          ...reviewer,
          customMessage: getDefaultMessage(
            user?.name ?? "there",
            proofName.trim() || "this proof"
          ),
        };
      })
    );
  };

  const handleCreateGroup = () => {
    const trimmed = newGroupName.trim();
    if (!trimmed || selectedReviewers.length === 0) return;

    addReviewerGroup({
      name: trimmed,
      memberIds: selectedReviewers.map((reviewer) => reviewer.userId),
      createdBy: currentUserId,
    });
    setNewGroupName("");
    setShowNewGroup(false);
  };

  const handleNext = () => {
    if (!canContinue) return;
    if (step === 2) {
      ensureMessages();
    }
    setStep((prev) => Math.min(3, prev + 1));
  };

  const handleSubmit = () => {
    if (!proofName.trim() || selectedReviewers.length === 0) return;

    const trimmedProofName = proofName.trim();
    let proofId = existingProofId ?? null;

    if (!proofId) {
      const versionId = `pv_${Date.now().toString(36)}`;
      addProof({
        projectId,
        folderId: selectedFolderId,
        name: trimmedProofName,
        currentVersionId: versionId,
        versions: [
          {
            id: versionId,
            proofId: "",
            versionNumber: 1,
            fileType,
            fileName: `${trimmedProofName.replace(/\s+/g, "_")}.${fileExtension(fileType)}`,
            fileSize: "1.0 MB",
            uploadedBy: currentUserId,
            uploadedAt: new Date().toISOString(),
          },
        ],
        assignees: selectedReviewers.map((reviewer) => ({
          userId: reviewer.userId,
          role: reviewer.role,
          decision: "pending" as const,
        })),
        status: "draft",
        createdBy: currentUserId,
      });

      const createdProof = [...useAppStore.getState().proofs]
        .reverse()
        .find(
          (proof) =>
            proof.projectId === projectId && proof.name === trimmedProofName
        );
      proofId = createdProof?.id ?? null;
    }

    if (!proofId) return;

    const steps: ReviewStep[] = selectedReviewers.map((reviewer, index) => {
      const user = users.find((u) => u.id === reviewer.userId);
      return {
        order: index + 1,
        assigneeId: reviewer.userId,
        role: reviewer.role,
        status: "waiting",
        customMessage:
          reviewer.customMessage.trim() ||
          getDefaultMessage(user?.name ?? "there", trimmedProofName),
      };
    });

    const pipelineId = createPipeline({
      proofId,
      steps,
      currentStepIndex: 0,
      status: "not-started",
    });

    if (startImmediately) {
      startPipeline(pipelineId);
    }

    setOpen(false);
    resetDialog();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        className="max-w-[calc(100%-2rem)] p-0 sm:max-w-[640px]"
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-default)",
          color: "var(--text-primary)",
          fontFamily: "var(--font-sans)",
        }}
      >
        <DialogHeader className="px-6 pt-6 pb-2">
          <DialogTitle
            style={{
              fontFamily: "var(--font-display)",
              letterSpacing: "-0.2px",
              color: "var(--text-primary)",
            }}
          >
            {existingProofId ? "Set Up Review Pipeline" : "Create Proof + Pipeline"}
          </DialogTitle>
        </DialogHeader>

        <div
          className="mx-6 rounded-lg border px-3 py-3"
          style={{
            background: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="grid grid-cols-4 gap-2">
            {STEP_LABELS.map((label, index) => {
              const isCurrent = index === step;
              const isDone = index < step;

              return (
                <div key={label} className="text-center">
                  <div className="mx-auto mb-2 flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold">
                    <span
                      style={{
                        width: "100%",
                        height: "100%",
                        borderRadius: "999px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: `1px solid ${
                          isDone || isCurrent
                            ? "var(--accent)"
                            : "var(--border-default)"
                        }`,
                        background: isDone
                          ? "var(--accent)"
                          : isCurrent
                            ? "var(--accent-subtle)"
                            : "var(--bg-overlay)",
                        color: isDone
                          ? "var(--bg-surface)"
                          : isCurrent
                            ? "var(--accent)"
                            : "var(--text-muted)",
                      }}
                    >
                      {isDone ? <Check size={14} /> : index + 1}
                    </span>
                  </div>
                  <p
                    className="text-[11px] leading-tight"
                    style={{
                      color: isCurrent
                        ? "var(--text-primary)"
                        : "var(--text-muted)",
                      fontFamily: "var(--font-mono)",
                    }}
                  >
                    {label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="max-h-[60vh] overflow-y-auto px-6 pb-5 pt-4">
          {step === 0 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label
                  className="text-xs font-medium"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Proof name
                </label>
                <input
                  className="form-input"
                  value={proofName}
                  onChange={(event) => setProofName(event.target.value)}
                  placeholder="Q2 Launch Campaign"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  className="text-xs font-medium"
                  style={{ color: "var(--text-secondary)" }}
                >
                  File type
                </label>
                <div className="flex flex-wrap gap-2">
                  {FILE_TYPES.map((type) => {
                    const active = type === fileType;
                    return (
                      <button
                        key={type}
                        type="button"
                        className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors"
                        onClick={() => setFileType(type)}
                        style={{
                          border: `1px solid ${
                            active ? "var(--accent)" : "var(--border-subtle)"
                          }`,
                          background: active
                            ? "var(--accent-subtle)"
                            : "var(--bg-surface)",
                          color: active ? "var(--accent)" : "var(--text-muted)",
                          fontFamily: "var(--font-mono)",
                        }}
                      >
                        {active && <Check size={12} />}
                        {fileTypeLabel(type)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className="rounded-lg border border-dashed p-6 text-center"
                style={{
                  borderColor: "var(--border-default)",
                  background: "var(--bg-overlay)",
                }}
              >
                <Upload
                  size={24}
                  className="mx-auto mb-2"
                  style={{ color: "var(--accent)" }}
                />
                <p className="text-sm" style={{ color: "var(--text-primary)" }}>
                  Upload zone (mock)
                </p>
                <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  Drag files here or click to browse.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  className="text-xs font-medium"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Folder
                </label>
                <select
                  className="form-select"
                  value={selectedFolderId ?? ""}
                  onChange={(event) =>
                    setSelectedFolderId(event.target.value || null)
                  }
                >
                  <option value="">No folder</option>
                  {projectFolders.map((folder) => (
                    <option key={folder.id} value={folder.id}>
                      {folder.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3
                  className="flex items-center gap-2 text-sm font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  <Users size={14} />
                  Add Reviewers
                </h3>
                {selectedReviewers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedReviewers([])}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs"
                    style={{
                      color: "var(--error)",
                      background: "var(--error-subtle)",
                      border: "1px solid color-mix(in srgb, var(--error) 40%, transparent)",
                    }}
                  >
                    <Trash2 size={12} />
                    Clear All
                  </button>
                )}
              </div>

              {reviewerGroups.length > 0 && (
                <div
                  className="rounded-lg border p-3"
                  style={{
                    borderColor: "var(--border-subtle)",
                    background: "var(--bg-surface)",
                  }}
                >
                  <p
                    className="mb-2 text-xs"
                    style={{
                      color: "var(--text-meta)",
                      fontFamily: "var(--font-mono)",
                    }}
                  >
                    Reviewer Groups
                  </p>
                  <div className="space-y-2">
                    {reviewerGroups.map((group) => (
                      <div
                        key={group.id}
                        className="flex items-center justify-between rounded-md px-2 py-2"
                        style={{ background: "var(--bg-overlay)" }}
                      >
                        <div>
                          <p
                            className="text-sm font-medium"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {group.name}
                          </p>
                          <p
                            className="text-xs"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {group.memberIds.length} members
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => addGroupMembers(group.memberIds)}
                          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs"
                          style={{
                            border: "1px solid var(--border-default)",
                            color: "var(--accent)",
                            background: "var(--accent-subtle)",
                          }}
                        >
                          <Plus size={12} />
                          Add All
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div
                className="rounded-lg border p-3"
                style={{
                  borderColor: "var(--border-subtle)",
                  background: "var(--bg-surface)",
                }}
              >
                {!showNewGroup ? (
                  <button
                    type="button"
                    onClick={() => setShowNewGroup(true)}
                    className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs"
                    style={{
                      background: "var(--bg-overlay)",
                      border: "1px solid var(--border-default)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    <Plus size={12} />
                    Create Group
                  </button>
                ) : (
                  <div className="space-y-2">
                    <input
                      className="form-input"
                      value={newGroupName}
                      onChange={(event) => setNewGroupName(event.target.value)}
                      placeholder="Group name"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCreateGroup}
                        disabled={
                          !newGroupName.trim() || selectedReviewers.length === 0
                        }
                        className="rounded-md px-2.5 py-1.5 text-xs font-medium"
                        style={{
                          background:
                            newGroupName.trim() && selectedReviewers.length > 0
                              ? "var(--accent)"
                              : "var(--bg-overlay)",
                          color:
                            newGroupName.trim() && selectedReviewers.length > 0
                              ? "var(--bg-surface)"
                              : "var(--text-disabled)",
                          border: "1px solid transparent",
                        }}
                      >
                        Save Group
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowNewGroup(false);
                          setNewGroupName("");
                        }}
                        className="rounded-md px-2.5 py-1.5 text-xs"
                        style={{
                          background: "var(--bg-overlay)",
                          border: "1px solid var(--border-default)",
                          color: "var(--text-muted)",
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                    <p className="text-xs" style={{ color: "var(--text-meta)" }}>
                      Group saves currently selected reviewers.
                    </p>
                  </div>
                )}
              </div>

              <div
                className="rounded-lg border"
                style={{
                  borderColor: "var(--border-subtle)",
                  background: "var(--bg-surface)",
                }}
              >
                {projectMembers.length === 0 ? (
                  <p className="p-3 text-sm" style={{ color: "var(--text-muted)" }}>
                    No project members available.
                  </p>
                ) : (
                  projectMembers.map((member, index) => {
                    const selected = selectedReviewerIdSet.has(member.id);
                    const selectedReviewer = selectedReviewers.find(
                      (reviewer) => reviewer.userId === member.id
                    );

                    return (
                      <div
                        key={member.id}
                        className="flex items-center gap-3 px-3 py-2"
                        style={{
                          borderBottom:
                            index < projectMembers.length - 1
                              ? "1px solid var(--border-subtle)"
                              : "none",
                          background: selected
                            ? "var(--bg-overlay)"
                            : "var(--bg-surface)",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={(event) =>
                            event.target.checked
                              ? addReviewer(member.id, "reviewer")
                              : removeReviewer(member.id)
                          }
                          style={{ accentColor: "var(--accent)" }}
                        />
                        <div
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold"
                          style={{
                            background: "var(--accent-subtle)",
                            color: "var(--accent)",
                            fontFamily: "var(--font-mono)",
                          }}
                        >
                          {member.initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p
                            className="truncate text-sm"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {member.name}
                          </p>
                          <p className="truncate text-xs" style={{ color: "var(--text-meta)" }}>
                            {member.email}
                          </p>
                        </div>

                        {selected && selectedReviewer && (
                          <select
                            className="form-select w-auto min-w-[110px]"
                            value={selectedReviewer.role}
                            onChange={(event) =>
                              addReviewer(
                                member.id,
                                event.target.value as ReviewerRole
                              )
                            }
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

              {selectedReviewers.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedReviewers.map((reviewer) => {
                    const user = users.find((u) => u.id === reviewer.userId);
                    const colors = roleColor(reviewer.role);
                    return (
                      <span
                        key={reviewer.userId}
                        className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs"
                        style={{
                          background: colors.bg,
                          color: colors.text,
                          border: "1px solid color-mix(in srgb, currentColor 45%, transparent)",
                        }}
                      >
                        {user?.name ?? "Unknown"} ({reviewer.role})
                        <button
                          type="button"
                          onClick={() => removeReviewer(reviewer.userId)}
                          className="inline-flex"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3
                className="flex items-center gap-2 text-sm font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                <ArrowUpDown size={14} />
                Review Order
              </h3>

              <div className="space-y-2">
                {selectedReviewers.map((reviewer, index) => {
                  const user = users.find((u) => u.id === reviewer.userId);
                  const colors = roleColor(reviewer.role);

                  return (
                    <div key={reviewer.userId}>
                      <div
                        className="flex items-center gap-3 rounded-lg border px-3 py-2"
                        style={{
                          borderColor: "var(--border-subtle)",
                          background: "var(--bg-surface)",
                        }}
                      >
                        <div style={{ color: "var(--text-muted)" }}>
                          <GripVertical size={14} />
                        </div>
                        <div
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold"
                          style={{
                            background: "var(--bg-overlay)",
                            color: "var(--text-meta)",
                            fontFamily: "var(--font-mono)",
                          }}
                        >
                          {index + 1}
                        </div>
                        <div
                          className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold"
                          style={{
                            background: "var(--accent-subtle)",
                            color: "var(--accent)",
                            fontFamily: "var(--font-mono)",
                          }}
                        >
                          {user?.initials ?? "?"}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p
                            className="truncate text-sm font-medium"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {user?.name ?? "Unknown"}
                          </p>
                        </div>
                        <span
                          className="rounded px-1.5 py-0.5 text-[11px] font-medium"
                          style={{
                            background: colors.bg,
                            color: colors.text,
                            fontFamily: "var(--font-mono)",
                          }}
                        >
                          {reviewer.role}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveReviewer(index, -1)}
                            disabled={index === 0}
                            className="rounded p-1"
                            style={{
                              background: "var(--bg-overlay)",
                              border: "1px solid var(--border-default)",
                              color:
                                index === 0
                                  ? "var(--text-disabled)"
                                  : "var(--text-secondary)",
                            }}
                          >
                            <ChevronUp size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveReviewer(index, 1)}
                            disabled={index === selectedReviewers.length - 1}
                            className="rounded p-1"
                            style={{
                              background: "var(--bg-overlay)",
                              border: "1px solid var(--border-default)",
                              color:
                                index === selectedReviewers.length - 1
                                  ? "var(--text-disabled)"
                                  : "var(--text-secondary)",
                            }}
                          >
                            <ChevronDown size={12} />
                          </button>
                        </div>
                      </div>

                      {index < selectedReviewers.length - 1 && (
                        <div className="flex items-center justify-center py-1.5">
                          <ArrowUpDown
                            size={12}
                            style={{ color: "var(--text-meta)" }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div
                className="rounded-lg border p-3"
                style={{
                  borderColor: "var(--border-subtle)",
                  background: "var(--bg-overlay)",
                }}
              >
                <p
                  className="mb-1 text-xs"
                  style={{
                    color: "var(--text-meta)",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  Flow Preview
                </p>
                <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                  {selectedReviewers
                    .map((reviewer, index) => {
                      const user = users.find((u) => u.id === reviewer.userId);
                      return `${index + 1}. ${user?.name ?? "Unknown"} (${reviewer.role})`;
                    })
                    .join(" → ")}
                </p>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3
                className="flex items-center gap-2 text-sm font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                <Send size={14} />
                Compose & Confirm
              </h3>

              <div className="space-y-3">
                {selectedReviewers.map((reviewer) => {
                  const user = users.find((u) => u.id === reviewer.userId);
                  const defaultMessage = getDefaultMessage(
                    user?.name ?? "there",
                    proofName.trim() || "this proof"
                  );
                  const value = reviewer.customMessage || defaultMessage;

                  return (
                    <div
                      key={reviewer.userId}
                      className="rounded-lg border p-3"
                      style={{
                        borderColor: "var(--border-subtle)",
                        background: "var(--bg-surface)",
                      }}
                    >
                      <div className="mb-2 flex items-center gap-2">
                        <Mail size={13} style={{ color: "var(--accent)" }} />
                        <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                          Message to {user?.name ?? "Unknown"}
                        </p>
                      </div>
                      <textarea
                        className="form-input min-h-[86px] resize-y"
                        value={value}
                        onChange={(event) =>
                          setSelectedReviewers((prev) =>
                            prev.map((item) =>
                              item.userId === reviewer.userId
                                ? { ...item, customMessage: event.target.value }
                                : item
                            )
                          )
                        }
                      />
                      <div className="mt-3">
                        <EmailMockPreview
                          brandName={brand?.name}
                          toName={user?.name ?? "Reviewer"}
                          toEmail={user?.email ?? ""}
                          proofName={proofName.trim() || "Untitled Proof"}
                          customMessage={value}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                className="rounded-lg border p-3"
                style={{
                  borderColor: "var(--border-default)",
                  background: "var(--bg-overlay)",
                }}
              >
                <p
                  className="mb-2 text-xs"
                  style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)" }}
                >
                  Summary
                </p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <p style={{ color: "var(--text-secondary)" }}>Proof</p>
                  <p style={{ color: "var(--text-primary)" }}>{proofName.trim()}</p>
                  <p style={{ color: "var(--text-secondary)" }}>File type</p>
                  <p style={{ color: "var(--text-primary)" }}>{fileTypeLabel(fileType)}</p>
                  <p style={{ color: "var(--text-secondary)" }}>Folder</p>
                  <p style={{ color: "var(--text-primary)" }}>{selectedFolderName}</p>
                  <p style={{ color: "var(--text-secondary)" }}>Steps</p>
                  <p style={{ color: "var(--text-primary)" }}>{selectedReviewers.length}</p>
                  <p style={{ color: "var(--text-secondary)" }}>Project pipelines</p>
                  <p style={{ color: "var(--text-primary)" }}>{projectPipelineCount}</p>
                </div>
              </div>

              <div
                className="rounded-lg border p-3"
                style={{
                  borderColor: "var(--border-subtle)",
                  background: "var(--bg-surface)",
                }}
              >
                <p className="mb-2 text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                  Launch preference
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStartImmediately(true)}
                    className="rounded-md px-3 py-2 text-xs font-medium"
                    style={{
                      background: startImmediately
                        ? "var(--accent-subtle)"
                        : "var(--bg-overlay)",
                      border: `1px solid ${
                        startImmediately ? "var(--accent)" : "var(--border-default)"
                      }`,
                      color: startImmediately ? "var(--accent)" : "var(--text-muted)",
                    }}
                  >
                    Start Now
                  </button>
                  <button
                    type="button"
                    onClick={() => setStartImmediately(false)}
                    className="rounded-md px-3 py-2 text-xs font-medium"
                    style={{
                      background: !startImmediately
                        ? "var(--bg-overlay)"
                        : "var(--bg-surface)",
                      border: `1px solid ${
                        !startImmediately ? "var(--border-default)" : "var(--border-subtle)"
                      }`,
                      color: !startImmediately
                        ? "var(--text-primary)"
                        : "var(--text-muted)",
                    }}
                  >
                    Save Draft
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div
          className="flex items-center justify-between border-t px-6 py-4"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <button
            type="button"
            onClick={() => setStep((prev) => Math.max(0, prev - 1))}
            disabled={step === 0}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm"
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-default)",
              color: step === 0 ? "var(--text-disabled)" : "var(--text-secondary)",
            }}
          >
            <ChevronLeft size={14} />
            Back
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={!canContinue}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium"
              style={{
                background: canContinue ? "var(--accent)" : "var(--bg-overlay)",
                color: canContinue ? "var(--bg-surface)" : "var(--text-disabled)",
                border: "1px solid transparent",
              }}
            >
              Next
              <ChevronRight size={14} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium"
              style={{
                background: startImmediately ? "var(--accent)" : "var(--bg-overlay)",
                color: startImmediately ? "var(--bg-surface)" : "var(--text-primary)",
                border: `1px solid ${
                  startImmediately ? "transparent" : "var(--border-default)"
                }`,
              }}
            >
              <Send size={14} />
              {startImmediately ? "Start Pipeline" : "Save Draft"}
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
