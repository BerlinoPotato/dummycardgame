# Dummy solo 0.4.1

Open index.html in a browser or play at https://berlinopotato.github.io/dummycardgame/. On the site, wait for “Offline ready” once before going offline. Reopen the same address in the same browser. Game → Download offline game saves a standalone copy on browsers that support local HTML. For phones and tablets, use the hosted address.

The game saves after each move if browser storage permits. Storage is local to this browser and site. A downloaded file has separate storage and may lose its save if moved. Clearing site data can remove both progress and offline access. No accounts or multiplayer server are required.

Play four hands against Pim, Nok and Bank. Tap the stock to draw or choose a discard, review the pickup and tap Take. Select cards to meld, or select one and tap an existing group to add it after opening. Drag cards to swap or drop on the discard row. Suggest previews a move. Use Game to see scores, rules or start over.

## Development

Use Node 24. Run `node build.js` to regenerate index.html and sw.js, then `node --test tests/*.test.js` and `node tests/table.cjs`. Browser checks use Playwright from this project or the sibling Yahtzee installation, with headless Edge by default (BROWSER=chrome for Chrome). The tests use an isolated browser profile and local HTTP server.

Serve index.html and sw.js together over HTTPS or localhost. The worker caches only the game page under its own path. No third-party services are called by the game.

The card illustrations adapt Adrian Kennard’s CC0 deck at https://www.me.uk/cards/. Noto Sans Thai and its SIL Open Font License are embedded.
