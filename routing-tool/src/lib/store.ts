// ────────────────────────────────────────────────────────────
// store.ts  –  Zustand store with localStorage persistence
// ────────────────────────────────────────────────────────────

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type {
  UserRole,
  User,
  Brand,
  Project,
  Folder,
  Proof,
  ProofVersion,
  Comment,
  ActivityEvent,
  ActivityEventType,
  Notification,
  GuestSession,
  UploadLink,
  DecisionState,
  ReviewPipeline,
  ReviewerGroup,
  ReviewDecision,
  ReviewStep,
} from './types';
import {
  DEFAULT_WHITE_LABEL,
  normalizeHexColor,
  type WhiteLabelSettings,
} from "./white-label";

import { getInitialData } from './mock-data';

// ── ID generation ──────────────────────────────────────────

let idCounter = Date.now();

function genId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${idCounter.toString(36)}`;
}

function now(): string {
  return new Date().toISOString();
}

export interface AuthSession {
  isAuthenticated: boolean;
  email: string;
  role: UserRole;
  userId: string;
  signedInAt: string;
}

// ── Store interface ────────────────────────────────────────

export interface AppState {
  // Current user / role
  currentRole: UserRole;
  currentUserId: string;
  authSession: AuthSession | null;
  setRole: (role: UserRole) => void;
  mockSignIn: (email: string, role: UserRole) => { ok: true } | { ok: false; error: string };

  // Data collections
  users: User[];
  brands: Brand[];
  projects: Project[];
  folders: Folder[];
  proofs: Proof[];
  comments: Comment[];
  activityEvents: ActivityEvent[];
  notifications: Notification[];
  guestSessions: GuestSession[];
  uploadLinks: UploadLink[];
  reviewPipelines: ReviewPipeline[];
  reviewerGroups: ReviewerGroup[];
  whiteLabel: WhiteLabelSettings;

  // Actions
  addComment: (comment: Omit<Comment, 'id' | 'createdAt'>) => void;
  toggleCommentCompleted: (commentId: string, userId: string) => void;
  updateDecision: (proofId: string, userId: string, decision: DecisionState) => void;
  addProof: (proof: Omit<Proof, 'id' | 'createdAt' | 'updatedAt'>) => void;
  addVersion: (proofId: string, version: Omit<ProofVersion, 'id'>) => void;
  renameProof: (proofId: string, name: string) => void;
  deleteProof: (proofId: string) => void;
  duplicateProof: (proofId: string, includeComments: boolean) => void;
  addActivityEvent: (event: Omit<ActivityEvent, 'id' | 'createdAt'>) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationRead: (notificationId: string) => void;
  setGuestEmail: (token: string, email: string) => void;
  addFolder: (folder: Omit<Folder, 'id'>) => void;
  renameFolder: (folderId: string, name: string) => void;
  deleteFolder: (folderId: string) => void;
  sendForReview: (proofId: string) => void;
  setWhiteLabel: (updates: Partial<WhiteLabelSettings>) => void;
  applyWhiteLabel: () => void;
  revertWhiteLabel: () => void;
  // Pipeline actions
  createPipeline: (pipeline: Omit<ReviewPipeline, 'id' | 'createdAt'>) => string;
  startPipeline: (pipelineId: string) => void;
  advancePipeline: (pipelineId: string) => void;
  skipPipelineStep: (pipelineId: string) => void;
  updatePipelineDecision: (pipelineId: string, assigneeId: string, decision: ReviewDecision) => void;
  addReviewerGroup: (group: Omit<ReviewerGroup, 'id'>) => void;
  deleteReviewerGroup: (groupId: string) => void;
  sendCustomMessage: (proofId: string, toUserId: string, message: string) => void;
  changeProofPm: (proofId: string, newPmId: string) => void;

  // Reset
  resetData: () => void;
}

// ── Helpers to look up user names ──────────────────────────

function getUserName(users: User[], userId: string): string {
  return users.find((u) => u.id === userId)?.name ?? 'Unknown';
}

// ── Initial state (without actions) ────────────────────────

function buildInitialState() {
  const data = getInitialData();
  return {
    currentRole: 'pm' as UserRole,
    currentUserId: 'u1',
    authSession: null,
    whiteLabel: DEFAULT_WHITE_LABEL,
    ...data,
  };
}

// ── Store ──────────────────────────────────────────────────

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...buildInitialState(),

      // ── Set role ───────────────────────────────────────

      setRole: (role: UserRole) => {
        // Map role to a default user for that role
        const roleUserMap: Record<UserRole, string> = {
          pm: 'u1',
          'content-art': 'u2',
          'review-only': 'u3',
        };
        const nextUserId = roleUserMap[role];
        const existingSession = get().authSession;
        set({
          currentRole: role,
          currentUserId: nextUserId,
          authSession: existingSession
            ? {
                ...existingSession,
                role,
                userId: nextUserId,
              }
            : existingSession,
        });
      },

      mockSignIn: (email, role) => {
        const normalizedEmail = email.trim().toLowerCase();
        if (!normalizedEmail || !normalizedEmail.includes("@")) {
          return { ok: false as const, error: "Enter a valid email address" };
        }

        const state = get();
        const fallbackUserByRole: Record<UserRole, string> = {
          pm: 'u1',
          'content-art': 'u2',
          'review-only': 'u3',
        };

        const matchedUser =
          state.users.find(
            (user) => user.role === role && user.email.toLowerCase() === normalizedEmail
          ) ??
          state.users.find((user) => user.id === fallbackUserByRole[role]);

        if (!matchedUser) {
          return { ok: false as const, error: `No configured demo user for role "${role}"` };
        }

        set({
          currentRole: role,
          currentUserId: matchedUser.id,
          authSession: {
            isAuthenticated: true,
            email: normalizedEmail,
            role,
            userId: matchedUser.id,
            signedInAt: now(),
          },
        });

        return { ok: true as const };
      },

      // ── Add comment ───────────────────────────────────

      addComment: (comment) => {
        const id = genId('c');
        const createdAt = now();
        const newComment: Comment = { ...comment, id, createdAt };
        const state = get();
        const userName = getUserName(state.users, comment.userId);
        const proof = state.proofs.find((p) => p.id === comment.proofId);

        // Activity event
        const activityEvent: ActivityEvent = {
          id: genId('ae'),
          type: 'comment-added',
          userId: comment.userId,
          proofId: comment.proofId,
          message: `${userName} commented on "${proof?.name ?? 'a proof'}"`,
          createdAt,
        };

        // Notifications for mentioned users
        const mentionNotifications: Notification[] = comment.mentions.map((mentionedUserId) => ({
          id: genId('n'),
          userId: mentionedUserId,
          type: 'mention' as const,
          title: 'You were mentioned',
          message: `${userName} mentioned you in "${proof?.name ?? 'a proof'}"`,
          proofId: comment.proofId,
          read: false,
          createdAt,
        }));

        set({
          comments: [...state.comments, newComment],
          activityEvents: [...state.activityEvents, activityEvent],
          notifications: [...state.notifications, ...mentionNotifications],
        });
      },

      // ── Toggle comment completed ──────────────────────

      toggleCommentCompleted: (commentId, userId) => {
        const state = get();
        const comment = state.comments.find((c) => c.id === commentId);
        if (!comment) return;

        const wasCompleted = comment.isCompleted;

        set({
          comments: state.comments.map((c) =>
            c.id === commentId
              ? {
                  ...c,
                  isCompleted: !wasCompleted,
                  completedBy: wasCompleted ? undefined : userId,
                }
              : c
          ),
        });
      },

      // ── Update decision ───────────────────────────────

      updateDecision: (proofId, userId, decision) => {
        const state = get();
        const proof = state.proofs.find((p) => p.id === proofId);
        if (!proof) return;

        const userName = getUserName(state.users, userId);
        const createdAt = now();

        // Update the assignee's decision
        const updatedAssignees = proof.assignees.map((a) =>
          a.userId === userId
            ? { ...a, decision, decidedAt: createdAt }
            : a
        );

        // Derive proof-level status from all assignee decisions
        const allDecisions = updatedAssignees.map((a) => a.decision);
        let proofStatus: Proof['status'] = 'in-review';
        if (allDecisions.some((d) => d === 'changes-requested')) {
          proofStatus = 'changes-requested';
        } else if (allDecisions.every((d) => d === 'approved')) {
          proofStatus = 'approved';
        }

        // Activity event
        const decisionLabel =
          decision === 'approved'
            ? 'approved'
            : decision === 'changes-requested'
              ? 'requested changes on'
              : 'set pending on';

        const activityEvent: ActivityEvent = {
          id: genId('ae'),
          type: 'decision-made',
          userId,
          proofId,
          message: `${userName} ${decisionLabel} "${proof.name}"`,
          metadata: { decision },
          createdAt,
        };

        // Notify the PM who created the proof
        const notifyUserId = proof.createdBy;
        const notification: Notification = {
          id: genId('n'),
          userId: notifyUserId,
          type: 'decision',
          title: decision === 'approved' ? 'Proof approved' : 'Changes requested',
          message: `${userName} ${decisionLabel} "${proof.name}"`,
          proofId,
          read: false,
          createdAt,
        };

        set({
          proofs: state.proofs.map((p) =>
            p.id === proofId
              ? { ...p, assignees: updatedAssignees, status: proofStatus, updatedAt: createdAt }
              : p
          ),
          activityEvents: [...state.activityEvents, activityEvent],
          notifications: [...state.notifications, notification],
        });
      },

      // ── Add proof ─────────────────────────────────────

      addProof: (proof) => {
        const id = genId('proof');
        const createdAt = now();
        const newProof: Proof = { ...proof, id, createdAt, updatedAt: createdAt };
        const state = get();
        const userName = getUserName(state.users, proof.createdBy);

        const activityEvent: ActivityEvent = {
          id: genId('ae'),
          type: 'proof-created',
          userId: proof.createdBy,
          proofId: id,
          projectId: proof.projectId,
          message: `${userName} created "${proof.name}"`,
          createdAt,
        };

        // Update project proof count
        const updatedProjects = state.projects.map((p) =>
          p.id === proof.projectId
            ? { ...p, proofCount: p.proofCount + 1, updatedAt: createdAt }
            : p
        );

        set({
          proofs: [...state.proofs, newProof],
          projects: updatedProjects,
          activityEvents: [...state.activityEvents, activityEvent],
        });
      },

      // ── Add version ───────────────────────────────────

      addVersion: (proofId, version) => {
        const id = genId('pv');
        const newVersion: ProofVersion = { ...version, id };
        const state = get();
        const proof = state.proofs.find((p) => p.id === proofId);
        if (!proof) return;

        const userName = getUserName(state.users, version.uploadedBy);
        const createdAt = now();

        const activityEvent: ActivityEvent = {
          id: genId('ae'),
          type: 'version-added',
          userId: version.uploadedBy,
          proofId,
          message: `${userName} uploaded v${version.versionNumber} of "${proof.name}"`,
          createdAt,
        };

        // Notify all assignees about the new version
        const versionNotifications: Notification[] = proof.assignees
          .filter((a) => a.userId !== version.uploadedBy)
          .map((a) => ({
            id: genId('n'),
            userId: a.userId,
            type: 'upload' as const,
            title: 'New version uploaded',
            message: `${userName} uploaded v${version.versionNumber} of "${proof.name}"`,
            proofId,
            read: false,
            createdAt,
          }));

        set({
          proofs: state.proofs.map((p) =>
            p.id === proofId
              ? {
                  ...p,
                  versions: [...p.versions, newVersion],
                  currentVersionId: id,
                  updatedAt: createdAt,
                }
              : p
          ),
          activityEvents: [...state.activityEvents, activityEvent],
          notifications: [...state.notifications, ...versionNotifications],
        });
      },

      // ── Rename proof ──────────────────────────────────

      renameProof: (proofId, name) => {
        const state = get();
        const proof = state.proofs.find((p) => p.id === proofId);
        if (!proof) return;

        const userName = getUserName(state.users, state.currentUserId);
        const createdAt = now();

        const activityEvent: ActivityEvent = {
          id: genId('ae'),
          type: 'proof-renamed',
          userId: state.currentUserId,
          proofId,
          message: `${userName} renamed "${proof.name}" to "${name}"`,
          metadata: { oldName: proof.name, newName: name },
          createdAt,
        };

        set({
          proofs: state.proofs.map((p) =>
            p.id === proofId ? { ...p, name, updatedAt: createdAt } : p
          ),
          activityEvents: [...state.activityEvents, activityEvent],
        });
      },

      // ── Delete proof ──────────────────────────────────

      deleteProof: (proofId) => {
        const state = get();
        const proof = state.proofs.find((p) => p.id === proofId);
        if (!proof) return;

        const userName = getUserName(state.users, state.currentUserId);
        const createdAt = now();

        const activityEvent: ActivityEvent = {
          id: genId('ae'),
          type: 'proof-deleted',
          userId: state.currentUserId,
          proofId,
          projectId: proof.projectId,
          message: `${userName} deleted "${proof.name}"`,
          createdAt,
        };

        // Update project proof count
        const updatedProjects = state.projects.map((p) =>
          p.id === proof.projectId
            ? { ...p, proofCount: Math.max(0, p.proofCount - 1), updatedAt: createdAt }
            : p
        );

        set({
          proofs: state.proofs.filter((p) => p.id !== proofId),
          comments: state.comments.filter((c) => c.proofId !== proofId),
          projects: updatedProjects,
          activityEvents: [...state.activityEvents, activityEvent],
        });
      },

      // ── Duplicate proof ───────────────────────────────

      duplicateProof: (proofId, includeComments) => {
        const state = get();
        const original = state.proofs.find((p) => p.id === proofId);
        if (!original) return;

        const newProofId = genId('proof');
        const createdAt = now();
        const userName = getUserName(state.users, state.currentUserId);

        // Deep-copy versions with new IDs
        const versionIdMap: Record<string, string> = {};
        const newVersions = original.versions.map((v) => {
          const newVersionId = genId('pv');
          versionIdMap[v.id] = newVersionId;
          return { ...v, id: newVersionId, proofId: newProofId };
        });

        const newProof: Proof = {
          ...original,
          id: newProofId,
          name: `${original.name} (Copy)`,
          currentVersionId: versionIdMap[original.currentVersionId] ?? newVersions[newVersions.length - 1].id,
          versions: newVersions,
          assignees: original.assignees.map((a) => ({ ...a, decision: 'pending' as const, decidedAt: undefined })),
          status: 'draft',
          createdBy: state.currentUserId,
          createdAt,
          updatedAt: createdAt,
          guestToken: undefined,
          uploadToken: undefined,
        };

        // Optionally copy comments
        let newComments: Comment[] = [];
        if (includeComments) {
          const originalComments = state.comments.filter((c) => c.proofId === proofId);
          const commentIdMap: Record<string, string> = {};
          newComments = originalComments.map((c) => {
            const newCommentId = genId('c');
            commentIdMap[c.id] = newCommentId;
            return {
              ...c,
              id: newCommentId,
              proofId: newProofId,
              versionId: versionIdMap[c.versionId] ?? c.versionId,
              parentId: c.parentId ? (commentIdMap[c.parentId] ?? c.parentId) : null,
              isCompleted: false,
              completedBy: undefined,
              createdAt,
            };
          });
        }

        const activityEvent: ActivityEvent = {
          id: genId('ae'),
          type: 'proof-created',
          userId: state.currentUserId,
          proofId: newProofId,
          projectId: original.projectId,
          message: `${userName} duplicated "${original.name}"`,
          metadata: { duplicatedFrom: proofId },
          createdAt,
        };

        // Update project proof count
        const updatedProjects = state.projects.map((p) =>
          p.id === original.projectId
            ? { ...p, proofCount: p.proofCount + 1, updatedAt: createdAt }
            : p
        );

        set({
          proofs: [...state.proofs, newProof],
          comments: [...state.comments, ...newComments],
          projects: updatedProjects,
          activityEvents: [...state.activityEvents, activityEvent],
        });
      },

      // ── Add activity event ────────────────────────────

      addActivityEvent: (event) => {
        const id = genId('ae');
        const createdAt = now();
        const newEvent: ActivityEvent = { ...event, id, createdAt };

        set((state) => ({
          activityEvents: [...state.activityEvents, newEvent],
        }));
      },

      // ── Add notification ──────────────────────────────

      addNotification: (notification) => {
        const id = genId('n');
        const createdAt = now();
        const newNotification: Notification = { ...notification, id, createdAt, read: false };

        set((state) => ({
          notifications: [...state.notifications, newNotification],
        }));
      },

      // ── Mark notification read ────────────────────────

      markNotificationRead: (notificationId) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === notificationId ? { ...n, read: true } : n
          ),
        }));
      },

      // ── Set guest email ───────────────────────────────

      setGuestEmail: (token, email) => {
        set((state) => ({
          guestSessions: state.guestSessions.map((gs) =>
            gs.token === token ? { ...gs, email } : gs
          ),
        }));
      },

      // ── Add folder ────────────────────────────────

      addFolder: (folder) => {
        const id = genId('folder');
        const newFolder: Folder = { ...folder, id };
        set((state) => ({
          folders: [...state.folders, newFolder],
        }));
      },

      // ── Rename folder ──────────────────────────────

      renameFolder: (folderId, name) => {
        set((state) => ({
          folders: state.folders.map((f) =>
            f.id === folderId ? { ...f, name } : f
          ),
        }));
      },

      // ── Delete folder ──────────────────────────────

      deleteFolder: (folderId) => {
        set((state) => {
          const folder = state.folders.find((f) => f.id === folderId);
          if (!folder) return {};

          // Reparent child folders to deleted folder's parent
          const updatedFolders = state.folders
            .filter((f) => f.id !== folderId)
            .map((f) =>
              f.parentId === folderId ? { ...f, parentId: folder.parentId } : f
            );

          // Clear folderId refs on proofs that were in this folder
          const updatedProofs = state.proofs.map((p) =>
            p.folderId === folderId ? { ...p, folderId: null } : p
          );

          return { folders: updatedFolders, proofs: updatedProofs };
        });
      },

      // ── Send for review ────────────────────────────

      sendForReview: (proofId) => {
        const state = get();
        const proof = state.proofs.find((p) => p.id === proofId);
        if (!proof) return;

        const userName = getUserName(state.users, state.currentUserId);
        const createdAt = now();

        // Find pending assignees
        const pendingAssignees = proof.assignees.filter(
          (a) => a.decision === 'pending'
        );
        if (pendingAssignees.length === 0) return;

        // Create notifications for each pending assignee
        const reviewNotifications: Notification[] = pendingAssignees.map((a) => ({
          id: genId('n'),
          userId: a.userId,
          type: 'review-request' as const,
          title: 'Review requested',
          message: `${userName} sent "${proof.name}" for your review`,
          proofId,
          read: false,
          createdAt,
        }));

        // Activity event
        const activityEvent: ActivityEvent = {
          id: genId('ae'),
          type: 'sent-for-review',
          userId: state.currentUserId,
          proofId,
          projectId: proof.projectId,
          message: `${userName} sent "${proof.name}" for review to ${pendingAssignees.length} assignee${pendingAssignees.length > 1 ? 's' : ''}`,
          createdAt,
        };

        // Transition draft → in-review
        const updatedProofs = state.proofs.map((p) =>
          p.id === proofId && p.status === 'draft'
            ? { ...p, status: 'in-review' as const, updatedAt: createdAt }
            : p.id === proofId
              ? { ...p, updatedAt: createdAt }
              : p
        );

        set({
          proofs: updatedProofs,
          notifications: [...state.notifications, ...reviewNotifications],
          activityEvents: [...state.activityEvents, activityEvent],
        });
      },

      // ── White label settings ────────────────────────

      setWhiteLabel: (updates) => {
        set((state) => {
          const normalizedPrimary =
            updates.primaryColor !== undefined
              ? normalizeHexColor(updates.primaryColor) ?? state.whiteLabel.primaryColor
              : state.whiteLabel.primaryColor;

          const normalizedName =
            updates.brandName !== undefined
              ? updates.brandName.trim() || state.whiteLabel.brandName
              : state.whiteLabel.brandName;

          return {
            whiteLabel: {
              ...state.whiteLabel,
              ...updates,
              primaryColor: normalizedPrimary,
              brandName: normalizedName,
            },
          };
        });
      },

      applyWhiteLabel: () => {
        set((state) => ({
          whiteLabel: {
            ...state.whiteLabel,
            mode: "custom",
            isApplied: true,
            primaryColor:
              normalizeHexColor(state.whiteLabel.primaryColor) ??
              DEFAULT_WHITE_LABEL.primaryColor,
          },
        }));
      },

      revertWhiteLabel: () => {
        set((state) => ({
          whiteLabel: {
            ...state.whiteLabel,
            mode: "default",
            isApplied: false,
          },
        }));
      },

      createPipeline: (pipeline) => {
        const id = genId('pipe');
        const createdAt = now();
        const newPipeline: ReviewPipeline = { ...pipeline, id, createdAt };
        const state = get();
        const updatedProofs = state.proofs.map((p) =>
          p.id === pipeline.proofId ? { ...p, pipelineId: id } : p
        );
        set({
          reviewPipelines: [...state.reviewPipelines, newPipeline],
          proofs: updatedProofs,
        });
        return id;
      },

      startPipeline: (pipelineId) => {
        const state = get();
        const pipeline = state.reviewPipelines.find((p) => p.id === pipelineId);
        if (!pipeline || pipeline.status !== 'not-started') return;
        if (pipeline.steps.length === 0) return;
        const createdAt = now();
        const firstStep: ReviewStep = pipeline.steps[0];
        const userName = getUserName(state.users, state.currentUserId);
        const proof = state.proofs.find((p) => p.id === pipeline.proofId);
        const updatedSteps = pipeline.steps.map((s, i) =>
          i === 0 ? { ...s, status: 'active' as const, notifiedAt: createdAt } : s
        );
        const notification: Notification = {
          id: genId('n'),
          userId: firstStep.assigneeId,
          type: 'pipeline-turn',
          title: "It's your turn to review",
          message: firstStep.customMessage || userName + ' sent "' + (proof?.name ?? 'a proof') + '" for your review',
          proofId: pipeline.proofId,
          read: false,
          createdAt,
        };
        const activityEvent: ActivityEvent = {
          id: genId('ae'),
          type: 'pipeline-started',
          userId: state.currentUserId,
          proofId: pipeline.proofId,
          message: userName + ' started review pipeline for "' + (proof?.name ?? 'a proof') + '"',
          createdAt,
        };
        set({
          reviewPipelines: state.reviewPipelines.map((p) =>
            p.id === pipelineId
              ? { ...p, steps: updatedSteps, status: 'in-progress', startedAt: createdAt }
              : p
          ),
          proofs: state.proofs.map((p) =>
            p.id === pipeline.proofId && p.status === 'draft'
              ? { ...p, status: 'in-review' as const, updatedAt: createdAt }
              : p
          ),
          notifications: [...state.notifications, notification],
          activityEvents: [...state.activityEvents, activityEvent],
        });
      },

      advancePipeline: (pipelineId) => {
        const state = get();
        const pipeline = state.reviewPipelines.find((p) => p.id === pipelineId);
        if (!pipeline || pipeline.status !== 'in-progress') return;
        const nextIndex = pipeline.currentStepIndex + 1;
        const createdAt = now();
        const proof = state.proofs.find((p) => p.id === pipeline.proofId);
        const userName = getUserName(state.users, state.currentUserId);
        if (nextIndex >= pipeline.steps.length) {
          set({
            reviewPipelines: state.reviewPipelines.map((p) =>
              p.id === pipelineId ? { ...p, status: 'completed' } : p
            ),
            proofs: state.proofs.map((p) =>
              p.id === pipeline.proofId ? { ...p, status: 'approved' as const, updatedAt: createdAt } : p
            ),
            notifications: [
              ...state.notifications,
              {
                id: genId('n'),
                userId: proof?.createdBy ?? state.currentUserId,
                type: 'decision' as const,
                title: 'Pipeline complete',
                message: 'All reviewers have completed their review of "' + (proof?.name ?? 'a proof') + '"',
                proofId: pipeline.proofId,
                read: false,
                createdAt,
              },
            ],
            activityEvents: [
              ...state.activityEvents,
              {
                id: genId('ae'),
                type: 'pipeline-advanced' as ActivityEventType,
                userId: state.currentUserId,
                proofId: pipeline.proofId,
                message: 'Review pipeline completed for "' + (proof?.name ?? 'a proof') + '"',
                createdAt,
              },
            ],
          });
          return;
        }
        const nextStep: ReviewStep = pipeline.steps[nextIndex];
        const updatedSteps = pipeline.steps.map((s, i) =>
          i === nextIndex ? { ...s, status: 'active' as const, notifiedAt: createdAt } : s
        );
        const notification: Notification = {
          id: genId('n'),
          userId: nextStep.assigneeId,
          type: 'pipeline-turn',
          title: "It's your turn to review",
          message: nextStep.customMessage || 'Your review is needed on "' + (proof?.name ?? 'a proof') + '"',
          proofId: pipeline.proofId,
          read: false,
          createdAt,
        };
        set({
          reviewPipelines: state.reviewPipelines.map((p) =>
            p.id === pipelineId
              ? { ...p, steps: updatedSteps, currentStepIndex: nextIndex }
              : p
          ),
          notifications: [...state.notifications, notification],
          activityEvents: [
            ...state.activityEvents,
            {
              id: genId('ae'),
              type: 'pipeline-advanced' as ActivityEventType,
              userId: state.currentUserId,
              proofId: pipeline.proofId,
              message: 'Pipeline advanced to step ' + (nextIndex + 1) + ' for "' + (proof?.name ?? 'a proof') + '"',
              createdAt,
            },
          ],
        });
      },

      skipPipelineStep: (pipelineId) => {
        const state = get();
        const pipeline = state.reviewPipelines.find((p) => p.id === pipelineId);
        if (!pipeline || pipeline.status !== 'in-progress') return;
        const updatedSteps = pipeline.steps.map((s, i) =>
          i === pipeline.currentStepIndex ? { ...s, status: 'skipped' as const } : s
        );
        set({
          reviewPipelines: state.reviewPipelines.map((p) =>
            p.id === pipelineId ? { ...p, steps: updatedSteps } : p
          ),
        });
        get().advancePipeline(pipelineId);
      },

      updatePipelineDecision: (pipelineId, assigneeId, decision) => {
        const state = get();
        const pipeline = state.reviewPipelines.find((p) => p.id === pipelineId);
        if (!pipeline) return;
        const stepIndex = pipeline.steps.findIndex(
          (s) => s.assigneeId === assigneeId && s.status === 'active'
        );
        if (stepIndex === -1) return;
        const createdAt = now();
        const proof = state.proofs.find((p) => p.id === pipeline.proofId);
        const userName = getUserName(state.users, assigneeId);
        const updatedSteps = pipeline.steps.map((s, i) =>
          i === stepIndex
            ? { ...s, status: 'completed' as const, decision, decidedAt: createdAt }
            : s
        );
        const mappedDecision: DecisionState =
          decision === 'approved' ? 'approved'
          : decision === 'approved-with-changes' ? 'approved'
          : 'changes-requested';
        const updatedProofs = state.proofs.map((p) =>
          p.id === pipeline.proofId
            ? {
                ...p,
                assignees: p.assignees.map((a) =>
                  a.userId === assigneeId
                    ? { ...a, decision: mappedDecision, decidedAt: createdAt }
                    : a
                ),
                updatedAt: createdAt,
              }
            : p
        );
        const newPipelineStatus: ReviewPipeline['status'] =
          decision === 'changes-required' ? 'blocked' : 'in-progress';
        const decisionLabel =
          decision === 'approved' ? 'approved'
          : decision === 'approved-with-changes' ? 'approved with changes on'
          : 'requested changes on';
        const pmNotification: Notification = {
          id: genId('n'),
          userId: proof?.createdBy ?? state.currentUserId,
          type: 'decision',
          title: decision === 'changes-required' ? 'Changes requested' : 'Review completed',
          message: userName + ' ' + decisionLabel + ' "' + (proof?.name ?? 'a proof') + '"',
          proofId: pipeline.proofId,
          read: false,
          createdAt,
        };
        const activityEvent: ActivityEvent = {
          id: genId('ae'),
          type: 'decision-made',
          userId: assigneeId,
          proofId: pipeline.proofId,
          message: userName + ' ' + decisionLabel + ' "' + (proof?.name ?? 'a proof') + '"',
          metadata: { decision },
          createdAt,
        };
        set({
          reviewPipelines: state.reviewPipelines.map((p) =>
            p.id === pipelineId
              ? { ...p, steps: updatedSteps, status: newPipelineStatus }
              : p
          ),
          proofs: updatedProofs,
          notifications: [...state.notifications, pmNotification],
          activityEvents: [...state.activityEvents, activityEvent],
        });
        if (decision !== 'changes-required') {
          get().advancePipeline(pipelineId);
        }
      },

      addReviewerGroup: (group) => {
        const id = genId('rg');
        set((state) => ({
          reviewerGroups: [...state.reviewerGroups, { ...group, id }],
        }));
      },

      deleteReviewerGroup: (groupId) => {
        set((state) => ({
          reviewerGroups: state.reviewerGroups.filter((g) => g.id !== groupId),
        }));
      },

      sendCustomMessage: (proofId, toUserId, message) => {
        const state = get();
        const proof = state.proofs.find((p) => p.id === proofId);
        const fromName = getUserName(state.users, state.currentUserId);
        const toName = getUserName(state.users, toUserId);
        const createdAt = now();
        const notification: Notification = {
          id: genId('n'),
          userId: toUserId,
          type: 'custom-message',
          title: 'Message from ' + fromName,
          message,
          proofId,
          read: false,
          createdAt,
        };
        const activityEvent: ActivityEvent = {
          id: genId('ae'),
          type: 'custom-message-sent',
          userId: state.currentUserId,
          proofId,
          message: fromName + ' sent a message to ' + toName + ': "' + message.slice(0, 80) + (message.length > 80 ? '...' : '') + '"',
          metadata: { toUserId, messageContent: message },
          createdAt,
        };
        set({
          notifications: [...state.notifications, notification],
          activityEvents: [...state.activityEvents, activityEvent],
        });
      },

      changeProofPm: (proofId, newPmId) => {
        const state = get();
        const proof = state.proofs.find((p) => p.id === proofId);
        if (!proof) return;
        const createdAt = now();
        const fromName = getUserName(state.users, state.currentUserId);
        const toName = getUserName(state.users, newPmId);
        set({
          proofs: state.proofs.map((p) =>
            p.id === proofId ? { ...p, createdBy: newPmId, updatedAt: createdAt } : p
          ),
          activityEvents: [
            ...state.activityEvents,
            {
              id: genId('ae'),
              type: 'assignment-added' as ActivityEventType,
              userId: state.currentUserId,
              proofId,
              message: fromName + ' reassigned "' + proof.name + '" PM to ' + toName,
              createdAt,
            },
          ],
        });
      },

      // ── Reset data ────────────────────────────────────

      resetData: () => {
        localStorage.removeItem('routing-tool-store');
        set({
          ...buildInitialState(),
        });
      },
    }),
    {
      name: 'routing-tool-store',
      // Only persist data collections, not actions
      partialize: (state) => ({
        currentRole: state.currentRole,
        currentUserId: state.currentUserId,
        authSession: state.authSession,
        users: state.users,
        brands: state.brands,
        projects: state.projects,
        folders: state.folders,
        proofs: state.proofs,
        comments: state.comments,
        activityEvents: state.activityEvents,
        notifications: state.notifications,
        guestSessions: state.guestSessions,
        uploadLinks: state.uploadLinks,
        reviewPipelines: state.reviewPipelines,
        reviewerGroups: state.reviewerGroups,
        whiteLabel: state.whiteLabel,
      }),
    }
  )
);
