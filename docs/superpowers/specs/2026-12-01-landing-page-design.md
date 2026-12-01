# Landing page — design

## Intent

A public one-page website that turns strangers into downloads. Inspired by the
*kind* of page ClipStack has (hero → features → how it works → CTA), not its look.
Pause-ture's edge: the page runs a working copy of the break popup, so visitors
feel the countdown gate instead of reading about it.

## Goals

- Visitor understands in one screen what the app does and can download it.
- Live demo of the popup: countdown gate, Done / Snooze, Enter / Space / Esc, fact at the end.
- Honest platform story: Windows first; macOS and Linux shown as beta because the
  lock, meeting and typing guards are Windows-only (`guard.rs`, `typing.rs`).
- SmartScreen warning explained up front so an unsigned build doesn't scare people off.

## Non-goals

- Developer setup, architecture, release process — those stay in the README.
- Pricing, accounts, analytics, newsletter.

## Anti-goals

- Demo popup that starts on its own — a takeover nobody asked for.
- Shortened demo gates — 20 s look-away stays 20 s; cutting it undersells the gate.
- Any coupling to the app's build: an app refactor must never break the site.

## Approaches

1. **Standalone static page, popup rebuilt by hand (chosen).** `site/` with HTML,
   CSS and plain JS; no build step. Demo mirrors `reminder.html` / `reminder.ts`.
   Trade-off: demo won't follow popup redesigns automatically (~150 lines to sync).
2. Vite multi-page reusing the real `reminder.ts` with a Tauri shim. Always in sync
   and shows all facts, but ties the site to the app build. Rejected.
3. Publishing from `docs/` (would also publish `docs/superpowers/`) or a separate
   repo (extra work). Dropped.

## Decisions

- **Look:** "Night veil" — dark, the popup's own palette (`#090a0f` → `#16202c`,
  text `#e9eef4`, muted `#a7b4c2`, accent `#4c9aff`), Segoe UI / system font.
- **Hosting:** GitHub Pages via an Actions workflow that deploys `site/` on pushes
  to `main` touching `site/**`. Repo setting: Pages → Source → GitHub Actions.
- **Download links:** `releases/latest` so the button never goes stale; Windows
  button points at the latest setup `.exe` via `releases/latest/download/…`.

## Page sections (top to bottom)

1. Nav — logo, Reminders, Guards, Install, GitHub ↗.
2. Hero — "Breaks you actually take.", subline, Download for Windows, Try a break ▶,
   small "Also on macOS & Linux (beta)". Static popup preview on the right; clicking it starts the demo.
3. Live demo — pick Look away (20 s), Posture (10 s), Water, Walk, or Merged.
   Popup veils the whole page. Snooze closes with a note that the app would be back in 5 min.
4. Four reminders — interval and dismiss rule each.
5. Guards — Idle, Lock, Meeting, Typing, Work hours; "Windows" tag on Lock / Meeting / Typing.
6. Fact of the break — 11 category chips, one sample fact per visit.
7. You're in control — snooze, pause 1 h, break now, intervals, stats, autostart, ~4 MB.
8. Install — Windows button + SmartScreen note; smaller macOS / Linux row marked beta.
9. Footer — GitHub, Releases, Report an issue, "Built with Tauri".

## Left to the builder

Exact copy, spacing, responsive breakpoints, demo fact list (a small sample from `src/quips/`).
