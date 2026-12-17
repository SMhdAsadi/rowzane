# 06: `1.2.0` Release Version Bump, Permission Audit, and End-to-End Verification

**What to build:** Finalize Rowzaneh `1.2.0` for release: bump app version metadata (`versionName "1.2.0"` and monotonic `versionCode` increment per ADR-0007), audit the merged release Android manifest to verify zero new permissions (strictly zero `INTERNET`, `ACCESS_NETWORK_STATE`, or `SCHEDULE_EXACT_ALARM`), ensure `1.1.0` → `1.2.0` upgrades preserve all Completed Days, active Sittings, and settings seamlessly, and complete full automated and Android emulator verification across Glow (`فروغ`), mid-Sitting `+۵` / `-۵`, and the `2×1`–`4×1` Home Screen Widget.

**Blocked by:** 02 (`روزنگار` Glow Migration and Raw Streak Retirement), 05 (Autonomous Native Widget Refresh)

**Status:** done

- [x] App version metadata is updated to `1.2.0` (`package.json` and Android `versionName` `"1.2.0"` with monotonic `versionCode` increment per ADR-0007) and Settings displays `نسخهٔ ۱.۲.۰`.
- [x] Merged release APK/AAB manifest audit confirms zero new permissions were added compared to `1.1.0` (strictly no `INTERNET`, no `ACCESS_NETWORK_STATE`, no `SCHEDULE_EXACT_ALARM`).
- [x] Upgrade compatibility checks confirm existing `1.1.0` persisted state (`completedDays`, `activeDay`, `keepScreenAwake`, `welcomeShown`) loads cleanly with accurate `فروغ` calculation and zero data loss.
- [x] Full validation passes cleanly: `bun run check` (`tsc --noEmit`, `eslint`, `jest`), Kotlin unit tests, `./gradlew assembleDebug`, and `./gradlew bundleRelease`.
- [x] Real Android emulator QA verifies Glow (`فروغ`) on Home & `روزنگار`, guilt-free `idle` hints, mid-Sitting `+۵`/`-۵` adjustments (including boundary clamps and foreground notification sync), and placing/resizing/interacting with the Home Screen Widget across `idle`, `running`, `paused`, `completed`, and `04:00` rollover states.

## Verification

- Version metadata bumped to `1.2.0` (`versionCode` `3`, `versionName` `"1.2.0"`) in `package.json`, `android/app/build.gradle`, and test helpers/assertions (`نسخهٔ ۱.۲.۰`).
- Added `1.1.0 -> 1.2.0 Upgrade Compatibility` test in `__tests__/domain/persistence.test.ts` verifying `completedDays`, `activeDay`, `keepScreenAwake`, `welcomeShown`, and `computeGlow` accuracy.
- `bun run check` passed 28 test suites (185 tests) with zero errors; Kotlin `testDebugUnitTest` passed.
- `./gradlew assembleDebug`, `./gradlew bundleRelease`, and `./gradlew assembleRelease -PsplitApks=true` (producing `app-arm64-v8a-release.apk` and `app-armeabi-v7a-release.apk`) all succeeded.
- Merged release manifest and `aapt2 dump permissions` on `app-arm64-v8a-release.apk` confirmed `versionCode="3"`, `versionName="1.2.0"`, and only the 5 expected permissions: `POST_NOTIFICATIONS`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_SPECIAL_USE`, `VIBRATE`, and `RECEIVE_BOOT_COMPLETED`.
- Emulator QA (`emulator-5554`, `Slim_Pixel`, API 34, `ir.rowzane.app.debug` `1.2.0-debug` / `versionCode=3`) passed all flows with zero `FATAL`/`AndroidRuntime`/`ReactNativeJS` logcat errors: `نسخهٔ ۱.۲.۰-debug` in `تنظیمات`, Glow (`فروغ`) & guilt-free `idle` hints on Home and `روزنگار`, mid-Sitting `+۵`/`-۵` adjustments with 1-minute floor clamp and `TimerForegroundService` notification sync, and `2×1`/`3×1`/`4×1` Home Screen Widget across `idle`, `running`, `paused`, `completed`, and `04:00` Logical Day rollover.
