# 07: `v1.4.0` QA, version bump, and dual-store release verification

**What to build:** Bump Rowzaneh to `1.4.0` (`versionCode 14`), verify all five `v1.4.0` capabilities and an in-place `v1.3.1` → `v1.4.0` upgrade on Android, refresh store copy/screenshots if warranted, and produce upload-ready Cafe Bazaar (`.aab` + `.bin`) and Myket artifacts with zero network permissions.

**Blocked by:** 02, 03, 04, 06

**Status:** done

- [x] Bump `package.json` and `android/app/build.gradle` to `versionName "1.4.0"` with dual-store monotonic `versionCode`s (`140` base for Cafe Bazaar AAB, `141` for Myket `armeabi-v7a` split APK, `142` for Myket `arm64-v8a` split APK).
- [x] Full automated checks pass: `bun run typecheck`, `bun run lint`, `bun run test`, and `./gradlew testDebugUnitTest`.
- [x] Physical device QA passes on `M2007J20CG` (`3c169de6`) and is recorded under `## Comments`:
  - Direct in-place `v1.3.1` (`versionCode 13`) → `v1.4.0` (`versionCode 142`) upgrade preserves Completed Days, `firstInstallTime`, and Welcome suppression.
  - Shamseh Glow (`مسیر ج · شمسهٔ گُلبرگی`) renders crisply on Home, `RooznegarScreen`, `?` Glow dialog, Guide/FAQ, and Share Card.
  - `RooznegarScreen` `?` dialogs and Settings → `راهنما و پرسش‌ها` (including interactive 5-tier ladder & collapsible FAQs) work cleanly.
  - Ongoing notification progress bar verifies `color=0xfff2a93b`, `progress=0/60` at start, `progress=5/60` immediately after `-۵`, and dismisses cleanly on pause.
  - Dual widget deep link `rowzane://rooznegar` navigates cleanly to `Rooznegar` and returns to `Home` on Back; widget sizing/grid logic covered by Kotlin unit tests (`WidgetDayTest`, `WidgetSnapshotTest`, `WidgetStateTest`).
  - Share Card (`قابِ روزنه`) previews crisp WYSIWYG `۴:۵` (`1080×1350`) and `۹:۱۶` (`1080×1920`) PNGs and opens Android’s Share sheet cleanly via `FileProvider`.
- [x] Signed release AAB (`app-release.aab`), Cafe Bazaar offline `.bin`, and Myket distinct-`versionCode` split APKs build cleanly; `bundletool dump manifest` and `aapt2 dump badging` confirm `versionCode` `140`/`141`/`142`, `versionName="1.4.0"`, and **zero network permissions** (`INTERNET` and `ACCESS_NETWORK_STATE` absent).
- [x] `docs/store/listing-fa.md`, `README.md`, `docs/RELEASE.md`, `docs/adr/0007-aab-bundle-signer-distribution.md`, and `docs/ROADMAP.md` reflect `v1.4.0` accurately.

## Comments

- **Physical Device QA:** `3c169de6` (`M2007J20CG` / POCO X3 NFC, `arm64-v8a`).
  - In-place `adb install -r` over release `v1.3.1` (`versionCode 13`, `firstInstallTime=2026-12-23 01:15:57`) → `v1.4.0` (`versionCode 142`) succeeded without data loss.
  - Verified live screenshots on device: Home (`فروغ ۸٪` Shamseh spark, Welcome suppressed), `RooznegarScreen` (larger Shamseh, `?` triggers, header `اشتراک‌گذاری`), Glow `?` dialog (5-tier Shamseh ladder highlighting `سوسو`), `راهنما و پرسش‌ها` (live tier badge + 8 collapsible FAQs), Share Card WYSIWYG preview in `۴:۵` and `۹:۱۶`, native Android Share chooser via `FileProvider`, Settings (`نسخهٔ ۱.۴.۰` + `راهنما و پرسش‌ها`), `rowzane://rooznegar` deep link, and ongoing notification progress bar (`color=0xfff2a93b`, `0/60` → `5/60` on `-۵` → dismissed on pause).
  - Logcat: zero `FATAL`, `AndroidRuntime`, or `ReactNativeJS` errors.
- **Automated Verification:** `tsc --noEmit`, `eslint .`, Jest (`32/32` suites, `205/205` tests), and Gradle `:app:testDebugUnitTest` (`18/18` tests) all passed.
- **Release Artifacts (all verified zero network permissions — `INTERNET` & `ACCESS_NETWORK_STATE` absent):**
  - **Cafe Bazaar AAB (`versionCode 140`, `versionName 1.4.0`):**
    - Path: `android/app/build/outputs/bundle/release/app-release.aab` (`25M`)
    - SHA-256: `2dbd935f9d8420fe6b651c4431d99f6ddf839fd5a154dd6fab676b6f2b6fe218`
  - **Cafe Bazaar Offline Signature (`.bin` via `bundlesigner-0.1.14.jar`):**
    - Path: `android/app/build/outputs/bundle/release/app-release.bin` (`1.2M`)
    - SHA-256: `84bca17f77e8f731b954061ae4c04fa25a098d6e4e16138dcef234ae43f71ffa`
  - **Myket `armeabi-v7a` Split APK (`versionCode 141`, `versionName 1.4.0`):**
    - Path: `android/app/build/outputs/apk/release/app-armeabi-v7a-release.apk` (`16M`)
    - SHA-256: `e983ade9a2c87a8c239b60bd2288bd6a6da91faf1f5d8dc02ce71125fb0e753a`
  - **Myket `arm64-v8a` Split APK (`versionCode 142`, `versionName 1.4.0`):**
    - Path: `android/app/build/outputs/apk/release/app-arm64-v8a-release.apk` (`21M`)
    - SHA-256: `224724923fab3690e6259af90e5fd2f55fec4b8b7070fc3943f36827b1831b92`
