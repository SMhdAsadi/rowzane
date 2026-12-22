# Android App Bundle (AAB) with Cafe Bazaar Offline Bundle Signer

We distribute Rowzaneh to Cafe Bazaar as a single Android App Bundle (`.aab`, `arm64-v8a` + `armeabi-v7a` via `ndk.abiFilters`) signed offline with Cafe Bazaar's open-source `bundle-signer` CLI (`genbin` producing a `.bin` signature file), using a single monotonic `versionCode` across both `bundleRelease` and `assembleRelease`. This supersedes the per-ABI split-APK (`splits.abi` + `versionCode * 10 + abiCode`) distribution choice in ADR-0001, aligning Rowzaneh with modern Android / Google Play delivery while keeping the private release keystore completely off Cafe Bazaar's servers.

## Considered Options

- **Per-ABI split APKs (`splits.abi` with `versionCode * 10 + abiCode`)**: Simpler upload flow with no extra signing tool, rejected because split APKs conflict with `bundleRelease`, create `versionCode` drift against AAB/universal APKs, and miss AAB's per-device download optimization.
- **Universal release APK only**: Single file with no extra tooling, rejected because bundling both ABIs inflates user download size on local stores.

## Consequences

- `splits.abi` and `versionCodeOverride` are removed from `android/app/build.gradle`; `versionCode` stays a single monotonic integer (`1`, `2`, `3`…) so AAB and any fallback APK builds never collide. Starting with `v1.3.1`, `versionCode` jumped from `4` to `13` (and continues monotonically from there) because Myket's live `v1.0.0` split APK holds `versionCode 12` while Cafe Bazaar's live `v1.0.0` AAB holds `versionCode 1`.
- Every Cafe Bazaar release upload requires two artifacts generated locally: `app-release.aab` and its matching `.bin` signature file from `cafebazaar/bundle-signer`.
- Local pre-upload QA installs device-specific APKs extracted from the exact `.aab` via `bundletool` rather than testing a separately assembled APK.
