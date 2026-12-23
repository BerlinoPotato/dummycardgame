# Dummy 0.29.0 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Deliver the seven approved topics from [the offline review](../specs/2026-12-23-table-review.html), including the revised winning turn and fair defensive bot play.

**Architecture:** Keep shared rules and bot decisions in their existing modules. Render the Solo finish from settled data and recorded public moves. Keep guide, sound recovery and layout changes local to the interface.

**Tech Stack:** Node 24, plain JavaScript, CSS, headless Playwright and GitHub Pages.

## Review focus

Protect old scores, hidden information, expired run liability, end-of-hand navigation and intentional mute. Leave dealing, hand sizes, unrelated controls, room access and unrelated workspace files alone.

## 1. Responsibility and bot decisions

- [x] Extend tests/links.test.js and tests/strategy.test.js. For Q♠ and 2♣ after two laps assert `net = [150,0,-150,0]` with opener 2, recipient 0 and rate 50. Assert run liability still expires and test bot choices with hidden cards permuted, a secured Speto and an immediate finish. Run `node --test tests/links.test.js tests/strategy.test.js` and verify the new failures.
- [x] Update src/scoring.js linkPayer(g,card,turn,count) for the two same-rank triples only. Preserve settled receipts. In src/bots.js contribution(v,m,result) prefer holding linkable sets, especially exposed Spetos, unless visible security, a finish or scoring justifies exposure. Use only the existing observation. Update rule copy.
- [x] Repeat focused tests, check shared scoring, seat counts and replay. Commit scoped changes.

## 2. Public cards and iPad mini

- [x] In tests/mobile.cjs exercise seven groups, swipe, mouse, keyboard and divider changes. Assert equal card widths before and after resizing. Test 20 middle cards and expansion at 744×1133, 768×1024 and 1133×744. Confirm failures on the current build.
- [x] In src/mobile.js fitSetPanels(), src/table.css and the corresponding layout selectors preserve a horizontally scrolling public area. Apply the phone interface to mini sizes with larger middle cards, including centered landscape. Keep the iPhone layout, fan and action controls intact.
- [x] Run `node build.js`, then `node tests/mobile.cjs` and `node tests/fans.cjs`. Check no clipping or accidental play and commit.

## 3. Solo winning turn and score details

- [x] Extend tests/receipts.cjs for a normal win, dark win, Q♠ plus Dummy, stock points, ties, collapse, expansion, replay, reload and next hand. Check the old popup fails the new flow.
- [x] Route src/app.js results(review) to the waiting recap for a newly finished Solo hand. Use src/receipts.js and the final recorded turn to show only the winning plays and gold ไพ่คว่ำ. Use คว่ำด้วย and the recorded special causes. Never invent missing cards or settle twice. Keep Summary and Next hand explicit.
- [x] In receiptBreakdown(r,names,seat,out) and src/table.css emphasize net +350 over +450 and −100. Show the selected amount once on the right. Preserve zero and negative values, chart, other seats and history.
- [x] Rebuild and run `node tests/receipts.cjs` and `node tests/replay.cjs` with no failures. Commit.

## 4. Sound recovery and home guide

- [x] Extend tests/features.cjs and tests/table.cjs to check interrupted audio, deliberate mute, timeout at four seconds, icon labels, both guide languages and an edited rate of 175 surviving Back and Escape. Confirm new assertions fail.
- [x] In src/app.js unlock() and src/features.js soundButton(parent) support gesture recovery on return and reopen, using accessible speaker icons in settings and results. Preserve existing preferences.
- [x] In src/receipts.js setupTable and src/table.css add the separate คู่มือ screen with 15 expandable topics covering controls, rules and bot boundaries. Describe shipped rules accurately in Thai and English.
- [x] Rebuild, run both focused scripts and verify offline interaction. Commit.

## 5. Review and production

- [x] Update release version in README.md, src/table.html, src/app.js and corresponding tests. Run `node build.js` for index.html and sw.js. Require `node --test tests/*.test.js` and affected browser scripts including house, together, table, features, mobile, fans, receipts and replay to pass. Check upgrade from 0.28.0.
- [x] Review the range from b080566 independently. Fix and rerun affected checks. Inspect all paths and freeze the approved build.
- [x] Recheck gh-pages at 6defab3, publish a fast-forward of the nine existing web assets only. Verify deployment, live asset bytes, offline reload and a completed hand before reporting release status.


## Release evidence · 2026-12-23

Implemented on 2026-12-20-dummy through b67b3f8. Independent review of b080566..aab8e10 found no blockers. Fixed the guide header alignment and added a touch scroll check that preserves selection and state. Native PowerShell tracked progress when the Bash workspace helper rejected the mapped directory.

All 176 Node tests passed. Headless Edge passed mobile, fans, table, house, features, receipts, replay and together. The audio suite caught a setup auto-resume regression, fixed before shipping. A cache comparison overlapped a rebuild and failed. A clean run with fixed inputs passed. Upgrade from 0.28.0 retained the settled state and payment history. New deals use whole-hand white-set liability while prior hands keep their original timing.

Published 19d564f over 6defab3 on gh-pages. The first live comparison differed during deployment. After workflow 51385636517 succeeded, the live root and all nine assets matched. An isolated Edge browser loaded the guide offline, finished a Solo hand, verified eight winning cards, collapsed and reopened the recap, checked all four chart columns, opened replay, reloaded and started the next hand. Physical iPhone and iPad mini behavior and iOS audio interruption recovery remain unverified.
