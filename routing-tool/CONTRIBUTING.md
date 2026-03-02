# Contributing

## Development Setup
1. Install Node.js 20+ and npm 10+.
2. Install dependencies:
```bash
npm ci
```
3. Start local development server:
```bash
npm run dev
```

## Standard Commands
- `npm run dev`: Start development server
- `npm run lint`: Run ESLint checks
- `npm run lint:fix`: Auto-fix lint issues where possible
- `npm run typecheck`: Run TypeScript checks
- `npm run build`: Build production bundle
- `npm run check`: Run lint + typecheck + build

## Branching Model
Use GitHub Flow:
- Branch from `main`
- Keep PRs small and scoped
- Merge to `main` only after review + passing CI

## Pull Request Requirements
Every PR should include:
- Clear summary of behavior changes
- Risk classification (`Low`, `Med`, or `High`)
- Label as behavior-preserving or behavior-changing
- Validation notes (`lint`, `typecheck`, `build`, and any manual checks)
- Rollback plan

## Code Guidelines
- Preserve existing product behavior unless the PR explicitly changes behavior.
- Prefer explicit types and avoid implicit `any`.
- Keep state and business logic in `src/lib` and page UI logic in `src/app`/`src/components`.
- Do not commit generated outputs (`.next`, Playwright artifacts, local temp files).

## Release Process
No formal release automation is set up yet. For handoff:
1. Ensure `main` is green in CI.
2. Tag release candidate commit.
3. Document deployment/runtime notes in PR.
