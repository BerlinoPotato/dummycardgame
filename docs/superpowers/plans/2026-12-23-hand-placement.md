# Dummy 0.27.0 Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans or superpowers:subagent-driven-development. Track progress below.

**Goal** Give each card or fan a free horizontal position in any of three close rows and explain each scoring notice.

**Architecture** Keep local positions keyed by card. Reuse the existing fan renderer, pointer handling and receipt rule labels. Read the actual payment event without recalculating scores.

**Tech Stack** Node 24, JavaScript, CSS, Playwright and headless Edge.

**Spec** [Approved offline review](../specs/2026-12-23-hand-placement.html)

## Global Constraints

Preserve card dimensions, fan angles, the middle pile, game logic, legal actions and all buttons including Group and Throw. Keep saves compatible. Deliver locally in dummycardgame only. Use isolated profiles.

## Review Focus

- A lone card stays in the bottom row after reload.
- A horizontal drag from the center stays on the same row.
- Overlapping rows leave ranks accessible and distinguish a join from a free drop.
- A cancelled hold leaves the fan intact.
- Long payer names leave the cause and amount readable.

## 1. Private hand

- [x] Extend tests/fans.cjs with a one-card deal. Assert rows 0, 1 and 2, a 37 px move within 1 px, center grabs, reload, two keyboard steps up, cancellation, exposed corners and single-card versus held fan joins.
- [x] Run node tests/fans.cjs against 0.26.0 and record the failed lower-row assertion.
- [x] In src/hand.js let handRows() retain rows 0–2 and normalized x even when upper rows are empty. In layoutFans(h) retain the old footprint and face size, lift by up to 43 px where space permits and divide available travel into two equal steps. Keep indices accessible near boundaries.
- [x] In handDrop(a,x,y) preserve the grab offset, use vertical travel for row changes and exposed ranks for joins. Match markHandDrop, Alt+arrows and src/table.css to the same geometry. Preserve the existing 360 ms hold and button handlers.
- [x] Run node build.js and node tests/fans.cjs. Verify all assertions pass and compare card and 20-discard pile bounds with 0.26.0 at 320×568, 375×667, 390×844 and 430×932.
- [x] Review and commit only the hand source and tests.

## 2. Payment notices

- [x] Extend tests/bills.cjs for full from seat 1 to seats 0, 2, 3 at 50 each. Expect “พิมตีเต็ม - พิมเสีย 50 คะแนนให้ทุกคน” and “Full meld - Pim pays everyone 50 points each”. Cover a single recipient, several payers and a 16-character payer at 320 px.
- [x] Run node tests/bills.cjs and confirm the missing cause fails.
- [x] In src/bills.js use ruleLabels()[row.kind] in announceBills(before,after,who,seats). Preserve the actual direction and amount, queue, timeout and fallback for unknown kinds. Keep full accessible text in nextBill() when shortening names.
- [x] Run node build.js and node tests/bills.cjs. Check exact copy, no duplicate payment, expiry, width and pile clearance.
- [x] Review and commit the notice source and tests.

## 3. Local delivery

- [x] Update 0.26.0 to 0.27.0 in src/table.html, src/app.js, tests/table.cjs and README.md. Document free placement and fan gestures.
- [x] Run node build.js. Run node --test tests/*.test.js and node tests/<name>.cjs for fans, bills, table and mobile. Require zero failures, check Group, Split, Throw, resume and offline reload.
- [x] Review the scoped diff and git diff --check. Commit only the approved review, plan, version files and generated index.html and sw.js. Verify the delivered local index.html and report device limits.

## Local verification on 2026-12-23

0.26.0 returned a single card to row 0 instead of 1 and omitted the full meld reason. Both regression tests passed after the changes. Node passed 173/173. Headless Edge passed fans, bills, table, mobile and together. A simulated touch check exercised the single-card rows and a separate six-card discard cancellation.
Compared with 0.26.0, card sizes and 20-card pile bounds matched at 320, 375, 390 and 430 px. Hand lifts were 0, 0, 25 and 43 px. All six overlapping ranks were reachable at each size. Physical phones and public deployment were outside this local check.
Independent review found a double tilt adjustment. The new test reproduced a 20 px left drag moving 6 px right. Correcting the anchor restored the requested movement. All 173 tests and five browser checks passed again on the corrected build. PowerShell recorded the results because the Git Bash helper reported the task directory was not writable.
