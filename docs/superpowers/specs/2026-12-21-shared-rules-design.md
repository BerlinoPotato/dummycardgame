# Shared card rules for Dummy

Use the [offline review](2026-12-21-special-payments.html) for the current proposal. The earlier 17 receipt examples are historical context. The new controls, not the old receipt mockups, define the increment.

## Decisions

Both Solo and Play Together use the same rules, strategy, presentation and price definitions. Keep Solo offline and retain the existing four-seat Solo setup. Support both three and four seats in rooms. Preserve the illustrated deck, compact controls, Thai and English. No new hosting or identity changes.

Use the single original upcard as Head through the whole hand. Show a small crown on illustrated faces and a gold surface on compact public ranks, with an accessible name. Show a compact reminder on the pile control only if the Head is still in the pile but out of view. Once public use the set alone, including after another player extends it. Never mark the next discard as Head.

Charge ปี้หัว and ปี้สเปโต on a qualifying pickup. The immediate next player must use the previous player's latest discard in the actual pickup meld with the Head or a Speto. Drawing, merely carrying either card, picking up a different set or playing a later meld triggers no assist. A risky discard alone has no assist charge. Ordinary full, link and winning-discard fines are independent.

## Proposed settlement

Keep card points and baht independent. Retain current card values, 50 points each for 2♣ and Q♠ and a configurable Head point bonus of 50. Prompt for monetary rates separately. Default public Head and public Speto to ฿50 each per opponent. Pay the player who contributes the special card, even by legal link and even if they lose. Count each award once. When the same card is both, honor both awards. With cover, replace that award’s ordinary payers with the one responsible discarder. Never add the old assist again. A discarded Speto taken directly qualifies for Speto cover as in the existing game. Public awards use their own ledger independent of the existing stack option for fines.

A player dealt both Spetos can optionally show them once before their own first draw or pickup. Show only those two cards, retain both in hand and leave dark status unchanged. Award ฿100 per opponent independently of later public play. An unshown pair stays private. Keep current win, closing and holding logic in this increment. New held-to-win, active-close and multiplier changes in the archive remain separate. Use the same rate definitions on both table sizes, multiplying per-opponent shares by the actual number of opponents.

## Strategy

Compare keeping and exposing before committing. Protect extensible groups when feasible. Favor a blocked set, an immediate win or a strategically valuable special award. Evaluate breaking a group when its alternatives feed a near winner or risk a fine. Consider stock remaining, opponent counts, visible cards and the player's own cards only. Avoid giving the next player a winning pickup, a public link, a full pile meld or an assist when a safer option is available. For a 7♥ Head, flag 5♥, 6♥, 8♥, 9♥ and the other sevens. Respect suit, rank boundaries and card availability. Use the same evaluator for Suggest and robots. Humans retain control.

## Approaches and limits

Use one event record for a public contribution and its payer allocation. Separate overlapping new and legacy assist charges would double bill. Recomputing solely from the final set would lose timing and contributor information. A permanent toolbar marker would duplicate a visible public Head. Charging at discard would penalize unused opportunities. Preserve old saves, history and ongoing games under their original rules. Apply updated rates to new tables. Use service validation and versioned retries, keeping unrevealed hands and stock private. Implementation details are left to the builder.
