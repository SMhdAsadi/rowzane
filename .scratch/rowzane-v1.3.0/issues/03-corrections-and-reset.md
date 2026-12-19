# 03: Corrections and reset

**What to build:** Correct a running or paused Sitting in five-minute steps and reset it deliberately. Each accepted action updates time and light together.

**Blocked by:** 02: Start, pause and resume

**Status:** ready-for-agent

- [ ] Roll directly toward each accepted ±۵ value in the direction of change. Ease the slit from its current appearance over about 800 ms. Rapid taps retarget immediately without queuing or locking controls.
- [ ] Preserve existing correction rules, the ۰۱:۰۰ floor, the ۶۰:۰۰ ceiling and the original Logical Day anchor. Synchronize the native deadline when running and keep paused Sittings paused.
- [ ] Give one tiny native tick per accepted correction when allowed. Disabled actions produce no movement, feedback or timer change.
- [ ] Canceling reset preserves progress. Confirmation immediately returns to ۶۰:۰۰ while the light recedes over about one second, with no vibration. A new start interrupts the retreat.
- [ ] Cover rapid reversals, limits, deadline changes, accepted feedback and both reset outcomes in App tests. Verify rapid corrections and interrupted reset on the M2007J20CG.
