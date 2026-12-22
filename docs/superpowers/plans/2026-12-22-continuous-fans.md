# Dummy 0.23.1 continuous fans implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal** — A private group of 12 remains one fan. Selection lifts without badges.

**Architecture** — The shared client arranges short fans in columns and gives each long group a full row. Keep the actual hand and tap order separate from layout.

**Tech stack** — JS, CSS, Node, Playwright and headless Edge.

**Spec** — [Approved review 7](../specs/2026-12-22-table-and-payments.html)

## Global constraints

Preserve the three and four column preferences, old saves, private room data and existing middle pile. Work in place on the isolated feature branch. Checkpoint due 03:13 UTC.

## Review focus

1. Every rank of a 12-card group remains reachable without size changes.
2. Whole-group docking and reload preserve private order in both modes.
3. No on-card numbers or exposure from moving within the hand.

### Task 1: Continuous private fans

- [x] Exercise long groups, selection and persistence in tests/fans.cjs and tests/together.cjs. Run both against 0.23.0 to see the split.
- [x] Change src/hand.js to reserve full rows for explicit groups beyond three, remove badge styling in src/table.css and retain tap ordering. Test split, regroup, drag, keyboard, reload, room privacy and 320–430 px taps.
- [x] Update README.md, src/app.js, src/table.html and tests/table.cjs to 0.23.1. Rebuild twice using node build.js and compare output.
- [x] Run fans, mobile, table, together and readability headless checks and node --test tests/*.test.js. Review, commit and verify the offline game.

## Verification · 22 December 2026

- The previous version split a 12-card group into four fans and a five-card room group into two. Both tests passed after the layout change. The 320 px touch check initially hit an adjacent corner. It now taps the printed rank center using the actual rotation. Regrouping tests use Group because Clear is hidden on short screens.
- Independent review reproduced a second-column pair stuck below a wide group. The new regression test failed with row 1 instead of 0. Moving the full row across all columns fixed it. Moving a long fan down and reconnecting in a room retained the visible row and kept other seats unaware of the arrangement.
- Source 0fe0ff8 passed 138 unit tests and five headless Edge suites covering fans, together, mobile, table and readability. The 12-card test selected every rank at 320, 390 and 430 px. A focused four-column run also passed. An initial diagnostic ran an unrelated three-column assertion that expects 11 loose cards to require a second row. They fit in one row with four columns.
- Repeated builds matched. A local service worker upgrade from 0.23.0 recovered the saved fan as one row and preserved the custom payment rate. Mobile testing used emulation.
- GitHub Pages deployment 3e644f9 succeeded. All nine live files matched the local release byte for byte. The hosted game reloaded offline and reached the opening draw. The room server stayed local.
