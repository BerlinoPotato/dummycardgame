# Dummy 0.25.1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or superpowers:subagent-driven-development. Steps use checkbox syntax for tracking.

**Goal:** Implement the [approved table and sound review](../specs/2026-12-22-deal-audio.html).

**Architecture:** Synchronize cues with existing card flights. Reserve a stable row for last plays and temporary scores. Format existing score events without changing calculations or storage.

**Tech Stack:** Vanilla JavaScript, CSS, Web Audio, Node and headless Edge.

## Global Constraints

- Preserve saves, scores, seat order, user sound preferences, room privacy, replay and the full score breakdown. Use the existing controls. No handles or heavy borders.
- Keep generated files for the integrated release. Run all checks headlessly.

## Review Focus

- Skip cancels current and future deal audio. Reduced motion uses a single cue.
- No card or name is covered when a notice appears or expires.
- Only use “everyone” when every other player contributed. Keep zero changes and multiple recipients accurate.

### Task 1: Deal sound

Files — src/app.js, src/features.js, tests/table.cjs, tests/replay.cjs.

- [ ] In tests/table.cjs require one cue per flight, verify 28 starts, Skip, mute, group Off and instant deals. Run node tests/table.cjs and reproduce the current single cue.
- [ ] Trigger the selected Play sound at each flight start. Isolate active deal sounds for cancellation without silencing other actions. Keep one short cue for an instant deal.
- [ ] Run node build.js and headless table and replay tests, checking output and order. Commit source and tests.

### Task 2: Stable cards, smaller deck and compact notices

Files — src/table.css, src/bills.js, src/online.js, tests/mobile.cjs, tests/bills.cjs, tests/together.cjs.

- [ ] Add geometry and wording assertions. Run node tests/mobile.cjs and node tests/bills.cjs to confirm the current jump and verbose notices.
- [ ] Reserve message space at phone widths with stable pile sizing. Fit the deck above the name while preserving its tap target and count. Check 320×568, 375×667, 390×844 and 430×932 with 1–25 discards.
- [ ] In announceBills use the real seat count, recipient total and source. Verify “Pim +150 คะแนนจากทุกคน” for three changes of −50 and “Pim +150 คะแนนจาก Bank” for one change of −150. Check English, three-seat rooms, multiple recipients, zero and long names.
- [ ] Render the quiet notice and timer ring in the reserved space. Preserve accessible status, dismissal, queue, modal behavior and duration. Restore the last play on expiry. Rebuild and run mobile, bills, readability and together tests. Commit source and tests.

### Task 3: Integrated release

Files — src/table.html, src/app.js, README.md, tests/table.cjs, index.html, sw.js and this plan.

- [ ] Verify the title assertion fails for 0.25.1, update both titles and README, then build twice and compare hashes.
- [ ] Verify Node tests, table, mobile, bills, features, readability, fans, replay, together and offline upgrade from 0.25.0. Record results and commit the verified build.
- [ ] Review the integrated changes. If authorized, publish only the nine Solo assets, compare public bytes and reload offline. Keep Play Together local.
