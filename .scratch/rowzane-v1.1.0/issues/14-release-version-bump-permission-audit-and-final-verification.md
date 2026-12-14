# 14: 1.1.0 Release Version Bump, Permission Audit, and Final Verification

**What to build:** Finalize the `1.1.0` release build and verify every user story and architectural guardrail end-to-end before store submission. Bump app version metadata (`versionName "1.1.0"` and monotonic `versionCode` increment per ADR-0007), confirm the release bundle preserves Rowzaneh's strict zero-network permission posture, and verify all four surfaces and native behaviors on a real Android build.

**Blocked by:** 03: Spoken One-Line Hints Above the Amber Slit, 04: Same-Day Undo on Completed Home Screen, 08: Rowzanegar Read-Only Tap-to-Peek Date Inspector, 10: Keep Screen Awake During Focus Mode, 11: Offline JSON Backup Export and Confirmed Union-Merge Restore, 13: Direct Notification Pause Action and Boot Timer Restoration

**Status:** ready-for-agent

- [ ] App version metadata is updated to `1.1.0` across package metadata, Android `versionName "1.1.0"`, incremented monotonic `versionCode` (per ADR-0007), and the `تنظیمات` version display (`نسخهٔ ۱.۱.۰`).
- [ ] Full automated verification suite (`bun run check`: TypeScript typecheck, ESLint, and all Jest unit + root-seam integration tests) passes with zero errors or warnings.
- [ ] Release Android App Bundle (`bundleRelease`) and debug APK (`assembleDebug`) build cleanly with ProGuard/R8 shrinking enabled.
- [ ] Release permission inspection (`aapt2 dump permissions` on release artifact) confirms zero `INTERNET`, zero `ACCESS_NETWORK_STATE`, zero storage permissions, and zero `SCHEDULE_EXACT_ALARM`—only `POST_NOTIFICATIONS`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_SPECIAL_USE`, `VIBRATE`, and `RECEIVE_BOOT_COMPLETED`.
- [ ] End-to-end QA pass confirms all 32 spec user stories across Welcome, `1.0.0`→`1.1.0` upgrade, Home (7-day → 1-month graduation, spoken hints, Focus Mode nav lock, same-day `شمارش از نو`), `روزنگار` (separated months, `مجموعِ تو`, tap-to-peek), `تنظیمات` (`روشن`/`خاموش` recovery, `روشن ماندن صفحه`, SAF backup/restore), monochrome notification icon, notification `درنگ`, and foreground completion chime.
