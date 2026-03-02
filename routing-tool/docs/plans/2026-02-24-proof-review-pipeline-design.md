# Proof Review Pipeline Design

**Date:** 2026-02-24
**Author:** Wally Mostafa + Claude
**Status:** Approved
**Source:** RoutingSystemMandatories.docx

## Problem

PMs need to set up proof review workflows with sequential reviewer ordering, send messages when it's each person's turn, and track approval status across all proofs. The current system has assignments but no pipeline orchestration, no sequential flow, and no consolidated approval tracking view.

## Decisions

- **Sequential review flow** (not parallel) - reviewers are ordered, each gets notified only when it's their turn
- **Both new + existing proofs** - setup wizard works for creating new proofs and editing existing ones
- **Dashboard widget + project tab** - two PM surfaces for approval tracking
- **In-app notifications + email mock** - real in-app notifications, mock email previews for stakeholder demos
- **Approach A: Integrated Workflow Layer** - dedicated ReviewPipeline type on top of existing proof model

## Data Model

### New Types

```typescript
interface ReviewPipeline {
  id: string
  proofId: string
  steps: ReviewStep[]
  currentStepIndex: number
  status: 'not-started' | 'in-progress' | 'completed' | 'blocked'
  createdAt: string
  startedAt?: string
}

interface ReviewStep {
  order: number
  assigneeId: string
  role: 'reviewer' | 'approver'
  status: 'waiting' | 'active' | 'completed' | 'skipped'
  decision?: 'approved' | 'approved-with-changes' | 'changes-required'
  customMessage?: string
  notifiedAt?: string
  decidedAt?: string
}

interface ReviewerGroup {
  id: string
  name: string
  memberIds: string[]
  createdBy: string
}
```

### Extensions to Existing Types

- `Proof`: Add `pipelineId?: string`
- `ProofAssignment.decision`: Add `'approved-with-changes'` option (3 decisions total: approved, approved-with-changes, changes-required)
- `Notification.type`: Add `'pipeline-turn'` and `'custom-message'`

## UI Components

### 1. Proof Setup Dialog (Multi-Step Modal)

Triggered by: "New Proof" button, "Set Up Review" on proof detail, proof card dropdown menu.

**Step 1 - Folder & Naming:**
- Proof name field (editable, defaults to uploaded filename)
- Folder tree for placement (with "Create New Folder")
- Pre-selects current folder if triggered from within one
- File upload zone (pdf/ppt/video/jpg/png)

**Step 2 - Add Reviewers:**
- Reviewer Groups section: saved groups with one-click add-all
- "Create New Group" inline (name + member selection)
- Individual member list with checkbox add/remove
- Role dropdown per person: Reviewer or Approver
- NO email notification at this step (adding is silent)

**Step 3 - Set Review Order:**
- Drag-to-reorder list of selected reviewers
- Position numbers + flow arrows (1 -> 2 -> 3)
- Human-readable preview text

**Step 4 - Compose Messages & Confirm:**
- Per-reviewer custom message composer
- Default template: "Hey [Name], please review [Proof Name] by [date]."
- Editable per reviewer
- Email mock preview for reviewer #1
- Toggle: "Start review now" vs "Save draft"
- Summary card

### 2. PM Dashboard Widget: "Review Pipeline Tracker"

New widget in existing dashboard widget system (draggable between lanes).

**Layout:** Table/matrix
- Rows: Active proofs with pipelines (grouped by brand/project)
- Columns: Pipeline step indicators
- Cells: Reviewer avatar + decision status icon
  - Gray circle = Waiting
  - Pulsing teal dot = Active (their turn)
  - Green check = Approved
  - Yellow check = Approved with Changes
  - Red X = Changes Required

**Row actions:** Click to navigate, hover for progress bar, overdue indicator
**Filtering:** By brand, by status, by proof name search

### 3. Project-Level "Review Status" Tab

New tab on project page alongside Files and Activity.

**Layout:** Detailed table
- Columns: Proof Name | Current Step | Pipeline Progress | Assignees | Status | Actions
- Assignees column: horizontal avatar stack with status badges, click for details + "Send Message"
- Pipeline progress: numbered dots connected by lines
- Expandable rows: full step-by-step detail

**Actions per row:** Send Reminder, Edit Pipeline, Skip Step

### 4. Proof Overview Page Enhancements

**Assignee panel:**
- Each person shows status (Waiting/Active/Decided + decision type)
- "Send Message" button per person -> inline composer
- "Change PM" in settings dropdown

**Version panel:**
- "Download" button per version
- "Compare Versions" button (pick any 2 for side-by-side)

**Actions dropdown:**
- "Duplicate" with sub-options: With Comments / Without Comments
- "Create Share Link" for guest access

**Activity log:** Shows messages sent (content + recipient) and proof opens

## Notification & Messaging System

### Sequential Pipeline Flow

1. PM creates proof, adds reviewers, sets order, composes messages
2. PM clicks "Start Review" -> pipeline = in-progress
3. Step 1 reviewer gets: in-app notification (pipeline-turn) + proof in Queue with "YOUR TURN" + email mock logged
4. When reviewer decides:
   - PM gets auto-notification of decision
   - Activity log entry created
   - **Changes Required:** Pipeline pauses. PM must manually advance or revise.
   - **Approved / Approved with Changes:** Pipeline auto-advances to next step
5. Pattern repeats until all steps complete
6. All complete -> proof status = Approved, PM gets completion notification

### Manual Messaging

- PM clicks "Send Message" next to any assignee
- Inline composer with pre-filled recipient
- On send: in-app notification + activity log + email mock

### Key Rule: Adding != Notifying

- Adding a reviewer: silent, no notification
- Starting pipeline: only first reviewer notified
- Pipeline advancing: only next-in-line reviewer notified
- Manual messages: only selected recipient notified

### Changes Required Handling

When pipeline is blocked:
- PM gets notified of blocker
- PM can: upload new version + restart, skip reviewer + continue, or send custom message to discuss

## Scope Boundaries

**In scope for this design:**
- ReviewPipeline data model + store actions
- Proof Setup Dialog (4-step)
- Dashboard widget (pipeline tracker)
- Project-level Review Status tab
- Proof overview page enhancements (assignee panel, messaging, version download)
- Reviewer Groups (create, save, quick-add)
- 3 decision types (approved, approved-with-changes, changes-required)
- Email mock previews
- Sequential notification flow

**Deferred (noted in mandatories as future):**
- Auto workflow / routing rules (automatic triggers based on decisions)
- Real email sending (beyond mocks)
- Version comparison viewer (side-by-side diff)
- Multi-page comment tagging
- Functional search bar
