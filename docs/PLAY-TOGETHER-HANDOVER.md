# Dummy · Play Together handover

21 December 2026 · Start the next session in the dummycardgame workspace on `2026-12-20-dummy`.

## Start here

> Read docs/PLAY-TOGETHER-HANDOVER.md and the working agreements. Let’s design Play Together for three or four players, mixing friends and robots. Preserve our shared table and card design. Start with how friends join, choose seats and reconnect. Discuss the open decisions with me before implementing anything.

**First decision** — Can a friend join with just a name and an invitation? Guest-only, accounts required and guests with optional accounts were discussed. No option was chosen. My recommendation is to allow guests immediately and leave a path to optional accounts for cross-device history. A returning player needs a way to reclaim their own seat safely even if another person uses the same display name.

## What is live

[Dummy 0.16.3](https://berlinopotato.github.io/dummycardgame/) runs solo with one human and three robots. The hosted app can resume offline after caching. Hands, prices and history are local to the browser. There is no shared room, online matchmaking, account service or multiplayer backend. The local source commit is `acbfa84`, the verification record is `f841190` and the static Pages release is `3b3f555`. Use the local source branch for development. GitHub Pages contains only the nine release assets.

[Release evidence](superpowers/plans/2026-12-21-mid-cards.md) covers restored receipts, replayed hands, English and Thai, phone and tablet layouts, and live offline reload. Tests used headless Edge. Physical iPhone and iPad Safari remain unverified.

## What the user wants

Keep the feeling of sitting together at a card table. Preserve the existing illustrated deck, green felt and spatial relationship between seats, public sets, middle discards and the player's hand. Support a genuine three-seat table, including three humans. A fourth robot should never be required to fill it.

| Seats | Human and robot combinations to design for |
| --- | --- |
| 3 | 3 people, 2 people + 1 robot, 1 person + 2 robots |
| 4 | 4 people, 3 people + 1 robot, 2 people + 2 robots, 1 person + 3 robots |

Keep solo play and existing saves working. Preserve room for later personal choices of card faces, table appearance, language and sound. A player's visual choices should stay local.

### Approved interface

- [Mobile table](superpowers/specs/2026-12-21-mobile-table.html) shows the compact portrait approach. Small name pills include remaining card counts, including private cards. One remaining card turns amber. Opponents' public sets have soft edges and red or black ranks and suits. Keep these distinct from the illustrated discard pile. Retain the enlarged pile picker, private arrangements, links, turn review and guided WIN confirmation.
- Compact styling currently applies to portrait phones up to 600 CSS px wide. Landscape phones and tablets still use the wider layout. Check iPhone landscape and iPad mini and Pro in both orientations, including crowded hands and rotation. Avoid shrinking all cards to make room for online controls.
- [Summary comparison](superpowers/specs/2026-12-21-summary.html) shows the fixed winner and actions, larger text and scrolling middle. [2.5 Mid](superpowers/specs/2026-12-21-mid.png) is the final approved receipt badge. Use a white portrait card with a slightly raised upper-right suit, black ♣ ♠ and red ♥ ♦. The live build is the reference when earlier previews differ.

## Proposed room flow for discussion

1. Keep Solo available. A host chooses Play Together, three or four seats and table rules. Friends join a private room by link, QR or code. Show empty seats separately from robots.
2. Players choose a name and seat. The host fills selected vacancies with robots. Let everyone see prices and confirm readiness before dealing. Decide how rule changes reset readiness.
3. Show each human at the bottom on their own screen. Preserve the same actual turn order, player identities and card ownership across views. Broadcast confirmed public actions. Keep hands, arrangements, tentative links and suggested plays private.
4. On interruption, show connection status and resume from the latest accepted move. Decide how long to wait, whether to pause or offer a robot, who can approve substitution and how the original player returns. Decide what happens when the host leaves.
5. Show the same result and payment transfers to all players. Decide what opponents may inspect at the end, who starts the next hand and how long shared history lasts.

These are proposals. A useful first walkthrough is two friends and one robot at a three-seat table. Show both friends' views, a cancelled pickup, an accepted public play, a phone disconnecting mid-turn, rejoining and a single confirmed win. Then compare the four-seat case.

## Special payments are a separate pending change

The user agreed with the direction of configurable special payments. Only the **visual** receipt update shipped. The [interactive payment review](superpowers/specs/2026-12-21-special-payments.html) contains 17 simulated cases. Its After calculations describe proposals. They do not run in the live game. [Current rules](../README.md#table-rules) and [scoring code](../src/scoring.js) define existing behavior.

Today the Head is the original face-up card and gives a card-point bonus when taken into a meld. 2♣ and Q♠ are Spetos worth 50 card points each. Unplayed Spetos already incur a holding fee. Existing assist, discard and win payments must be reconciled with new awards to avoid double charging. The face-down card currently scores zero.

| Proposed event | Suggested payment per opponent at a base of 50 |
| --- | --- |
| Public Head or Speto, including for a non-winner | Collect 50 per qualifying award |
| Qualifying linked Speto | Contributor collects 50 |
| Win by picking up a Speto | Collect 50 |
| Win with a Speto kept private until the finish or closed face down (อมได้) | Collect 100 per card |
| Lose with a Speto still private (อมเสีย) | Pay 100 per card |
| Closing card legally extends a set | Collect an extra 50, potentially alongside Speto |

Record when a card became public, who contributed it and whether it came from a pickup. A final set alone cannot distinguish a held win from a pickup win. Keep card points separate from payments. Confirm the same-card Head/Speto overlap, qualifying links, active closing cards, first-turn reveal, discard liability, cover payments, win multipliers and stock exhaustion. Confirm three-player rates and dealing before generalizing the four-player examples. A responsible player covering other seats replaces their payments for that award. Each receipt should balance to zero across the table.

Prior research used the [2026 Thai rules](https://www.dummyknock.com/p/2021.html) and [rule explanations](https://www.dummyknock.com/p/blog-page_47.html). Confirm preferred house rules with the user. Multiplayer design can proceed while those choices remain open.

## Engineering notes for the next session

- [rules.js](../src/rules.js) already separates a player's view from full state. It currently deals 28 cards, uses the next as Head and rotates through four seats. [bots.js](../src/bots.js), [session.js](../src/session.js), [scoring.js](../src/scoring.js) and [receipts.js](../src/receipts.js) also assume four seats or three opposing shares. Audit deal size, dealer rotation, turn order, price factors, save validation, archives and seat rendering together. Avoid changing the meaning of old four-player saves.
- [app.js](../src/app.js), [mobile.js](../src/mobile.js), [builder.js](../src/builder.js) and [finish.js](../src/finish.js) cover the table and turn interactions. Separate the signed-in or guest seat from the screen position. Keep stable seat IDs across reconnects and robot substitutions.
- No provider has been selected. A suggested architecture is an authoritative room service for dealing, legal moves, robots and settlement. Send only the permitted view to each client. Reject stale or duplicate submissions and verify reconnects cannot expose another hand. Keep local solo storage separate. Static Pages hosting can continue serving the client.
- Before code changes, agree on a design and provide one self-contained offline HTML review using the actual table and sample data. Let the user switch perspectives and try the proposed controls. Label simulated networking. Test it headlessly, reuse the same file for revisions and wait for explicit design approval. Follow the standing Superpowers, planning, review, versioning and delivery agreements.
- For future verification, exercise separate browser contexts for different players, all seat mixes, reconnects, duplicate moves, private information boundaries, consistent receipts and legacy offline solo saves. Use focused tests in [tests](../tests) and regenerate the static build with `node build.js` when product changes are approved.
