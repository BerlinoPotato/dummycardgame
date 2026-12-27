# Dummy 2.0.001

The portrait Home screen opens Solo, table rules, Play Together, Shop, History, Guide and Settings. Free cosmetics can be equipped offline. Paid artwork can be previewed. Play Together uses the local room service described below. Static copies support offline Solo.

For each release, update `src/version.txt` and run `node build.js`. The last field must have exactly three digits. Publish the generated game assets under `/dummycardgame/v2/`. Classic has its own release at `/dummycardgame/`. The two editions keep independent saves and offline caches.

[Rules and interface agreement](docs/RULES-AND-INTERFACE.md) · Current house rules, approved changes, examples and open device checks.

[iPhone and Android commercialization handover](docs/COMMERCIALIZATION.md) · Release status, proposed business model and open decisions.

Open each hand by taking a discard into a group with at least one card already in your hand. You also take every newer discard. Once opened, you may meld and add to public groups, even on that same turn. Grouping privately or showing both Spetos leaves you unopened.

If you draw from the stock before opening, you can only expose your first group as part of a complete dark win (น็อคมืด). Choose **WIN** to review all plays and the last face-down card. Cancel to keep the drawn card. A winning pickup also offers **WIN** before you take the cards. Cancelling that review leaves the pile intact. Taking separately still allows a dark win if you started the turn unopened.

## At the table

Open Guide on the setup screen for controls, rules and bot strategy. Public sets and the Waiting Room scroll independently at the same card size. After opening and drawing or taking, push a waiting set upward to review a meld or a linked sequence. Tap a private card to choose a target, play one card or return it. Nothing becomes public until you confirm.

If dealt Q♠ and 2♣ together, choose whether to show them immediately after dealing. The reward is the configured amount from each opponent. The first middle card opens after the decision and any public reveal. The original starter plays first. After a Solo win, collapse the winning play to inspect your hand, open Summary for individual payments or choose Next hand. If audio is interrupted, tap the temporary speaker to resume.

Tap the Dummy logo at the top right to open the Game menu. When confirming a discard, the selected card sits directly on the felt. Tap the mint **Discard** (ทิ้งไพ่) button to play it or **Keep** (ไม่ทิ้ง) to return to your hand.

- Select cards in order and choose **Group**. Drag a card or selection onto another card to join it, or into a gap to separate it. Hold a grouped card briefly before dragging to move its whole fan. Drop in open space anywhere across three rows, even with just one card. Horizontal placement is free within the available space. Drop on an exposed rank to join a fan. Cards keep their size and overlap more as the hand fills.
- Use **Alt+Left** or **Alt+Right** to reorder cards, **Alt+Up** or **Alt+Down** to switch rows and **Alt+S** to separate cards. Tap a grouped card and choose **Split** to separate just that card. **↔** separates all groups.
- Drag the boundary between public and private sets to resize them. Drag to an edge to hide a panel and back to reopen it. With the boundary focused, use **Left** or **Right** to adjust it, **Home** to hide public sets or **End** to hide private sets. Arrangements and panel sizes stay on this device across reloads, separately for Solo and Play Together.
- After opening, tap a grouped card and choose **Meld** or drag a legal group to the public area. Confirming makes the group public. To end a turn, select a card and choose **Discard** (ทิ้ง) on the left, or drag it to the pile. **Keep** or Escape cancels.
- New tables shuffle positions between hands. Turn off **Shuffle seats between hands** in table rules for fixed positions. Your seat stays at the bottom. The starting player rotates in roster order. Names, portraits, points and room access stay with each player.
- Open **Replay** from the menu or results to play, step through or seek within the latest completed hand. You see your own cards, public moves and point changes in the original seating order. Exit returns to the live table. Older hands without a recording have no replay.
- In **Action sounds**, choose Wood, Paper, Bell or Off separately for Hand, Play, Alerts and Menu. Each card in an animated Solo deal uses the Play sound. Skip stops it. An instant deal plays one cue. Mute all silences the game. These choices stay on this device.

## Play Together on this computer

