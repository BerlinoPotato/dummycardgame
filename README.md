# Dummy solo 0.13.0

Open index.html in a browser or play at https://berlinopotato.github.io/dummycardgame/. On the site, wait for “Offline ready” once before going offline. Reopen the same address in the same browser. Game → Download offline game saves a standalone copy on browsers that support local HTML. For phones and tablets, use the hosted address.

The game saves after each move if browser storage permits. Storage is local to this browser and site. A downloaded file has separate storage and may lose its save if moved. Clearing site data can remove both progress and offline access. No accounts or multiplayer server are required.

Play four hands against Pim, Nok and Bank. At the start of a match, draw for first turn. Ace is high and 2 is low. Tied leaders redraw. The winner gets the first card and starts, then the starting seat rotates each hand. Skip finishes dealing immediately. Tap the stock and confirm to reveal a card. To take a discard, use it with at least one held card and any needed newer discards to complete a group. Review the pickup and tap Take. Each exposed card stays beside the player who added it. Tap those cards to see the complete group.

Rearrange your hand or set cards aside even during bot turns. Private links extend from either end of an exposed run, one consecutive card at a time. Removing a connecting card leaves disconnected cards private. Review lets you show or hide optional plays before confirming your discard or knock. Previously exposed cards remain locked.

Drag a card to insert it in your hand or drop it on the discard row to review the discard. Set aside keeps cards private and they still count against you. Tap a private card to change its link, play it, discard it or return it to your hand. Suggest previews a move. Open Game for scores, rules or a new match.

A confirmed stock draw shows your new card for two seconds. Tap the card to continue immediately. The tray marks the new card for this opening. After drawing, drag cards into trays or tap them to build private groups. Tap Arrange to reopen the trays. Use the arrows beside crowded sets to scroll. Game → Names edits all four names locally.

Bots use visible cards and hand counts to assess discard risk. A winning pickup that used the previous player’s latest discard gets the ทิ้งโง่ sound. Muted silences all effects. The podium ranks hand points between hands and match totals after the fourth hand. Scorecard shows both.

## Development

Use Node 24. Run `node build.js` to regenerate index.html and sw.js, then `node --test tests/*.test.js`, `node tests/turns.cjs` `node tests/builder.cjs`, `node tests/features.cjs` `node tests/readability.cjs` and `node tests/table.cjs`. Browser checks use Playwright from this project or the sibling Yahtzee installation, with headless Edge by default (BROWSER=chrome for Chrome). The tests use an isolated browser profile and local HTTP server.

Serve index.html, sw.js, manifest.webmanifest and icons/ together over HTTPS or localhost. The worker caches the game page, manifest and six transparent PNG sizes under the game path. The source artwork is dummy_icon.png. No third-party services are called by the game.

The card illustrations adapt Adrian Kennard’s CC0 deck at https://www.me.uk/cards/. Noto Sans Thai and its SIL Open Font License are embedded.
