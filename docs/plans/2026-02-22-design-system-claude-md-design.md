# Design: Hedgehox CLAUDE.md for Design System Integration

**Date:** 2026-02-22
**Author:** Wally Mostafa + Claude

## Goal
Create a concise, pointer-based CLAUDE.md that enables Claude to build new Hedgehox ecosystem tools AND maintain/extend the existing prototype — all while staying consistent with the Hedgehox design system.

## Decisions Made

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Scope | Both new builds and maintenance | Covers full lifecycle |
| Token source of truth | Prototype's extended token set | Most complete version (includes cyan/amber spectrums, extra fonts, Spike tokens) |
| Token format in CLAUDE.md | Reference paths only | Avoids duplication, stays fresh, maximizes context window |
| Tech stack | Flexible / case-by-case | Some work is HTML prototypes, others may be full apps |
| CLAUDE.md approach | Minimal Pointer (~80 lines) | Lean context footprint, auto-fresh via file references |

## Structure (4 sections)

1. **Project Identity** — Name, ecosystem context, owner
2. **Source of Truth** — File table with purposes, prototype-wins rule
3. **Design System Rules** — 8 hard rules (CSS vars, dark-first, typography, spacing, components, elevation, semantic colors, accent/cyan/amber)
4. **Workflow** — Read-before-build, app shell pattern, component reuse, token extension rules

## Alternatives Considered

- **Structured Reference Card (~150 lines):** Adds inline component inventory and typography table. Rejected — risks staleness, eats context.
- **Full Embedded System (~300+ lines):** All tokens inline. Rejected — massive context cost, goes stale immediately.
