# PM User Stories - Routing System

Source: `/Users/wallymo/Downloads/RoutingSystemMandatories.docx` + direct client feedback on folder-first IA and anti-bloat UX.
Date: 2026-02-23

## Delivery mode (locked)
- Implement Release 1 only until formal signoff.
- Use mocked end-to-end behavior for all external dependencies so demos have no operational blockers.

## Product directives applied
- Folder-first operating model: work lives in folders/projects, apps are utilities.
- Simplicity first: primary surfaces show only core actions; secondary actions move to kebab menus and modals.
- PM is the owner of proof creation and routing orchestration.

## Epic A - Access, Identity, and PM Home

### PM-001 - SSO access
**Story**
As a PM, I want to sign in with my MKG email via SSO so that only authorized agency users can access routing data.

**Priority**: P0

**Acceptance criteria**
- Given a valid MKG email, when I authenticate through SSO, then I can access the PM workspace.
- Given a non-MKG or unauthorized account, when I attempt sign-in, then access is denied.
- Session persistence and sign-out work across browser refresh.

### PM-002 - PM home is routing-focused
**Story**
As a PM, I want my home to show folders and proofs assigned to me so I can start routing tasks quickly.

**Priority**: P0

**Acceptance criteria**
- Home shows all folders I can access.
- Home shows proofs assigned to me.
- Home includes search for proofs.
- No low-frequency controls are shown by default on first load.

## Epic B - Folder-First Information Architecture

### PM-003 - Create folder and subfolder
**Story**
As a PM, I want to create main folders and nested subfolders so I can organize work by client, brand, and project.

**Priority**: P0

**Acceptance criteria**
- PM can create top-level folders and subfolders.
- Folder hierarchy is visible in left navigation.
- Folder naming validation prevents empty and duplicate names within same parent.

### PM-004 - Create proof from folder context
**Story**
As a PM, I want to create a proof from within a folder so that artifacts are saved in the right location by default.

**Priority**: P0

**Acceptance criteria**
- When creating a proof inside a folder, that folder is preselected.
- If creating proof outside a folder context, system requires folder selection before save.
- Proof is visible in selected folder immediately after creation.

### PM-005 - Apps are separate from storage
**Story**
As a PM, I want apps (e.g., Route Builder) to be separate from folders so that app outputs are stored in folder/project structure regardless of tool used.

**Priority**: P0

**Acceptance criteria**
- Navigation distinguishes `Folders/Projects` from `Apps`.
- Route Builder can be launched as an app action.
- Route outputs are saved to current or explicitly selected folder/project.

### PM-006 - Progressive disclosure to reduce bloat
**Story**
As a PM, I want advanced controls hidden behind kebab menus and modals so the interface stays simple.

**Priority**: P0

**Acceptance criteria**
- Primary views display only high-frequency actions.
- Secondary actions (rename, duplicate, delete, reassign PM, etc.) are moved to overflow menus or modals.
- PM can complete "create and route proof" without opening advanced menus.

## Epic C - Proof Creation and Setup

### PM-007 - PM-only proof creation
**Story**
As a PM, I want proof creation restricted to PM users so ownership and routing setup remain controlled.

**Priority**: P0

**Acceptance criteria**
- Only PM role sees and can use `Create Proof`.
- Non-PM roles cannot create proof via UI or direct URL.

### PM-008 - Upload supported proof types
**Story**
As a PM, I want to upload supported file formats when creating a proof so I can route common creative assets.

**Priority**: P0

**Acceptance criteria**
- Supported: `pdf`, `ppt`, `video`, `jpg`, `png`.
- Unsupported file types are blocked with clear error messaging.

### PM-009 - Rename proof independent of file name
**Story**
As a PM, I want proof name separate from uploaded file name so naming follows project conventions.

**Priority**: P0

**Acceptance criteria**
- PM can set proof name during creation.
- PM can rename proof later from proof overview.
- File name and proof name remain independently stored.

### PM-010 - Assign reviewers during setup
**Story**
As a PM, I want to add team members to a proof during setup so routing starts with the right audience.

**Priority**: P0

**Acceptance criteria**
- PM can add one or more users to proof.
- Assigned users appear immediately in assignee list.
- Adding assignees does not send automatic email.

### PM-011 - Add assignment groups
**Story**
As a PM, I want to add predefined groups (e.g., "Remi Team") so I can assign reviewers faster.

**Priority**: P1

**Acceptance criteria**
- PM can search/select saved groups during assignment.
- Selecting a group adds all group members.
- PM can remove individual users before final save.

## Epic D - Versioning and Proof Operations

### PM-012 - Upload new proof version
**Story**
As a PM, I want to upload a new version from proof overview so iteration stays in one thread.

**Priority**: P0

**Acceptance criteria**
- `Upload New Version` is available on proof overview.
- New version can be different file type from prior version.
- PM can rename proof and add new people during version upload flow.

