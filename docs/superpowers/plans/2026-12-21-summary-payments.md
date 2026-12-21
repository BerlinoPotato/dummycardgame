# Summary payments implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal** — Deliver [the approved pill design](../specs/2026-12-21-summary-payments.html) in Dummy 0.18.1.

**Architecture** — Format existing immutable transfers for Solo, history and room settlement. Use text nodes for player names. Keep room views private.

**Tech stack** — Vanilla JS, Node, headless Edge and WebKit, Pages.

## Global constraints

Keep existing scoring, saved data, room projection, cards, offline cache and pinned controls. Publish only the nine static files after review.

## Review focus

Check payer direction, waived charges, repeated fees, long names and old receipts.

### Task 1: Personal totals and explanations

- [ ] Add Thai and English balance, grouped payment, pill, disclosure and room checks to tests/receipts.cjs and tests/together.cjs. Run both with node. Expected: fail on previous summary.
- [ ] In src/receipts.js and src/lobby.js label net amounts and explain each transfer with actor, payer and recipient. Combine matching shares from a single event when unambiguous. In src/table.css style the headings and remove disclosure signs. Preserve card badges and keyboard operations.
- [ ] Update README.md, src/table.html, src/app.js and tests/table.cjs to 0.18.1. Run node build.js then node tests/receipts.cjs, node tests/together.cjs and node tests/table.cjs. Expected: all pass including offline reload. Commit scoped files and generated index.html and sw.js. Task check node tests/receipts.cjs.
- [ ] After review verify local service, publish only the approved Pages files and verify the live version, assets and offline summary.
