# Release Checklist (Cafe Bazaar / Myket)

## 1. One-Time Keystore Setup

Generate a release keystore (keep it backed up outside git):

```bash
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore android/app/rowzane-release.keystore \
  -alias rowzane \
  -keyalg RSA -keysize 2048 -validity 10000
```

Create `android/keystore.properties` from `android/keystore.properties.example` (already gitignored).

## 2. Build Per-ABI Release APKs

```bash
cd android && ./gradlew assembleRelease
```

Outputs:
- `android/app/build/outputs/apk/release/app-arm64-v8a-release.apk` (primary, `versionCode * 10 + 2`)
- `android/app/build/outputs/apk/release/app-armeabi-v7a-release.apk` (legacy 32-bit, `versionCode * 10 + 1`)

## 3. Pre-Upload Verification

1. **Zero network permissions** — confirm `INTERNET` and `ACCESS_NETWORK_STATE` do not appear in the release APK:
   ```bash
   $ANDROID_HOME/build-tools/*/aapt2 dump permissions \
     android/app/build/outputs/apk/release/app-arm64-v8a-release.apk
   ```
2. **APK size** — verify `app-arm64-v8a-release.apk` stays lean (Hermes + R8 + `shrinkResources` + per-ABI split).
3. **Final store artwork** — replace the placeholder geometric adaptive icon (`ic_launcher_foreground.xml`) and generate Cafe Bazaar / Myket store listing screenshots (`512x512` icon, feature graphic, dark-room phone captures).
4. **Device smoke test** — install the release APK on a physical Android phone (ideally Xiaomi/MIUI or Samsung), verify Frame-1 RTL on fresh install, notification pre-prompt on first `آغاز`, ongoing countdown notification while backgrounded, and completion alert at `00:00`.
