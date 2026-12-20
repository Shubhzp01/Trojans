# Sentinel Design System — "Forensic Ledger" (UI v2)

## 1. Benchmarks & Inspiration
- **Cloudflare Security Center / Radar:** High-density tabular telemetry, calm ink-and-paper neutrality, instant signal-to-noise ratio, credible light and dark modes.
- **CrowdStrike Falcon / Wiz:** Restrained severity encoding (small status indicators paired with crisp labels), split-pane evidence drawers preserving queue context.
- **Linear / Snyk:** Hairline `1px` rules, keyboard-first navigation (`⌘K`), sharp `tabular-nums` alignment, minimal surface noise.
- **Stripe Radar / Financial Times Digital (outside SOC):** Editorial typographic hierarchy, disciplined ledger rows with numbered rules, monospace reserved strictly for forensic artifacts (IDs, hashes, defanged URLs, timestamps).

## 2. Personality, Tone & Signature Element
- **Personality:** Calm, evidentiary, authoritative, human. Built for analysts and verification editors making high-stakes calls under pressure—never theatrical or neon.
- **Signature Element — Forensic Verdict Ledger:** Every verification result opens with a `3px` left-accented verdict bar paired with crisp right-aligned actions (`Copy Summary`, `Export JSON`), followed by numbered proof lines (`01`, `02`, `03`...) separated by `1px` hairlines instead of nested glowing cards.
- **Data Transparency:** Every workbench explicitly displays whether telemetry/results come from the deterministic offline engine (`Simulated telemetry · Deterministic engine`) or live optional integrations (`AI-enriched` / `Intel-enriched`).

## 3. Color Tokens (WCAG 2.2 AA Verified)

### Dark Theme (`[data-theme="dark"]`, Default)
| Token | Hex | Paired With | Contrast |
|---|---|---|---|
| `--surface-canvas` | `#0c0d0f` | `--text-primary` (`#edeff3`) | `16.89:1` |
| `--surface-base` | `#131519` | `--text-primary` (`#edeff3`) | `15.88:1` |
| `--surface-base` | `#131519` | `--text-secondary` (`#a3acb9`) | `7.97:1` |
| `--surface-base` | `#131519` | `--text-muted` (`#8a94a6`) | `5.98:1` |
| `--surface-raised` | `#191c22` | `--text-muted` (`#8a94a6`) | `5.58:1` |
| `--border-control` | `#5e687a` | `--surface-base` (`#131519`) | `3.25:1` (≥3:1 UI) |
| `--accent-solid` | `#2563eb` | `--accent-fg` (`#ffffff`) | `5.17:1` |
| `--accent-text` | `#7fb3ff` | `--surface-base` (`#131519`) | `8.52:1` |
| `--focus-ring` | `#60a5fa` | `--surface-base` (`#131519`) | `7.19:1` |
| `--danger-solid` | `#b91c1c` | `#ffffff` | `6.47:1` |
| `--success-bg` / `--success-fg` | `#10241b` / `#6ee7b7` | — | `10.68:1` |
| `--warning-bg` / `--warning-fg` | `#261c0b` / `#fcd34d` | — | `11.62:1` |
| `--danger-bg` / `--danger-fg` | `#2a1215` / `#fda4af` | — | `9.29:1` |
| `--info-bg` / `--info-fg` | `#101f33` / `#93c5fd` | — | `9.20:1` |

### Light Theme (`[data-theme="light"]`)
| Token | Hex | Paired With | Contrast |
|---|---|---|---|
| `--surface-canvas` | `#f6f6f3` | `--text-primary` (`#14171c`) | `16.59:1` |
| `--surface-base` | `#ffffff` | `--text-primary` (`#14171c`) | `17.96:1` |
| `--surface-base` | `#ffffff` | `--text-secondary` (`#434b59`) | `8.79:1` |
| `--surface-base` | `#ffffff` | `--text-muted` (`#596373`) | `6.07:1` |
| `--surface-subtle` | `#efefeb` | `--text-muted` (`#596373`) | `5.27:1` |
| `--border-control` | `#7b8494` | `--surface-base` (`#ffffff`) | `3.77:1` (≥3:1 UI) |
| `--accent-solid` | `#1d4ed8` | `--accent-fg` (`#ffffff`) | `6.70:1` |
| `--accent-text` | `#1d4ed8` | `--surface-base` (`#ffffff`) | `6.70:1` |
| `--focus-ring` | `#2563eb` | `--surface-base` (`#ffffff`) | `5.17:1` |
| `--danger-solid` | `#b91c1c` | `#ffffff` | `6.47:1` |
| `--success-bg` / `--success-fg` | `#e7f6ee` / `#0f5c3a` | — | `7.20:1` |
| `--warning-bg` / `--warning-fg` | `#fdf3dc` / `#7a4f00` | — | `6.46:1` |
| `--danger-bg` / `--danger-fg` | `#fdecee` / `#991b1b` | — | `7.28:1` |
| `--info-bg` / `--info-fg` | `#eaf1fe` / `#1e40af` | — | `7.69:1` |

