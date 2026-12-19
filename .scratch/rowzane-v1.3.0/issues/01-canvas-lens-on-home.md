# 01: Canvas Lens on Home

**What to build:** Show the Daily Hour on Home as a Persian countdown above an orange Amber Slit. The lit portion reflects accumulated progress across Sittings.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Use one hardware-accelerated native Android Canvas view for digits, reflections and light. Keep React Native in charge of Home layout, controls and accessible text. Preserve Android 7.0 support and both ARM ABIs without adding rendering dependencies.
- [x] Show white Vazirmatn Bold Persian digits, a fixed colon, restrained reflection and a finely beveled slit on the existing cool surface. Preserve the hint, controls, proof card and widget behavior.
- [x] Fill exactly one quarter, half and three quarters from the right at 15, 30 and 45 elapsed minutes. Concentrate the highlight at the advancing edge, shift copper through orange to amber and broaden the reflection over the final 6%.
- [x] Use the existing timer and native deadline for presentation. Preserve history, Glow, storage, screen-awake preferences and the production launcher. Exclude study fixtures and seeded data.
- [x] Exercise idle, paused and running states in App tests, including accumulated progress after multiple Sittings. Compare matching captures on the M2007J20CG with v1.2 and orange Lens at idle, 15, 30 and 45 minutes, including running and paused at 45.

## Comments

Verified on branch `release/1.3.0`:
- `npx tsc --noEmit`: passed with no errors.
- `npx jest --ci`: 28/28 suites, 185/185 tests passed (including multi-Sitting progress assertions in `__tests__/App.sitting.test.tsx`).
- `cd android && ./gradlew :app:assembleDebug`: succeeded cleanly.
- Physical device verification on M2007J20CG (`3c169de6`, Android 12, `ir.rowzane.app.debug`):
  - Idle (`۶۰:۰۰`): matches orange Lens study `rz-idle-s.png`; slit unlit below countdown, proof card and controls unchanged.
  - Running at ~15m (`۴۴:۳۲`), ~30m (`۲۹:۳۱`), ~45m (`۱۴:۳۰`) and paused at ~45m (`۱۴:۲۹`): right-to-left fill tracks progress accurately, leading edge highlight and warm lower-digit reflection match `android-study/frames/`, and controls dim/restore normally.
  - Final 6% (`۰۱:۰۰`): reflection broadens across the slit with copper-to-amber warmth and legible left endpoint.
  - Compared against v1.2 baseline frames (`rz-base15-s.png`, `rz-base30-s.png`, `rz-base45-s.png`, `rz-baseRun-s.png`): slit moves cleanly below the countdown with no layout shift.
