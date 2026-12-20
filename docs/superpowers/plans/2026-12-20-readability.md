# Dummy 0.13.0 implementation plan

**Goal** — Deliver the approved larger text and personal draw preview.
**Architecture** — Keep sizing in table.css. Show a native dialog after a confirmed human draw and pass the card to the tray for this opening only. No save schema or scoring changes. Execute with Superpowers on the development branch.

- [x] Reproduce missing reveal and small text in tests/readability.cjs.
- [x] Integrate the approved layout and localize the reveal in src/table.html, src/table.css, src/app.js and src/builder.js. Rebuild index.html and sw.js.
- [x] Review, check tap, timeout, reduced motion, privacy, saved hand and offline upgrade. Exercise touch and tablet/phone sizes in both languages.
- [ ] Publish only runtime assets to gh-pages and compare the public files to the build.
