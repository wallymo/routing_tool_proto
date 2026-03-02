# Routing Tool Prototype

## Overview
Routing Tool is a PM-first proofing and routing prototype for regulated marketing workflows. It models brands, projects, proofs, review assignments, and activity tracking in a single Next.js application.

## Current Status
- Stage: Prototype
- Data source: In-memory mock data persisted to browser `localStorage`
- Primary use: Product/UX validation and workflow demos

## Tech Stack
- Next.js 16 (App Router)
- React 19 + TypeScript
- Zustand for client-side state management
- Tailwind CSS 4 + shadcn UI primitives

## Architecture
- `src/app`: Route-level pages and layouts
- `src/components`: Reusable UI and page composition components
- `src/lib/types.ts`: Domain model and application types
- `src/lib/mock-data.ts`: Prototype seed data
- `src/lib/store.ts`: Zustand store, actions, and persistence (`routing-tool-store`)
- `docs`: Product notes and planning artifacts

## Prerequisites
- Node.js 20+
- npm 10+

## Setup
```bash
npm ci
```

## Run
```bash
npm run dev
```
Application URL: `http://localhost:3000`

## Quality Gates
```bash
npm run lint
npm run typecheck
npm run build
```

Run all checks:
```bash
npm run check
```

## Build And Start
```bash
npm run build
npm run start
```

## Testing
Automated test suites are not implemented yet. Handoff currently relies on:
- Lint (`npm run lint`)
- Type check (`npm run typecheck`)
- Production build (`npm run build`)

## Environment And Secrets
- This prototype currently does not require runtime secrets.
- Do not commit any real credentials to the repository.
- If environment variables are introduced, document them in `.env.example` and this README.

## Contribution Workflow
See `CONTRIBUTING.md` for branch, PR, and review requirements.

## Security
See `SECURITY.md` for vulnerability reporting guidance.
