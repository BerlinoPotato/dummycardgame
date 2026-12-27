# Dummy 2 redesign correction
Approved 27 December. Target the handoff and the After frame in the main checkout. Work in release/dummy-v2. Next checkpoint 19:44 Bangkok.
- Home, Shop, setup and navigation: match reference geometry and use real local state. Exercise both languages, navigation and purchases/entitlement boundaries.
- Live table and action overlays: match geometry across hand sizes, use real legal actions and test interactions.
- Opening draw and result flows: preserve engine contracts, implement deterministic opening and score adjustments, check online authority and saved receipts.
- Rooms, presence and invite flow: preserve the authoritative server and privacy. Test real room actions. Verify offline, linked controls and live deployment prerequisites.
- Run geometry comparisons, engine and affected interaction checks. Rebuild and version release artifacts. Record outstanding comparisons and provider requirements.

## Reference and review record

The reference file in the main checkout has SHA-256 `7143a9f7df0bbeec3ce54d5143ae6f39a28ffb345703f5205e3e53e00c44402d`. Compare its After frame and the real built app at 390 × 844. Use identical card and seat data for table comparisons. Empty tables, real player names and archived hands must render their actual values.

- Root cause. The previous release implemented a narrower Solo design and its tests checked playability. New checks compare positions, sizes and interaction results.
- First integration. A host and guest used the local room server with three and four seats, a real QR invite, simultaneous opening draws and private dealt hands. Tested native-share and clipboard paths with browser test doubles.
- Reviewed regressions. Corrected missing Back and Table artwork, the English Home mode heights, the profile save return screen, cumulative archived scores and Home navigation from an active room. A waiting opening can now return to the lobby after an absent guest times out. Independent Solo and Classic saves resumed offline from their respective workers.
- Provider dependencies. Paid checkout needs a configured billing provider. Rooms use the established local server. The Pages deployment serves static game files.

## Release candidate 2.0.001

The standalone HTML has SHA-256 `e95e8374c60b3e09b918ab7d1d84bcbf7eda3c8b908ab9a06662843dd5d40685`. The worker has SHA-256 `be52acf66416b92f43bcf08ae6fca55ade71467a2a4522fc0fa442bf36f1c088`.

- 215 Node tests passed. The final privacy review verified that invite previews omit profile status, presence and private hands. Signed Solo score changes preserve contributions outside the edited transfers and store feedback locally.
- At 390 × 844, nine Home rectangles were within 1 px in both languages. In the reference seven-card scene, both builds have a 104 × 146 discard card, a hand starting at y=526 and a dock starting at y=768. The card, stock and split divider start 1 px lower in this build. Six hand sizes were exercised.
- The result hero and chart match the reference rectangles at (14, 74, 362, 258) and (14, 344, 362, 262). Opening stock sits 3 px lower. Pickup, Speto and Dark WIN use the reference card sizes; live text and action-group placement still introduce small differences.
- Headless checks exercised free appearance changes, paid previews, custom-photo preview, Rules through deal, Solo adjustment reset/save, archived scores, recent players, replay, room invitations, concurrent draws, and separate offline caches. On 320, 375, 390 and 430 px portraits, table tests exercised dense piles and rotation.
