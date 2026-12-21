# Dummy 0.16.0 mobile table implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal**  
Ship the approved Soft edge portrait table with easier pickup, group management and guided, confirmed wins.

**Architecture**  
Reuse the illustrated deck, legal moves, private arrangement and existing atomic turn review. Add a portrait renderer and a finish planner over the visible player view. Keep saved data, bots, pricing and the existing wider layout compatible.

**Tech Stack**  
Plain JS, CSS, SVG, Node 24, offline headless Edge and GitHub Pages.

**Spec**  
[Interactive review 1.8, Soft edge](../specs/2026-12-21-mobile-table.html)

## Global constraints

Use 23 of 30 units for ranks and preserve raised red or black suits. The size slider is review-only. Keep names alone in small pills, touch targets at least 44 px and both languages. No scoring change without a confirmed rate. No multiplayer, saved theme settings or unrelated icon changes.

## Review focus

1. Crowded piles must identify the tapped card with every newer pickup.
2. Contributions to another player's set must retain the correct owner and complete detail.
3. Group changes must preserve committed cards, private arrangements and reload behavior.
4. Alternative finishes and chained links must keep a legal final card and publish once.
5. A cached previous version must upgrade and resume a saved hand offline.

### Task 1 — Portrait table and public sets

- [ ] Add tests/mobile.cjs with isolated sample deals at 320, 375, 390 and 430 widths in both locales. Assert seat order, suit colors, compact groups, owner details, reachable controls, crowded pile selection, illegal picks and cancel.
- [ ] Run node tests/mobile.cjs against 0.15.0 and record the first missing behavior.
- [ ] Integrate src/mobile.js via build.js and src/app.js render, src/features.js, src/table.html and src/table.css. Render seat contributions and open full groups by index. Reuse claim and ask for the expanded discard grid. Keep stock, hand, price details and menus accessible across resize.
- [ ] Rebuild and repeat the test. Verify tablet and landscape via tests/readability.cjs. Commit the scoped table changes.

### Task 2 — Turn actions and guided WIN

- [ ] Add tests/finish.test.js for visible-hand finish plans, incompatible groups, alternative closers and no-win hands. Extend tests/mobile.cjs for private return, undo, link removal, cancel, reload, score details and exactly one confirmation.
- [ ] Run node --test tests/finish.test.js and node tests/mobile.cjs for failing evidence.
- [ ] Implement finishPlans(view) in src/finish.js returning paths grouped by final card. Use legal meld and link moves, memoize equivalent positions and preserve the discard. Connect to reviewTurn in src/app.js and the mobile controls. Validate again before one commit. Keep optional plays reversible until confirmed and mandatory pickup groups locked. Reuse existing receipt math.
- [ ] Rebuild, rerun focused checks, verify ordinary discard and bot progression in tests/turns.cjs and commit.

### Task 3 — Release and review

- [ ] Update README.md, src/table.html, src/app.js and tests/table.cjs to 0.16.0. Regenerate index.html and sw.js via node build.js.
- [ ] Run node --test tests/*.test.js and each tests/*.cjs headlessly because shared rendering, review, persistence and offline loading intersect. Check fresh independent review findings and fix affected paths.
- [ ] Commit scoped files. Publish only index.html, sw.js, manifest.webmanifest and six icons via a fast-forward of gh-pages. Verify live hashes and offline resume, then record dated evidence and any remaining device limits.

### Task 4 — Approved compact revision 1.10

The user held publication of 0.16.0 for the compact controls and remaining counts. Release the combined build as 0.16.1.

- [ ] Add tests/mobile.cjs cases for visible counts matching each opponent hand, last-card color, score access and one compact row with 44 px targets. Run node tests/mobile.cjs and observe the missing count.
- [ ] Update src/mobile.js, src/app.js and src/table.css to match the approved sample, keeping the number visible for long names and during dealing. Update the version in README.md, src/app.js, src/table.html and tests/table.cjs.
- [ ] Rebuild with node build.js, repeat mobile checks, run all unit and browser suites and verify the offline upgrade. Review the revision, commit scoped changes and publish only the nine static assets. Verify live hashes and offline play.
