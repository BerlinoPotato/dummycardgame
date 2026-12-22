# Dummy 0.25.2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or superpowers:subagent-driven-development. Steps use checkbox syntax for tracking.

**Goal:** Keep hand cards at the same size for each screen, with more overlap in crowded rows. Hide the Q♠ and 2♣ reminder at the start of the revealing player's next turn. See the [offline examples](../specs/2026-12-22-pair-expiry.html).

**Architecture:** Derive banner visibility from the existing reveal event and completed turns. Keep the public reveal record for scoring, replay and bot decisions. Use the same visibility in Solo and the room projection.

**Tech Stack:** Vanilla JavaScript, Node and headless Edge.

## Global Constraints

- Preserve turn order, scoring, saved hands and the rule against a second reveal. No timer or new game controls.
- Preserve direct drag, selection, split, combine and hold-to-move. Keep up to two freely arranged rows without horizontal scrolling or automatic row changes.

## Review Focus

- The banner remains through the last opponent's draw and play. Hide it before the revealing player draws again. It must stay hidden after a reload or reconnect.
- Compare dimensions and hit-test exposed corners on the same screen after a draw, a discard and each group or row change.

### Task 1: Expire the reminder after one lap

Files — src/app.js, src/rules.js, room projection if needed, tests/mobile.cjs, tests/together.cjs and focused Node tests.

- [ ] Reproduce the persistent banner in a headless test. Cover three and four seats, shuffled order and reveals later in the first lap.
- [ ] Count completed turns from the recorded reveal. Use a display flag for the banner. Keep the current cards steady and retain the original event and score.
- [ ] Rebuild with node build.js and verify visible and expired states, reload, reconnect and unchanged reveal points. Commit the tested source and tests.

### Task 2: Fixed-size hand cards

Files — src/hand.js, src/table.css, tests/fans.cjs, tests/mobile.cjs, tests/together.cjs.

- [ ] Add failing dimension checks for 4, 7, 13 and 15 cards on 320, 375, 390 and 430 pixel screens. Include the sample 13-card hand in both rows and verify all corners stay tappable.
- [ ] Size cards from available screen dimensions alone, using the existing short-hand size. Tighten spacing, group gaps and tilt as needed. Overlap rows vertically without covering their ranks.
- [ ] Reserve the two-row height even with a single row, as selected in Fixed. Keep the empty lower area available for direct drops. Compare the positions of the discard pile, sets and hand before, during and after changing rows. Require zero movement for the pile and set panels. Keep the comparison controls in the offline review only.
- [ ] Rebuild and run fans, mobile and together checks. Move single cards, selections and whole fans between rows, split, rejoin and collapse the empty row. Compare dimensions, order, card counts and restored layout. Commit the tested changes.

### Task 3: Verify and deliver

Files — src/app.js, src/table.html, README.md, tests/table.cjs, index.html, sw.js and this plan.

- [ ] Check the new title fails, bump to 0.25.2 and rebuild. Run Node tests and headless table, mobile, replay and together checks. Verify offline reload.
- [ ] Commit the verified build and record independent review. If authorized, publish the nine Solo files and verify live bytes and offline reload. Keep Play Together local.
