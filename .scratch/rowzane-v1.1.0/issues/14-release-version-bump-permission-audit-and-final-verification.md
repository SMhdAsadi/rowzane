# 14: 1.1.0 Release Version Bump, Permission Audit, and Final Verification

**What to build:** Finalize the `1.1.0` release build and verify every user story and architectural guardrail end-to-end before store submission. Bump app version metadata (`versionName "1.1.0"` and monotonic `versionCode` increment per ADR-0007), confirm the release bundle preserves Rowzaneh's strict zero-network permission posture, and verify all four surfaces and native behaviors on a real Android build.

**Blocked by:** 03: Spoken One-Line Hints Above the Amber Slit, 04: Same-Day Undo on Completed Home Screen, 08: Rooznegar Read-Only Tap-to-Peek Date Inspector, 10: Keep Screen Awake During Focus Mode, 11: Offline JSON Backup Export and Confirmed Union-Merge Restore, 13: Direct Notification Pause Action and Boot Timer Restoration

**Status:** ready-for-agent

- [x] App version metadata is updated to `1.1.0` across package metadata, Android `versionName "1.1.0"`, incremented monotonic `versionCode` (per ADR-0007), and the `تنظیمات` version display (`نسخهٔ ۱.۱.۰`).
- [x] Full automated verification suite (`bun run check`: TypeScript typecheck, ESLint, and all Jest unit + root-seam integration tests) passes with zero errors or warnings.
- [x] Release Android App Bundle (`bundleRelease`) and debug APK (`assembleDebug`) build cleanly with ProGuard/R8 shrinking enabled.
- [x] Release permission inspection (`aapt2 dump permissions` on release artifact) confirms zero `INTERNET`, zero `ACCESS_NETWORK_STATE`, zero storage permissions, and zero `SCHEDULE_EXACT_ALARM`—only `POST_NOTIFICATIONS`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_SPECIAL_USE`, `VIBRATE`, and `RECEIVE_BOOT_COMPLETED`.
- [x] End-to-end QA pass confirms all 32 spec user stories across Welcome, `1.0.0`→`1.1.0` upgrade, Home (7-day → 1-month graduation, spoken hints, Focus Mode nav lock, same-day `شمارش از نو`), `روزنگار` (separated months, `مجموعِ تو`, tap-to-peek), `تنظیمات` (`روشن`/`خاموش` recovery, `روشن ماندن صفحه`, SAF backup/restore), monochrome notification icon, notification `درنگ`, and foreground completion chime.

## Verification

- The shipped `1.0.0` build uses Android version code `1`. The `1.1.0` build increments it to `2`.
- `bun run check` passed 149 tests in 24 suites with zero warnings. Gradle built the release AAB and both APKs with R8 and resource shrinking enabled for release. Gradle reported existing plugin and DSL deprecations.
- `bundletool validate` passed. `aapt2 dump permissions` returned exactly the five expected permissions on both the AAB-derived APK and the standalone release APK. The matching Cafe Bazaar BIN was generated from the same AAB.
- End-to-end Android QA passed on physical device `3c169de6` (`M2007J20CG`, Android 12 / API 31, `ir.rowzane.app.debug` `versionName=1.1.0-debug`, `versionCode=2`) with zero `FATAL`/`AndroidRuntime`/`ReactNativeJS` logcat errors:
  - Welcome & `1.0.0`→`1.1.0` upgrade normalization (`schemaVersion: 1` without `welcomeShown` skips Welcome and preserves `completedDays`).
  - Home quiet header, all 6 deterministic spoken hints, Focus Mode 30% dimming and nav lock, 7-day → 1-month mini-`روزنگار` graduation, and same-day `شمارش از نو` confirmation & undo.
  - `روزنگار` RTL navigation & back preservation, `پیوستگی`/`بهترین`/`مجموعِ تو`/`روند سالانه`, separated Shamsi months, read-only tap-to-peek date bar, and `04:00` Logical Day note.
  - `تنظیمات` notification status & `AppNotificationSettingsActivity` recovery, `روشن ماندن صفحه` (`FLAG_KEEP_SCREEN_ON` only while running), SAF offline JSON export and union-merge/invalid/no-op restore, and `روزنه در یک نگاه` + `نسخهٔ ۱.۱.۰`.
  - Native monochrome notification icon, direct `درنگ` notification pause & reconciliation, and foreground `۰۰:۰۰` completion alert (`id=1002`). `TimerBootReceiver` registration for `BOOT_COMPLETED` verified in `dumpsys package` (live device reboot not triggered).
