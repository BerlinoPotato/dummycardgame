# Play Together Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Play private three- and four-seat games in independent browsers with the original table and compact controls.

**Architecture:** A dedicated local service owns play. A seat-specific client renders permitted data using the existing components. Solo retains its storage and offline path.

**Tech Stack:** Vanilla JS, Node 24, node:sqlite, node:test, headless Edge with Playwright.

**Spec:** [Design and review](../specs/2026-12-21-play-together-design.md)

## Global Constraints

Three seats get nine cards each and 24 stock. Four seats get seven and 23. Each has one Head. Keep Solo 0.16.3 saves valid. Use an isolated loopback server with fixture host identity and no external credentials for acceptance. No public launch until hosting, identity, retention and rates are settled. Apply project versioning at each delivered increment. Preserve accessible names, focus, high contrast and existing illustrations. Keep room controls in Game and avoid permanent empty trays.

## Review Focus

1. The fourth seat must never act or receive money in three-seat games.
2. Two simultaneous invitation claims must produce one owner.
3. Reconnect after drawing must not allow a second draw.
4. A retry after lost WIN acknowledgement must return the original receipt.
5. Rotating a crowded table must retain private arrangements and reachable actions.

### Task 1 — Seat-aware engine

**Files** — src/rules.js, src/scoring.js, src/bots.js, tests/seat-count.test.js

- [ ] Add tests for both deals, all opening seats, robot-only turn simulations through settlement and wraparound. Assert `hands.length === n`, `stock.length === (n===3?24:23)`, distinct cards and zero net transfers.
- [ ] Run `node --test tests/seat-count.test.js`. Expect three-seat failures.
- [ ] Extend `deal(cards,prev,first,prices,count=4)` with validated seat count. Derive next seat, payouts and bot opponents from actual seats. Preserve the existing Solo session format. Restrict three-seat fixtures to win-only rates.
- [ ] Run `node --test tests/*.test.js` and check legacy sessions alongside the new cases.
- [ ] Commit engine and tests by path.

### Task 2 — Private rooms

**Files** — server/rooms.js, server/store.js, server/http.js, tests/rooms.test.js

- [ ] Test unauthorized creation, expired invitations, concurrent claims, duplicate names, replacement, stale readiness, device revocation and all seven mixes.
- [ ] Run `node --test tests/rooms.test.js`. Expect missing service.
- [ ] Implement `dispatch(session,command,now)` with scoped host, invitation and seat permissions. Use transactional room revisions, hashed random credentials, bounded code attempts, same-origin requests and session cookies. Serve allowlisted static assets and private no-store JSON from loopback. Reset readiness on roster, policy and price edits.
- [ ] Verify exactly one successful claim per vacancy, no admin access to private hands and stable ownership after restarting the service.
- [ ] Commit service and permission tests by path.

### Task 3 — Turns, absence and settlement

**Files** — server/game.js, server/rooms.js, server/store.js, tests/online-turns.test.js

- [ ] Test `viewFor(room,seat)` against hidden stock, opponents’ hands and held-card identities. Test duplicate WIN, stale version, absent host, disconnect after draw and cover at 59 and 60 seconds.
- [ ] Run `node --test tests/online-turns.test.js`. Expect missing game adapter.
- [ ] Implement `applyCommand(room,seat,{id,version,action},now)` and `tick(room,now)`. Validate through Rules, persist accepted states, deduplicate before version rejection and schedule bots independently of polling. Store one balanced receipt per hand. Enforce locked roster and reclaim on the next own turn.
- [ ] Repeat tests with a reopened store. Assert one draw, one receipt, unchanged private ownership and identical public views.
- [ ] Commit turn service and tests by path.

### Task 4 — Lobby and compact table

**Files** — src/online.js, src/lobby.js, src/app.js, src/mobile.js, src/table.css, src/table.html, src/receipts.js, src/finish.js, build.js, tests/together.cjs

- [ ] Add independent browser contexts for host and guests. Assert reserved and open joins, readiness reset, nine versus seven cards, no empty tray row, named icon controls and a single confirmed result.
- [ ] Run `node tests/together.cjs` against the loopback service. Expect missing room controls.
- [ ] Add configured entry, bilingual badge with locally generated QR, manual code and PIN entry, readiness and recovery. Keep Solo available without network. Separate online session data and reconcile arrangements against the returned hand by card ID.
- [ ] Map stable seats to screen positions. Use eye, lock and suggestion icons with 44 CSS pixel targets. Keep explicit review, discard and WIN confirmation. Wire accepted actions to the service, pause stale input while disconnected and restore the latest view before resuming.
- [ ] Build with `node build.js`. Verify both perspectives through cancelled pickup, confirmed play, cover, return, guided win and next hand. Check English and Thai, 1200×540, 390×844, iPad mini and Pro in both orientations with crowded trays.
- [ ] Commit client and tests by path.

### Task 5 — Integrated local delivery

**Files** — README.md, src/table.html, index.html, sw.js, tests/table.cjs, tests/together.cjs

- [ ] Add a failing continuity check for Solo before and after room use and offline reload.
- [ ] Bump to 0.17.0 for the coherent multiplayer increment, regenerate assets and document loopback start, test identity boundaries and limitations.
- [ ] Run the engine and room suites, then table, mobile, builder, turns, receipts and together browser scripts headlessly. Verify unchanged Solo records and no private data in cached assets.
- [ ] Review changes, commit scoped files and record actual results and local review address. Keep public Pages unchanged until an approved online service is verified.
