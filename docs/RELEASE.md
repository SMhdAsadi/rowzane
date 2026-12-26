# Release Checklist (Cafe Bazaar)

Rowzaneh is distributed to Cafe Bazaar as a single Android App Bundle (`.aab`, `arm64-v8a` + `armeabi-v7a`) signed offline with Cafe Bazaar's `bundle-signer` (producing a `.bin` signature file) while keeping the private keystore completely off Cafe Bazaar's servers (see [ADR-0007](adr/0007-aab-bundle-signer-distribution.md)).

## 1. Side-by-Side Debug & Release Installs

Debug and release builds use distinct application IDs so you can keep the live release build installed for daily dogfooding without losing your active Sitting or Completed Days while developing:

| Variant | Application ID | Launcher Name | Build / Run Command |
| :--- | :--- | :--- | :--- |
| Debug | `ir.rowzane.app.debug` | `روزنه (دیباگ)` | `bun run android` |
| Release | `ir.rowzane.app` | `روزنه` | `bun run android:release` or `bun run android:aab` |

> [!WARNING]
> If an earlier debug-signed build is installed under `ir.rowzane.app`, uninstalling or replacing it with the release-signed `ir.rowzane.app` clears its local MMKV data. Confirm or finish your active state before replacing it.

## 2. One-Time Keystore Setup & Off-Machine Backup

Generate a release keystore (already gitignored — never commit keystores or `android/keystore.properties`):

```bash
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore android/app/rowzane-release.keystore \
  -alias rowzane \
  -keyalg RSA -keysize 2048 -validity 10000
```

Create `android/keystore.properties` from `android/keystore.properties.example` (already gitignored).

**Off-machine backup (required before first store upload):**
- Copy `android/app/rowzane-release.keystore` and its passwords/alias to an encrypted offline backup outside this machine (e.g., encrypted USB drive + password manager). Losing this keystore permanently blocks future updates to `ir.rowzane.app` on Cafe Bazaar.

## 3. Build Release Artifacts (Cafe Bazaar AAB + Myket Split APKs)

> [!NOTE]
> Starting at `v1.4.0`, `defaultConfig.versionCode` increments in steps of `10` (`140`, `150`, …). Cafe Bazaar’s AAB uses the base code (`140`), while Myket’s per-ABI split APKs (`-PsplitApks=true`) receive distinct codes (`armeabi-v7a = 141`, `arm64-v8a = 142`) because Myket requires unique `versionCode`s per ABI.

```bash
# Cafe Bazaar AAB (versionCode 140)
bun run android:aab

# Myket per-ABI split APKs (armeabi-v7a: 141, arm64-v8a: 142)
bun run android:myket-apks
```

Outputs:
- `android/app/build/outputs/bundle/release/app-release.aab` (`versionCode 140`, `armeabi-v7a` + `arm64-v8a`, Hermes + R8 `minifyEnabled` + `shrinkResources`)
- `android/app/build/outputs/apk/release/app-armeabi-v7a-release.apk` (`versionCode 141`)
- `android/app/build/outputs/apk/release/app-arm64-v8a-release.apk` (`versionCode 142`)

## 4. Generate Cafe Bazaar `.bin` Signature (Offline)

1. Download the latest `bundlesigner-*.jar` from [cafebazaar/bundle-signer releases](https://github.com/cafebazaar/bundle-signer/releases) and place it in `~/bin/` (or pass `BUNDLE_SIGNER_JAR=/path/to/bundlesigner-<version>.jar`).
2. Generate the `.bin` file locally using `android/keystore.properties` (never commits or prints secrets):

```bash
bun run android:bazaar-bin
```

This runs `cafebazaar/bundle-signer` (`genbin -v --v2-signing-enabled true --v3-signing-enabled false`) and writes the `.bin` file alongside `app-release.aab` in `android/app/build/outputs/bundle/release/`. Upload **both** `app-release.aab` and the generated `.bin` file to Cafe Bazaar.

## 5. Local `bundletool` QA & Pre-Upload Verification

Test the exact `.aab` locally with Google's `bundletool` before uploading:

1. **Extract & install device-specific APKs from the exact `.aab`:**
   ```bash
   bundletool build-apks \
     --bundle=android/app/build/outputs/bundle/release/app-release.aab \
     --output=/tmp/rowzane-release.apks \
     --connected-device \
     --ks=android/app/rowzane-release.keystore \
     --ks-key-alias=rowzane
   bundletool install-apks --apks=/tmp/rowzane-release.apks
   ```
   *(Or pass `--mode=universal` to inspect a single APK.)*

2. **Zero network permissions** — confirm `INTERNET` and `ACCESS_NETWORK_STATE` do not appear in the extracted release APK (`--mode=universal` or device APK):
   ```bash
   $ANDROID_HOME/build-tools/*/aapt2 dump permissions /path/to/extracted.apk
   ```
   *(You can also build a universal/standalone APK with `bun run android:apk`, which shares the same monotonic `versionCode`.)*

3. **Artifact size** — verify `app-release.aab` and device-specific extracted APKs stay lean (Hermes + R8 + `shrinkResources` + `armeabi-v7a` / `arm64-v8a`).

4. **Device smoke test** — verify on a physical Android phone (ideally Xiaomi/MIUI or Samsung):
   - Side-by-side install alongside `ir.rowzane.app.debug` with isolated MMKV storage.
   - Frame-1 RTL on fresh install.
   - Notification pre-prompt on first `آغاز`, ongoing countdown notification while backgrounded, and completion alert at `00:00`.
