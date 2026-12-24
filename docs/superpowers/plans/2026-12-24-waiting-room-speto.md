# Dummy 0.31.0 implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal** — Make private cards readable and playable, and resolve Speto before anyone sees the first middle card.

**Architecture** — Share panel sizing, keep private arrangements local and validate plays in the common rules engine. Resolve the opening decision in the game state so Solo, bots, saved games, replay and local rooms agree.

**Tech stack** — Vanilla JavaScript, CSS, Node 24 and headless Edge with Playwright.

**Spec** — [Approved offline review 0.2](../specs/2026-12-24-waiting-room-speto.html) and [current rules](../../RULES-AND-INTERFACE.md). Baseline 0.30.0. Work started 13:37 Bangkok, next checkpoint by 14:07 during active work.

## Global constraints

Keep Thai and English, the current Public Set layout, hand positions, configurable prices, legacy saves, room privacy and existing opening requirements. Use no handles or heavy outlines. Run all checks headlessly. Build with `node build.js`. Commit only scoped changes. Keep room hosting local.

## Review focus

1. A sideways swipe must never expose cards or trigger a tap.
2. A stale or broken extension must leave every card private.
3. A non-starting holder can decide without taking the starter's turn.
4. A pass must never identify the holder in public history.
5. Reload or reconnect must never repeat an award or leak the Head.

### Task 1 — Waiting Room layout and gestures

- [x] In `tests/waiting.cjs` reproduce the 78/22 split at 390 × 844. Assert equal 46 px widths, independent wheel, swipe and arrow scrolling, edge collapse, restore and unchanged hand bounds. Run `node tests/waiting.cjs` and confirm the old 26 px width fails.
- [x] In `src/mobile.js` and `src/table.css` use the same size and pitch in `divideSets(percent)` for both rails. In `src/app.js` distinguish horizontal pan from upward push and preserve taps, cancellation and return to hand.
- [x] Rebuild, rerun the new test and `node tests/fans.cjs` at phone and tablet sizes. Commit the layout with its checks.

### Task 2 — Direct public plays

- [x] Add failing cases in `tests/waiting.cjs` and `tests/waiting.test.js` for 5♠–7♠, 8♥–9♥ onto 5♥–7♥, multiple targets, cancellation, unopened players and invalid second cards. Verify failures with Node.
- [x] Use `R.legal(view)` and `R.apply(state, action)` in `src/rules.js` for a validated consecutive extension to one target. Apply all or none and leave a discard. Reuse single-card add and meld. In `src/app.js` review the entire play on push and offer it through the private card menu on tap. Preserve unlink and return. Expose only confirmed actions.
- [x] Update `src/replay.js` and room handling for confirmed sequences. Run the new checks plus `node --test tests/online-turns.test.js tests/replay.test.js`. Verify ownership, replay and duplicate protection. Commit the actions and checks.

### Task 3 — Deal and private Speto decision

- [x] Add `tests/predeal.test.js` for three and four players, shuffled seats, no pair, show, pass, configurable zero and 100 rates, bot, covered seat, reload and reconnect. Run `node --test tests/predeal.test.js` and confirm the old early Head fails.
- [x] In `src/rules.js`, `src/bots.js`, `src/session.js` and `src/scoring.js` reserve the Head on new shared-rule deals. Only the Q♠ and 2♣ holder can show or pass. Skip when absent. Restore the original starter, keep both cards, award once per opponent on show and preserve reminder expiry. Keep old hands on their recorded rules.
- [x] In `server/game.js`, `src/online.js` and `src/replay.js` suppress the reserved card, private decision and holder identity from other views. Block early play, retain room recovery and record public reveal before Head. Test stale commands and no private pass in replay.
- [x] Run `node --test tests/*.test.js` and check all affected rules, rooms, saves, replay and strategy cases. Commit the verified state changes.

### Task 4 — Prompt and delivery

- [x] In `tests/house.cjs` test the last deal frame, Skip, instant deal, bot and human declarations, both choices, English and Thai, seven and nine visible cards. Reproduce the old dialog overlap and the visible Head before implementation.
- [x] In `src/app.js`, `src/table.css`, `src/features.js` and `src/guide.js` show the transparent green prompt immediately after dealing. Use `โชว์แล้วรับ 100 คะแนนจากทุกคน` at rate 100, interpolating the actual table rate. Show any declaration before opening the Head and enabling play. Remove the late reveal offer for new hands.
- [x] Update `src/table.html`, `src/app.js`, `tests/table.cjs`, `README.md` and `docs/RULES-AND-INTERFACE.md` for 0.31.0. Rebuild `index.html` and `sw.js`. Run Node rules and headless waiting, house, mobile, fans, table, replay and together checks. Review the diff, resolve findings, repeat affected tests and commit.
- [x] Verify the standalone game and follow the existing Solo release workflow within authorized scope. Check served version, assets, offline reload and saved state for any publication. Record evidence separately for Solo and local rooms.

## Evidence on 24 December 2026

The baseline passed 181 Node tests. The 78/22 split initially measured 46 px public and 26 px private. Both measured 46 px after the fix. Initial direct-play checks failed on the missing confirmation and illegal chain. Added coverage for all-or-nothing extension, cancellation, target choice, separate sets, and keeping the individual add. The old offer showed a 300-point total at a 100-point rate. The new Thai prompt shows only the configured 100 from everyone. At 390 × 844 it ended at y=446 with the first card at y=574. Seven and nine card examples cleared the prompt. Browser tests use fixtures in tests/predeal.cjs alongside the existing house checks.

The engine passed 185 Node tests. Headless Edge passed waiting, predeal, mobile, fans, house, receipts, table, replay and together. Randomized room and replay tests now resolve pending decisions before drawing. Existing turn-based reveal tests retain legacy fixtures. The table check covers four hands, bot resume and offline reload. Play Together ran on loopback only. Real-device behavior remains unverified.

## Review and release

Independent review of 22cec6e through 4cfdf5c identified batched private decisions, temporary robot coverage disclosing a holder and diagonal swipes opening a play. Each issue reproduced before correction in 12068c9. A randomized replay test also attempted to draw after stock exhaustion when a legal final pickup was available. Its deck now consistently exercises exhaustion while retaining real seat rotation. All 187 Node tests passed in four consecutive runs. Headless Edge reran predeal, waiting, replay and local three- and four-seat Play Together successfully.

Source remains on 2026-12-20-dummy. The [Solo release](https://github.com/BerlinoPotato/dummycardgame/commit/947f0e61d8a8c77312f781acf7f148569aaf0506) advanced gh-pages from 1a656d6 with only index.html and sw.js changed. During deployment, seven of nine assets matched while the two changed files still matched the previous version. After [deployment succeeded](https://github.com/BerlinoPotato/dummycardgame/actions/runs/51530736301), all nine matched exactly. The public root loaded 0.31.0 in a fresh headless Edge profile. With network disabled, controlled sample hands passed Waiting Room sizing, scroll, divider, cancellation, meld, linked extension and target choice. Setting 100 per opponent, dealing, reloading the pending offer, revealing before Head and restoring the seven-card hand with one award also passed. No separate room server was published.
