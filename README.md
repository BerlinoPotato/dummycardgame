# Dummy solo 0.16.2

On a portrait phone, tap the magnifier above the middle pile to spread all discards, oldest first. The table previews the latest nine. Each opponent’s name shows their remaining cards, including private cards. Amber marks one card left. Tap a name for complete public sets or the eye for all sets. The compact row above your cards includes your score and actions. Your private cards stay under the lock. Tap the score for points and prices. Sound and language are in the game menu.

When a legal finish exists, tap WIN to preview the plays and choose a face-down card. Check the win payments before fines, then confirm once. Back leaves the turn unchanged. Hiding an optional play may turn a win into an ordinary discard. For a reversible public play on a phone, choose Review turn in the meld or link dialog, then select a discard. Confirming a meld or link directly makes it public immediately.

Open index.html in a browser or play at https://berlinopotato.github.io/dummycardgame/. On the site, wait for “Offline ready” once before going offline. Reopen the same address in the same browser. Game → Download offline game saves a standalone copy on browsers that support local HTML. For phones and tablets, use the hosted address.

The game saves after each move if browser storage permits. Storage is local to this browser and site. A downloaded file has separate storage and may lose its save if moved. Clearing site data can remove both progress and offline access. No accounts or multiplayer server are required.

Choose table rules, then play ongoing hands against Pim, Nok and Bank. At the start of a match, draw for first turn. Ace is high and 2 is low. Tied leaders redraw. The winner gets the first card and starts, then the starting seat rotates each hand. Skip finishes dealing immediately. Tap the stock once to draw directly into your hand. To take a discard, use it with at least one held card and any needed newer discards to complete a group. Review the pickup and tap Take. Each exposed card stays beside the player who added it. Tap those cards to see the complete group.

Rearrange your hand or set cards aside even during bot turns. Private links extend from either end of an exposed run, one consecutive card at a time. Removing a connecting card leaves disconnected cards private. Review lets you show or hide optional plays before confirming your discard or knock. Previously exposed cards remain locked.

Drag a card to insert it in your hand or drop it on the discard row to review the discard. Set aside keeps cards private and they still count against you. Tap a private card to change its link, play it, discard it or return it to your hand. Suggest previews a move. Open Game for scores, rules or a new match.

The new card glows briefly on the right of your hand. Tap Arrange to build private groups by dragging or tapping cards. Opening Arrange during the glow marks the new card in the tray. Use the arrows beside crowded sets to scroll. Game → Names edits all four names locally.

Bots use visible cards and hand counts to assess discard risk. A winning pickup that used the previous player’s latest discard gets the ทิ้งโง่ sound. Muted silences all effects. The first player out wins. When the stock expires without a knock, the highest card score wins and tied leaders each get a win. Existing four-hand saves finish under their previous rules. Start a new session to use the new rules.

## Table rules

Before the opening draw choose Thai or English, edit prices and decide whether separate fines stack. Zero disables a price and 1 disables a multiplier. The Game menu shows locked rules and session history. A confirmed new session archives completed hands when the next deal starts. History is local and subject to browser storage limits. Unreadable saves stay intact in their original slot.

Card scores count contributions to public groups minus cards in hand. The face-down card scores zero. Taking the original upcard into a meld adds the Head bonus once. Each opponent pays the winner separately. A dark winner had no public cards before the winning turn. Both dark applies to each still-dark opponent individually. One suit counts only cards contributed by the winner. Use the largest applicable multiplier, never multiply unrelated fines.

A discard completing a triple in the pile or extending an exposed group costs one share per opponent for each rule. When the next player uses that latest discard in a pickup with the Head or Speto (2♣ or Q♠), the discarder pays the picker one Head share or three Speto shares respectively. A winning pickup that turn also earns the winning-discard payment. Without stacking only the most expensive fine for that discard applies. Unplayed Spetos cost one holding fee per opponent per card.

Select a player on a receipt, then expand a line for the cards, group or transfer. History separates wins, dark wins, card points and net payments.

## Development

Use Node 24. Run `node build.js` to regenerate index.html and sw.js, then `node --test tests/*.test.js`, `node tests/turns.cjs` `node tests/builder.cjs`, `node tests/features.cjs` `node tests/readability.cjs` `node tests/receipts.cjs` and `node tests/table.cjs`. Browser checks use Playwright from this project or the sibling Yahtzee installation, with headless Edge by default (BROWSER=chrome for Chrome). The tests use an isolated browser profile and local HTTP server.

Serve index.html, sw.js, manifest.webmanifest and icons/ together over HTTPS or localhost. The worker caches the game page, manifest and six transparent PNG sizes under the game path. The source artwork is dummy_icon.png. No third-party services are called by the game.

The card illustrations adapt Adrian Kennard’s CC0 deck at https://www.me.uk/cards/. Noto Sans Thai and its SIL Open Font License are embedded.
