# Dummy 0.23.1 continuous fans implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal** — A private group of 12 remains one fan. Selection lifts without badges.

**Architecture** — The shared client arranges short fans in columns and gives each long group a full row. Keep the actual hand and tap order separate from layout.

**Tech stack** — JS, CSS, Node, Playwright and headless Edge.

**Spec** — [Approved review 7](../specs/2026-12-22-table-and-payments.html)

## Global constraints

Preserve the three and four column preferences, old saves, private room data and existing middle pile. Work in place on the isolated feature branch. Checkpoint due 03:13 UTC.

## Review focus

1. Every rank of a 12-card group remains reachable without size changes.
2. Whole-group docking and reload preserve private order in both modes.
3. No on-card numbers or exposure from moving within the hand.

### Task 1: Continuous private fans

- [ ] Exercise long groups, selection and persistence in tests/fans.cjs and tests/together.cjs. Run both against 0.23.0 to see the split.
- [ ] Change src/hand.js to reserve full rows for explicit groups beyond three, remove badge styling in src/table.css and retain tap ordering. Test split, regroup, drag, keyboard, reload, room privacy and 320–430 px taps.
- [ ] Update README.md, src/app.js, src/table.html and tests/table.cjs to 0.23.1. Rebuild twice using node build.js and compare output.
- [ ] Run fans, mobile, table, together and readability headless checks and node --test tests/*.test.js. Review, commit and verify the offline game.
