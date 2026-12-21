# Discard confirmation implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal** — Confirm a thrown card directly below the available pile.

**Architecture** — Keep shared legal actions and room submissions. Anchor the existing confirmation to the pile and keep its magnifier interactive. Preserve explicit turn planning.

**Tech stack** — Vanilla JS, CSS and headless Playwright.

**Spec** — [Approved rounded buttons](../specs/2026-12-21-discard-confirmation.html)

## Global constraints

Only the card, ไม่ทิ้ง and ทิ้งไพ่. English equivalents. No pile dimming or layout shift. Solo and Play Together. Next checkpoint by 19:35 Bangkok.

## Review focus

Check crowded pile access, rotation, double submit, stale room turns and unchanged staged plays.

### Task 1 — Shared discard interaction

- [ ] Add drag, cancel, inspect, rotation, keyboard, single-submit and room checks to tests/mobile.cjs and tests/together.cjs. Run both against 0.20.0 and confirm missing compact view.
- [ ] Implement in src/app.js and src/table.css. Keep explicit Review for optional plays and WIN. Update README.md, src/app.js, src/table.html and tests/table.cjs to 0.20.1 and run node build.js.
- [ ] Run mobile, together, turns and table browser tests. Verify offline continuity, 320–430 px touch targets, desktop and local delivery. Commit scoped files and obtain independent review.
