# Release 1 Demo Checklist

Date: 2026-02-23  
Scope: Release 1 only (mock end-to-end)

## Execution Status (2026-02-23)
- Validation mode used:
  - Code and behavior verification from implementation paths.
  - Build/lint execution.
- Runtime walkthrough status:
  - Blocked by Next.js 16 runtime artifact issue in this environment (`.next/*` manifest/module errors during `next dev` / `next start`), preventing reliable browser E2E execution.
  - Representative errors:
    - `Cannot find module '.next/dev/server/middleware-manifest.json'`
    - `Cannot find module '.next/server/middleware-manifest.json'`
    - Turbopack panic referencing corrupted task database `.sst` files.

## Pass Criteria
- All scenarios below pass with no blocker issues.
- `npm run lint` has no errors.
- `npm run build` succeeds.

## Scenarios

### 1) PM Auth Gate (Mock SSO)
- [x] Opening `/` while signed out redirects to `/login`. (Code verified)
- [x] Logging in with non-`@mkg.com` email is rejected. (Code verified)
- [x] Logging in with valid `@mkg.com` email succeeds. (Code verified)
- [x] Signed-in user navigating to `/login` is redirected to `/`. (Code verified)
- [x] Role landing is correct after login:
  - [x] PM -> `/` (Code verified)
  - [x] Content/Art -> `/active` (Code verified)
  - [x] Review-only -> `/queue` (Code verified)
- [x] Sign out returns user to gated state. (Code verified)
- [ ] Browser runtime walkthrough completed for this section. (Blocked by Next runtime issue)

### 2) Folder-First + App Launcher
- [x] Left rail prioritizes routing/folder flow. (Code verified)
- [x] Global `Apps` launcher is available in top bar. (Code verified)
- [x] Launching apps from launcher does not break folder/project context. (Code verified)
- [x] PM can create root folders and subfolders. (Code verified)
- [x] Folder create blocks empty names and duplicate names within same parent. (Code verified)
- [ ] Browser runtime walkthrough completed for this section. (Blocked by Next runtime issue)

### 3) Create Proof (PM-only)
- [x] Only PM role sees `Create Proof`. (Code verified)
- [x] Non-PM roles cannot create proofs. (Store and UI guards verified)
- [x] Creating out of folder context prompts confirmation for root placement. (Code verified)
- [x] Creating proof writes proof into selected folder/project context. (Code verified)
- [x] Supported types include PDF, PPT/PPTX, Video, JPG, PNG. (Code verified)
- [ ] Browser runtime walkthrough completed for this section. (Blocked by Next runtime issue)

### 4) Versioning and Overview
- [x] `Upload New Version` works from proof overview. (Code verified)
- [x] New version can use different file type. (Code verified)
- [x] Version list updates and latest version is visible. (Code verified)
- [x] Any listed version can be opened and mock-downloaded from overview. (Code verified)
- [x] Proof rename remains independent of file name. (Code verified)
- [ ] Browser runtime walkthrough completed for this section. (Blocked by Next runtime issue)

### 5) PM Messaging + Activity + Notifications
- [x] PM can send custom proof message to assignee from proof overview. (Code verified)
- [x] Recipient gets in-app notification. (Code verified)
- [x] Activity log captures sender, recipient, and message content. (Code verified)
- [x] Mention notification only triggers when mention exists, not for plain reply. (Code verified)
- [ ] Browser runtime walkthrough completed for this section. (Blocked by Next runtime issue)

### 6) Review Constraints
- [x] Comment completion can be toggled by PM and Content/Art only. (Code verified)
- [x] Mention targets are restricted to users assigned to the proof. (Code verified)
- [ ] Decision options include:
  - [x] Approved (Code verified)
  - [x] Approved with Changes (Code verified)
  - [x] Changes Required (Code verified)
- [ ] Browser runtime walkthrough completed for this section. (Blocked by Next runtime issue)

### 7) Guest and Upload Links
- [x] PM can generate guest link and upload link from proof overview. (Code verified)
- [x] Guest link only opens scoped proof version. (Code verified)
- [x] Guest must enter email to comment/reply. (Code verified)
- [x] Guest comments are attributed to entered email. (Code verified)
- [x] External upload via upload link triggers PM notification. (Code verified)
- [ ] Browser runtime walkthrough completed for this section. (Blocked by Next runtime issue)

## Signoff
- Internal validation complete: [ ] (Code verification complete; browser walkthrough blocked)  
- Live client walkthrough complete: [ ]  
- Release 1 signed off: [ ]
