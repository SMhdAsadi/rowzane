# 03: Corrections and reset

**What to build:** Correct a running or paused Sitting in five-minute steps and reset it deliberately. Each accepted action updates time and light together.

**Blocked by:** 02: Start, pause and resume

**Status:** done

- [x] Roll directly toward each accepted ±۵ value in the direction of change. Ease the slit from its current appearance over about 800 ms. Rapid taps retarget immediately without queuing or locking controls.
- [x] Preserve existing correction rules, the ۰۱:۰۰ floor, the ۶۰:۰۰ ceiling and the original Logical Day anchor. Synchronize the native deadline when running and keep paused Sittings paused.
- [x] Give one tiny native tick per accepted correction when allowed. Disabled actions produce no movement, feedback or timer change.
- [x] Canceling reset preserves progress. Confirmation immediately returns to ۶۰:۰۰ while the light recedes over about one second, with no vibration. A new start interrupts the retreat.
- [ ] Cover rapid reversals, limits, deadline changes, accepted feedback and both reset outcomes in App tests. Verify rapid corrections and interrupted reset on the M2007J20CG.

## Comments

Implemented on `release/1.3.0`:
- `HomeLensView.kt`:
  - Added `fillFrom`, `moveAt`, `moveDuration` easing from `currentFill(now)` over `CORRECTION_DURATION_MS` (800 ms) for `±۵` corrections and `RESET_DURATION_MS` (1000 ms) for reset retreat to `idle`.
  - Coupled `levelDuration` to `RESET_DURATION_MS` on transition to `idle` so brightness fades across the full 1 s retreat.
  - Review fixes: split `level`/`startAt` updates onto `transition || !animate` so `±۵` corrections never restart breathing; retarget mid-retreat `idle -> running` starts smoothly over 800 ms instead of snapping; pass `remainingMs` into `currentFill(now, remainingMs)` to avoid duplicate `System.currentTimeMillis()` calls.
- `__tests__/App.adjustSitting.test.tsx`: added test for rapid `±۵` reversals verifying immediate retargeting, latest deadline, persisted elapsed seconds, and 4 `'adjust'` ticks.
- `__tests__/App.reset.test.tsx`: verified confirmed reset emits zero haptics and a new `آغاز` immediately restarts cleanly.
- Verification: `npx tsc --noEmit` passed; `npx jest --ci` passed 28/28 suites (187/187 tests); `./gradlew :app:assembleDebug` succeeded after review fixes.
- Remaining manual check: visual inspection of rapid `±۵` reversals and mid-retreat interrupted reset on the M2007J20CG.
