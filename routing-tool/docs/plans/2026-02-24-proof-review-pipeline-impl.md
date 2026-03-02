# Proof Review Pipeline Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add sequential proof review pipelines with PM setup wizard, approval tracking dashboard widget, project-level review status tab, and in-app messaging with email mocks.

**Architecture:** Extends the existing Zustand store with `ReviewPipeline`, `ReviewStep`, and `ReviewerGroup` types. New UI surfaces: a 4-step proof setup dialog, a PM dashboard widget, a project "Review Status" tab, and proof overview enhancements. All frontend-only with mock data.

**Tech Stack:** Next.js 16 (App Router), React 19, Zustand 5, Radix UI, Tailwind CSS 4, Lucide icons, Hedgehox design tokens.

**Verification:** No test suite exists in this prototype. Verify each task via `npx tsc --noEmit` (TypeScript check) and visual review in browser (`npm run dev`).

**Design Doc:** `docs/plans/2026-02-24-proof-review-pipeline-design.md`

---

### Task 1: Extend Data Model (types.ts)

**Files:**
- Modify: `src/lib/types.ts`

**Step 1: Add new types and extend existing ones**

Add after the `ProofAssignment` interface (line ~97):

```typescript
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
```

**Step 2: Extend `Proof` interface**

Add `pipelineId?: string;` field to the `Proof` interface (after `uploadToken?`).

**Step 3: Extend `DecisionState` type**

Change `DecisionState` from:
```typescript
export type DecisionState = 'approved' | 'changes-requested' | 'pending';
```
to:
```typescript
export type DecisionState = 'approved' | 'approved-with-changes' | 'changes-requested' | 'pending';
```

**Step 4: Extend `Notification` type**

Change notification type union from:
```typescript
type: 'assignment' | 'decision' | 'mention' | 'upload' | 'comment' | 'review-request';
```
to:
```typescript
type: 'assignment' | 'decision' | 'mention' | 'upload' | 'comment' | 'review-request' | 'pipeline-turn' | 'custom-message';
```

**Step 5: Add `ActivityEventType` entries**

Add `'pipeline-started'` and `'pipeline-advanced'` and `'custom-message-sent'` to the `ActivityEventType` union.

**Step 6: Verify types compile**

Run: `cd /Users/wallymo/Desktop/routing_tool_proto/routing-tool && npx tsc --noEmit`
Expected: No errors

**Step 7: Commit**

```bash
git add src/lib/types.ts
git commit -m "feat: add ReviewPipeline, ReviewStep, ReviewerGroup types and extend DecisionState"
```

---

### Task 2: Add Mock Data for Pipelines & Groups (mock-data.ts)

**Files:**
- Modify: `src/lib/mock-data.ts`

**Step 1: Add ReviewerGroup seed data**

Add new function after `getInitialUploadLinks()`:

```typescript
export function getInitialReviewerGroups(): ReviewerGroup[] {
  return [
    {
      id: 'rg1',
      name: 'Remi Team',
      memberIds: ['u2', 'u3'],
      createdBy: 'u1',
    },
    {
      id: 'rg2',
      name: 'Medical Review Board',
      memberIds: ['u3'],
      createdBy: 'u1',
    },
  ];
}
```

**Step 2: Add ReviewPipeline seed data**

Add new function:

