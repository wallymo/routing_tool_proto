// ────────────────────────────────────────────────────────────
// types.ts  –  PM-first proofing & routing product types
// ────────────────────────────────────────────────────────────

// ── Users & Roles ──────────────────────────────────────────

export type UserRole = 'pm' | 'content-art' | 'review-only';

export interface User {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: UserRole;
  avatar?: string;
}

// ── Brands ─────────────────────────────────────────────────

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description: string;
  logoInitials: string;
  color: string; // accent color for the brand
  projectCount: number;
  memberCount: number;
  createdAt: string;
}

// ── Projects ───────────────────────────────────────────────

export interface Project {
  id: string;
  brandId: string;
  name: string;
  description: string;
  status: 'active' | 'archived' | 'draft';
  pmId: string; // assigned PM
  memberIds: string[];
  proofCount: number;
  createdAt: string;
  updatedAt: string;
}

// ── Folders ────────────────────────────────────────────────

export interface Folder {
  id: string;
  projectId: string;
  parentId: string | null; // null = root
  name: string;
  order: number;
}

// ── Proofs & Versions ──────────────────────────────────────

export type ProofFileType = 'pdf' | 'pptx' | 'video' | 'jpg' | 'png';
export type DecisionState = 'approved' | 'approved-with-changes' | 'changes-requested' | 'pending';

export interface ProofVersion {
  id: string;
  proofId: string;
  versionNumber: number;
  fileType: ProofFileType;
  fileName: string;
  fileSize: string;
  uploadedBy: string; // user id
  uploadedAt: string;
  convertedFrom?: ProofFileType; // e.g. pptx -> pdf
  thumbnailUrl?: string;
}

export interface Proof {
  id: string;
  projectId: string;
  folderId: string | null;
  name: string;
  currentVersionId: string;
  versions: ProofVersion[];
  assignees: ProofAssignment[];
  status: 'draft' | 'in-review' | 'approved' | 'changes-requested';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  guestToken?: string;
  uploadToken?: string;
  pipelineId?: string;
}

export interface ProofAssignment {
  userId: string;
  role: 'reviewer' | 'approver';
  decision: DecisionState;
  decidedAt?: string;
  dueDate?: string;
}

// ── Review Pipeline ──────────────────────────────────────
export type PipelineStatus = 'not-started' | 'in-progress' | 'completed' | 'blocked';
export type StepStatus = 'waiting' | 'active' | 'completed' | 'skipped';
export type ReviewDecision = 'approved' | 'approved-with-changes' | 'changes-required';

export interface ReviewStep {
  order: number;
  assigneeId: string;
  role: 'reviewer' | 'approver';
  status: StepStatus;
  decision?: ReviewDecision;
  customMessage?: string;
  notifiedAt?: string;
  decidedAt?: string;
}

export interface ReviewPipeline {
  id: string;
  proofId: string;
  steps: ReviewStep[];
  currentStepIndex: number;
  status: PipelineStatus;
  createdAt: string;
  startedAt?: string;
}

export interface ReviewerGroup {
  id: string;
  name: string;
  memberIds: string[];
  createdBy: string;
}

// ── Comments & Annotations ─────────────────────────────────

export interface Comment {
  id: string;
  proofId: string;
  versionId: string;
  parentId: string | null; // null = top-level, string = reply
  userId: string;
  content: string;
  mentions: string[]; // user ids
  isCompleted: boolean;
  completedBy?: string;
  annotation?: Annotation;
  createdAt: string;
}

export interface Annotation {
  type: 'highlight' | 'box' | 'arrow';
  x: number;
  y: number;
  width?: number;
  height?: number;
  endX?: number;
  endY?: number;
  page?: number;
  color: string;
}

// ── Activity & Notifications ───────────────────────────────

export type ActivityEventType =
  | 'message-sent'
  | 'proof-opened'
  | 'decision-made'
  | 'mention'
  | 'file-uploaded'
  | 'proof-created'
  | 'version-added'
  | 'comment-added'
  | 'assignment-added'
  | 'guest-link-created'
  | 'proof-renamed'
  | 'proof-deleted'
  | 'sent-for-review'
  | 'pipeline-started'
  | 'pipeline-advanced'
  | 'custom-message-sent';

export interface ActivityEvent {
  id: string;
  type: ActivityEventType;
  userId: string;
  proofId?: string;
  projectId?: string;
  brandId?: string;
  message: string;
  metadata?: Record<string, string>;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'assignment' | 'decision' | 'mention' | 'upload' | 'comment' | 'review-request' | 'pipeline-turn' | 'custom-message';
  title: string;
  message: string;
  proofId?: string;
  read: boolean;
  createdAt: string;
}

// ── Guest & Upload Links ───────────────────────────────────

export interface GuestSession {
  token: string;
  proofId: string;
  versionId: string;
  email?: string;
  expiresAt: string;
}

export interface UploadLink {
  token: string;
  projectId: string;
  proofId?: string;
  createdBy: string;
  createdAt: string;
  expiresAt: string;
}
