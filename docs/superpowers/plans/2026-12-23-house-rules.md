# Dummy 0.26.0 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or superpowers:subagent-driven-development. Track each step below.

**Goal:** Implement the approved eight rule changes and restore audio after returning to Solo.

**Architecture:** Keep authoritative actions in Rules and derive the receipt from the same events used for replay. Reuse the finishing search for the last chance. Keep audio lifecycle handling in the browser.

**Tech Stack:** Node 24, JavaScript, Web Audio, Playwright

**Spec:** [Approved offline scenarios](../specs/2026-12-23-house-rules.html)

## Global Constraints

Use configured point rates, preserve saved results and shuffled seats, and keep the existing opening restriction. No landscape changes or public deployment. Test headlessly.

## Review Focus

- Mixed open and unopened seats in a tied points result must balance.
- A closing Speto fitting two sets earns two awards in total.
- The enabler’s next turn ends liability even after save and reload.
- A final long pickup must leave exactly one closing card.
- A blocked audio resume must preserve mute and retry on a gesture.

### 1. Scoring and explanations

- [x] Add tests/house.test.js against Rules.apply(state, action) and scoring.receipt(state). Assert the screenshot net equals [700,-300,-100,-300], a split win balances, both dark stays ×4, and head subtotals equal 60 and 110. Assert closing bonuses equal 300 for two qualifying awards and 150 for one at four seats.
- [x] Run node --test tests/house.test.js and confirm failing expectations.
- [x] Update src/scoring.js and src/rules.js to double only unopened losses on the win component. Replace head pip value. Record independent closing awards once each for Speto and any public fit.
- [x] Check first K♠ versus A♠ then K♠, clubs and head, one-card versus long pickups, rank and run extensions, own links and one-lap expiry after reload in tests/house.test.js. Verify failures first.
- [x] Track the enabling seat and turn, supporting middle cards and pickup length in src/rules.js and src/scoring.js. Show ถูกฝากสเปโต, ตีโง่, แพ้มืด and closing awards in src/receipts.js and src/bills.js. Preserve existing history in src/session.js and src/replay.js.
- [x] Run node --test tests/house.test.js tests/table-rules.test.js tests/pickup.test.js tests/session.test.js and commit passing scoring changes.

### 2. Last opportunity

- [x] Add cases in tests/house.test.js for final 6♥, 5♥ plus 6♥, no finish, shuffled seats and a bot. Assert only the next player can complete a knock, or phase equals end with points. Run node --test tests/house.test.js to reproduce premature end.
- [x] In src/rules.js use src/finish.js finishPlans(view) on candidate pickups. Expose only winning continuations to src/app.js, src/builder.js and src/bots.js. Reject draws, ordinary discards and incomplete turns. Preserve a pending opportunity across restore and playback.
- [x] Verify winners, single-card fine and long pickup exemption with node --test tests/*.test.js and commit.

### 3. Audio and local delivery

- [x] Extend tests/features.cjs to interrupt and close audio, simulate pageshow and visibility changes, block resume, tap again and check mute. Run node tests/features.cjs against the old build and confirm failure.
- [x] In src/app.js resume existing audio on return and recreate a closed context on a permitted gesture. Keep sound groups and suppress stale cues.
- [x] Update README.md and version references to 0.26.0. Run node build.js to regenerate index.html and sw.js.
- [x] Run node --test tests/*.test.js and node tests/<name>.cjs for features, table, turns, receipts, bills, replay and builder. Verify mobile final pickup, reload and zero-sum totals. Record hardware limits.
- [x] Review the complete change independently, fix findings and rerun affected checks. Commit the verified local build.
