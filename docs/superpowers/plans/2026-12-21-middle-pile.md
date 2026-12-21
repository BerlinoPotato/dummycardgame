# Middle pile implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal** — Use the recommended 19-card option from the [review](../specs/2026-12-21-middle-pile.html).

**Architecture** — Keep the complete list and existing pickup handlers. Apply denser portrait styling using the existing crowded class above nine discards.

**Tech stack** — Vanilla CSS, JS, headless Edge and WebKit.

## Global constraints

Unchanged deck faces, up to nine discards unchanged, compact stock count and original Head marker. Preserve Solo and room state, enlarged picker, wider layouts and keyboard focus.

## Review focus

Check the transition at 10 and 20 discards, placement of partial rows, touch selection and visibility after rotation.

### Task 1: Overlapping middle cards

- [x] Extend tests/mobile.cjs and tests/together.cjs. Run both with node. Expect failures on the current nine-card limit.
- [x] Update src/table.css for five columns and up to four rows, keeping the most recent 19 discards and the stock. Update README.md, src/app.js, src/table.html and tests/table.cjs for 0.19.1. Run node build.js.
- [x] Run node tests/mobile.cjs, node tests/together.cjs and node tests/table.cjs. Expect correct pickup order, count and layout in both modes and successful offline reload. Commit scoped source, tests and generated assets. Task check node tests/mobile.cjs.
- [x] Verify the live local build with a crowded hand in WebKit. Expect all corners usable, correct Head reminder, full pile access and no horizontal overflow.

## Local evidence · 21 December 2026

Implemented option A in 3607454 on 2026-12-20-dummy. Before the CSS change, the Solo check reported 9 instead of 10 and the room projection missed ten expected cards. Headless Edge then passed mobile, together and table, including offline reload.

WebKit passed 14 room layout checks across three and four seats. Exposed corners were reachable and the picker retained 24 discards. The local 0.19.1 service matched all ten assets. WebKit checked 11 pile counts on that service, including 9, 10, 19 and 20. Selecting 7♠ by keyboard and touch opened the correct eight-card pickup. Cancellation and drawing passed. Independent review found no issues. These checks used headless browsers before publication.

## Production · 21 December 2026

[Pages deployment](https://github.com/BerlinoPotato/dummycardgame/actions/runs/50792675093) succeeded for 8290794 on gh-pages. The rebuild matched the reviewed files and mobile checks passed at 320, 375, 390 and 430 px. All nine published files matched 0.19.1. Headless Edge passed offline reload, 11 pile sizes, keyboard and touch selection of 7♠, the eight-card pickup preview, cancellation and drawing. No physical phone was tested.
