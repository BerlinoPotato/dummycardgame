# Dummy 0.28.0 results chart implementation plan

> **For agentic workers:** Use superpowers:executing-plans. Track steps below.

**Goal** Compare every player's net points in a completed Solo hand and open the existing receipt by player.

**Architecture** Render a read-only overview from the existing receipt's net array. Use the same winner, cards, table, replay, history and next-hand controls. Keep the per-seat receipt for details and archived hands.

**Tech Stack** Node 24, JavaScript, CSS, headless Playwright and GitHub Pages.

**Spec** [Approved results review](../specs/2026-12-23-results-chart.html)

## Global constraints

Keep scoring, saves, game actions, table layout and private rooms intact. Publish only the nine Solo files after checks and independent review.

## Review focus

- A zero bar remains selectable, including all-zero results.
- Both signs use the same scale, including ties.
- Long names and signed amounts fit narrow phones.
- Table, language and replay return to the same screen.
- Viewing a breakdown never changes the stored hand or totals.

## Task 1. Solo chart and details

- [x] Stabilize the pre-existing tests/replay.test.js fixture by pairing its fixed deal with a fixed public opening draw. Keep private-card assertions. Verify with node --test tests/replay.test.js.
- [x] In tests/receipts.cjs check that each column matches the stored net, that positive and negative bars meet at zero and that tapping or pressing Enter opens the right seat. Verify zero, ties, narrow layouts, relabel, reload and return. Run node tests/receipts.cjs against 0.27.0 and expect missing columns.
- [x] In src/receipts.js render a chart for the current Solo receipt before choosing a seat. Use max absolute net or 1, signed labels and one button per seat. Use src/table.css for the light blue and light red bars and shared zero rule. Preserve selected seat on relabel in src/app.js.
- [x] Run node build.js and node tests/receipts.cjs. Require the new and existing receipt assertions to pass. Commit the tested source and tests by path.

## Task 2. Release

- [x] Update README.md, src/table.html, src/app.js and tests/table.cjs for 0.28.0. Rebuild index.html and sw.js.
- [x] Run node --test tests/*.test.js and node tests/<name>.cjs for receipts, replay, table, mobile, features and together. Require zero failures and compare the rendered dialog with the preview.
- [x] Commit scoped files and review the range from 634326a. Test any review fixes before publishing.
- [x] Verify the remote Pages parent, push a fast-forward release containing only the existing nine files, compare live bytes and test chart navigation and offline reload.

## Verification on 2026-12-23

Baseline replay.test.js:31 failed on a random opening card matching the private card. Of 500 simulated deals, 42 matched only the public opening draws. Fixed the test fixture and retained the privacy assertion. No server or scoring changes.
The original receipt failed the new four-column check. The new release passed all 173 Node tests and the receipts, replay, mobile, table, features and together browser checks. Compared 320 and 390 px screens with the approved sample. Verified all seats, save continuity, reload and next hand in a completed Solo game.

## Production on 2026-12-23

Independent review found no blocking issues. The permanent replay test only checks the replay button on return. Separate local and production checks verified return to the chart and each selected seat. A simulated upgrade from the 0.27.0 production build kept the saved receipt unchanged.
Published f12935f as Pages commit 6defab3. The Pages workflow succeeded. The site root and all nine files matched, and isolated headless Edge passed offline reload, completed hand +1250 / -550 / -350 / -350, all four breakdowns, replay return, saved reload and next hand. Physical phone testing remains unverified.
