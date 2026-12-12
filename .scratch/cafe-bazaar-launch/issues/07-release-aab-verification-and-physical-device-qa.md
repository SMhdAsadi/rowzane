# 07: Release AAB Verification and Physical Device QA

**What to build:** Run every hard pre-upload technical and on-device quality gate against the exact signed `app-release.aab` and `.bin` artifacts before touching Pishkhan.

**Blocked by:** 01, 02, 03

**Status:** open

- [ ] Confirm an off-machine backup exists for the release keystore (`rowzane-release.keystore`) and `android/keystore.properties` credentials.
- [ ] Build the signed `android/app/build/outputs/bundle/release/app-release.aab` (`versionCode 1`, `versionName "1.0.0"`) and generate its matching `.bin` file using `cafebazaar/bundle-signer`.
- [x] Extract device APKs from `app-release.aab` using `bundletool build-apks` and run `aapt2 dump permissions` to verify **zero** `INTERNET` and `ACCESS_NETWORK_STATE` permissions appear in the release artifact. (Verified on `base-master.apk`, `base-master_2.apk`, `base-arm64_v8a.apk`, `base-armeabi_v7a.apk`: only `POST_NOTIFICATIONS`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_SPECIAL_USE`, `VIBRATE`, and `ir.rowzane.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`.)
- [x] Check final per-ABI download size from `bundletool get-size total` to confirm the release stays lean. (`MIN=6651448` bytes / ~6.34 MiB, `MAX=7338387` bytes / ~7.00 MiB.)
- [ ] Install the `bundletool`-extracted release APK onto a **physical Android device** (ideally Xiaomi/MIUI/HyperOS or Samsung) alongside `ir.rowzane.app.debug` and verify:
  - Side-by-side coexistence with `ir.rowzane.app.debug` (separate icons, isolated MMKV data)
  - Frame-1 RTL layout on a fresh install
  - R8/ProGuard survival (`RowzaneTimerModule`, MMKV persistence across cold restarts, SVG rendering, subtle haptics)
  - Notification pre-prompt on first `آغاز` tap
  - Ongoing foreground countdown notification survives backgrounding / screen lock
  - Completion alert (sound + vibration + `یک ساعتت پر شد`) fires reliably at `00:00` and locks the **Completed Day** (`روز روشن`)
