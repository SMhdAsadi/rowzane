# 09: Release verification and version bump

**What to build:** Prepare the integrated v1.3.0 Android release with verified Home behavior, native feedback, offline operation and recorded release measurements.

**Blocked by:** 05: Santur and native completion feedback, 06: Interruptions, restoration and Logical Day rollover, 07: Accessibility and reduced motion, 08: Performance and battery optimization

**Status:** partial-device-verified

- [x] Bump Android release metadata to 1.3.0 with an incremented version code. Build both ARM release APKs with shrinking enabled and verify installable production identity, Android 7.0 support and exclusion of study-only fixtures.
- [x] Run the project’s automated checks and regression suite. Verify timer credit, persistence, backup, Glow, widget synchronization, screen-awake behavior and Logical Day rollover.
- [ ] Use only the physical M2007J20CG running Android 12 for Android acceptance. Record build and settings, matched Home frames, live finish, interruptions, restoration, accessibility and notification results. Preserve existing user data and active Sittings.
- [x] Compare ARM64 and ARM32 sizes against 21.03 and 15.98 MiB respectively. Target about 35 MiB ARM64 and at most 20 MiB ARM32. Review above 35 MiB ARM64 or 23 MiB ARM32. Verify packaged Santur and absence of INTERNET in both release manifests.
- [x] Review final frame pacing and battery evidence against the spec. Record failures, unverified behavior and missing measurements explicitly before reporting release readiness.

## Comments

### 2026-12-19 — Release bump, APK verification, and readiness audit

#### Version bump & production APKs
- Bumped `package.json` (`1.2.0` → `1.3.0`), `android/app/build.gradle` (`versionCode 3` → `4`, `versionName "1.2.0"` → `"1.3.0"`), `__tests__/helpers/createTestEnv.ts` (`appVersion: '1.3.0'`), and `__tests__/App.settings.test.tsx` (`نسخهٔ ۱.۳.۰`).
- Built shrunk split release APKs via `./gradlew :app:testDebugUnitTest :app:assembleRelease -PsplitApks=true` (R8 + `shrinkResources` + Hermes release bundle):
  - `app-arm64-v8a-release.apk`: **22,178,601 bytes (21.15 MiB)** vs v1.2 baseline `21.03 MiB` (**+0.12 MiB**; target ~35 MiB, pass).
  - `app-armeabi-v7a-release.apk`: **16,885,323 bytes (16.10 MiB)** vs v1.2 baseline `15.98 MiB` (**+0.12 MiB**; target ≤20 MiB, pass).
- Verified via `aapt2` and `apksigner` on both APKs:
  - Identity: `ir.rowzane.app`, `versionCode='4'`, `versionName='1.3.0'`, label `روزنه`.
  - Signing cert: `CN=Rowzane, O=Rowzane, C=IR` (`SHA-256: a93f5a90...`).
  - SDK range: `minSdkVersion='24'` (Android 7.0), `targetSdkVersion='37'`.
  - Permissions: `POST_NOTIFICATIONS`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_SPECIAL_USE`, `VIBRATE`, `RECEIVE_BOOT_COMPLETED`. **`INTERNET`, `ACCESS_NETWORK_STATE`, and `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` are absent from both release manifests.**
  - Packaged Santur: `raw/santur` (`0x7f0f0001`) maps to `res/Jz.wav`, **122,924 bytes** uncompressed in both APKs (exact match to `android/app/src/main/res/raw/santur.wav`, well within 500 KiB budget).
  - Study-only fixtures: none found in `android/app/src/main/`, `src/`, `App.tsx`, or `index.js`.

#### Automated checks
- `npm run check` (`tsc --noEmit && eslint . && jest`): **29/29 suites, 194/194 tests passed** (covers timer credit, persistence, backup, Glow, widget sync, screen-awake, accessibility, completion/undo, Focus Mode, native timer, and 04:00 Logical Day rollover).
- `./gradlew :app:testDebugUnitTest`: **passed** (note: `testReleaseUnitTest` is not configured in AGP 9 here).

#### Physical device baseline (`M2007J20CG`, `3c169de6`, Android 12 / API 31)
- Device settings observed: `animator_duration_scale=1.0`, `transition_animation_scale=1.0`, `window_animation_scale=1.0`, `font_scale=0.86`, `mWakefulness=Awake`.
- Preserved installed `ir.rowzane.app` (`v1.2.0`, `versionCode=3`, no active `TimerForegroundService`) untouched to protect user data and keep the v1.2 baseline intact.
- Preserved running `ir.rowzane.app.lensqa` (`TimerForegroundService` active from ticket #8).
- Existing notification channel on `ir.rowzane.app`: `rowzane_timer_complete` has `mImportance=4`, `mSound=content://settings/system/notification_sound`, `mVibration=null`, `mVibrationEnabled=true`; `rowzane_timer_ongoing` is silent (`mImportance=2`, `mSound=null`, `mVibration=null`, `mVibrationEnabled=false`). Per spec, existing installs retain their previous completion channel sound on upgrade.
- Earlier device evidence carried from tickets #7 and #8:
  - Accessibility (`#7`, `ir.rowzane.app.debug`): single quiet countdown, hidden Canvas semantics, readable Amber Slit, `font_scale=1.3`, reduced motion with both `transition_animation_scale=0` and `animator_duration_scale=0`.
  - Release frame pacing (`#8`, `ir.rowzane.app.lensqa`, 120 Hz): running 9 s improved from `20–21 ms` p95 (`7.69–10.73%` jank) to **`15–19 ms` p95 (`5.94–6.48%` jank)**; rapid corrections improved from `18 ms` p95 (`2.76%` jank) to **`16 ms` p95 (`0.62%` jank)**; paused 2 s drew **`0` frames**; cold start `384 ms` → `305 ms`.

#### Explicit gaps / unverified before declaring full release sign-off
- **Live bloom frame pacing sample** (`00:04` → settled) not re-measured on the optimized build.
- **Paired 60-minute screen-on battery drain runs** (v1.3 vs v1.2 at fixed brightness) not executed.
- **Fresh-install Santur sound & double-pulse haptic confirmation** (actually heard/felt on a freshly created `rowzane_timer_complete` channel, foreground/background/locked) not recorded here.
- **Full spoken TalkBack gesture walkthrough** through a Sitting, correction, and live finish not recorded.
- Other Android versions (e.g., Android 7.0/7.1 notification-level fallback) and other devices remain untested per scope.

#### In-place production upgrade verification (`M2007J20CG`, `3c169de6`)
- Upgraded `ir.rowzane.app` in place (`adb install -r app-arm64-v8a-release.apk`): `versionCode=3` (`1.2.0`) → `versionCode=4` (`1.3.0`), `firstInstallTime=2026-12-12 18:21:13` preserved.
- Launched cleanly (`LaunchState: WARM`, `TotalTime: 249 ms`) with zero `AndroidRuntime`/`ReactNativeJS` errors in `logcat`.
- Verified settled Completed Day renders directly without celebration replay: `روزنهٔ امروزت روشن شد` in `#F2A93B`, warm fully lit Amber Slit, preserved history (`۲۸ آذر`, `فروغ ۳۴٪ · سنجش روند (۶ از ۷)`, Saturday lit), clean Persian shaping and insets.
- Confirmed existing notification channels (`rowzane_timer_complete` and `rowzane_timer_ongoing`) remained unchanged across the upgrade.
