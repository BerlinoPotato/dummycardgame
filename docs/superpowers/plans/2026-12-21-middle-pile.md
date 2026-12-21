# Middle pile implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal** — Use the recommended 19-card option from the [review](../specs/2026-12-21-middle-pile.html).

**Architecture** — Keep the complete list and existing pickup handlers. Apply denser portrait styling using the existing crowded class above nine discards.

**Tech stack** — Vanilla CSS, JS, headless Edge and WebKit.

## Global constraints

Unchanged deck faces, up to nine discards unchanged, compact stock count and original Head marker. Preserve Solo and room state, enlarged picker, wider layouts and keyboard focus.

## Review focus

Check the transition at 10 and 20 discards, placement of partial rows, touch selection and visibility after rotation.

### Task 1: Overlapping middle cards

- [ ] Extend tests/mobile.cjs and tests/together.cjs. Run both with node. Expect failures on the current nine-card limit.
- [ ] Update src/table.css for five columns and up to four rows, keeping the most recent 19 discards and the stock. Update README.md, src/app.js, src/table.html and tests/table.cjs for 0.19.1. Run node build.js.
- [ ] Run node tests/mobile.cjs, node tests/together.cjs and node tests/table.cjs. Expect correct pickup order, count and layout in both modes and successful offline reload. Commit scoped source, tests and generated assets. Task check node tests/mobile.cjs.
- [ ] Verify the live local build with a crowded hand in WebKit. Expect all corners usable, correct Head reminder, full pile access and no horizontal overflow.
