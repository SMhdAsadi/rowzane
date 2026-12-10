# 08: Calibration and Annualized Pace Metric Card

**What to build:** Add the left-hand Proof & Horizon metric card (`روند سالانه`) side-by-side with `پیوستگی` inside the dimmed Bottom Zone, derived purely from `completedDays`. During the 7-day Calibration Period (`سنجش روند`), guide the user calmly with `سنجش روند (X از ۷ روز)` instead of a noisy yearly estimate; from Day 8 onward, project yearly focus hours (`X ساعت در سال`) over a trailing rolling window of up to 30 closed Logical Days while excluding an incomplete today so the projection never dips every morning at `04:00`.

**Blocked by:** 03: Focus Mode Dimming and Glowing Amber Slit, 05: Binary Daily Hour Completion

**Status:** ready-for-agent

- [ ] Left metric card renders side-by-side (equal width) with `پیوستگی` in the Bottom Zone using `#181B22` surface, `1dp` `#252A34` border, and muted label `روند سالانه`, dimming to `30%` opacity in Focus Mode (`هنگام نشست`).
- [ ] Before the very first Completed Day (`completedDays` empty), card displays `سنجش روند (۰ از ۷ روز)`.
- [ ] Once at least one Completed Day exists, `X` counts inclusive elapsed Logical Days from the earliest Completed Day to today (advancing even on skipped days); while `X <= 7`, card displays `سنجش روند (X از ۷ روز)` in Persian digits.
- [ ] Once elapsed Logical Days since the first Completed Day is `> 7`, card displays `round((completedDaysInWindow / windowDays) * 365)` formatted as `X ساعت در سال`, where the trailing window ends at today if today is completed or yesterday if today is incomplete, and `windowDays = min(inclusiveDaysFromFirstToWindowEnd, 30)`.
- [ ] Completing today's Daily Hour updates the card immediately (transitioning from `۰ از ۷` to `۱ از ۷` on Day 1, or recalculating the rolling projection including today past Day 7), and crossing `04:00` into a new open Logical Day does not cause an artificial morning drop.
- [ ] Pure domain tests and root-seam Jest tests verify Day 0, Day 1–7 calibration (including skipped days), Day 8 transition, Day 8–29 growing window, 30-day cap, and morning-drop prevention.
- [ ] `bunx tsc --noEmit` and `bun run test` pass cleanly.
