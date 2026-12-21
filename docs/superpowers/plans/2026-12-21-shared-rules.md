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

### Task 1: Scoring and history

- [x] In tests/table-rules.test.js and tests/session.test.js add cases for both sizes, links, non-winners, overlapping awards, cover, unused pile cards and old receipts. Run both with node --test and confirm missing awards fail.
- [x] In src/scoring.js, src/rules.js and src/session.js retain legacy settlement and validation. Add separate monetary rates and record contribution, card, source, payer and turn at confirmation. Allocate each award once. Preserve card scores when varying only payment rates.
- [x] Run node --test tests/*.test.js. Check zero net, ฿100 or ฿150 cover at ฿50, unchanged saved receipts and legacy four-seat pricing. Commit by path.

### Task 2: Reveal and room service

- [x] Add failing tests for first-turn eligibility, late reveal, duplicates, interruption, concealed hands and both seat counts in tests/rules.test.js, tests/rooms.test.js and tests/online-turns.test.js.
- [x] Add a reveal action in src/rules.js, legal before that seat’s first draw or pickup only. Persist in src/session.js and project explicitly shown cards in server/game.js. Validate new room settings in server/rooms.js. Preserve versioned retries.
- [x] Repeat focused tests, compare private views and verify exactly one award across retry and restart. Commit by path.

### Task 3: Robot and Suggest

- [x] Add failing scenarios in tests/strategy.test.js for exposed ends, blocked groups, imminent wins, forced discards, stock pressure, link, full, both assists and all seven 7♥ risks.
- [x] Update src/bots.js to compare keeping, exposing, breaking and discarding. Provide only authorized context through src/rules.js. Keep decisions deterministic for identical views.
- [x] Run strategy and seat-count tests plus simulated hands in all seven mixes. Verify legal completion and agreement with Suggest. Commit by path.

### Task 4: Shared interface and delivery

- [x] Add failing headless checks to tests/mobile.cjs, tests/receipts.cjs and tests/together.cjs for reveal controls, marker movement, long pile, prices, transfers and bilingual phone layouts.
- [x] Update src/app.js, src/mobile.js, src/table.css, src/lobby.js, src/online.js and src/receipts.js. Render the Head in sets without a toolbar duplicate. Show points and payments separately. Retain compact icons and explicit reveal confirmation.
- [x] Bump the coherent increment to 0.18.0 in src/table.html, src/app.js and README.md. Run node build.js, node --test tests/*.test.js and affected browser scripts. Verify offline reload, historical saves, both orientations, two independent players and consistent receipts.
- [x] Review and commit scoped sources and generated index.html and sw.js. Verify the local review service and static assets, preserving existing room records. Leave public hosting unchanged.

## Production · 21 December 2026

After local delivery, the user authorized publication. [GitHub Pages](https://berlinopotato.github.io/dummycardgame/) advanced from `3b3f555` to `32f07f9` using the static files at `f4af59e`. Only index.html and sw.js changed. Rebuilding produced identical files and all 101 Node tests passed.

The first live check returned 0.16.3 while deployment was in progress. After the [successful deployment](https://github.com/BerlinoPotato/dummycardgame/actions/runs/50780763223), all nine public assets matched the workspace. Headless Edge at 390×844 opened 0.18.0, started Solo with the new rates, reloaded offline with the same Head, hand and prices, and drew a card. No room requests occurred. Play Together remains local.

## Local verification · 21 December 2026

The integrated version is 0.18.0. The development branch is `2026-12-20-dummy`. The standalone game and loopback server are the review targets. Public hosting and production sign-in are unchanged.

### Rules and strategy

- Added failing cases before each implementation. The initial scoring run failed six cases, the reveal and service run failed twelve, and strategy failed seven. The initial browser failures were missing Head and public award elements and a timeout on the public Speto field.
- Tested seven Head risks and both Spetos at three and four seats. All 18 scenarios required actual use on pickup. Discard or draw alone triggered no assist.
- The first strategy build matched server and browser script decisions 3,837 times across 70 seeded hands. Review caught an unavailable revealed bridge. The regression failed first, then all 29 focused tests passed with the correction. The simulated preview had duplicated 9♠, so the regression test uses a legal hand.
- Initial continuity checks restored 4,240 snapshots across 80 Solo hands with archive transitions and varied rates. Freshly generated 0.17.0 rooms resumed under both seat counts with legacy prices. Three 0.17.0 Solo records retained the version 1 hand, version 2 hand and finished receipt.

### Browser checks

At `e6219d6` all 99 Node tests and the eight headless Edge scripts passed. The scripts were `table`, `mobile`, `builder`, `turns`, `features`, `receipts`, `together` and `readability` under `tests/*.cjs`. They cover the real review, reveal, cancel and reload controls, private arrangements, online joins, reconnect, receipt and subsequent deal.

WebKit then reproduced a missing reminder when the original Head was scrolled offscreen in a 24-discard pile at 844×390 and 667×375. Edge regressions timed out at 3,000 and 4,500 ms. After `889ea14`, the Edge mobile, together and table scripts passed. WebKit passed scrolling away and back and rotating with both seat counts. A separate WebKit touch run of the room flow passed. A synthetic crowded fixture passed 36 layout checks across both languages and seat counts at nine phone and tablet dimensions. Headless Edge upgraded the 0.17.0 service worker and reopened the Thai Solo record offline without changes.

### Scope

WebKit ran headlessly on Windows. Physical Apple hardware and cross-device room access were outside the review environment. The local host key rotates when the process restarts. The tests used isolated profiles and sample room databases.

### Final review and delivery

The whole-branch review found four minor issues. Regressions exposed a missed public queen award, an incorrect holder after a pickup, an impossible saved reveal and an untrusted receipt field. Commit `d77d00f` fixed all four. Scoped re-review found no new breakage. Existing records without a pickup map cannot reconstruct earlier carries. Risk estimates use available triples and public links and can miss longer combinations.

- `node build.js` regenerated the outputs. `node --test tests/*.test.js` passed 101 of 101 with zero skipped. Edge receipts and together, seven relative seat mappings, WebKit touch rooms, both long-pile orientations, the historical records and the offline cache upgrade passed again.
- The final independent room run completed 70 hands across all seven seat mixes in 3,502 moves with balanced and matching receipts. The 18 assist cases passed. A new 80-hand Solo sample restored 3,902 snapshots, including 67 awards.
- Restarted the identity-checked local service on [127.0.0.1:8787](http://127.0.0.1:8787/#together) with its existing database. Confirmed the title Dummy 0.18.0, Play Together lobby and Solo entry. All ten served files matched the workspace byte for byte. The public site was left unchanged.
