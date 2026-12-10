# 07: Streak and Best Streak Metric Card

**What to build:** Add the right-hand Proof & Horizon metric card (`پیوستگی`) inside the dimmed Bottom Zone, derived purely from `completedDays` with zero denormalized storage. Display `۰ روز` on a fresh install, keep the Streak alive throughout the day while today is still open, increment immediately when today becomes a Completed Day (`روز روشن`), reset strictly to `۰ روز` when a Logical Day is missed, and show the muted Best Streak (`بهترین: X روز`) beneath the main value only when the all-time best is strictly higher than the current Streak.

**Blocked by:** 03: Focus Mode Dimming and Glowing Amber Slit, 05: Binary Daily Hour Completion

**Status:** ready-for-agent

- [ ] Right metric card renders inside the Bottom Zone with `#181B22` surface, `1dp` `#252A34` border, muted label `پیوستگی`, and Persian-digit day count (e.g. `۱۲ روز`), dimming to `30%` opacity in Focus Mode (`هنگام نشست`).
- [ ] On a fresh install with empty `completedDays`, card displays `۰ روز` and hides the `بهترین` line.
- [ ] If yesterday was completed and today is still incomplete, `پیوستگی` displays the active consecutive count ending on yesterday (no morning drop at `04:00`); as soon as today completes, it increments immediately in place.
- [ ] Missing a full Logical Day resets `پیوستگی` strictly to `۰ روز` with no grace day or freeze mechanism.
- [ ] Muted `بهترین: X روز` appears beneath the current `پیوستگی` value **only** when `bestStreak > currentStreak` (and `bestStreak > 0`), and stays hidden whenever `currentStreak === bestStreak`.
- [ ] Pure domain tests and root-seam Jest tests verify fresh install, open-today continuity, live increment on completion, strict break reset, and conditional `بهترین` visibility.
- [ ] `bunx tsc --noEmit` and `bun run test` pass cleanly.