1. With Node 24, run `node build.js` and then `node server/http.js` from this folder. Keep the process running and open [the local table](http://127.0.0.1:8787/). Stop it with Ctrl+C.
2. Choose **Play Together** on the opening screen or in **Game**. Enter the local host key from `%LOCALAPPDATA%\.dummy-local\host-key.txt` (or `~/.dummy-local/host-key.txt` if LOCALAPPDATA is unset) and select **Host**. The service generates a fresh key at startup. Keep it private. This is a local test identity with no live sign-in.
3. Enter a name, choose three or four seats and create a table. Set empty seats to robots or invite guests. Open each guest link in a **separate browser profile on this computer**, or enter its code and PIN in Play Together. One active room and seat per profile. Tabs and different ports on 127.0.0.1 share cookies. Use dedicated test profiles and trusted local services only.
4. Check the point values, have all humans mark themselves ready and deal. New tables use the same values at either size. Return through **Game → Solo**. Room play requires the service. Solo remains available offline after the first successful cache installation.

Keep test data private. Room records persist in `rooms.sqlite` beside the key. Private arrangements use browser storage. Clearing site data or losing the seat cookie can prevent resuming. Invitations and QR codes point to loopback, so another device cannot join. Keep the server local. Public hosting, live identity, retention policy remain undecided. The public site and standalone file offer Solo only.

## Solo

Drag the face-down stock to a comfortable spot or focus it and use the arrow keys to move it. Tap it to draw. On a phone, discards fan seven across and rise as the pile fills, up to 25 cards. Tap an exposed rank or use the magnifier to see all discards, oldest first. Tap a name for public sets, a +N badge for more sets or the eye for your sets. Choose All sets inside the viewer to inspect the whole table. Amber marks one card left. Your private cards stay under the lock.

The hand uses three rows and moves up where space permits. On phones and iPad mini the middle cards keep their size as the pile grows. The public and waiting areas keep their space when empty, so the first hand row stays in place. When a player shows Q♠ and 2♣, each human acknowledges the reveal before the first middle card opens. The points and replay still show the reveal. On portrait phones, the last play and score notices share a space below the discard pile so the cards stay still. Scoring notices name the rule and payment. When one player pays everyone, the amount shown is per opponent. The ring around × shows the time remaining. Tap × to advance to the next notice. Display preferences let you set the duration from 1 to 60 seconds, initially 3.

To review a public play on a phone, choose **Review turn** in the meld or link dialog, then select a discard. Check the plays before confirming. Back leaves the turn unchanged.

Open index.html in a browser or play at https://berlinopotato.github.io/dummycardgame/. On the site, wait for “Offline ready” once before going offline. Reopen the same address in the same browser. Game → Download offline game saves a standalone copy on browsers that support local HTML. For phones and tablets, use the hosted address.

The game saves after each move if browser storage permits. Storage is local to this browser and site. A downloaded file has separate storage and may lose its save if moved. Clearing site data can remove both progress and offline access. No accounts or multiplayer server are required.

Choose table rules, then play ongoing hands against Pim, Nok and Bank. At the start of a match, draw for first turn. Ace is high and 2 is low. Tied leaders redraw. The winner gets the first card and starts, then the starting seat rotates each hand. Skip finishes dealing immediately. Tap the stock once to draw directly into your hand. To take a discard, use it with at least one held card and any needed newer discards to complete a group. Review the pickup and tap Take. Each exposed card stays beside the player who added it. Tap those cards to see the complete group.

Rearrange your hand or set cards aside even during bot turns. Private links extend from either end of an exposed run, one consecutive card at a time. Removing a connecting card leaves disconnected cards private. Review lets you show or hide optional plays before confirming your discard or knock. Previously exposed cards remain locked.

Set aside keeps cards private and they still count against you. Tap a private card to change its link, play it, discard it or return it to your hand. Suggest previews a move. Open Game for scores, rules or a new match.

The new card glows briefly on the right of your hand. Arrange cards directly in the three hand rows. Select cards and choose Group, or use Split to separate a private group. Use the arrows beside crowded sets to scroll. Game → Names edits all four names locally.

Bots use visible cards and hand counts to assess discard risk. A winning pickup of the latest discard alone gets the ตีโง่ sound. The first player out wins. After the last draw and discard, the next seat alone can take from the middle to knock. If no such play exists, the highest card score wins and tied leaders each get a win. On tables created from 0.23.0 each losing player also loses the base win points when the stock runs out. Tied leaders split those points for each losing player, with spare points assigned in order. An all-player tie adds no win points. Existing tables keep their point values and archived results. Existing openings carry over on reload.

## Table rules

New shared hands use the 0.26.0 rules. Existing saved hands finish with their original scoring. Each unopened loser doubles their win deduction on a knock or points win (แพ้มืด). Both dark keeps its separate ×4 default. Dark win defaults to Win only. Before the game the Solo player or room host can also multiply the winner’s Head, Speto and Dummy awards, including the closing card. Each opponent’s dark rate applies independently. Win amounts stay unchanged.

A closing Q♠ or 2♣ earns คว่ำสเปโต. A closing card that fits any public set, including your own, earns คว่ำดัมมี่ once. Each award uses the public Speto rate per opponent. A matching Speto earns both. The head replaces its ordinary pip value with 50 by default. A Speto head counts 100.

Tap a light-blue point value in Table rules to enter an exact whole number or use the slider. You can adjust its range before saving. A rule’s second line explains who pays whom.

New tables start at **100 points per losing player** for a win and **50 points** for each other base event. If dealt both Spetos, you may show them once before your first draw or pickup for 50 points per opponent by default. Both stay in hand and you stay dark. Public play still earns separate awards.

After a hand, choose Table (ดูโต๊ะ) to inspect your remaining cards, the exposed sets and the discard pile. Summary (สรุปผล) returns to the results. In Play Together each player can review independently until the next deal. Reviewing leaves readiness unchanged.

When dealt Q♠ and 2♣, decide privately whether to show them before the first middle card opens. The bonus applies once. Robots and private advice favor a positive bonus at least as large as the public Speto points for each card without an available group.

Before the opening draw choose Thai or English, adjust point values and decide whether to combine deductions. **Set next seven** changes public Head, public Speto, full meld, public link, showing both Spetos, held Speto and the winning discard. Each can still be edited individually. Win, card points and multipliers stay independent. For ตีโง่, choose Winner (ผู้ชนะเท่านั้น, default) or All others (ผู้เล่นอื่นทุกคน). Each selected player gains the chosen points and the discarder loses the total. Win points stay separate. Zero disables a rule and 1 disables a multiplier. The Game menu shows locked rules and session history. A confirmed new session archives completed hands when the next deal starts. History is local and subject to browser storage limits. Unreadable saves stay intact in their original slot.

Card scores count contributions to public groups minus cards in hand. The face-down card scores zero. The original upcard in a meld uses its Head value once, plus 50 if it is a Speto. Calculate win points separately for each opponent. A dark winner had no public cards before the winning turn. Both dark applies to each still-dark opponent individually. One suit counts only cards contributed by the winner. Use the largest applicable winning multiplier. An unopened loss doubles the win component against an ordinary or one-suit winner. A dark winner uses the existing dark multipliers.

On new hands, exposing three queens without Q♠ or three twos without 2♣ makes you pay for everyone if another player adds the missing Speto there before your next turn. The same one-lap limit applies to runs. Previously saved hands finish under their original rule. At four seats, a 50-point Speto assist means −150 for you and +150 for them. Otherwise each opponent loses 50 points. This also applies to a self-link, a play elsewhere or an undated link from an old save. Prior scores stay unchanged.

A discard completing a triple in the pile or extending an exposed group deducts points for each opponent under each applicable rule. The gold crown marks the original Head, with a gold rank in compact sets. On new Solo and room tables the contributor scores 50 points per opponent by default for the public Head and each public Speto (2♣ or Q♠), including links. One card can earn both. If the next player uses the latest discard with a special card and the same group includes an earlier middle card, only the discarder loses points for that bonus. Carrying a card does not trigger this rule. Bonuses apply independently of deductions. Only a winning pickup of the latest card alone triggers winning-discard points. With combined deductions off, only the largest deduction applies to that discard. Each unplayed Speto deducts points for each opponent.

At the end of a Solo hand, light blue bars show net gains above zero and light red bars show losses below it. Select a player's column to see points added, points deducted and net points. Choose Summary to return to the chart. Expand a rule to inspect the score changes. Card values appear separately when the stock decides the winner. History separates wins, dark wins, card points and net points.

## Development

Use Node 24. Run `node build.js` to regenerate index.html and sw.js, then `node --test tests/*.test.js`. Run each browser check with `node tests/<name>.cjs` for house, table, mobile, builder, turns, features, readability, bills, fans, receipts, replay, interface, predeal, waiting and together. Browser checks use Playwright from this project or the sibling Yahtzee installation with headless Edge by default. The tests use isolated browser profiles and local HTTP servers.

Serve index.html, sw.js, manifest.webmanifest and icons/ together over HTTPS or localhost. The worker caches the game page, manifest and six transparent PNG sizes under the game path. The source artwork is dummy_icon.png. No third-party services are called by the game.

The card illustrations adapt Adrian Kennard’s CC0 deck at https://www.me.uk/cards/. Noto Sans Thai and its SIL Open Font License are embedded.
