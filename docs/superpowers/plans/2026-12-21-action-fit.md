# Action size and card edges implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal** — Match the [approved preview](../specs/2026-12-21-action-fit.html) in Solo and Play Together.

**Architecture** — Keep the shared DOM and gestures. Allow rotated corners inside each exposed set, retain scrolling at the rack, and size phone actions independently of the desktop.

**Tech stack** — CSS, JS, Node and headless Playwright.

## Global constraints

Keep the existing cards, pile and hand dimensions, rules and save format. Local delivery only. Next checkpoint by 21:02 Bangkok.

## Review focus

Check the outer corners, long groups, action width and tap access in Thai and English at small phone sizes, in landscape and on desktop.

### Task 1 — Fit the actions and fans

- [x] Reproduce clipping and 12px actions in tests/fans.cjs and tests/mobile.cjs. Check WIN in tests/together.cjs.
- [x] Adjust src/hand.js and src/table.css. Bump README.md, src/table.html, src/app.js and tests/table.cjs to 0.22.1 and rebuild with node build.js.
- [x] Run fans, mobile, table, readability and together in Edge plus WebKit layout checks. Review the full diff, verify local delivery and commit scoped files.

## Verification · 2026-12-21

The initial test reproduced four clipped outer cards across two sets. The first larger-spacing build also triggered an overlapping navigation arrow at 740×360. Reduced the short landscape padding and verified the link gesture in tests/table.cjs. Preserved compact icons after measuring the original rendered 13px icon and the approved 16px text separately. WebKit exposed a 44px Discard button with 52px of text at 320px. Explicit grouping state resolved that sizing issue.

Headless Edge passed fans, mobile, together, table and readability. WebKit passed fans including the new 320px English check. Both engines passed the three approved examples in English and Thai at widths of 320, 375, 390, 430, 740, 844 and 1280 on localhost. The game and worker bytes matched. Independent review found no blockers. Physical device testing and production publication were outside this increment.
