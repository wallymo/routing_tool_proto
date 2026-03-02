# Core Memory

Last updated: 2026-02-23
Source of truth owner: Product + PM + Design

## Purpose
This document is the canonical memory for product direction, IA rules, UX constraints, and non-negotiables for the routing tool.  
When client guidance changes, update this file first, then align backlog/spec/UI.

## Product Scope
- Product: Pharma agency routing/proof collaboration system.
- Core objective: reduce bloat and help teams route/review work quickly.
- Key audience: mixed age ranges and mixed roles in pharma agencies.

## Primary Personas
- PM: owns routing setup, proof creation, reviewer assignment, and follow-up.
- Content/Art: uploads versions, comments, resolves feedback.
- Review-only: reviews and comments on assigned proofs.
- Guest: never logs in; accesses via scoped link and email entry.

## Design Directives (Current)
1. Folder-first model:
- Work artifacts live in folders/projects.
- Users should navigate by folder/project context first.

2. Apps are utilities, not storage:
- Route Builder and other tools are apps in the suite.
- Outputs from apps are saved into the current folder/project.

3. Progressive disclosure (anti-bloat):
- Default UI should be minimal.
- Secondary/advanced actions belong in kebab menus, modals, or drawers.

4. Simplicity over surface area:
- If an element is not required for the next decision/action, hide it.
- Optimize for task completion speed, not feature visibility.

5. Accessibility + readability baseline:
- Favor readable typography for mixed-age users.
- Avoid critical UI text below practical readability floor.

## Information Architecture Principles
- Primary left rail prioritizes:
  - Folders / subfolders
  - Projects
  - Assigned work / queue
- Apps should be discoverable as a separate utility layer.
- Canonical flow:
  - Choose folder/project -> run app action -> artifact saved in that context.

## Functional Mandatories (from client doc)
Reference: `/Users/wallymo/Downloads/RoutingSystemMandatories.docx`

- SSO with MKG email.
- PM-only proof creation.
- Folder + subfolder support.
- Create proof flow: upload file, add people/groups, rename proof, confirm destination folder when needed.
- Versioning flow: upload new version (possibly different file type), optional assignee updates, optional rename.
- Proof overview supports versions, assignments/decisions, PM messaging, activity log, share links, duplicate/delete/download, open review page, PM reassignment.
- Review page supports comments, annotations (highlight/box/arrow), multi-page tagging, replies, mentions (assigned users only), guest comments by email, version compare, and decisions.

## Notification Rules
- Custom Proof Message: manual by PM from proof overview.
- File Upload: PM alerted when content/art uploads via PM-provided link.
- Mention: alert on mention (not plain reply).
- Decision Made: PM alerted whenever assigned reviewer makes a decision.

## Current Backlog Artifacts
- PM user stories:
  - `/Users/wallymo/Desktop/routing_tool_proto/routing-tool/docs/pm-user-stories.md`
- Release 1 demo checklist:
  - `/Users/wallymo/Desktop/routing_tool_proto/routing-tool/docs/release1-demo-checklist.md`
- UX/UI audit report:
  - `/Users/wallymo/Desktop/routing_tool_proto/routing-tool/output/pdf/design-system-ux-ui-enforcer-audit.pdf`
  - `/Users/wallymo/Desktop/routing_tool_proto/routing-tool/output/pdf/design-system-ux-ui-enforcer-audit.md`

## Chat-to-Memory Update Protocol (Going Forward)
For each new client discussion, append a dated entry under `Decision Log` and update impacted sections above.

Required fields per entry:
- Date
- Raw client directive (short quote)
- Distilled product rule
- Scope impact (IA / UX / workflow / permissions / notifications)
- Backlog impact (new stories changed)
- Implementation impact (files/components likely affected)
- Open questions

## Decision Log

### 2026-02-23
- Raw directive:
  - Folder structure should be outside tools, like OS apps vs documents.
  - All tools should save outputs into folders/projects.
  - Interface should hide more behind modals and kebabs to reduce bloat.
