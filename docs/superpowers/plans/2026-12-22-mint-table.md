# Dummy 0.25.3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Show discard confirmation directly on the felt with mint confirmation, use the logo as the menu, and shorten the two Thai award summaries.

**Architecture:** Retain the existing dialog and menu actions. Embed the game icon in the offline bundle and adjust the shared score formatter without changing scores.

**Tech Stack:** Vanilla JS, CSS, Node and headless Edge.

**Spec:** [Interactive table review](../specs/2026-12-22-table-logo.html)

## Global Constraints

Keep card sizes, stock count, card backs, game rules and saved hands unchanged. No comparison controls in the product. Play Together stays local.

## Review Focus

- The discard prompt must leave the pile usable on short phones.
- Cancel, Escape and repeated taps must never cause an extra discard.
- The logo must leave seat names and room controls clear.
- The watermark must stay behind the cards with no pointer interception.
- Thai assists, English summaries and older saved results must still make sense.

### Task 1: Table and discard confirmation

**Files:** build.js, src/table.html, src/table.css, src/app.js, tests/mobile.cjs, tests/together.cjs

**Interfaces:** Preserve confirmDiscard(action), closeDiscard() and the existing #menu button and handlers.

- [x] Extend mobile checks for transparent discard background, mint confirmation, dark cancel, stock count, logo menu access and watermark dimensions. Check the room menu too.
- [x] Run node tests/mobile.cjs against the current build and confirm failure on the new styling.
- [x] Scope transparent background and no shadow to #confirm.discardOnly. Keep the original card between ไม่ทิ้ง in dark green #0b332bf5 and ทิ้งไพ่ in mint #d3f1dc with #103b30 text. Maintain keyboard focus visibility.
- [x] Embed icons/icon-512.png once. Render a pointer-transparent gold watermark at 82% width and 10% opacity behind the pile. Replace the title and hamburger with a full-color logo on the named menu button.
- [x] Run node build.js and node tests/mobile.cjs. Check short and tall phones, crowded piles, magnifier, menu opening and closing, selection, cancel, Escape and single discard. Commit tested source and checks.

### Task 2: Thai summaries

**Files:** src/receipts.js, tests/receipts.cjs, tests/together.cjs

**Interfaces:** Update spetoName(c) and paymentText(e,payers,names,targets) while retaining cause, card and direction.

- [x] Check both Thai awards, menu, assist, English and stored receipt output. Run node tests/receipts.cjs and confirm the old spelling fails.
- [x] Use แหม่มใหญ่ for Q♠. For ordinary named public awards only, show เกิด แหม่มใหญ่ and เกิด สองใหญ่ with existing player names and card icons.
- [x] Run node build.js, node tests/receipts.cjs and node tests/together.cjs. Check unchanged amounts and passing room interactions. Commit tested changes.

### Task 3: Release verification

**Files:** src/app.js, src/table.html, README.md, tests/table.cjs, index.html, sw.js and this plan

**Interfaces:** Keep the nine-file Solo release and offline service worker.

- [x] Require 0.25.3 in tests/table.cjs and verify the old title fails.
- [x] Update both titles and README. Build twice with node build.js and compare hashes.
- [x] Run headless table, mobile, receipts and together checks. Verify offline reload, saved hands and unchanged layouts. Commit the verified bundle and complete independent review.
- [x] Deliver locally. Only if authorized, publish the nine Solo files to GitHub Pages and verify live bytes and offline reload. Record the results.

## Local delivery on 2026-12-22

Build 110697a passed 162 Node tests and six headless Edge suites covering table, mobile, receipts, rooms, turns and readability. Offline reload and an upgrade from a saved two-row 0.25.2 hand passed. Two builds matched. Independent review caught an overlap with Summary. The new regression test failed before the fix and passed with the smaller menu button on the finished table.

Delivered locally in index.html.

## Production delivery on 2026-12-22

After approval, Solo release fc4b2d4 deployed to [GitHub Pages](https://berlinopotato.github.io/dummycardgame/). All nine live files matched the verified build and headless Edge reloaded 0.25.3 offline. Play Together and the iPad landscape preview remain local.
