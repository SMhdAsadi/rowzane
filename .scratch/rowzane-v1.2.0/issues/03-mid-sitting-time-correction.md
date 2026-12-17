# 03: Mid-Sitting Time Correction (`+۵` / `-۵`) End-to-End

**What to build:** Let users adjust remaining time in 5-minute steps during an active (`running`) or paused (`paused`) Sitting (`نشست`) so brief mid-Sitting interruptions or late starts stay honest without abandoning the fixed 60-minute Daily Hour (`یک ساعت خودت`). Add a pure honor-system adjustment reducer clamped to `[01:00, 60:00]` (requiring zero persistence schema changes), wire it through shared app state to reschedule the Android foreground timer and completion alarm in sync with subtle haptic feedback, and display quiet `-۵` and `+۵` controls flanking the countdown (heavily dimmed in `running`, subtle normal contrast in `paused`, disabled at bounds, hidden in `idle` and `completed`).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Pure timer domain adjustment supports `+300` and `-300` second steps only during an active or paused Sitting (strictly no-op in `idle` and `completed`), reconciling an already-elapsed Sitting before adjusting.
- [ ] `+۵` adds 5 minutes back to remaining time capped at `۶۰:۰۰`: while `running` it keeps the Sitting actively running from `۶۰:۰۰` (re-anchoring elapsed time); while `paused`, reaching `۶۰:۰۰` (`0` elapsed) clears `activeDay` and returns cleanly to `idle` (`آغاز`).
- [ ] `-۵` subtracts 5 minutes from remaining time floored safely at `۰۱:۰۰` (never auto-completing on tap); adjusting a Sitting that crossed `04:00` keeps it anchored to the Logical Day it began in.
- [ ] Focus Core renders `-۵` and `+۵` controls flanking the countdown in `running` (dimmed low-contrast consistent with Focus Mode) and `paused` (subtle normal contrast), completely hidden in `idle` and `completed`, with `-۵` disabled when `remaining <= 01:00` and `+۵` disabled when `remaining >= 60:00`.
- [ ] Active taps trigger subtle haptic feedback (`CLOCK_TICK`) and immediately reschedule the native Android foreground timer & backup completion alarm when `running` (or stop cleanly if paused transitions to `idle`), preserving `schemaVersion: 1` with zero schema changes.
- [ ] Exhaustive pure domain unit tests and root-seam `<App env={env} />` integration tests verify all bounds, phase transitions, `04:00` anchoring, disabled states, haptics, and native timer rescheduling, with `bun run check` passing cleanly.
