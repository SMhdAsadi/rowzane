# 06: `1.2.0` Release Version Bump, Permission Audit, and End-to-End Verification

**What to build:** Finalize Rowzaneh `1.2.0` for release: bump app version metadata (`versionName "1.2.0"` and monotonic `versionCode` increment per ADR-0007), audit the merged release Android manifest to verify zero new permissions (strictly zero `INTERNET`, `ACCESS_NETWORK_STATE`, or `SCHEDULE_EXACT_ALARM`), ensure `1.1.0` → `1.2.0` upgrades preserve all Completed Days, active Sittings, and settings seamlessly, and complete full automated and Android emulator verification across Glow (`فروغ`), mid-Sitting `+۵` / `-۵`, and the `2×1`–`4×1` Home Screen Widget.

**Blocked by:** 02 (`روزنگار` Glow Migration and Raw Streak Retirement), 05 (Autonomous Native Widget Refresh)

**Status:** ready-for-agent

- [ ] App version metadata is updated to `1.2.0` (`package.json` and Android `versionName` `"1.2.0"` with monotonic `versionCode` increment per ADR-0007) and Settings displays `نسخهٔ ۱.۲.۰`.
- [ ] Merged release APK/AAB manifest audit confirms zero new permissions were added compared to `1.1.0` (strictly no `INTERNET`, no `ACCESS_NETWORK_STATE`, no `SCHEDULE_EXACT_ALARM`).
- [ ] Upgrade compatibility checks confirm existing `1.1.0` persisted state (`completedDays`, `activeDay`, `keepScreenAwake`, `welcomeShown`) loads cleanly with accurate `فروغ` calculation and zero data loss.
- [ ] Full validation passes cleanly: `bun run check` (`tsc --noEmit`, `eslint`, `jest`), Kotlin unit tests, `./gradlew assembleDebug`, and `./gradlew bundleRelease`.
- [ ] Real Android emulator QA verifies Glow (`فروغ`) on Home & `روزنگار`, guilt-free `idle` hints, mid-Sitting `+۵`/`-۵` adjustments (including boundary clamps and foreground notification sync), and placing/resizing/interacting with the Home Screen Widget across `idle`, `running`, `paused`, `completed`, and `04:00` rollover states.
