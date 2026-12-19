# 02: Start, pause and resume

**What to build:** Start a Sitting immediately, watch the countdown roll in Focus Mode, then pause and resume from the credited position with distinct native feedback.

**Blocked by:** 01: Canvas Lens on Home

**Status:** done

- [x] آغاز starts timing on tap. Ignite the right edge at 100 ms, spread light at 300 ms, begin dimming at 600 ms, settle into Focus Mode by 1.5 seconds and begin gentle breathing by 3 seconds.
- [x] Roll only changed Persian digits, rightmost first, for about 300 ms each with 30 ms stagger and slightly heavier minute changes. Keep the colon stationary and ticks silent.
- [x] درنگ holds progress and color, softens the light, stops breathing and restores supporting content. ادامه rekindles the light over about 600 ms. Interruptions take effect immediately.
- [x] Request a substantial soft thump for start, a short click for pause and a lighter thump for resume. Respect Android feedback preferences.
- [ ] Use App tests to check immediate timing, native deadlines, Focus Mode, repeated pause and resume, and accepted feedback. Inspect all ten digits and ۱۰:۰۰ → ۰۹:۵۹ on the M2007J20CG for clipping or jumps.

## Comments

Implemented on `release/1.3.0`:
- `RowzaneTimerModule.kt`: distinct haptics for `start` (`LONG_PRESS`), `pause` (`CONTEXT_CLICK` on API 23+, `CLOCK_TICK` fallback), `resume` (`VIRTUAL_KEY`), and `adjust` (`CLOCK_TICK`), honoring system touch-feedback preferences (no `FLAG_IGNORE_GLOBAL_SETTING`).
- `HomeLensView.kt`: phase-aware `present()`, start ignition (100 ms) and light spread (300 ms), pause softening (`0.74f`) and 600 ms resume rekindling, breathing by 3 s while running, rolling changed Persian digits rightmost-first (300 ms seconds / 345 ms minutes, 30 ms stagger, stationary colon), and immediate retargeting from `currentPower(now)` on interruption (fixed after Spec review).
- `RowzaneScreen.tsx` & `FocusCore.tsx`: passed `phase` to `RowzaneHomeLens`; Focus Mode dimming uses 600 ms delay + 900 ms fade on start (1.5 s settle), 600 ms on resume, 320 ms on pause/restore, canceling prior animation on interruption.
- `__tests__/App.focusMode.test.tsx`: added test verifying immediate timing, native deadlines, Focus Mode, repeated pause/resume, and distinct `start`/`pause`/`resume`/`pause` haptic calls.
- Verification: `npx tsc --noEmit` passed; `npx jest --ci` passed 28/28 suites (186/186 tests); `./gradlew :app:assembleDebug` succeeded; verified pause/resume visual states on M2007J20CG (`3c169de6`) with zero logcat errors.
- Remaining manual check: human feel check for start/pause/resume haptics, all ten Persian digits, and live `۱۰:۰۰ → ۰۹:۵۹` roll inspection on M2007J20CG. Reduced motion is tracked in Ticket #7.