```typescript
export function getInitialPipelines(): ReviewPipeline[] {
  return [
    {
      id: 'pipe1',
      proofId: 'proof1',
      steps: [
        {
          order: 1,
          assigneeId: 'u2',
          role: 'reviewer',
          status: 'completed',
          decision: 'approved',
          customMessage: 'Hey Marcus, please review the Q2 Campaign Brief v2 by end of week.',
          notifiedAt: daysAgo(8, 14),
          decidedAt: daysAgo(6, 11),
        },
        {
          order: 2,
          assigneeId: 'u3',
          role: 'approver',
          status: 'completed',
          decision: 'changes-required',
          customMessage: 'Dr. Patel, please review for medical accuracy after Marcus approves.',
          notifiedAt: daysAgo(6, 11),
          decidedAt: daysAgo(5, 16),
        },
      ],
      currentStepIndex: 1,
      status: 'blocked',
      createdAt: daysAgo(8, 14),
      startedAt: daysAgo(8, 14),
    },
    {
      id: 'pipe2',
      proofId: 'proof2',
      steps: [
        {
          order: 1,
          assigneeId: 'u1',
          role: 'reviewer',
          status: 'completed',
          decision: 'approved',
          customMessage: 'Sarah, please review the efficacy data slides.',
          notifiedAt: daysAgo(10, 11),
          decidedAt: daysAgo(7, 15),
        },
        {
          order: 2,
          assigneeId: 'u3',
          role: 'approver',
          status: 'active',
          customMessage: 'Dr. Patel, medical review needed after Sarah signs off.',
          notifiedAt: daysAgo(7, 15),
        },
      ],
      currentStepIndex: 1,
      status: 'in-progress',
      createdAt: daysAgo(10, 11),
      startedAt: daysAgo(10, 11),
    },
    {
      id: 'pipe3',
      proofId: 'proof8',
      steps: [
        {
          order: 1,
          assigneeId: 'u1',
          role: 'approver',
          status: 'active',
          customMessage: 'Sarah, please approve the social copy deck for Q2.',
          notifiedAt: daysAgo(3, 15),
        },
        {
          order: 2,
          assigneeId: 'u3',
          role: 'reviewer',
          status: 'waiting',
          customMessage: 'Dr. Patel, please review the abbreviated fair balance for social.',
        },
      ],
      currentStepIndex: 0,
      status: 'in-progress',
      createdAt: daysAgo(3, 15),
      startedAt: daysAgo(3, 15),
    },
  ];
}
```

**Step 3: Update `pipelineId` on seed proofs**

In `getInitialProofs()`, add `pipelineId` to proof1, proof2, and proof8:
- `proof1`: add `pipelineId: 'pipe1'`
- `proof2`: add `pipelineId: 'pipe2'`
- `proof8`: add `pipelineId: 'pipe3'`

**Step 4: Update `InitialData` interface and `getInitialData()`**

Add `reviewPipelines` and `reviewerGroups` to `InitialData` interface and return them from `getInitialData()`.

**Step 5: Add imports for new types**

Add `ReviewPipeline`, `ReviewerGroup` to the import from `'./types'`.

**Step 6: Verify**

