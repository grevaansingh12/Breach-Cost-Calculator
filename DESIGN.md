---
name: Forecast desk
surface: Breach Cost Forecast (calculator app + printed CFO brief)
mode: Operate (methodology section is Read)
---

# DESIGN.md: Breach Cost Forecast

Breach risk read like a weather forecast: a probability of a bad year, not one scary number. Light, cool chart-paper ground; graphite ink; a deep storm-teal shell. Loss is warm, controls are cool. Recorded from the built app on 2026-11-26.

## Color

Strategy: Restrained shell with a committed data pair. Color does jobs only: shell, actions, the two data series, the gap between them, and errors.

| Token | Value | Role |
|---|---|---|
| `--ground` | `#eff3f4` | Page ground (cool chart paper) |
| `--paper` | `#fbfcfc` | Sections, inputs, chart surface |
| `--panel` | `#e6ecee` | Assumptions panel (second neutral) |
| `--ink` | `#172126` | Primary text |
| `--ink-2` | `#44545c` | Secondary text, help |
| `--ink-3` | `#5a6a72` | Tertiary text, axis ticks (≥4.5:1 on ground) |
| `--rule` / `--rule-soft` / `--grid` | `#cfd8db` / `#dfe6e8` / `#e4eaec` | Hairlines, table rules, gridlines |
| `--line-strong` / `--axis` / `--ref` / `--track` | `#aebcc1` / `#b9c6ca` / `#8ea0a6` / `#a9b7bc` | Hover borders, axis, return-period lines, switch track |
| `--shell` | `#0d3a44` | Header band (storm teal) |
| `--shell-ink` / `--shell-ink-2` | `#eef6f7` / `#a8cbd1` | Text on shell |
| `--action` / `--action-hover` | `#0d5463` / `#0a4652` | Links, pressed chips, accent-color |
| `--focus` | `#008a9e` | Focus ring, field focus |
| `--before` | `#a3342b` | Series: current risk (oxblood) |
| `--after` | `#008a9e` | Series: with controls (teal); gap band at 16% |
| `--amber` | `#e2a03c` | Start of the remaining-loss wash (amber → oxblood) |
| `--neg` | `#8c2a22` | Negative net benefit, errors |

The series pair passed the dataviz validator (light surface `#fbfcfc`): CVD ΔE 16.1, normal-vision ΔE ≥ 23, both ≥3:1 against the surface. Identity is never color alone: legend, line keys and the table view carry it too.

## Type

One family: **Public Sans Variable**, self-hosted via `@fontsource-variable/public-sans` (no third-party font requests). Fixed rem scale (ratio ≈1.2):

| Token | Size | Use |
|---|---|---|
| `--t-xs` | 0.75rem | Column headers, help, labels |
| `--t-sm` | 0.8125rem | UI text, inputs, table body |
| `--t-base` | 0.9375rem | Body, methodology |
| `--t-md` | 1.0625rem | Section headings |
| `--t-lg` | 1.25rem | Key-figure cells, methodology heading |
| `--t-xl` | 1.875rem | Forecast sentence (signature) |

Weights: 400 body, 550–600 labels and figures, 650–700 headings and the figures in the forecast sentence. Tabular figures in every column of numbers.

## Signature elements

1. **Forecast sentence.** A full-width sentence with live figures, underlined in their series color (text stays ink).
2. **Loss exceedance curve read as a forecast.** Dotted 1-in-10 and 1-in-20 lines with dots where each curve crosses them; crosshair and tooltip read "loss above $X: about 1 year in N".
3. **The gap band.** The area between the two curves is shaded teal and equals the expected yearly loss the controls remove; the remaining loss under the after-curve keeps the warm wash.

## Components

- Sections: paper, 6px radius, soft offset shadow. Never nested.
- Fields: 36px (32px in tables), 1px rule border, teal focus ring with a 3px halo; invalid state shows a red border plus a range message.
- Buttons: 36px; `btn-quiet` (bordered) and `btn-on-shell` (light on teal). 30px small size.
- Chips: two-line benchmark buttons with `aria-pressed`.
- Switch: native checkbox styled 40×24, teal when on.
- Tables: hairline rules, no zebra; controls table stacks into one block per control below 720px; key-figures table transposes to metric rows below 720px.

## Layout

Max width 1320px, 32px gutters (18px under 720px). Forecast sentence and key figures span the full width, then a 320px assumptions panel (sticky) beside the results column. Single column below 1080px.

## Motion

- Figures tween to new values in 260ms with an exponential ease-out.
- Curves, axes and return-period dots morph together over the same 260ms.
- The gap band pulses (fill-opacity 0.4 → 0.16 over 900ms) whenever the plan's expected loss changes. This is the one authored moment.
- Switch thumb 200ms; hover colors 140–160ms.
- Reduced motion: tweens and morphs snap; the gap pulse stays, because it's opacity only and confirms the change.

## Print

`@media print` hides the app and shows a one-page Letter CFO brief built from the same results: bottom line, range table, a static curve, the control ranking, method and sources.
