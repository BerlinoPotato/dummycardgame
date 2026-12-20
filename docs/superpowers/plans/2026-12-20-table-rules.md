# Table rules implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Award each hand to the first player out, with configurable prices, itemized receipts and ongoing local history.

**Architecture:** Record evidence during legal transitions. Derive cards, wins and balanced payments from the same receipt. Keep session history outside the state copied by bot simulations.

**Tech Stack:** Plain JS, Node 24, headless Edge, localStorage, static GitHub Pages.

**Spec:** [Approved table rules](../specs/2026-12-20-table-rules-design.md)

## Global Constraints

Thai and English, offline, four stable seats, unchanged legal moves and bot visibility. Prices 0–9999, multipliers 1–16. Preserve v1 saves. No real money or online accounts.

## Review Focus

- A cancelled pickup creates no charge.
- One discard can have multiple effects across turns.
- An opening meld on the winning turn still qualifies as dark.
- Reloading a result never duplicates payments.
- A fifth hand survives restart without overwriting a legacy or invalid game.

### Task 1 — Hand evidence and settlement

- [x] Add tests/table-rules.test.js covering legal transitions, both run ends, sets, Head, latest-discard timing, held Speto, suit, stock ties and waived fines. Assert `net.reduce((a,b)=>a+b,0)===0`, `50*(2+2+4)===400`, and one round fine costs 150.
- [x] Run `node --test tests/table-rules.test.js` and confirm missing scoring API.
- [x] In src/rules.js add optional fourth deal argument for prices and carry forward on rotation. In src/scoring.js expose defaults, validation, event tracking and receipt(state) returning winners, scores, net, card lines and transfers. Wire into build.js before rules. Apply approved rates, largest qualifying victory factor, stack policy and signed card ownership. Keep legacy scoring intact.
- [x] Run `node --test tests/*.test.js`. Require green including legacy and bot privacy tests, then commit scoped sources and tests.

### Task 2 — Session continuity

- [x] Extend tests/session.test.js with round 5, result reload, archive, corrupt rules, unreadable save and v1 continuity. Assert `history.length===4` after repeated fourth-hand settlement.
- [x] Run `node --test tests/session.test.js` and confirm new session restore fails.
- [x] In src/session.js validate version 2 rules, evidence and receipts, retain version 1 validation, append results once per hand by index, and archive finished sessions with names and settings. Keep the save key. Preserve last good data on failed writes.
- [x] Rerun session tests and commit after pass.

### Task 3 — Controls, review and release

- [x] Add tests/receipts.cjs for settings before draw, both languages, keyboard, cancelled reviews, receipt details, reload, history, new session and fifth hand. Adapt existing opening fixtures in tests/*.cjs and require `Dummy · 0.15.0` in tests/table.cjs.
- [x] Run `node tests/receipts.cjs` to confirm missing controls.
- [x] In src/app.js, src/features.js, src/table.html and src/table.css integrate setup, locked rules, winner, seat receipts, history and archive. Render saved text safely. Retain legacy completion. Document rules and bump to 0.15.0 in README.md and page. Run `node build.js`.
- [x] Run `node --test tests/*.test.js` and each tests/*.cjs headlessly. Verify both locales, reload and portrait fit. Review changes, resolve findings and commit scoped files including index.html and sw.js.
- [x] Publish only the nine static files on gh-pages. Verify live hashes, offline reload, new rules and receipt behavior. Record release evidence.

## Release verification · 2026-12-20

Source 102f1ba on 2026-12-20-dummy, published as 580a714 on gh-pages. All 30 unit tests and six headless Edge suites passed. Independent review found missing pickup and Head validation. Regression tests also rejected mismatched winners after first reproducing all three failures. Additional simulation restored 5,227 moves across 100 hands and balanced every receipt.

A redundant push lost the race to the successful fast-forward. Three early deployment checks served 0.14.0. After the Pages build, all nine files matched byte for byte on 0.15.0. A headless touch session with 75 win rate resumed offline, completed a sample dark win with 130 card points and +1,000 net and kept one result across reload. No physical iPad test.
