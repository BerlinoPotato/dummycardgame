# One-tap draw implementation plan

> For agentic workers, use superpowers:executing-plans or superpowers:subagent-driven-development.

**Goal** Draw once and keep playing immediately.

**Architecture** Keep the existing move validation, persistence and card flight. Mark only the newly rendered hand button with a temporary glow.

**Tech stack** JavaScript, CSS, Node 24 and headless Edge.

**Spec** [One-tap draw](../specs/2026-12-20-one-tap-draw-design.md)

## Global constraints

Keep English and Thai, offline play and the current save format. No new prompts or bold edges.

## Review focus

Check double taps, reload after drawing, keyboard activation, reduced motion and bot privacy.

### Task 1 — Stock draw and feedback

- [x] Update tests/readability.cjs and tests/table.cjs to assert one saved draw, disabled deck, no delayed dialog, glow expiry, manual Arrange, keyboard and touch use, both languages, reload and no bot glow.
- [x] Run node tests/readability.cjs and confirm the old draw prompt blocks the new behavior.
- [x] In src/app.js route human stock draws directly to commitMove and mark the last hand card for three seconds. Keep pickup review. Remove the reveal and timer in src/builder.js, src/table.html and src/table.css. Preserve optional tray grouping. Use a soft shadow and a localized accessible name.
- [x] Update README.md and the page version to 0.14.0. Run node build.js to refresh index.html and sw.js.
- [x] Run node tests/readability.cjs, node tests/builder.cjs, node tests/table.cjs and node --test tests/*.test.js. Verify one card, unchanged pickup and save continuity. Review the diff and commit only scoped files.

## Release verification · 2026-12-20

Published source 800f57a as c944752 on gh-pages. The first two live checks returned 0.13.0 during deployment. Once the site served 0.14.0, all nine public files matched. Headless Edge with emulated touch verified the new card, no automatic dialog, manual Arrange and offline reload with eight cards and the deck disabled.