### PM-013 - View and download versions
**Story**
As a PM, I want to view all prior versions and download each so I can audit changes and share artifacts.

**Priority**: P0

**Acceptance criteria**
- Proof overview lists all versions chronologically.
- PM can open and download each version.
- Current version is clearly indicated.

### PM-014 - Duplicate and delete proof safely
**Story**
As a PM, I want to duplicate and delete proofs so I can reuse routes and remove obsolete items.

**Priority**: P1

**Acceptance criteria**
- Duplicate supports `with comments` and `without comments`.
- Delete action requires explicit confirmation modal.
- Duplicated proof lands in same folder unless PM changes location.

## Epic E - Oversight, Messaging, and Activity

### PM-015 - Review status visibility
**Story**
As a PM, I want to see who approved/reviewed/pending so I can chase bottlenecks.

**Priority**: P0

**Acceptance criteria**
- Proof overview shows assignees and current decision state.
- Decision options represented: `Changes Required`, `Approved with Changes`, `Approved`.
- Status updates in near real time after decisions.

### PM-016 - Send custom proof message
**Story**
As a PM, I want to send manual messages to specific assignees from proof overview so I can prompt action.

**Priority**: P0

**Acceptance criteria**
- PM can select one recipient from assignees and send message.
- Message event is logged in activity stream with sender, recipient, and content.
- Recipient receives `Custom Proof Message` notification.

### PM-017 - Activity log for traceability
**Story**
As a PM, I want an activity log of messages and proof opens so I can track accountability.

**Priority**: P0

**Acceptance criteria**
- Activity log captures message sends (who, what, to whom).
- Activity log captures proof-open events (who, when).
- Log is visible on proof overview and ordered by timestamp.

### PM-018 - Reassign PM ownership
**Story**
As a PM, I want to change the PM assigned to a proof so coverage can transfer cleanly.

**Priority**: P1

**Acceptance criteria**
- PM can select another PM as owner on proof overview.
- New PM receives ownership notification.
- Ownership change is captured in activity log.

## Epic F - Review Experience and Compliance Controls

### PM-019 - PM can complete comments
**Story**
As a PM, I want to mark comments as completed so teams can manage resolution status.

**Priority**: P0

**Acceptance criteria**
- PM can mark/unmark comments as completed.
- Completion status shows actor and timestamp.
- Content/Art user also has same completion ability.

### PM-020 - Mention constraints on assigned users
**Story**
As a PM, I want mentions limited to assigned proof users so access boundaries are maintained.

**Priority**: P0

**Acceptance criteria**
- Mention picker only lists assigned users.
- Attempting to mention non-assigned user is blocked.
- Mention triggers notification; plain reply does not.

### PM-021 - Version comparison
**Story**
As a PM, I want users to compare any 2 proof versions so review quality improves across iterations.

**Priority**: P1

**Acceptance criteria**
- User can select any two versions for compare.
- Comparison opens in proof reviewing page.
- Compared versions are clearly labeled.

## Epic G - Guest and External Sharing

### PM-022 - Guest share link controls
**Story**
As a PM, I want to create a guest share URL so external stakeholders can review without full account access.

**Priority**: P0

**Acceptance criteria**
- PM can generate guest link from proof overview.
- Guest must enter email before commenting/replying.
- Guest comments are attributed to entered email.

### PM-023 - Version-scoped guest access
**Story**
As a PM, I want guest links scoped to a specific proof version so external users only see intended content.

**Priority**: P0

**Acceptance criteria**
- Guest link resolves only to intended proof version.
- Guest cannot navigate to other versions unless explicitly shared.
- Access attempts outside scope return unauthorized message.

## Epic H - Notification Rules

### PM-024 - PM receives upload alert
**Story**
As a PM, I want an alert when content/art uploads a version to PM-provided link so I can continue routing.

**Priority**: P0

**Acceptance criteria**
- Upload by Content/Art via upload link triggers PM notification.
- Notification links back to proof overview.

### PM-025 - PM receives decision alerts
**Story**
As a PM, I want alerts whenever assignees make a decision so I can monitor completion.

**Priority**: P0

**Acceptance criteria**
- Any decision change by assignee triggers PM notification.
- Notification includes reviewer, decision, and proof reference.

## Epic I - Future Workflow Automation

### PM-026 - Configure automated routing workflow
**Story**
As a PM, I want to set trigger-based routing and templated messages so handoffs can run automatically.

**Priority**: P2 (Future)

**Acceptance criteria**
- PM can define trigger (e.g., after specific reviewer decision).
- PM can define recipients and message template.
- Workflow can be edited from proof overview.
- Workflow execution writes events to activity log.

## Release slicing suggestion
- **Release 1 (must-have)**: PM-001 to PM-010, PM-012, PM-013, PM-015 to PM-017, PM-019, PM-020, PM-022 to PM-025.
- **Release 1.1 (should-have)**: PM-011, PM-014, PM-018, PM-021.
- **Release 2 (future)**: PM-026.
