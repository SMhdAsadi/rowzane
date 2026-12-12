# 01: Side-by-Side Debug and Release App IDs

**What to build:** Separate the Android debug and release application IDs so the developer can keep the live release version (`ir.rowzane.app`) installed for daily dogfooding without losing their active Sitting or Streak while developing and testing on the debug build (`ir.rowzane.app.debug`).

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Add `applicationIdSuffix ".debug"` and `versionNameSuffix "-debug"` to `buildTypes.debug` in `android/app/build.gradle` while keeping `defaultConfig.applicationId "ir.rowzane.app"` unchanged for release.
- [x] Add `android/app/src/debug/res/values/strings.xml` with a distinct launcher label (e.g., `روزنه (آزمایشی)` or `روزنه Dev`) so debug and release icons are immediately distinguishable on the device home screen.
- [x] Audit `AndroidManifest.xml`, `TimerForegroundService.kt`, `TimerNotifications.kt`, `RowzaneTimerModule.kt`, and `TimerCompletionReceiver.kt` to ensure all intents, pending intents, and broadcast actions resolve dynamically via `context.packageName` / `BuildConfig.APPLICATION_ID` with zero hardcoded `ir.rowzane.app` collisions.
- [x] Verify React Native CLI (`bun run android` / `react-native run-android`) launches the `.debug` app cleanly (configure `--appIdSuffix debug` or `react-native.config.js` if needed).
- [x] Verify both `ir.rowzane.app` (release) and `ir.rowzane.app.debug` (debug) install and run side-by-side on the same Android device with isolated MMKV storage and independent foreground timer notifications. (Verified by `android-qa` on USB Xiaomi `M2007J20CG`.)
- [x] Note before installing release on the developer's phone: if the currently installed dogfooding build is debug-signed under `ir.rowzane.app`, uninstalling it will clear its local MMKV data unless exported/accepted first — confirm before replacing it. (Confirmed on Xiaomi `M2007J20CG`: existing `ir.rowzane.app` is `versionCode=12` debug-signed `51ed3f60`, so it was left untouched.)
