# 12: OS-Native Subtle Tap Haptics

**What to build:** Add a quiet, tactile feel to primary timer interactions using Android's native `HapticFeedbackConstants` (`CLOCK_TICK` / `CONTEXT_CLICK`) through `RowzaneTimerModule` — keeping haptics genuinely subtle and automatically honoring the user's system touch-feedback settings without pulling in a third-party haptics library.

**Blocked by:** 11: Kotlin TimerForegroundService, Background Completion Alert, and Release Manifest Check

**Status:** ready-for-agent

- [ ] `RowzaneTimerModule` exposes `triggerSubtleHaptic(kind)` executing on the current Android `Activity` root view via `View.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)` (or `CONTEXT_CLICK`) **without** `FLAG_IGNORE_GLOBAL_SETTING`, so system touch-feedback preferences and silent/haptics-off settings are always respected.
- [ ] Tapping `آغاز`, `درنگ`, and `ادامه` triggers subtle haptic feedback through the `PlatformEnv` native timer seam (never harsh manual vibration pulses).
- [ ] Calls degrade safely to a no-op if no active Android `Activity` is attached.
- [ ] Root-seam Jest tests verify haptic triggers on `آغاز`, `درنگ`, and `ادامه` taps; `./gradlew assembleDebug`, `bunx tsc --noEmit`, and `bun run test` all pass cleanly.
