# Android App Bundle (AAB) with Cafe Bazaar Offline Bundle Signer

We distribute Rowzaneh to Cafe Bazaar as a single Android App Bundle (`.aab`, `arm64-v8a` + `armeabi-v7a` via `ndk.abiFilters`) signed offline with Cafe Bazaar's open-source `bundle-signer` CLI (`genbin` producing a `.bin` signature file), using a single monotonic `versionCode` across both `bundleRelease` and `assembleRelease`. This supersedes the per-ABI split-APK (`splits.abi` + `versionCode * 10 + abiCode`) distribution choice in ADR-0001, aligning Rowzaneh with modern Android / Google Play delivery while keeping the private release keystore completely off Cafe Bazaar's servers.

## Considered Options

- **Per-ABI split APKs (`splits.abi` with `versionCode * 10 + abiCode`)**: Simpler upload flow with no extra signing tool, rejected because split APKs conflict with `bundleRelease`, create `versionCode` drift against AAB/universal APKs, and miss AAB's per-device download optimization.
- **Universal release APK only**: Single file with no extra tooling, rejected because bundling both ABIs inflates user download size on local stores.

## Consequences

- Starting with `v1.4.0`, `defaultConfig.versionCode` advances in steps of `10` (`140`, `150`, …):
  - **Cafe Bazaar AAB** (`bundleRelease`) uses the base code (`140`).
  - **Myket per-ABI split APKs** (`assembleRelease -PsplitApks=true`, required because Myket rejects split APKs sharing one `versionCode`) override each ABI output to `base + offset` (`armeabi-v7a = 141`, `arm64-v8a = 142`).
  - Advancing the base by `10` per release guarantees both stores remain strictly monotonic and cross-store upgrades stay valid (`150 > 142`).
- Every Cafe Bazaar release upload requires two artifacts generated locally: `app-release.aab` and its matching `.bin` signature file from `cafebazaar/bundle-signer`.
- Every Myket release upload uses the two distinct-`versionCode` split APKs produced by `bun run android:myket-apks`.
- Local pre-upload QA installs device-specific APKs extracted from the exact `.aab` via `bundletool` (or the matching split APK) rather than testing an unrelated build.
