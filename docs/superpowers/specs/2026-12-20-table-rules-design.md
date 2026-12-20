# Dummy table rules and hand receipts · review 1

The first player legally out wins each hand. Replace the four-hand cutoff with an ongoing local session, rotating the first seat. Show wins, dark wins, card totals and net payments per seat. No aggregate score can displace the hand winner. If stock runs out under the current end condition without a knock, highest hand score wins, tied leaders share credit (one win each), no knock payments.

## Approaches

The selected approach keeps wins, card points and transfers separate. A combined total hides who paid whom. Tiered loss prices require more setup and make the same discard worth different amounts. Use editable fixed point prices instead. No real money or online accounts.

## Proposed house rules

Before opening draw, edit nonnegative whole amounts (0 disables the event, max 9999), multipliers (1 disables, max 16), and stacking. Freeze a snapshot for that session. Next hand keeps it. A confirmed new session archives previous results locally. Keep Thai and English. Existing games finish with old rules without invented history. Never overwrite an unreadable save.

Keep existing signed card values by contributor, private cards negative, last face-down card neutral. First meld using the original upcard directly from the pile earns +50 once. Replace the old +50 knock score with a 50 transfer per opponent. Dark means no public contribution before the winning turn, including when the winner picks up on that turn. Multiply only victory payments by 2 for dark, or 4 total for a dark opponent against a dark winner. Optional color win means all winner contributions in one suit, excluding face-down card, ×2 or ×4 total if dark. Use the highest qualifying factor per opponent.

On discard, charge 50 per other seat for completing any legal triple with two existing discards and separately 50 each for immediately fitting an exposed group. Once per category. At pickup, charge the last discarder if another seat uses that latest card in its pickup meld with the Head or a Speto (2♣ or Q♠). Head assistance costs 50 to picker. Speto assistance costs 3 shares of 50 to picker, including a directly discarded Speto. A next-seat pickup using that discard and winning that turn costs another 100 to winner. At end each unplayed Speto costs its holder 100 to each opponent. Stack distinct fines by default. If disabled, settle only largest total fine per discard (earlier rule in this paragraph wins ties), showing superseded entries. Unrelated card scores, holding charges and victory payments remain independent.

## Delivery and checks

1. Store prices and stable seat IDs with local session. Validate save versions, reload after each phase, exercise legacy and damaged saves and offline export. Store only public evidence during play. Preserve bot visibility and existing move legality.
2. Capture upcard, prior public contributions, pile and exposed group matches at committed actions. Record turn, actor, related cards and recipient. Test cancelled plays, sets, both run ends, stacked and non-stacked fines, next-seat timing and no duplicate settlement on reload.
3. Calculate card lines and balanced transfers separately. Verify 50 × (2 + 2 + 4) = 400, a 50 round fine costs 150, stock ties, and zero net across seats. Ensure the first out wins despite lower totals.
4. Show winner, itemized receipt and history in the existing results dialog. Give Game menu access to history and locked rules. Test both locales, four seats, fifth hand, archive, keyboard and portrait layout. Bump version, rebuild offline assets, test headless offline and verify release after approval.
