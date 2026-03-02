# Hedgehox Design System Transfer Package

This folder contains everything required to move Hedgehox design-system options into another project.

## Included
- `design-system-options.html` (full self-contained reference page)
- `tokens.css` (standalone CSS variables for core + dark/light themes)
- `tokens.json` (same tokens in JSON format for JS/tooling)

## External dependency
- Google Fonts loaded at runtime by `design-system-options.html`:
  - Inter
  - JetBrains Mono

If your target environment blocks internet access, replace/remove the Google Fonts `<link>` tags in `design-system-options.html` and use local/system fonts.

## Quick use in another project
1. Copy this folder into your target project.
2. Import `tokens.css` in your app styles, or copy token blocks into your existing theme file.
3. Keep `data-theme="dark"` or `data-theme="light"` on a parent element (usually `<html>`).
4. Use token values with `var(--token-name)`.

## Token sync note
- `tokens.css` and `tokens.json` were generated from `design-system-options.html` so all three stay consistent.