- Distilled rule:
  - Folder-first navigation and storage model; apps are action surfaces only.
  - Default surface remains minimal with progressive disclosure for advanced controls.
- Scope impact:
  - IA, dashboard nav, tool entry points, proof creation context handling.
- Backlog impact:
  - Reflected in `pm-user-stories.md` (folder-first + anti-bloat + app/storage separation).
- Open questions:
  - Preferred top-level nav labels for folder tree vs app launcher.
  - Whether app launcher is global command palette, dedicated page, or both.

### 2026-02-23 (Execution Constraint Update)
- Raw directive:
  - Everything should be mock for end-to-end demo capability.
  - No roadblocks for demo.
  - Release 1 signoff first.
- Distilled rule:
  - All external/system dependencies must be mocked in-product to guarantee uninterrupted demo flows.
  - Delivery is stage-gated: complete and sign off Release 1 before any Release 1.1 or Release 2 implementation.
- Scope impact:
  - Auth, messaging, notifications, upload/processing, and workflow behavior require reliable mock implementations.
- Backlog impact:
  - Release 1 is the active implementation boundary; Release 1.1+ explicitly deferred.
- Implementation impact:
  - Add/maintain mock service adapters and deterministic demo fixtures for all Release 1 critical paths.

### 2026-02-23 (Release 1 Mock E2E Implementation Update)
- Raw directive:
  - Implement Release 1 end-to-end in mocked mode with no demo roadblocks.
- Distilled rule:
  - Release 1 must be fully demoable with local mocked auth, notifications, share links, upload links, and activity traceability.
- Scope impact:
  - Auth, IA, folder management, proof operations, review/comment behavior, notifications, and share/upload portals.
- Backlog impact:
  - Release 1 stories implemented in current scope:
    - PM-001..PM-010, PM-012, PM-013, PM-015..PM-017, PM-019, PM-020, PM-022..PM-025.
  - Deferred stories remain unchanged:
    - PM-011, PM-014, PM-018, PM-021, PM-026.
- Implementation impact:
  - Added mock login gate + role-aware landing routes.
  - Added folder creation/subfolder support with validation (empty/duplicate within parent).
  - Enforced PM-only create-proof path and supported type validation (`pdf`, `ppt`, `pptx`, `video`, `jpg`, `png`).
  - Added proof overview overflow actions (anti-bloat), version open/download controls, guest link creation, upload link creation, and PM custom message handling.
  - Added mention-picker behavior constrained to assigned users and mention-vs-reply notification split.
  - Added proof-open activity event capture and current-user scoped notification center behavior.
  - Added PM notification behavior for content/art uploads through upload link flow.
  - Maintained local persisted mocked state via zustand `persist`.
- Validation status:
  - `npm run lint`: pass (warnings remain in non-blocking files).
  - `npm run build`: pass.
- Open questions:
  - Confirm final role landing defaults (`pm`=`/`, `content-art`=`/active`, `review-only`=`/queue`) with client.
  - Confirm whether Release 1 should remove project-root proof placement entirely or keep explicit confirmation fallback.

### 2026-02-23 (Validation/Infra Note)
- Raw directive:
  - Run the Release 1 checklist now.
- Distilled rule:
  - Keep checklist current with validation status in-repo even when runtime infrastructure blocks full UI walkthrough.
- Scope impact:
  - QA process, release readiness evidence, and signoff gating.
- Implementation impact:
  - Updated `next.config.ts` to pin project root for Next build/runtime path resolution:
    - `turbopack.root`
    - `outputFileTracingRoot`
  - Updated `docs/release1-demo-checklist.md` with itemized status and runtime blocker notes.
- Validation blocker captured:
  - Next 16 runtime manifest issues in this environment (missing `.next/*` manifests and Turbopack DB panics) prevent stable browser E2E walkthrough execution.

## Open Questions
- Should each persona have different default nav density, or one default with user preference overrides?
- What naming should be used externally: Folder/Project/Proof vs Client/Project/Proof?
- What migration path is needed if current users are tool-first in legacy systems?
