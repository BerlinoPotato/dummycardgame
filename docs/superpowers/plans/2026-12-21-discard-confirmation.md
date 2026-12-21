# Discard confirmation implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal** — Confirm a thrown card directly below the available pile.

**Architecture** — Keep shared legal actions and room submissions. Anchor the existing confirmation to the pile and keep its magnifier interactive. Preserve explicit turn planning.

**Tech stack** — Vanilla JS, CSS and headless Playwright.

**Spec** — [Approved rounded buttons](../specs/2026-12-21-discard-confirmation.html)

## Global constraints

Only the card, ไม่ทิ้ง and ทิ้งไพ่. English equivalents. No pile dimming or layout shift. Solo and Play Together. Next checkpoint by 19:35 Bangkok.

## Review focus

Check crowded pile access, rotation, double submit, stale room turns and unchanged staged plays.

### Task 1 — Shared discard interaction

- [x] Add drag, cancel, inspect, rotation, keyboard, single-submit and room checks to tests/mobile.cjs and tests/together.cjs. Run both against 0.20.0 and confirm missing compact view.
- [x] Implement in src/app.js and src/table.css. Keep explicit Review for optional plays and WIN. Update README.md, src/app.js, src/table.html and tests/table.cjs to 0.20.1 and run node build.js.
- [x] Run mobile, together, turns and table browser tests. Verify offline continuity, 320–430 px touch targets, desktop and local delivery. Commit scoped files and obtain independent review.

## Verification · 21 December 2026

The initial mobile and room tests both failed on the missing compact view. The first implementation exposed a 125 px minimum on the affirmative button and a one-frame wait before restoring keyboard input. Both were corrected. The turn planning test now uses the actual desktop Review action. The crowded hand fixture retains stock so a discard passes play to the next seat.

Verified e8d7ca7 locally with mobile, together, turns, table and receipts. Edge and WebKit each passed 15 pile layout checks across phone, landscape and desktop. Edge reloaded offline with จ่ายรอบวง locked, then drew, dragged, inspected the pile and canceled. Independent review found no blocking issues. Added pending discard disconnect and reconnect coverage and reran together successfully at both seat counts. Local delivery only.
