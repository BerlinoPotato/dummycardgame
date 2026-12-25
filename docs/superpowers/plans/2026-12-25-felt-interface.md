# Felt interface implementation plan

Implement the approved table and button reviews in the standalone game, sharing real game state with the local multiplayer client. Use the existing JS modules and embedded stylesheet. Preserve stored games and receipt calculations. The sample names, scores and review controls belong only in the offline design files.

Design sources are 2026-12-25-table.html and 2026-12-25-buttons.html in the specs directory. Began 15:52 Bangkok. Next user checkpoint due by 16:22 Bangkok.

- [x] Table — Implement the fan picker, stable action row, direct scrolling, movable deck, inline grouping, player-specific public sets and Thai wording. Verify a stock drag leaves the count intact, a tap draws once, cancellation preserves the hand, long fans fit, and keyboard grouping still works.
- [x] Rates and receipts — Implement editable rates, exact entry, configurable bounds, snapped quick steps, cause/effect labels, section layout, regular-weight chart, and plain history rows. Check language switching, archived hands, positive and negative totals, locked rules, cancellation and actual setup submission.
- [x] Visual system — Apply the approved translucent felt, semantic button colors, Thai font, disabled and focus states. Check narrow-phone layout, long names, browser rendering, and high-contrast behavior.
- [x] Integration — Bump to 0.32.003, regenerate the standalone app and service worker, verify offline behavior, exercise affected browser suites and review the combined changes. Deliver only built assets to the established Solo production site.


### Verification evidence, 25 December 2026

- The 200 Node tests and all 15 browser suites passed across affected runs. The table suite exercised four completed hands, bot resume, restart and offline reload. A frozen-build rerun verified three- and four-seat Together rooms and their cached assets. Browser checks used headless Edge with isolated profiles.
- A cached 0.32.002 installation loaded the new service worker, removed its old cache and reloaded offline with the same hand, seat, private groups, name and 375-point win rate.
- The combined review identified stock dragging on wide tables. The corrected version passed phone landscape touch and desktop mouse tests, arrow-key placement, viewport clamping and a single draw on tap. The fallback was exercised with native popovers disabled.
- Rate controls passed exact-value entry, cancellation, range bounds, Thai/English layout and radio keyboard checks. The separately hosted multiplayer client was verified locally.
