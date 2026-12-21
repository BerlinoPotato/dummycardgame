# Summary payments implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal** — Deliver [the approved pill design](../specs/2026-12-21-summary-payments.html) in Dummy 0.18.1.

**Architecture** — Format existing immutable transfers for Solo, history and room settlement. Use text nodes for player names. Keep room views private.

**Tech stack** — Vanilla JS, Node, headless Edge and WebKit, Pages.

## Global constraints

Keep existing scoring, saved data, room projection, cards, offline cache and pinned controls. Publish only the nine static files after review.

## Review focus

Check payer direction, waived charges, repeated fees, long names and old receipts.

### Task 1: Personal totals and explanations

- [x] Add Thai and English balance, grouped payment, pill, disclosure and room checks to tests/receipts.cjs and tests/together.cjs. Run both with node. Expected: fail on previous summary.
- [x] In src/receipts.js and src/lobby.js label net amounts and explain each transfer with actor, payer and recipient. Combine matching shares from a single event when unambiguous. In src/table.css style the headings and remove disclosure signs. Preserve card badges and keyboard operations.
- [x] Update README.md, src/table.html, src/app.js and tests/table.cjs to 0.18.1. Run node build.js then node tests/receipts.cjs, node tests/together.cjs and node tests/table.cjs. Expected: all pass including offline reload. Commit scoped files and generated index.html and sw.js. Task check node tests/receipts.cjs.
- [x] After review verify local service, publish only the approved Pages files and verify the live version, assets and offline summary.

## Delivery · 21 December 2026

Source `e759dac` on `2026-12-20-dummy` shipped to [Pages](https://berlinopotato.github.io/dummycardgame/) as `b0b9375`. [Deployment succeeded](https://github.com/BerlinoPotato/dummycardgame/actions/runs/50785630232). Only index.html and sw.js changed in production. Play Together uses the updated local files. Public hosting remains Solo only.

- Initial browser tests reproduced รับจ่าย ฿+1300 in Solo and an unsigned label with ฿-100 in rooms. The English payer regression caught “You pays” before correction.
- All 101 Node tests passed. Headless Edge passed receipts, table and together, including Thai and English, 320px layouts, orientation changes, offline reload, grouping, archives and three and four seats. A 0.18.0 receipt survived upgrade unchanged with a 16-character name.
- Independent review found no blockers. Additional isolated Edge checks covered its two test gaps. A synthetic receipt fixture initially lacked a hand end and failed to render. With stock exhausted, discarding 7♥ caused three ฿50 full fines and three waived ฿25 links. The payer saw ต้องจ่าย ฿150, three ยกเว้น rows and no horizontal overflow at 320px.
- WebKit tested the local service. Edge checked all nine live assets byte for byte and replayed sample hand 273 in a temporary mobile profile offline. The four payment rows showed the correct names, ฿150 received, ฿200 paid and net ฿50 owed. Keyboard expansion, History and Next hand passed. No scoring or server projection change.