Run: `npx tsc --noEmit`
Expected: May show errors in store.ts (expected — we haven't updated it yet). types.ts and mock-data.ts should be internally consistent.

**Step 7: Commit**

```bash
git add src/lib/mock-data.ts
git commit -m "feat: add seed data for review pipelines and reviewer groups"
```

---

### Task 3: Extend Zustand Store (store.ts)

**Files:**
- Modify: `src/lib/store.ts`

**Step 1: Add new collections to `AppState` interface**

Add to the data collections section:
```typescript
reviewPipelines: ReviewPipeline[];
reviewerGroups: ReviewerGroup[];
```

**Step 2: Add new action signatures to `AppState` interface**

```typescript
// Pipeline actions
createPipeline: (pipeline: Omit<ReviewPipeline, 'id' | 'createdAt'>) => string;
startPipeline: (pipelineId: string) => void;
advancePipeline: (pipelineId: string) => void;
skipPipelineStep: (pipelineId: string) => void;
updatePipelineDecision: (pipelineId: string, assigneeId: string, decision: ReviewDecision) => void;

// Reviewer group actions
addReviewerGroup: (group: Omit<ReviewerGroup, 'id'>) => void;
deleteReviewerGroup: (groupId: string) => void;

// Custom messaging
sendCustomMessage: (proofId: string, toUserId: string, message: string) => void;

// Change PM on proof
changeProofPm: (proofId: string, newPmId: string) => void;
```

**Step 3: Add imports for new types**

Add `ReviewPipeline`, `ReviewerGroup`, `ReviewDecision`, `ReviewStep` to the import from `'./types'`.

**Step 4: Add new collections to `buildInitialState()`**

Spread the new collections from `getInitialData()`.

**Step 5: Update `partialize` to persist new collections**

Add `reviewPipelines` and `reviewerGroups` to the `partialize` function.

**Step 6: Implement `createPipeline` action**

```typescript
createPipeline: (pipeline) => {
  const id = genId('pipe');
  const createdAt = now();
  const newPipeline: ReviewPipeline = { ...pipeline, id, createdAt };
  const state = get();

  // Link proof to pipeline
  const updatedProofs = state.proofs.map((p) =>
    p.id === pipeline.proofId ? { ...p, pipelineId: id } : p
  );

  set({
    reviewPipelines: [...state.reviewPipelines, newPipeline],
    proofs: updatedProofs,
  });
  return id;
},
```

**Step 7: Implement `startPipeline` action**

When pipeline starts: set status to 'in-progress', set startedAt, mark step 0 as 'active', create notification for first reviewer, create activity event, transition proof to 'in-review', log email mock to activity.

```typescript
startPipeline: (pipelineId) => {
  const state = get();
  const pipeline = state.reviewPipelines.find((p) => p.id === pipelineId);
  if (!pipeline || pipeline.status !== 'not-started') return;
  if (pipeline.steps.length === 0) return;

  const createdAt = now();
  const firstStep = pipeline.steps[0];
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
    message: firstStep.customMessage || `${userName} sent "${proof?.name ?? 'a proof'}" for your review`,
    proofId: pipeline.proofId,
    read: false,
    createdAt,
  };

  const activityEvent: ActivityEvent = {
    id: genId('ae'),
    type: 'pipeline-started',
    userId: state.currentUserId,
    proofId: pipeline.proofId,
    message: `${userName} started review pipeline for "${proof?.name ?? 'a proof'}"`,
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
```

**Step 8: Implement `advancePipeline` action**

Auto-advance to next step: mark current step completed, mark next step active, notify next reviewer. If no more steps, mark pipeline completed.

```typescript
advancePipeline: (pipelineId) => {
  const state = get();
  const pipeline = state.reviewPipelines.find((p) => p.id === pipelineId);
  if (!pipeline || pipeline.status !== 'in-progress') return;

  const nextIndex = pipeline.currentStepIndex + 1;
  const createdAt = now();
  const proof = state.proofs.find((p) => p.id === pipeline.proofId);
  const userName = getUserName(state.users, state.currentUserId);

  if (nextIndex >= pipeline.steps.length) {
    // Pipeline complete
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
          message: `All reviewers have completed their review of "${proof?.name ?? 'a proof'}"`,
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
          message: `Review pipeline completed for "${proof?.name ?? 'a proof'}"`,
          createdAt,
        },
      ],
    });
    return;
  }

  // Advance to next step
  const nextStep = pipeline.steps[nextIndex];
  const updatedSteps = pipeline.steps.map((s, i) =>
    i === nextIndex ? { ...s, status: 'active' as const, notifiedAt: createdAt } : s
  );

  const notification: Notification = {
    id: genId('n'),
    userId: nextStep.assigneeId,
    type: 'pipeline-turn',
    title: "It's your turn to review",
    message: nextStep.customMessage || `Your review is needed on "${proof?.name ?? 'a proof'}"`,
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
        message: `Pipeline advanced to step ${nextIndex + 1} for "${proof?.name ?? 'a proof'}"`,
        createdAt,
      },
    ],
  });
},
```

**Step 9: Implement `skipPipelineStep` action**

Mark current step as 'skipped' and advance.

```typescript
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

  // Now advance (reuse advancePipeline logic)
  get().advancePipeline(pipelineId);
},
```

**Step 10: Implement `updatePipelineDecision` action**

When a reviewer makes a decision within a pipeline context:

```typescript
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

  // Also update the proof's assignee decision
  const mappedDecision: DecisionState =
    decision === 'approved' ? 'approved'
    : decision === 'approved-with-changes' ? 'approved' // counts as approved for proof status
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

  // Determine pipeline status after this decision
  const newPipelineStatus: ReviewPipeline['status'] =
    decision === 'changes-required' ? 'blocked' : 'in-progress';

  const decisionLabel =
    decision === 'approved' ? 'approved'
    : decision === 'approved-with-changes' ? 'approved with changes on'
    : 'requested changes on';

  // Notify the PM
  const pmNotification: Notification = {
    id: genId('n'),
    userId: proof?.createdBy ?? state.currentUserId,
    type: 'decision',
    title: decision === 'changes-required' ? 'Changes requested' : 'Review completed',
    message: `${userName} ${decisionLabel} "${proof?.name ?? 'a proof'}"`,
    proofId: pipeline.proofId,
    read: false,
    createdAt,
  };

  const activityEvent: ActivityEvent = {
    id: genId('ae'),
    type: 'decision-made',
    userId: assigneeId,
    proofId: pipeline.proofId,
    message: `${userName} ${decisionLabel} "${proof?.name ?? 'a proof'}"`,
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

  // Auto-advance if not blocked
  if (decision !== 'changes-required') {
    get().advancePipeline(pipelineId);
  }
},
```

**Step 11: Implement `addReviewerGroup` and `deleteReviewerGroup`**

```typescript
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
```

**Step 12: Implement `sendCustomMessage`**

```typescript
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
    title: `Message from ${fromName}`,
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
    message: `${fromName} sent a message to ${toName}: "${message.slice(0, 80)}${message.length > 80 ? '...' : ''}"`,
    metadata: { toUserId, messageContent: message },
    createdAt,
  };

  set({
    notifications: [...state.notifications, notification],
    activityEvents: [...state.activityEvents, activityEvent],
  });
},
```

**Step 13: Implement `changeProofPm`**

```typescript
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
        message: `${fromName} reassigned "${proof.name}" PM to ${toName}`,
        createdAt,
      },
    ],
  });
},
```

**Step 14: Verify**

Run: `npx tsc --noEmit`
Expected: No errors

**Step 15: Commit**

```bash
git add src/lib/store.ts src/lib/mock-data.ts
git commit -m "feat: add pipeline, group, messaging store actions with mock data"
```

---

### Task 4: Build Proof Setup Dialog Component

**Files:**
- Create: `src/components/proof-setup-dialog.tsx`

This is a multi-step modal dialog with 4 steps. It's the largest single UI component. Build it as a standalone component that can be imported anywhere (project page, proof detail, dashboard).

**Props:**
```typescript
interface ProofSetupDialogProps {
  projectId: string;
  existingProofId?: string; // if editing existing proof's pipeline
  defaultFolderId?: string; // pre-select folder if opened from within one
  trigger: React.ReactNode; // the button/element that opens the dialog
}
```

**Step 1: Build the component with all 4 steps**

Full implementation including:
- Step 1: Folder & Naming (file upload mock, folder tree, name input)
- Step 2: Add Reviewers (group quick-add, individual selection, role dropdown)
- Step 3: Review Order (drag-to-reorder with manual up/down buttons as fallback)
- Step 4: Compose Messages & Confirm (per-reviewer message, email mock preview, start/save toggle)

Use existing Radix Dialog, design tokens, and Lucide icons.

**Step 2: Verify**

Run: `npx tsc --noEmit`
Expected: No errors

**Step 3: Commit**

```bash
git add src/components/proof-setup-dialog.tsx
git commit -m "feat: add 4-step proof setup dialog component"
```

---

### Task 5: Build Dashboard Pipeline Tracker Widget

**Files:**
- Modify: `src/app/page.tsx`

**Step 1: Add "pipelineTracker" to the PM widget system**

Add `"pipelineTracker"` to `PmWidgetId`, `PM_WIDGET_ORDER`, `DEFAULT_PM_LAYOUT` (place in right lane), and `PM_WIDGET_META`.

**Step 2: Build `PipelineTrackerWidget` component**

Inside `page.tsx` (following existing pattern of inline widget components):

- Matrix view: rows = proofs with pipelines, columns = step indicators
- Avatar + status icon per cell
- Click proof name to navigate
- Filter by brand/status
- Pulsing teal dot animation for active steps

**Step 3: Wire widget into the existing render logic**

Add the widget case to the widget render switch in the PM dashboard.

**Step 4: Verify**

Run: `npx tsc --noEmit` and visual check in browser.

**Step 5: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: add pipeline tracker widget to PM dashboard"
```

---

### Task 6: Build Project-Level Review Status Tab

**Files:**
- Modify: `src/app/brands/[brandId]/projects/[projectId]/page.tsx`

**Step 1: Add "Review Status" tab to the project page**

The project page currently shows Files and Activity as tabs. Add a third tab: "Review Status" (visible to PM role only).

**Step 2: Build `ReviewStatusTab` component**

Inside the project page file:

- Table with columns: Proof Name | Current Step | Progress | Assignees | Status | Actions
- Expandable rows showing full pipeline detail
- Inline "Send Message" composer when clicking an assignee
- Actions: Send Reminder, Edit Pipeline, Skip Step

**Step 3: Verify**

Run: `npx tsc --noEmit` and visual check.

**Step 4: Commit**

```bash
git add src/app/brands/[brandId]/projects/[projectId]/page.tsx
git commit -m "feat: add Review Status tab to project page"
```

---

### Task 7: Enhance Proof Overview Page

**Files:**
- Modify: `src/app/brands/[brandId]/projects/[projectId]/proofs/[proofId]/page.tsx`

**Step 1: Add 3 decision buttons (replacing existing 2)**

Update decision buttons to show: "Changes Required", "Approved with Changes", "Approved"

**Step 2: Add pipeline status indicator to assignee panel**

Show pipeline step status per assignee: Waiting / Active / Decided + decision icon.

**Step 3: Add "Send Message" inline composer per assignee**

Button next to each assignee name that opens an inline text input + send button.

**Step 4: Add "Change PM" option**

Dropdown option that shows list of PM users to reassign to.

**Step 5: Add "Download" button per version**

Each version row gets a download icon button (mock — no real file download in prototype).

**Step 6: Wire up pipeline-aware decision flow**

When a reviewer makes a decision on a proof that has a `pipelineId`, call `updatePipelineDecision` instead of the basic `updateDecision`.

**Step 7: Verify**

Run: `npx tsc --noEmit` and visual check.

**Step 8: Commit**

```bash
git add src/app/brands/[brandId]/projects/[projectId]/proofs/[proofId]/page.tsx
git commit -m "feat: enhance proof overview with pipeline status, messaging, and 3 decisions"
```

---

### Task 8: Wire Up Entry Points & Replace CreateProofModal

**Files:**
- Modify: `src/app/brands/[brandId]/projects/[projectId]/page.tsx` (replace CreateProofModal trigger)
- Modify: `src/app/page.tsx` (add "Set Up Review" action in review queue widget)

**Step 1: Replace CreateProofModal with ProofSetupDialog**

In the project page, replace the existing `CreateProofModal` trigger with `ProofSetupDialog` for the "New Proof" button. Keep `CreateProofModal` for non-PM roles that might need basic proof creation (or remove if PMs are the only creators per mandatories).

**Step 2: Add "Set Up Review" action in dashboard review queue**

In the PM dashboard review queue widget, add a "Set Up Review" button on proof cards that don't have a pipeline yet. This opens the `ProofSetupDialog` in edit mode.

**Step 3: Add "Edit Pipeline" action on proof cards in project files view**

For proofs that already have a `pipelineId`, show "Edit Pipeline" in the dropdown menu.

**Step 4: Verify**

Run: `npx tsc --noEmit` and visual check all entry points.

**Step 5: Commit**

```bash
git add src/app/brands/[brandId]/projects/[projectId]/page.tsx src/app/page.tsx
git commit -m "feat: wire proof setup dialog into project page and dashboard"
```

---

### Task 9: Email Mock Preview Component

**Files:**
- Create: `src/components/email-mock-preview.tsx`

**Step 1: Build email preview component**

A styled "email" preview showing:
- From: [Brand Name] via Hedgehox
- To: [Reviewer Name] <[email]>
- Subject: Your review is needed: [Proof Name]
- Body: Custom message + proof link + CTA button

Uses design tokens, looks like a real email template.

**Step 2: Integrate into ProofSetupDialog Step 4**

Import and render the email preview in the confirm step.

**Step 3: Integrate into activity log**

When pipeline notifications fire, log an "Email mock" entry in the activity feed.

**Step 4: Verify**

Run: `npx tsc --noEmit` and visual check.

**Step 5: Commit**

```bash
git add src/components/email-mock-preview.tsx src/components/proof-setup-dialog.tsx
git commit -m "feat: add email mock preview component for pipeline notifications"
```

---

### Task 10: Update Queue Page for Pipeline Context

**Files:**
- Modify: `src/app/queue/page.tsx`

**Step 1: Add "YOUR TURN" indicator**

For proofs where the current user is the active pipeline step, show a prominent "YOUR TURN" badge next to the proof in the queue.

**Step 2: Show pipeline context in queue cards**

Display: "Step X of Y" and the PM's custom message below the proof name.

**Step 3: Verify**

Run: `npx tsc --noEmit` and visual check.

**Step 4: Commit**

```bash
git add src/app/queue/page.tsx
git commit -m "feat: add pipeline context and YOUR TURN indicator to queue page"
```

---

### Task 11: Final Integration Verification

**Step 1: Clear localStorage and verify fresh load**

Reset data in browser and confirm all mock pipelines render correctly.

**Step 2: Test PM flow end-to-end**

1. As PM: Create new proof via ProofSetupDialog
2. Add reviewers from a group
3. Set review order
4. Compose messages and start pipeline
5. Check dashboard widget shows the new pipeline
6. Check project Review Status tab
7. Switch to review-only role
8. Verify "YOUR TURN" in queue
9. Make a decision
10. Switch back to PM
11. Verify pipeline advanced and PM got notification
12. Send custom message to assignee

**Step 3: Verify TypeScript**

Run: `npx tsc --noEmit`
Expected: No errors

**Step 4: Final commit**

```bash
git add -A
git commit -m "feat: complete proof review pipeline system integration"
```
