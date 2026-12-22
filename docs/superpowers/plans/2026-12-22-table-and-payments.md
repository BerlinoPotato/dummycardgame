# Dummy 0.23.0 implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal** — Deliver the approved portrait table, private arrangement, points payouts, settings, receipts and timed notices for Solo and Play Together.

**Architecture** — Keep settlement authoritative in shared scoring. Project public charges for rooms without exposing hands. Keep layout, grouping and notice duration local to the player. Rebuild the standalone client and worker from source.

**Tech stack** — Node 24, plain JS and CSS, SQLite room service, headless Edge via Playwright.

**Spec** — [Approved offline review, revision 5](../specs/2026-12-22-table-and-payments.html)

## Global constraints

Preserve old agreements and archived receipts. Support the existing three and four seats. Preserve Thai and English, keyboard access, soft public sets, offline use and room privacy. No drag handles or heavy borders. Keep tests headless. Checkpoint due 02:39 UTC on 22 December 2026.

## Review focus

1. An odd rate split across tied leaders must conserve every baht.
2. An old saved hand or room must retain its existing payment rules.
3. A provisional fine can be waived by a later higher charge. Never announce a waived cost.
4. Moving a group upward inside the hand must never expose it.
5. The 25th discard and side sets must both remain reachable at phone size.

### Task 1: Points payments

- [x] In tests/table-rules.test.js and tests/rooms.test.js assert a sole points winner gets three ฿50 shares, two leaders split each ฿51 into ฿26 and ฿25 in seat order, all tied pays zero, and legacy tables still pay zero. Test three seats, zero rate, unchanged knock multipliers and reload in tests/session.test.js.
- [x] Run `node --test tests/table-rules.test.js tests/rooms.test.js tests/session.test.js` and confirm missing win payments fail.
- [x] Extend src/scoring.js receipt(state) with base win transfers only for new agreements. Set a persisted rule flag for new Solo tables and rooms in src/session.js and server/rooms.js. Preserve it across deals and host edits in src/rules.js and server/game.js. Do not change legacy receipt serialization.
- [x] Repeat the tests and assert every net sum equals zero. Commit the tested rules.

### Task 2: Rates and receipts

- [x] Extend tests/receipts.cjs and tests/together.cjs to assert the five linked fields, custom overrides, locked rates, Thai จ่ายค่าทิ้งโง่, per-seat paid, received and net values, and points after money only on stock exhaustion.
- [x] Run both scripts against the current build and confirm missing controls or wrong order.
- [x] In src/receipts.js and src/lobby.js share rate sections, payer and recipient wording and payment totals. Apply the common rate to win, publicHead, publicSpeto, full and link. Keep the score breakdown for points decisions only. Style in src/table.css.
- [x] Run `node build.js`, `node tests/receipts.cjs` and `node tests/together.cjs`. Verify player switching, history, editable and locked settings. Commit the tested changes.

### Task 3: Confirmed notices

- [x] Test in tests/rooms.test.js and tests/receipts.cjs that a discarded winning card shows the applicable fine followed by a separate win, no waived or duplicate entries after reconnect, and no private cards in public messages.
- [x] Confirm missing announcements fail with `node --test tests/rooms.test.js` and `node tests/receipts.cjs`.
- [x] Build public summaries from confirmed transfers in src/scoring.js and server/game.js. Use round and event identity to consume each once in src/online.js and src/app.js. Defer unresolved non-stacking fines. Queue short localized notices over the active screen with close, progress and a local 1–60 second preference defaulting to 3.
- [x] Rebuild and rerun. Check closure, timeout, announcements over results and new round reset. Commit the verified notices.

### Task 4: Middle and actions

- [x] In tests/mobile.cjs and tests/readability.cjs check every pile size 1–25 at 390 × 844 with actual rotated rank hit tests, one draw per tap, reachable seat details, hidden live score and a disappearing additional-set count. Check short screens, landscape and long Thai controls.
- [x] Confirm failures with `node tests/mobile.cjs` and `node tests/readability.cjs`.
- [x] Update src/mobile.js, src/app.js and src/table.css. Preserve the actual draw handler, move the 86 × 120 stock upper left in portrait, keep 96 px faces, seven positions per fan, and raise rows as the pile fills. Keep the magnifier, soft edges, upper names and accessible +N badge. Keep rates reachable from Game.
- [x] Rebuild, rerun and inspect screenshots at the boundaries between rows. Commit table changes.

### Task 5: Private hand

- [x] In tests/fans.cjs and tests/together.cjs test split, select 9♠ 8♠ 7♠, regroup in that order, move by drag and keyboard between three or four columns, preserve through draw, discard, reload and reconnect. Verify private upward movement and a valid outside meld.
- [x] Run `node tests/fans.cjs` and confirm missing order and docking fail.
- [x] In src/hand.js and src/app.js maintain ordered private groups, snap drops inside the hand before considering melds, and split long fans over rows without shrinking. Save validated local layout alongside fans in src/session.js and src/online.js. Keep hand preference accessible in Game and group controls at 18 px where supported.
- [x] Rebuild, repeat both scripts and check no hidden cards or layouts leak to other seats. Commit hand changes.

### Task 6: Release

- [x] Update README.md and src/table.html to 0.23.0. Run `node build.js` twice and check stable index.html and sw.js.
- [x] Run `node --test tests/*.test.js` plus affected headless phone, table, receipts, grouping, turns, builder, readability and shared-room scripts. Check local offline reload and the service worker. Record any failures.
- [x] Review the complete diff, address findings, rerun affected checks and commit only intended files. Deliver the standalone file and follow existing release permissions for the static site. Keep room data and server code out of the public bundle.

## Delivery record · 22 December 2026

Source a7161a3 on 2026-12-20-dummy. Static release 55c79e0 on gh-pages. Only index.html and sw.js changed on Pages. No room service deployment.

- Passed 138 Node tests. Passed ten headless browser scripts covering mobile, readability, table, fans, builder, features, turns, receipts, bills and together. The notice tests live in tests/bills.cjs and tests/online-turns.test.js. The public feed compares confirmed charges within each hand.
- Fixed exposed-corner drops after the 390 px table test left the wrong first card. Independent review found a private upward drag that prompted a meld and a ฿1 tie notice missing one leader. Both failed in regression tests before correction and passed afterward.
- A random Speto prompt blocked the locked-rate test at receipts.cjs line 43. The rerun passed. A deterministic deck now keeps that scenario focused on the menu and passed on the final build.
- Two clean builds gave identical files. A headless offline upgrade from bc09f9f retained a legacy hand and custom ฿75 rate. Phone checks used browser emulation.
- While Pages was deploying, the first comparison returned the old index and worker. After the GitHub deployment succeeded, all nine live files matched byte for byte. A fresh browser cached the public site, reloaded offline and reached the opening draw.
