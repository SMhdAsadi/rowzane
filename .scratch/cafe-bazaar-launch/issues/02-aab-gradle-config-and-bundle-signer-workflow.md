# 02: AAB Gradle Config and Bundle Signer Workflow

**What to build:** Migrate the Android release build pipeline from per-ABI split APKs to Android App Bundle (`.aab`) with a unified monotonic `versionCode` (ADR-0007), verify R8/ProGuard keep rules and clean unused boilerplate dependencies, and add a reproducible local workflow for Cafe Bazaar's offline `bundle-signer` (`.bin`) tool.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Remove `splits.abi` and the `applicationVariants.all` `versionCodeOverride` block from `android/app/build.gradle`; add `ndk { abiFilters "armeabi-v7a", "arm64-v8a" }` under `defaultConfig` so `bundleRelease` and `assembleRelease` both use the exact same monotonic `versionCode` (`1` for `1.0.0`) with zero conflict.
- [x] Check whether `@react-native/new-app-screen` in `package.json` is unused boilerplate and remove it if unused so release bundle size stays minimal.
- [x] Audit `android/app/proguard-rules.pro` and verify that R8 (`minifyEnabled true`, `shrinkResources true`) preserves `RowzaneTimerModule`, `RowzaneTimerPackage`, `TimerForegroundService`, `TimerCompletionReceiver`, `react-native-mmkv`, and `react-native-svg` without runtime crashes.
- [x] Add a local helper command/script for running `cafebazaar/bundle-signer` (`genbin -v --bundle ... --bin ... --v2-signing-enabled true --v3-signing-enabled false`) using `android/keystore.properties` locally without ever exposing or committing secrets.
- [x] Update `docs/RELEASE.md` to document the full AAB + `bundle-signer` (`.bin`) + `bundletool` local QA + off-machine keystore backup workflow.
- [x] Run `bun run check` (`tsc`, `eslint`, `jest`) and `bun run android:aab` to confirm a clean release `.aab` build.
