# Dummy · iPhone and Android commercialization

23 December 2026 · Discussion notes for the next session

**First decision — Should we focus on Thailand first, or plan for an international audience from launch?** The owner is exploring a commercial mobile release. Market, brand, pricing, technology and launch dates remain open. No mobile development, purchases, account registrations or store submissions have been authorized.

## Start a fresh session

> Read docs/COMMERCIALIZATION.md, README.md and the project working agreements. Check the current source branch and release. Help me decide the target market and the smallest useful mobile beta. Keep the existing web game available. Discuss the proposal before changing the product.

Use the local development workspace. The public GitHub Pages branch contains only nine release assets. A checkout of that branch alone lacks the source, tests and planning documents.

## What exists

- [Solo 0.26.0](https://berlinopotato.github.io/dummycardgame/) was published from source `4a01bf0` on `2026-12-20-dummy`. The Pages release is `86770a9`. All nine live files matched and offline reload passed. Release checks included 173 Node tests and 10 headless browser scripts. These results cover the web build.
- Solo has Thai and English, offline play after caching, bots, configurable house rules, fan-style hand arrangement, adjustable set panels, replay and local saves. Preserve the distinction between in-game points and storefront pricing.
- Play Together is a local prototype for three or four seats, including bots. It uses a local Node service, SQLite, host key and browser profiles. Invitations currently point to loopback. Do not expose this test server to the internet. See the [current setup](../README.md#play-together-on-this-computer). The [earlier handover](PLAY-TOGETHER-HANDOVER.md) provides design history and predates the working prototype.
- Physical iPhone audio recovery after interruption remains unverified. Check real iPhone, iPad mini, iPad Pro and Android devices, including landscape. Preserve full-size hand cards, tighter overlap, user-controlled rows and a fixed middle pile. Landscape redesign remains separate.

## Recommended sequence

1. **Test demand.** Recruit Thai Dummy players and observe whether they finish a first hand, understand the score breakdown and return to play. Ask which features they would pay for and whether private tables matter more than Solo extras.
2. **Try a packaged Solo build.** Evaluate [Capacitor](https://capacitorjs.com/docs) with bundled assets and the existing JavaScript engine. Compare alternatives only if device tests expose a material limitation. Check [Mac and Xcode access](https://capacitorjs.com/docs/getting-started/environment-setup) and Android tooling. Verify first launch offline, touch gestures, safe areas, audio after app switching, saves across upgrades and whether existing web players need an import path. Browser history may not follow players into the installed app.
3. **Run a private beta.** Use TestFlight and Google Play testing. Evaluate native features such as haptics and reliable resume. Keep web Solo available. Decide on a store release after reviewing feedback and device results.
4. **Launch Solo first if demand supports it.** Prepare the listing, support contact, privacy disclosures, age ratings and purchase restoration. Audit the logo, artwork and dependencies. The README records a CC0 deck and an embedded SIL Open Font License.
5. **Consider private tables next.** Test LINE invitations, guest access, secure seat recovery and reconnects. Decide who hosts, how long data is kept and whether accounts are optional. Estimate operating costs before offering unlimited hosting. Public matchmaking is a later idea.

The original rough estimates were 1–2 weeks each for gameplay polish, packaging and store preparation, 2–3 weeks for beta, then 4–8 additional weeks for internet multiplayer. Re-estimate after the device trial. Store approval time is separate.

## Business ideas to test

- Keep unlimited Solo free. Avoid disruptive ads and paid gameplay advantages. Test a one-time Solo upgrade for extra themes, statistics, replay history and rule presets. Consider recurring pricing only for ongoing services such as hosted rooms and cloud sync.
- Illustrative prices in Thai baht were 199 for a lifetime Solo upgrade, 29–59 for cosmetic packs and 39 monthly or 299 yearly for a future service. Define lifetime entitlements separately from hosting costs.
- At 10,000 downloads and an assumed 3% conversion, 300 upgrades at 199 would gross 59,700 baht before fees, taxes, refunds, marketing and support. This is a scenario, not a sales forecast.
- Working names included Dummy บ้านเรา, Dummy Thai, Dummy Club, Dummy Friends and Dummy Classic. Check availability and trademarks before choosing.

## Recheck before spending or submission

These are planning references from the December discussion. Verify current local terms, eligibility and store policies again before acting.

- [Apple enrollment](https://developer.apple.com/help/account/membership/program-enrollment/) was quoted at USD 99 annually and [Google Play registration](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) at USD 25 once. Decide between an individual and an organization account before enrolling. Check the publisher name customers will see.
- [Google's testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) included at least 12 continuously opted-in testers for 14 days for qualifying new personal accounts before applying for production access.
- Review [Apple app functionality and purchase rules](https://developer.apple.com/app-store/review/guidelines/) and [Google Play billing](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en). Plan for store billing for digital upgrades.
- Keep points non-purchasable and non-redeemable. Avoid wagering, cash prizes, transfers and gambling ads. Classification depends on mechanics and market. Review [Apple age ratings](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions), [Google's gambling policy](https://support.google.com/googleplay/android-developer/answer/9877032?hl=en) and obtain appropriate Thai legal advice before launch.
