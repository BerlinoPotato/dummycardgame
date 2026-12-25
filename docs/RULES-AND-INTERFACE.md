# Dummy rules and interface agreement

Revision 4 · 25 December 2026 · dummycardgame

The [0.32.003 interface plan](superpowers/plans/2026-12-25-felt-interface.md) covers the pickup review, table rates, hand results and history.

The [approved Waiting Room and Speto design](superpowers/specs/2026-12-24-waiting-room-speto.html) is live in [Solo 0.31.0](https://berlinopotato.github.io/dummycardgame/) and verified locally for Play Together. See the [implementation and verification record](superpowers/plans/2026-12-24-waiting-room-speto.md). The following release history describes the prior baseline.

Dummy 0.30.0 follows the 0.29.0 baseline. The player approved [offline review 24.5](superpowers/specs/2026-12-24-dark-win.html) for 0.30.0. The changes marked **Approved** below are live in [Solo 0.30.0](https://berlinopotato.github.io/dummycardgame/) and tested locally for Play Together. The separate room server was not deployed. See the [implementation plan](superpowers/plans/2026-12-24-dark-win.md). Keep existing saved hands, receipts and replays on their original terms. This agreement describes the current shared house rules for new Solo and Play Together tables. Legacy price formats and win-only games keep their own rules.

## Deal and play

- Use one fairly shuffled deck of 52 unique cards. Four seats receive seven each, three seats receive nine each. Reserve the next card as the original Head and leave the rest as stock. The highest opening draw starts, with Ace high and ties redrawn among leaders. The starting player rotates in roster order. Seating may shuffle between hands. Identities, history and totals follow the player.
- A set has three or four distinct suits of one rank. A run has at least three consecutive cards of one suit, from 2 through Ace. No wraparound. A private fan of one or more cards is just an arrangement.
- On new shared-rule deals the holder of Q♠ and 2♣ decides immediately after dealing, before the Head opens. A pass stays private. On show, everyone sees the pair before the first turn and each opponent pays the configured reward. Both cards stay in hand and the holder remains unopened. Humans acknowledge the revealed pair before play begins. With no pair, open the Head immediately. Existing hands retain their original timing.
- Draw one from stock or take a discard and every newer discard. Immediately form a group using the chosen card and at least one previously held card. Newer cards can help. Keep unused cards and leave a card to close or discard.
- Taking opens play. An opened player can lay groups and extend legal public groups, including other players’ groups, on that turn or later. Track each contributor. Public plays are locked once committed. After drawing while unopened, the first exposure must be part of a complete winning turn. Setting cards aside or arranging private links never opens play.
- Discard one to pass. To go out, finish all plays and close with the one remaining card. A Dark win (น็อคมืด) depends on having no public contributions **before** that winning turn, including a winning pickup. Cancelling a proposed winning pickup leaves the pile intact. Cancelling after drawing keeps the draw.
- After the last stock draw and discard, only the next player has a final chance to take and finish. Otherwise highest card score wins. Equal leaders share the win. On points-paying tables split each loser’s payment evenly among leaders, giving remainders in stable seat order. All tied means no win payment.

## Card score and payments

Card score is the value of cards personally contributed to public groups less cards left in hand, including private cards. The closing card scores zero. Q♠ (แหม่มใหญ่) and 2♣ (สองใหญ่) are Spetos worth 50 each, Ace 15, 10 through K 10, others 5. A played ordinary Head uses the configured Head value in place of its usual value. A Speto Head adds that value to 50. At defaults these are 50 and 100. Card scores and net transfers are separate.

Choose the rates before play. Defaults below are per opponent unless specified. Zero disables a payment, 1 disables a multiplier. The bulk setting covers the seven event rates, leaving win, card valuation and multipliers separate.

| Event | Who pays whom | Default |
|---|---|---:|
| Win | Each losing player pays the winner | 100 |
| Public Head or Speto | Each opponent pays the contributor on pickup, meld or link. A Speto Head earns both. | 50 each |
| Show both | Each opponent pays the player showing both before play | 50 |
| ตีเต็ม | Discarder completes a triple in the pile and pays everyone else | 50 |
| Public link | Discarder could extend an exposed group with that card and pays everyone else | 50 |
| ตีโง่ | The next player takes only the latest discard and wins that turn. Discarder pays the winner, or every other player if selected. Win payment remains separate. | 50 |
| Held Speto | Holder pays everyone else for each unplayed Speto at settlement | 50 each |
| Closing Speto | Everyone else pays the winner for closing with a Speto | Public Speto rate |
| Closing Dummy | Everyone else pays once if the closer fits any public group, including the winner’s own | Public Speto rate |

A closer can earn both closing awards. With combined deductions on, applicable fines accumulate. With it off, apply only the costliest fine for that discard by total table cost. Awards remain independent. Each transfer debits exactly what it credits.

### When a single player covers the table

- When the next player uses the latest discard together with an earlier pile card in the pickup group that earns a Head or Speto award, charge the discarder all opponent shares for that award. Simply carrying a special card does not qualify.
- Exposing Q♥ Q♦ Q♣ or 2♥ 2♦ 2♠ leaves the opener liable if another player links the missing Speto before the opener’s next turn. Runs use the same limit. A self-link, unrelated group or expired run uses ordinary payments. At four seats the ordinary covered award is −150 for one payer and +150 for the contributor.

### Multipliers

Calculate the win per opponent. A normal win uses ×1, a Dark win ×2 and dark against dark ×4 by default. One suit considers the winner’s public contributions only and defaults to ×2, or ×4 on a Dark win. Use the largest applicable winning multiplier. Against a non-dark winner an unopened loser pays double the applicable win, including on a points win. Never double a dark-against-dark payment a second time.

**Approved for 0.30.0** — The Solo player or room host chooses before play whether Dark win also multiplies the winner’s Head, Speto and Dummy payments, including qualifying closing awards. Default off. The switch never changes win payments, pip scores, other players’ bonuses, show-both, unrelated penalties or earlier hands. Apply the configured dark or both-dark rate separately per opponent. Preserve who covers an award. Compute shares before assigning a covered total. A special closer earns each qualifying award once.

| Opponent | Win in either mode | Each eligible 50 bonus off | Each eligible 50 bonus on | Total off / on with three bonuses |
|---|---:|---:|---:|---:|
| Opened | 200 | 50 | 100 | 350 / 500 |
| Unopened | 400 | 50 | 200 | 550 / 1,000 |

In the review, Beee wins dark with the Head 4♣ and closes with Q♠ as both a Speto and Dummy. Two opponents opened and one stayed dark. Net in review order is **+1,250 / −350 / −550 / −350** with the option off and **+2,000 / −500 / −1,000 / −500** with it on. Both sum to zero.

## Bots and privacy

Bots compete to win, consider discard risk and avoid giving others easy links, especially with one or two cards left. Prefer holding vulnerable sets, particularly white queens and twos, unless public information or their own hand secures the missing Speto, or finishing, scoring or a credible plan justifies the exposure. This is a strategy preference. The same legal moves apply to all players. Decisions can use only the bot’s own cards, public actions, exposed and revealed cards, and counts. No hidden opponent cards, future draws, collusion, deck changes or tailored deals. Keep private groups, advice and unrevealed cards private in rooms and replays.

## Interface agreement

- Home offers separate instructions, rules and bot guidance in Thai and English. Preserve Game, settings, history, replay, Solo and room access. Use concise labels, speaker icons and a temporary sound recovery button after interruption. Respect deliberate mute.
- Keep the fan style, Group, Split, Throw/Discard, Keep, Meld, WIN, Suggest and other actions. Tap to select. Drag a card onto another fan to join, into free space to separate, or hold then drag a group. Three close rows allow free horizontal placement, including singles. Keep keyboard equivalents and clear focus. No decorative heavy borders or drag handles.
- Private waiting cards are still held. Both sections use the public card size and scroll independently. Push a private set or linked chain upward to review เกิด or ฝาก. Tap for individual plays or alternative targets. Check all extensions before committing together. Preserve the divider, keyboard adjustment, edge hide/reopen and separate saved splits for Solo and rooms. Keep stock, magnifier, Head crown, player panels, last-card cue and public group inspection.
- **Approved** — On iPhone and iPad reserve both empty and filled slots with softly rounded, dark 20% translucent backgrounds. The split adjusts horizontally. Keep the first hand row at one vertical position for one through three rows at a given viewport. Keep middle card width stable across pile counts. Use overlap and spacing to fit. Preserve smaller public and waiting cards. Match iPad hand and middle widths. Reviewed defaults are 164 px at 744 × 1133 and 116 px at 1133 × 744. iPhone middle widths are 116 px at 430 × 932 and 105 px at 390 × 844. Retain existing iPhone hand sizing. Device, sample and width controls belong only to the review.
- Live notices give cause and payment succinctly, e.g. พิมตีเต็ม - พิมเสีย 50 คะแนนให้ทุกคน. **Approved** — use วานร อม สองใหญ่ or วานร อม แหม่มใหญ่ and clear pending score toasts once the hand ends. Preserve live notices and history.
- Pause on the winning turn. Show the winning cards face up with a distinct closer and short winner-focused explanation, e.g. ชนะ น็อคมืด or ชนะ คว่ำ แหม่มใหญ่ Q♠ และเป็นดัมมี่ด้วย. Use คว่ำ for closing. Allow collapse and reopen, Summary or Next hand. For a points finish explain the winning score. Keep payment detail in results. Independent room review must preserve readiness.
- Summary has one signed bar per player, light blue above zero and light red below. Select a player for the emphasized net, smaller gains and losses, and the cause and counterparty with the amount shown once on the right. Preserve replay, history and local saves.

## Evidence and open issue

On 24 December, headless Edge running local 0.29.0 at 744 × 1133 measured middle widths 141 → 108 → 100 px at 14 → 15 → 22 discards. At 430 × 932 the same counts gave 106 → 89 → 82 px. Hand width stayed 101 px. See the count selectors in src/table.css. Reducing viewport height to 600 px shrank hands to 71 px and restoring it returned them to 101 px. The report that reopening sometimes restores small cards remains unconfirmed on hardware. The 0.30.0 layout removes the pile-count size thresholds. A simulated missed resize also left the 390 × 844 hand and pile at 71 and 53 px until remeasurement. The new page-return and visibility listeners restored them to 96 and 105 px. This simulation does not establish what happened on the physical device. See the [release checks](superpowers/plans/2026-12-24-dark-win.md) for tested devices.

Sources for future reviews include [legal play](../src/rules.js), [settlement](../src/scoring.js), [bots](../src/bots.js), [the guide](../src/guide.js), [controls](../README.md) and [room handover](PLAY-TOGETHER-HANDOVER.md). Update this record with the shipped version and dated test evidence when the release is verified.
