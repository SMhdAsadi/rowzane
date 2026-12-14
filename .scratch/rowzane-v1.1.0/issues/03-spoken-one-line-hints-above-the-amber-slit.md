# 03: Spoken One-Line Hints Above the Amber Slit

**What to build:** Place a calm, single-line deterministic Persian hint directly above the glowing amber slit on Home so Rowzaneh speaks gently to the user according to their current state without noisy random quotes. Dim the hint smoothly to `30%` opacity during Focus Mode (`هنگام نشست`) alongside the header and bottom zone so the glowing amber slit and countdown own the user's attention.

**Blocked by:** 01: Native Stack Navigation Shell and Shared App State

**Status:** ready-for-agent

- [ ] A pure selector resolves the exact curated ADR-0006 Persian hint across all six deterministic states:
  - Fresh idle (`0` Completed Days): `یک ساعت برای خودت؛ آرام بنشین و آغاز کن.`
  - Active Streak idle (`currentStreak > 0`): `${n} روز پیوستگی داری؛ امروز هم نوبت توست.`
  - Returning idle after broken streak (`currentStreak === 0`, has prior Completed Days): `مهم نیست دیروز چه شد؛ امروز دوباره آغاز کن.`
  - Running (`Focus Mode`): `در آرامش روی کار خودت بمان.`
  - Paused (`درنگ`): `هر وقت آماده بودی، ادامه بده.`
  - Completed (`روز روشن`): `کارت برای امروز تمام شد؛ با خیال آسوده استراحت کن.`
- [ ] The hint renders cleanly as a single muted line centered above the amber slit in Persian digits and `Vazirmatn-FD-NL`.
- [ ] During `Focus Mode` (`هنگام نشست`), the hint animates smoothly to `30%` opacity and returns to `100%` opacity on pause, reset, or completion.
- [ ] Pure domain tests verify all six hint states (including Persian numeral formatting) and root-seam Jest tests verify rendered hints and Focus Mode dimming; `bun run check` passes cleanly.