## 4. Typography, Spacing, Radius, Elevation & Motion
- **Font Pairing:** `Inter` (UI/editorial prose, zero extra weight via `next/font/google`) + `JetBrains Mono` (strictly artifacts: IDs, hashes, defanged URLs, timestamps, numeric `tabular-nums`).
- **Modular Scale (no `10px` body copy):**
  - Page Title: `20px` (`1.25rem`), `600`, `-0.02em`, `lh 1.3`
  - Verdict Display: `22px`–`24px`, `600`, `-0.02em`, `lh 1.2`
  - Section Heading: `14px`, `600`, `lh 1.4`
  - Body / Inputs: `13.5px`–`14px`, `400`, `lh 1.55`
  - Compact Table / Label: `12px`, `500`, `lh 1.4`
  - Eyebrow / Code Pill: `11px` (minimum floor — no `10px` text), `500`
- **Spacing Scale:** `4px` base grid (`4 / 8 / 12 / 16 / 20 / 24 / 32 / 40`).
- **Border Radius:** `6px` controls (`rounded-md`), `8px` cards/panels (`rounded-lg`), `9999px` dots/pills only.
- **Elevation:** Flat hairline-bordered surfaces (`1px solid var(--border-subtle)`); subtle shadow reserved exclusively for floating layers (command palette, drawers, toasts).
- **Motion:** `150ms cubic-bezier(0.2, 0, 0, 1)` for hover/press/focus; `200ms` fade/slide for drawers & toasts. Global `@media (prefers-reduced-motion: reduce)` disables all non-essential transitions and animations.
- **Iconography:** `lucide-react`, consistent `16px` (`h-4 w-4`) UI icons and `14px` inline micro-icons (`strokeWidth={1.75}`).

## 5. Core Component Primitives (`src/components/ui/`)
All components honor default, hover, `focus-visible` ring, active, disabled, loading, and error states:
- `Button` (primary cobalt, secondary outline, subtle ghost, danger crimson; sizes `sm`, `md`, `lg`; `loading` spinner)
- `Input`, `Textarea`, `Select`, `Field` (programmatic `htmlFor`/`id`, hint, live char counter, inline `aria-invalid` error message)
- `Badge` (semantic `critical`, `high`, `medium`, `low`, `success`, `info`, `neutral`, `whitespace-nowrap`)
- `Card` / `Panel` (consistent hairline surface)
- `LedgerRow` / `LedgerScoreBar` (signature evidence breakdown & risk bars)
- `CopyButton` (clipboard action with instant accessible feedback)
- `EmptyState` (actionable next step, never blank space)
- `Skeleton` (reduced-motion-safe shimmer placeholders matching result layout)
- `ToastProvider` (non-intrusive `aria-live="polite"` notifications with `Undo` support)
- `CommandPalette` (`⌘K` / `Ctrl+K` quick jump, preset loader, theme & UI-flag toggle)

## 6. Feature Flag & Rollback Strategy
- Environment default: `NEXT_PUBLIC_UI_V2` (`"true"` by default in this preview build; set to `"false"` to default everyone back to Classic immediately).
- Per-user override: `?ui=classic` or `?ui=v2` query parameter, or the shell's `UI: v2 / Classic` switcher, persisted in `localStorage` under `sentinel_ui_mode`.
- Classic UI components are preserved verbatim under `src/components/classic/` until v2 is fully verified and adopted.
