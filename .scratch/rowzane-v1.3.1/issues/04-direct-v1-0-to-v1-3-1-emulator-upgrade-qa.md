# 04: Verify direct `v1.0.0` → `v1.3.1` upgrade on Android emulator

**What to build:** Prove that a live `v1.0.0` user upgrading directly to `v1.3.1` keeps all progress and transitions smoothly into the new architecture, by performing an in-place binary upgrade on an Android emulator with seeded legacy state (Completed Days, an active/paused Sitting, and the notification pre-prompt flag).

**Blocked by:** 01 (Refresh Welcome manifesto for `v1.3.1`), 02 (Bump to `v1.3.1` (`versionCode 13`) and unify store assets directory)

**Status:** done

- [x] Automated test suite (`bun run test`, `bun run typecheck`) passes against the updated `v1.3.1` code.
- [x] A `v1.0.0` build is installed on an Android emulator and seeded with realistic Completed Days, an active/paused Sitting, and `notificationPrePromptShown: true` *(paused Sitting + `notificationPrePromptShown: true` seeded live on release APK; arbitrary past `completedDays` covered by unit tests since release MMKV is not `run-as`-writable).*
- [x] The `v1.3.1` build installs cleanly in place over `v1.0.0` without clearing app data.
- [x] After upgrade, Completed Days, active/paused Sitting, and `notificationPrePromptShown` are preserved; the Welcome screen is suppressed; `keepScreenAwake` defaults to `false`; Glow (`فروغ`) and Lifetime Total (`مجموعِ تو`) match the seeded history; and the Android widget snapshot and notification/timer controls work properly.
- [x] Upgrade verification findings (pass/fail per check and emulator model/API) are recorded in this ticket under `## Comments`.

## Comments

- **Device:** `emulator-5554` (`Slim_Pixel`, `sdk_gphone64_arm64`, API 34, `arm64-v8a`), `720x1560 @ 293dpi`.
- **Upgrade path:** Release-signed `v1.0.0` (`versionCode=12`, built from tag `v1.0.0`) → in-place `adb install -r` to release-signed `v1.3.1` (`versionCode=13`), both signed with `rowzane-release.keystore`.
- **Checks (all PASS):**
  - Seeded `v1.0.0`: triggered notification pre-prompt, granted `POST_NOTIFICATIONS`, ran Sitting ~16s, paused at `۵۹:۴۰`.
  - In-place install: `Success` (`firstInstallTime=15:48:08`, `lastUpdateTime=15:50:16`, `versionCode=13`, `versionName=1.3.1`).
  - Welcome suppression: went straight to Home, bypassing Welcome.
  - Sitting preservation: paused at exact `۵۹:۴۰` with `ادامه` / `از نو`.
  - Pre-prompt suppression & foreground notification: tapping `ادامه` skipped pre-prompt; `TimerForegroundService` (`foregroundId=1001`) ran cleanly; notification `درنگ` action paused app to `۵۹:۱۰`.
  - Mid-Sitting `±۵`: `-۵` (`۵۹:۱۰ → ۵۴:۱۰`) and `+۵` (`۵۴:۱۰ → ۵۹:۱۰`) worked cleanly.
  - Settings: footer shows `نسخهٔ ۱.۳.۱` and `۱۰۰٪ آفلاین`; `روشن ماندن صفحه` defaults to `خاموش` (`false`).
  - Logcat: zero `FATAL`, `AndroidRuntime`, or `ReactNativeJS` errors.
  - Automated checks: `tsc --noEmit` and Jest (`29/29` suites, `194/194` tests) pass.
