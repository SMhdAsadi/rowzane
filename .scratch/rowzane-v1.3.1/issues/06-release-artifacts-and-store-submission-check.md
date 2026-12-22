# 06: Build and verify final release artifacts for Cafe Bazaar and Myket

**What to build:** Produce and verify the final upload-ready `v1.3.1` (`versionCode 13`) artifacts for both Cafe Bazaar and Myket so the maintainer can upload them immediately without hitting signing, permission, or version-code issues.

**Blocked by:** 03 (Align store listing copy and README with `v1.3.1`), 04 (Verify direct `v1.0.0` → `v1.3.1` upgrade on Android emulator), 05 (Capture five fresh `v1.3.1` store screenshots)

**Status:** done

- [x] Release AAB builds cleanly with `versionName "1.3.1"` and `versionCode 13`.
- [x] Cafe Bazaar offline `.bin` signature is generated locally from the exact release AAB using `bundle-signer` (without exposing keystore secrets).
- [x] Extracted/built release APK confirms zero network permissions (`INTERNET` and `ACCESS_NETWORK_STATE` absent) and reports `versionCode 13` / `versionName 1.3.1`.
- [x] Artifact paths, sizes, and SHA/verification notes for both Cafe Bazaar (`.aab` + `.bin`) and Myket are recorded in this ticket under `## Comments`, ready for manual dashboard upload.

## Comments

- **Release AAB (`armeabi-v7a` + `arm64-v8a`):**
  - Path: `android/app/build/outputs/bundle/release/app-release.aab`
  - Size: `24.9M`
  - SHA-256: `c2aa232ef87e42f6a8057708b6aebe7615151591cac8372d201bd7e966aabfd9`
- **Cafe Bazaar Offline Signature (`.bin` via `bundlesigner-0.1.14.jar`):**
  - Path: `android/app/build/outputs/bundle/release/app-release.bin`
  - Size: `1.2M`
  - SHA-256: `8c37f604fff4b2eeea854a1313682bde16c66de610bcef37e6b6eff9303f968c`
- **Manifest Verification (`bundletool dump manifest`):**
  - `package="ir.rowzane.app"`
  - `android:versionCode="13"` (exceeds Cafe Bazaar `1` and Myket `12`)
  - `android:versionName="1.3.1"`
  - Permissions: `POST_NOTIFICATIONS`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_SPECIAL_USE`, `VIBRATE`, `RECEIVE_BOOT_COMPLETED`
  - **Zero network permissions** (`INTERNET` and `ACCESS_NETWORK_STATE` absent).
- **Store upload notes:**
  - **Cafe Bazaar:** upload `app-release.aab` + `app-release.bin`, copy from `docs/store/listing-fa.md`, and 5 screenshots from `docs/store/assets/screenshot-01..05.png`.
  - **Myket:** upload `app-release.aab` (or build a standalone APK via `bun run android:apk` if needed — same `versionCode 13` and release keystore), same listing copy and 5 screenshots.
