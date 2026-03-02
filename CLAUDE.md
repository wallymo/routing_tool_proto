# Hedgehox Routing Tool Proto

## Project
Hedgehox is a pharma-tooling ecosystem (Echo, Claims Detector, Route Validator, Kalabria, Spike AI assistant). This repo contains design system assets and prototype reference for building and extending Hedgehox tools.

## Key People
- Wally Mostafa — project owner, UX/AI builder

## Source of Truth

| File | Purpose |
|------|---------|
| `Hedgehox Design System/hedgehox-prototype.html` | Canonical token set + full interactive prototype (11 views). READ THIS before building any UI. |
| `Hedgehox Design System/design-system-options.html` | Component library reference (buttons, badges, forms, cards, tables, alerts, nav, etc.) |
| `Hedgehox Design System/tokens.css` | Portable CSS variables (subset of prototype tokens) |
| `Hedgehox Design System/tokens.json` | Same tokens in JSON for JS/tooling consumption |

**Rule:** The prototype's token set is canonical. When tokens.css and the prototype diverge, the prototype wins.

## Design System Rules

1. **Always use CSS variables** — never raw hex/rgba values. Use `var(--token-name)`.
2. **Dark-first theming** — default is `data-theme="dark"`. All new UI must work in both dark and light themes.
3. **Typography stack** — Display: Outfit. UI: Inter. Body: DM Sans. Data/code: JetBrains Mono. Load via Google Fonts.
4. **Spacing** — 4px base unit, 12-step scale (`--space-1` through `--space-12`). Use token variables, not arbitrary values.
5. **Component classes** — Follow existing naming: `.btn-primary`, `.badge-success`, `.card`, `.form-input`, `.nav-item`, etc. Read `design-system-options.html` for the full component API.
6. **Elevation hierarchy** — Backgrounds layer: inset > base > surface > elevated > overlay. Use the correct level for the context.
7. **Semantic colors** — Use `--success`, `--warning`, `--error`, `--info` for status. Each has `-subtle` and `-text` variants.
8. **Accent color** — Teal (`--accent`). Has `-hover`, `-pressed`, `-subtle`, `-muted` variants. Cyan spectrum (`--cyan-vivid` etc.) for feature highlights. Amber for Spike-related UI.

## Tech Stack
Flexible — ask per project. May be vanilla HTML/CSS/JS, React, Next.js, or other. When no framework is specified, default to the simplest approach that meets requirements.

## Workflow

- **Before building UI:** Read the prototype HTML to understand existing patterns and the full token set.
- **New views/tools:** Follow the app shell pattern from the prototype (sidebar nav + topbar + content area).
- **New components:** Check `design-system-options.html` first — the component may already exist.
- **Extending tokens:** Add new tokens to `:root` and both `[data-theme]` blocks. Never add dark-only or light-only tokens.
