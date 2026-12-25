# Larger stock and slower dealing

Approved review: [dealing speed and size](../specs/2026-12-25-dealing-speed.html). Started 16:36 Bangkok; next checkpoint by 17:06.

1. Verify the 25% stock enlargement against the existing phone layout and preserve desktop and compact dragging.
2. Set the four-seat Solo deal to 450 ms per flight. Align the paper landing sound, check seat order, Skip and reduced motion.
3. Build 0.32.004, run the affected browser checks, review the changes, publish Solo and check the live release offline.

## Independent flight speeds, 0.32.009

Approved defaults are 225 ms for the opening and 500 ms for a local pickup. Checkpoint deadline 17:59 Bangkok.

1. Exercise both radio groups in the Solo setup, save independent choices, reload and check actual pickup duration in the browser.
2. Reuse local display preferences in bills.js, route draw and take in app.js, and synchronize the opening animation and paper landing.
3. Run the table, preference, reduced-motion and offline review checks. Publish Solo and verify the live release.
