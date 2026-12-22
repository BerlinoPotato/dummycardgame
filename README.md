# Dummy 0.23.1

Select two or more cards and choose Group to arrange a private fan. Tap a member to split the group, or push the group up and confirm Meld to play it immediately. You can also tap a member and choose Meld. Only a legal set can be exposed. The ↔ button separates all groups. Grouping stays on this device and survives a reload.

## Play Together on this computer

1. With Node 24, run `node build.js` and then `node server/http.js` from this folder. Keep the process running and open [the local table](http://127.0.0.1:8787/). Stop it with Ctrl+C.
2. Choose **Play Together** on the opening screen or in **Game**. Enter the local host key from `%LOCALAPPDATA%\.dummy-local\host-key.txt` (or `~/.dummy-local/host-key.txt` if LOCALAPPDATA is unset) and select **Host**. The service generates a fresh key at startup. Keep it private. This is a local test identity with no live sign-in.
3. Enter a name, choose three or four seats and create a table. Set empty seats to robots or invite guests. Open each guest link in a **separate browser profile on this computer**, or enter its code and PIN in Play Together. One active room and seat per profile. Tabs and different ports on 127.0.0.1 share cookies. Use dedicated test profiles and trusted local services only.
4. Check prices, have all humans mark themselves ready and deal. New tables use the same prices at either size. Return through **Game → Solo**. Room play requires the service. Solo remains available offline after the first successful cache installation.

Keep test data private. Room records persist in `rooms.sqlite` beside the key. Private arrangements use browser storage. Clearing site data or losing the seat cookie can prevent resuming. Invitations and QR codes point to loopback, so another device cannot join. Keep the server local. Public hosting, live identity, retention policy remain undecided. The public site and standalone file offer Solo only.

## Solo

On a portrait phone, tap the upper-left stock to draw. Discards fan seven across and rise as the pile fills, up to 25 cards. Tap an exposed rank or use the magnifier to see all discards, oldest first. Tap a name for public sets, a +N badge for more sets or the eye for all sets. Amber marks one card left. Your private cards stay under the lock.

On phones, choose three or four short groups per row in Game. Each group of four or more cards gets one continuous fan, including 12-card groups. Selected cards lift without numbers. Tap cards in order and choose Group. Tap one grouped card and choose Split to release its group. Drag a fan within the hand to dock it or use Alt and the arrow keys on a focused group. Drag it above the hand to review a legal meld. Arrangements are private to this browser. Display preferences also include notice duration from 1 to 60 seconds, initially 3. Close a notice with × to advance the queue.

Drag a hand card to the middle pile to preview a discard. Use the magnifier to check older discards. Keep or Escape cancels, and Discard ends the turn. When a legal finish exists, tap WIN to preview the plays and choose a face-down card. Check the win payments before fines, then confirm once. Back leaves the turn unchanged. Hiding an optional play may turn a win into an ordinary discard. For a reversible public play on a phone, choose Review turn in the meld or link dialog, then select a discard. Confirming a meld or link directly makes it public immediately.

Open index.html in a browser or play at https://berlinopotato.github.io/dummycardgame/. On the site, wait for “Offline ready” once before going offline. Reopen the same address in the same browser. Game → Download offline game saves a standalone copy on browsers that support local HTML. For phones and tablets, use the hosted address.

The game saves after each move if browser storage permits. Storage is local to this browser and site. A downloaded file has separate storage and may lose its save if moved. Clearing site data can remove both progress and offline access. No accounts or multiplayer server are required.

Choose table rules, then play ongoing hands against Pim, Nok and Bank. At the start of a match, draw for first turn. Ace is high and 2 is low. Tied leaders redraw. The winner gets the first card and starts, then the starting seat rotates each hand. Skip finishes dealing immediately. Tap the stock once to draw directly into your hand. To take a discard, use it with at least one held card and any needed newer discards to complete a group. Review the pickup and tap Take. Each exposed card stays beside the player who added it. Tap those cards to see the complete group.

Rearrange your hand or set cards aside even during bot turns. Private links extend from either end of an exposed run, one consecutive card at a time. Removing a connecting card leaves disconnected cards private. Review lets you show or hide optional plays before confirming your discard or knock. Previously exposed cards remain locked.

Drag a card to insert it in your hand or drop it on the discard row to review the discard. Set aside keeps cards private and they still count against you. Tap a private card to change its link, play it, discard it or return it to your hand. Suggest previews a move. Open Game for scores, rules or a new match.

The new card glows briefly on the right of your hand. Tap Arrange to build private groups by dragging or tapping cards. Opening Arrange during the glow marks the new card in the tray. Use the arrows beside crowded sets to scroll. Game → Names edits all four names locally.

Bots use visible cards and hand counts to assess discard risk. A winning pickup that used the previous player’s latest discard gets the ทิ้งโง่ sound. Muted silences all effects. The first player out wins. When the stock expires without a knock, the highest card score wins and tied leaders each get a win. On tables created from 0.23.0 each losing player also pays one base win amount when the stock runs out. Tied leaders split each payment, with spare baht assigned in seat order. An all-player tie has no win transfer. Existing tables and archived results retain their previous agreements. Existing four-hand saves finish under their previous rules. Start a new session to use the new rules.

## Table rules

If dealt both Spetos, you may show them once before your first draw or pickup for ฿100 per opponent by default. Both stay in hand and you stay dark. Public play still earns separate awards. Saved tables and archives keep their original rates.

After a hand, choose Table (ดูโต๊ะ) to inspect your remaining cards, the exposed sets and the discard pile. Summary (สรุปผล) returns to the results. In Play Together each player can review independently until the next deal. Reviewing leaves readiness unchanged.

On your first turn with Q♠ and 2♣, decide privately whether to show them before drawing or taking. The optional bonus is paid once. A reminder stays on the table for the hand. Robots and private advice favor a positive reward that covers the public Speto rate for each card without an available group.

Before the opening draw choose Thai or English, edit prices and decide whether separate fines stack. The common amount sets win, public Head, public Speto, full discard and dummy discard rates. Each can still be edited individually. For จ่ายค่าทิ้งโง่, choose Winner (default) or All others (จ่ายรอบวง). The discarder pays the amount to each selected recipient, including the winner. Normal win payments stay separate. Zero disables a price and 1 disables a multiplier. The Game menu shows locked rules and session history. A confirmed new session archives completed hands when the next deal starts. History is local and subject to browser storage limits. Unreadable saves stay intact in their original slot.

Card scores count contributions to public groups minus cards in hand. The face-down card scores zero. Taking the original upcard into a meld adds the Head bonus once. Each opponent pays the winner separately. A dark winner had no public cards before the winning turn. Both dark applies to each still-dark opponent individually. One suit counts only cards contributed by the winner. Use the largest applicable multiplier, never multiply unrelated fines.

If you extend a public run with J♠ or 3♣ and another player later links Q♠ or 2♣ respectively to that same end, you pay their full Speto award for the table. This lasts until the hand ends. An original meld, an unused opening, a self-link or a play elsewhere leaves the usual payment rules in place. Bots and Suggest try to hold back risky extensions, especially near a win, and still take an available win.

A discard completing a triple in the pile or extending an exposed group costs one share per opponent for each rule. The gold crown marks the original Head, with a gold rank in compact sets. New Solo and room tables pay the contributor ฿50 per opponent by default for the public Head and each public Speto (2♣ or Q♠), including links. One card can earn both. If the next player uses the latest discard and a special card together in the pickup group, the discarder covers that award for all opponents. Carrying a card earns no cover. Awards are independent of fine stacking. A winning pickup that turn also earns the winning-discard payment. Without stacking only the most expensive fine for that discard applies. Unplayed Spetos cost one holding fee per opponent per card.

Select a player to see received, paid and net amounts. Expand a transfer to inspect it. Card values follow payments when the stock decides the winner. History separates wins, dark wins, card points and net payments.

## Development

Use Node 24. Run `node build.js` to regenerate index.html and sw.js, then `node --test tests/*.test.js`. Run each browser check with `node tests/<name>.cjs` for table, mobile, builder, turns, features, readability, receipts and together. Browser checks use Playwright from this project or the sibling Yahtzee installation with headless Edge by default. The tests use isolated browser profiles and local HTTP servers.

Serve index.html, sw.js, manifest.webmanifest and icons/ together over HTTPS or localhost. The worker caches the game page, manifest and six transparent PNG sizes under the game path. The source artwork is dummy_icon.png. No third-party services are called by the game.

The card illustrations adapt Adrian Kennard’s CC0 deck at https://www.me.uk/cards/. Noto Sans Thai and its SIL Open Font License are embedded.
