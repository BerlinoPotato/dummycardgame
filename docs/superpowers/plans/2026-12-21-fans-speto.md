# Speto and hand groups implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal** — Make the opening pair decision explicit and let people organize and push individual sets.

**Architecture** — Keep decisions and hand arrangement private on the client. Use the existing reveal and meld commands and the bot's legal view. No new public fields.

**Tech stack** — JS, CSS, Node and headless Playwright.

**Specs** — [Pair](../specs/2026-12-21-speto-pair.html) and [fans](../specs/2026-12-21-fan-and-meld.html).

## Global constraints

Solo and three or four player rooms, Thai and English, unchanged points, prices, readiness and card faces. Next checkpoint by 20:15 Bangkok.

## Review focus

No unrevealed cards or advice sent to peers. Preserve solo reload and room reconnect, prompt timing, reachable corners and discard safety.

### Task 1 — Pair

- [x] Add weak and ready hand cases to tests/strategy.test.js plus automatic prompt and badge checks to tests/mobile.cjs and tests/together.cjs. Confirm red.
- [x] Implement shared recommendation in src/bots.js, prompt and persistent faces in src/app.js and src/table.css and local restore in src/online.js. Verify strategy, reveal, reload, and room privacy. Commit.

### Task 2 — Fan and push

- [x] Add browser checks for manual groups, partial hands, multirow reachability, cancel and sequential exposure. Confirm red.
- [x] Add src/hand.js to build.js. Integrate layout, local grouping, save, and upward gestures with src/app.js, src/online.js, src/table.css and existing commands. Preserve direct discards, link and WIN. Update 0.22.0 in README.md, src/table.html, src/app.js and tests/table.cjs.
- [x] Build, run affected Node, mobile, room, turn, offline and WebKit checks. Commit scoped files and independently review.

### Verification · 0.22.0

On 2026-12-21, 134 Node tests passed. Headless Edge passed fans, mobile, together, table, turns, builder, features, readability and receipts. WebKit passed offline grouping and the local final-table check at 320, 390, 430, 844 and 1280 pixels. Browser emulation only.

The first grouping check failed before the new control existed. Fixed corner reachability, landscape Head visibility and the shown pair overlapping the title. Independent review found a missing Suggest and WIN path in grouped portrait hands. Reproduced the hidden Suggest control and verified the fix with fans and both room sizes. Confirmed that only the accepted meld reaches the other seats and the same player can continue.

Delivered to the verified empty localhost fixture on port 8787. The restart refreshed robot code and rotated the local host key. No production deployment.
