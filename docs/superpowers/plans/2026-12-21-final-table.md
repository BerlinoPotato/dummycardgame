# Final table implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal** — Inspect the last hand without starting another deal.

**Architecture** — Use the existing finished state, local summary dialog and room projection. No new storage or opponent data.

**Tech stack** — Vanilla JS, CSS, Node and headless Playwright.

**Spec** — [Approved final table](../specs/2026-12-21-final-table.html)

## Global constraints

ดูโต๊ะ / Table in the summary header and สรุปผล / Summary in place of the game title. No added table row. Current hand only. Next checkpoint by 19:49 Bangkok.

## Review focus

Stock exhaustion, private hands, expanded results, peer readiness and new deals.

### Task 1 — Inspect and return

- [ ] Add Solo, legacy and room interaction checks to tests/receipts.cjs, tests/features.cjs and tests/together.cjs. Verify the missing control fails.
- [ ] Update src/app.js, src/receipts.js, src/lobby.js, src/online.js and src/table.css. Keep table read-only, preserve the current summary and avoid interrupting review when readiness changes. Update version to 0.21.0 in README.md, src/table.html, src/app.js and tests/table.cjs.
- [ ] Run node build.js and the affected browser checks, including tests/table.cjs and tests/mobile.cjs. Verify read-only state, pile and group access, next deal and offline return. Commit scoped changes and independently review.
