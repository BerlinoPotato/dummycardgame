# Speto link and defensive play implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal** — Ship the approved [Speto cover](../specs/2026-12-21-speto-link.html) and [Thai terminology](../specs/2026-12-21-thai-melds.html) in 0.19.0.

**Architecture** — Use existing group ownership plus explicit evidence of an extension. Settle once in the shared ledger. Keep bots and Suggest on the same visible view.

**Tech stack** — Node, JavaScript, SQLite, headless Edge and WebKit.

## Global constraints

Both Solo and rooms. User chose A explicitly. Liability lasts the entire hand. Only an actual link by someone else to that same end triggers it. New sets, original melds, unused opportunities, a different group or a self-link do not trigger cover. No changes to earlier unrelated discard fines, Head rules, scores, old receipts or hidden card boundaries. Keep compact layout, Thai and English, no bold edges. Never operate live data or desktop. Parent publishes only the nine Pages files and restarts local rooms after verification. Preserve other untracked files.

## Review focus

Check both ends, multiple opportunities, self-links, delay, retries, restored ownership, privacy and robot choices near a win.

### Task 1: Speto cover

- [x] Red first in tests/table-rules.test.js, tests/session.test.js and relevant room tests. Run with node --test. Cover both seat counts and Spetos, different original owner, delay, opposite-end extension, no-use, same player, direct initial meld, retry and save/reload.
- [x] In src/rules.js and src/scoring.js record when an add at the end of an existing run directly enables Q♠ via J♠ or 2♣ via 3♣. On a later add of that Speto to the same run by another player, charge only the enabler the existing publicSpeto rate times opponent count (฿100 or ฿150 by default), replacing the ordinary award. Leave other awards independent. No retrospective liability for unknown earlier actions. Keep retained group references valid in local and remote review projections.
- [x] Validate in src/session.js and project in server/game.js only safe public metadata needed for UI, distinguishing link cover from pickup assist. Handle relative positions in src/online.js if needed. Preserve old records. Run node --test tests/*.test.js and git diff --check. Expect balanced receipts, valid restored games and no skips. Scoped commit, report event and display API.

### Task 2: Defensive decisions

- [x] Red first in tests/strategy.test.js. Test the exact 7♠ 8♠ 9♠ with 10♠ J♠ and mirror 5♣ 6♣ 7♣ with 4♣ 3♣. Cover holding both when no advantage, adding just the safe card when useful, protecting the dangerous end and winning now. Include ordinary links, a short opponent other than next, safe discards, blocked Spetos and stock pressure.
- [x] In src/bots.js prioritize winning immediately then denying opponents a finish. Compare keeping cards against voluntary links, exposing melds, pickups and breaking sets. Avoid creating new easy links, particularly live Speto ends and opponents on one or two cards. Retain useful flexibility when both links can wait. Prefer denying a likely winning pickup over ordinary fines when possible. Do not forbid legal human moves. No access to private hands. Respect existing strategy tests and shared Suggest behavior.
- [x] Run node --test tests/*.test.js and simulated hands in all seven seat mixes. Expect no loops, preserved legacy compatibility and deterministic decisions. Scoped commit and report.

### Task 3: Interface and build

User wording update before release. Show แหม่ใหญ่ (Q♠) and สองใหญ่ (2♣) for Thai Speto payments and menu reference, retaining เกิดสเปโต. Include only the already-public award card in room transfers and keep concealed cards private. Test the projection boundary.

- [x] Add failing headless browser checks in tests/receipts.cjs, tests/together.cjs or targeted equivalent for Thai rules, confirmation, summary, actual coverage direction and prior assist distinctions. Run affected scripts.
- [x] In src/receipts.js, src/lobby.js, src/app.js, src/mobile.js and src/online.js apply the approved wording. เกิดหัว, เกิดสเปโต, แต้มพิเศษหัว, เกิด, เกิดชุดนี้ไหม?, ชุดที่เกิดแล้ว, use เกิด for forming new public groups. Retain ฝาก for adding, เก็บ for pickup, โชว์สเปโตคู่ for reveal and unrelated เปิด. Explain enabler, enabling card, actor, Speto and payment on link-cover rows in Thai and English in both modes. Avoid calling link cover a discard assist. Preserve summaries and compact layout.
- [x] Bump coherent release to 0.19.0 in src/table.html, src/app.js, README.md and version checks. Document rule and strategy. Run node build.js, node --test tests/*.test.js and affected headless scripts including table, mobile, turns, receipts and together. Expect no regressions. Commit scoped sources, tests, index.html and sw.js. Parent verifies production and historical continuity.

## Verification · 21 December 2026

At baseline `da074a4`, 101 Node tests passed. A three-seat sample showed the old behavior. Two players paid ฿50 each when a single enabler should have paid ฿100.

- `19f3dda` passed 108 Node tests. Twelve independent cases covered both Spetos and seat counts with no delay, one full round and three full rounds after the enabling play. Each recorded one balanced payment. Four more cases directly formed the original meld with the enabling card already present and retained the ordinary split. Both sizes resumed from a 0.18.1 SQLite sample. Solo restored 4,180 simulated states during initial testing.
- `96f73db` passed 123 Node tests. Initial strategy tests had six failures. The first adjustment conflicted with an earlier forced-discard test. A revised heuristic distinguishes possible pickups from the stronger evidence for a closing play. Seventy hands across all seven human and robot mixes completed in 3,820 actions. A separate 300-hand run finished with balanced receipts, including 935 links. The randomized hands produced no covered Speto link, so the direct scenarios provide the payment evidence.
- Mobile WebKit tested the real rendered Solo receipts for both Spetos after a delay, then History and Next hand. An isolated room service with sample deals exercised cancellation and reload before confirmation and reconnect after the win, at both sizes for both cards. Each scenario left zero receipts after cancellation and one after confirmation.
- Isolated Edge profiles restored two active Solo formats and a completed receipt from 0.18.1 unchanged. An actual service worker upgrade to 0.19.0 retained a Thai Solo record through offline reload. No physical Apple devices were used.
- `0ce224a` and `c1f95d3` replaced the previous wording. The initial Thai confirmation and card-name checks failed, then passed following the update. Corrected a PowerShell encoding issue before rebuilding. Edge passed table, mobile, turns, receipts and together. The naming update passed 124 Node tests and the affected Edge receipts and together scripts. Rooms identify only publicly played Spetos. Older room receipts with no card evidence keep generic wording. Both historical Solo link samples retained their original three ฿50 payments.
- Final review caught a one-card opponent known to hold Q♠. A♠ let them win with K♠ in the pile. The robot had treated a set of kings as an equally plausible alternative. Four regressions failed before the fix. Commit `f9f02f0` limits those matches to the known card, separates unrelated close and special opportunities and adds initial-meld regressions. Independent re-review cleared all findings. The heuristic cannot guarantee a safe discard with unknown hands.
- Final verification passed 130 Node tests with no skips and 70 room hands across seven mixes in 3,690 moves. For both Spetos and table sizes, confirmed the unsafe discard would allow a win and the chosen safe one did not. The first WebKit Suggest harness bypassed setup and left the table hidden. Restoring visibility reproduced the intended table and confirmed four touch decisions. Repeated WebKit Solo and room cover checks with both Thai names and repeated the offline upgrade.
- The identity-checked local Play Together service restarted on 127.0.0.1:8787 with the existing database. Its ten served assets matched. The host key rotated as expected.
- [Production deployment](https://github.com/BerlinoPotato/dummycardgame/actions/runs/50790531476) succeeded at `1800a27` from source `f9f02f0`. Only index.html and sw.js changed. All nine static assets matched on [Pages](https://berlinopotato.github.io/dummycardgame/). The public build passed five defensive decisions, both delayed links at ฿150, offline reload, Thai terms, history and advancing to the next hand in an isolated phone-sized Edge profile. Public hosting remains Solo only.
