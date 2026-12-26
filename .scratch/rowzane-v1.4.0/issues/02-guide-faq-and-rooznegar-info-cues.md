# 02: Guide / FAQ (`راهنما و پرسش‌ها`) & contextual `روزنگار` info cues

**What to build:** Split first-run Welcome from Settings’ Guide so Welcome stays a crisp 4-card manifesto while Settings → `راهنما و پرسش‌ها` offers the 4-card overview, an interactive 5-tier Shamseh Glow ladder (defaulting to the user’s live tier), and collapsible `ADR-0006`-compliant Q&As; declutter `RooznegarScreen` by trimming inline prose and adding subtle `?` info triggers on the Glow and Pace cards opening focused `CalmDialog`s with a link to `راهنما و پرسش‌ها`.

**Blocked by:** 01 (Glow Persian Shamseh emblem & tier card warmth)

**Status:** done

- [x] First-run Welcome screen stays a calm 4-card manifesto with `وارد روزنه شو` CTA; Settings replaces `روزنه در یک نگاه` with `راهنما و پرسش‌ها`.
- [x] `راهنما و پرسش‌ها` renders: (1) concise 4-card overview, (2) an interactive 5-tier Shamseh ladder highlighting the user’s live Glow tier by default and letting users tap any tier to read its range and meaning (with subtle transition feedback respecting reduced motion), and (3) collapsible Persian Q&As covering Glow vs. Amber Slit, 8-day half-life decay, multi-Sitting + `±۵`, 04:00 Logical Day, Calibration Period vs. Annualized Pace, same-day undo, offline backup/restore, and zero-internet privacy.
- [x] `RooznegarScreen` removes the standalone `glowExplanation` paragraph below the summary cards, tightens the Pace card’s inline note to one crisp line, preserves the compact 04:00 Logical Day note at the bottom, and adds accessible `?` info buttons on both the Glow and Pace cards.
- [x] Tapping Glow’s `?` opens a `CalmDialog` showing the 5-tier Shamseh ladder (highlighting the user’s current tier) plus a quiet link to `راهنما و پرسش‌ها`; tapping Pace’s `?` explains Calibration Period (`۷ روز`) and the morning-drop-free 30-day rolling window with a link to `راهنما و پرسش‌ها`.
- [x] All Persian copy strictly satisfies `GLOSSARY.md` and `ADR-0006` (covered by automated vocabulary tests).
- [x] Automated checks (`bun run typecheck`, `bun run lint`, `bun run test`) pass.

## Comments

- Implemented `GlowTierLadder` (`compact` + `interactive` modes with `AccessibilityInfo` reduced-motion support), `GuideFaqScreen`, `CalmDialog` `children` support, Settings → `راهنما و پرسش‌ها` routing, and `RooznegarScreen` `?` triggers + trimmed inline prose.
- Added `__tests__/App.guide.test.tsx` (interactive ladder, reduced motion, collapsible FAQs, and `ADR-0006` + `GLOSSARY.md` banned-word assertions) and expanded `__tests__/App.rooznegar.test.tsx`, `__tests__/App.settings.test.tsx`, and `__tests__/App.welcome.test.tsx`.
- **Verification:** `tsc --noEmit`, `eslint .`, and Jest (`30/30` suites, `198/198` tests) all passed.
