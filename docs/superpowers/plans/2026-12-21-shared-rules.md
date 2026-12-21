# Shared rules implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal** — Apply the same awards, assist timing, Head marker and defensive decisions to offline Solo and Play Together.

**Architecture** — Record committed contributions and their allocation once in shared JavaScript. Preserve legacy rules by saved price schema. The service validates actions and sends only permitted views.

**Tech stack** — Node 24, vanilla JavaScript, SQLite, headless Edge and WebKit.

**Spec** — [Shared rules](../specs/2026-12-21-shared-rules-design.md) and [interactive review](../specs/2026-12-21-special-payments.html).

## Global constraints

One Head per hand. No public Head reminder in the toolbar. Points and monetary payments remain independent. Only actual pickup use triggers ปี้หัว or ปี้สเปโต. Keep old games, Solo storage, offline cache and private room boundaries intact. Compact controls, visible focus, no heavy decorative borders or drag handles.

## Review focus

1. A carried Speto produces no assist.
2. A Head that is a Speto can earn each category only once.
3. Reconnection cannot pay a second reveal or expose other cards.
4. A legal discard remains possible when every option is risky.
5. An old receipt must not change when prices change.

### 1. Scoring and history

- [ ] In tests/table-rules.test.js and tests/session.test.js add cases for both sizes, links, non-winners, overlapping awards, cover, unused pile cards and old receipts. Run both with node --test and confirm missing awards fail.
- [ ] In src/scoring.js, src/rules.js and src/session.js retain legacy settlement and validation. Add separate monetary rates and record contribution, card, source, payer and turn at confirmation. Allocate each award once. Preserve card scores when varying only payment rates.
- [ ] Run node --test tests/*.test.js. Check zero net, ฿100 or ฿150 cover at ฿50, unchanged saved receipts and legacy four-seat pricing. Commit by path.

### 2. Reveal and room service

- [ ] Add failing tests for first-turn eligibility, late reveal, duplicates, interruption, concealed hands and both seat counts in tests/rules.test.js, tests/rooms.test.js and tests/online-turns.test.js.
- [ ] Add a reveal action in src/rules.js, legal before that seat’s first draw or pickup only. Persist in src/session.js and project explicitly shown cards in server/game.js. Validate new room settings in server/rooms.js. Preserve versioned retries.
- [ ] Repeat focused tests, compare private views and verify exactly one award across retry and restart. Commit by path.

### 3. Robot and Suggest

- [ ] Add failing scenarios in tests/strategy.test.js for exposed ends, blocked groups, imminent wins, forced discards, stock pressure, link, full, both assists and all seven 7♥ risks.
- [ ] Update src/bots.js to compare keeping, exposing, breaking and discarding. Provide only authorized context through src/rules.js. Keep decisions deterministic for identical views.
- [ ] Run strategy and seat-count tests plus simulated hands in all seven mixes. Verify legal completion and agreement with Suggest. Commit by path.

### 4. Shared interface and delivery

- [ ] Add failing headless checks to tests/mobile.cjs, tests/receipts.cjs and tests/together.cjs for reveal controls, marker movement, long pile, prices, transfers and bilingual phone layouts.
- [ ] Update src/app.js, src/mobile.js, src/table.css, src/lobby.js, src/online.js and src/receipts.js. Render the Head in sets without a toolbar duplicate. Show points and payments separately. Retain compact icons and explicit reveal confirmation.
- [ ] Bump the coherent increment to 0.18.0 in src/table.html, src/app.js and README.md. Run node build.js, node --test tests/*.test.js and affected browser scripts. Verify offline reload, historical saves, both orientations, two independent players and consistent receipts.
- [ ] Review and commit scoped sources and generated index.html and sw.js. Verify the local review service and static assets, preserving existing room records. Leave public hosting unchanged.
