# 01: Glow (`فروغ`) Engine, Warmth Orb, and Home Surface Migration

**What to build:** Introduce **Glow (`فروغ`)**, Rowzaneh's progressive `۰–۱۰۰٪` consistency score derived purely from Completed Days (`روز روشن`) using an unscaled 8-day half-life exponential moving average (`α = 1 − 0.5^(1/8)`) with ADR-0003's morning-drop-free rule and five pure-Persian warmth tiers (`خاموش`, `سوسو`, `گرم`, `فروزان`, `تابان`). Build a reusable amber **Glow Orb** visual component whose brightness and soft outer halo scale across the five tiers, migrate the Home screen's bottom proof card (both 7-day Calibration Period and 1-month Annualized Pace modes) from raw Streak (`پیوستگی`) and Best Streak (`بهترین`) to `فروغ`, and replace streak-dependent `idle` spoken hints with a deterministic, unconditionally positive 3-line Persian pool (keeping `روزنگار` green until Ticket 02 retires legacy Streak exports).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Pure domain Glow computation derives `percentage` (`0..100`) and warmth `tier` (`unlit`, `spark`, `warm`, `glowing`, `radiant`) strictly from `completedDays` using an unscaled 8-day half-life EMA, matching exact milestone checkpoints (`0d → 0%`, `1d → 8%`, `7d → 45%`, `8d → 50%`, `14d → 70%`, `30d → 93%`, `60d → 99%`, `62d → 100%`, single missed day after 60d → `91%`, 7 consecutive missed days after 60d → `54%`).
- [ ] Glow obeys ADR-0003 morning-drop-free semantics: an open, incomplete current Logical Day does not decay the score at `04:00`, and completing today lifts Glow immediately; duplicate or unsorted keys are handled deterministically.
- [ ] Warmth tier thresholds map cleanly (`0% → خاموش`, `1–29% → سوسو`, `30–64% → گرم`, `65–89% → فروزان`, `90–100% → تابان`) and render via a reusable amber Glow Orb component scaling from a muted unlit ring to a radiant golden-amber halo.
- [ ] Home proof card displays `[Orb] فروغ XX٪ · سنجش روند (X از ۷)` during the Calibration Period and `فروغ` with `[Orb] XX٪` plus muted warmth tier beneath it in the 1-month card, with no raw Streak or `بهترین` shown on Home.
- [ ] Home `idle` spoken hints remove all streak, metric, and yesterday references: Day 0 (`totalHours === 0`) always shows `یک ساعت برای خودت؛ آرام بنشین و آغاز کن.`, and returning `idle` days cycle deterministically by Logical Day across the 3-line positive Persian pool.
- [ ] Exhaustive pure domain unit tests and root-seam `<App env={env} />` integration tests verify Glow math, Home calibration and 1-month cards, same-day undo/restore recomputation, and guilt-free `idle` hints, with `bun run check` passing cleanly.
