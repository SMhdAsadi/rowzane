# Rowzaneh v1.0.0 — Cafe Bazaar Launch Preparation Spec

## Goal

Prepare and ship **Rowzaneh (`روزنه`, `ir.rowzane.app`) v1.0.0** to **Cafe Bazaar** under the active **Foko Studio** developer account, using an Android App Bundle (`.aab`) signed offline with Cafe Bazaar's `bundle-signer` (`.bin`), while preserving the app's offline-only zero-network promise (ADR-0001), freezing v1.0.0 features, and keeping debug and release builds installable side-by-side on the developer's device.

## Settled Decisions

### 1. Identity, Monetization & Legal
- **Package ID (permanent)**: `ir.rowzane.app` for release; `ir.rowzane.app.debug` for debug builds (`applicationIdSuffix ".debug"`).
- **Publisher**: **Foko Studio** (active individual / حقیقی Pishkhan account).
- **Support Email**: Dedicated **Foko Studio** team support email (shared across studio apps).
- **Monetization**: 100% free, zero ads, zero in-app purchases, zero network permissions (`INTERNET` and `ACCESS_NETWORK_STATE` absent in release).
- **Privacy Policy**: Concise Persian zero-data, zero-network privacy policy hosted via **GitHub Pages** from this repository.
- **Store Scope**: Execute for **Cafe Bazaar** now; keep copy, artwork, and release docs structured so they stay reusable for Myket or GitHub Releases later.

### 2. Build, Signing & Side-by-Side Dev/Prod Installs
- **Distribution Format**: Android App Bundle (`.aab`) + offline `.bin` signature generated via `cafebazaar/bundle-signer` (`genbin`, `--v2-signing-enabled true`). Recorded in [ADR-0007](../../docs/adr/0007-aab-bundle-signer-distribution.md).
- **Gradle & Unified `versionCode`**:
  - Remove `splits.abi` and `versionCodeOverride` (`* 10 + abi`) from `android/app/build.gradle`.
  - Keep `ndk { abiFilters "armeabi-v7a", "arm64-v8a" }` in `defaultConfig`.
  - Use a single monotonic `versionCode` (`1` for `1.0.0`) across `bundleRelease` and `assembleRelease` so APK and AAB builds can never conflict.
- **Side-by-Side Debug & Release**:
  - Add `applicationIdSuffix ".debug"` and `versionNameSuffix "-debug"` to `buildTypes.debug`, plus a distinct debug app name in `android/app/src/debug/res/values/strings.xml`, so the developer can dogfood the release app (`ir.rowzane.app`) without losing their active timer or streak while developing on `ir.rowzane.app.debug`.
  - Audit native Kotlin code (`TimerForegroundService`, `TimerNotifications`, `RowzaneTimerModule`, `TimerCompletionReceiver`) and `AndroidManifest.xml` to ensure zero cross-package collisions.
- **Keystore Safety**: Verify an off-machine backup of the release keystore and credentials before the first upload; never commit secrets or `android/keystore.properties`.

### 3. Artwork & Storefront
- **Production App Icon**: Refine the existing dark-room (`#0E1014`) + warm amber horizontal light-slit (`#F2A93B`, `روزنه`) concept into production adaptive + legacy mipmap icons, monochrome themed icon, and a matching full-bleed `512×512` square PNG (no baked-in rounded corners or shadows, per Cafe Bazaar's rules).
- **Screenshots & Feature Graphic**:
  - 4–5 portrait Android screenshots (no iPhone frames) covering:
    1. Idle / ready state (`آغاز`)
    2. Active **Focus Mode** (`هنگام نشست`)
    3. **Completed Day** (`روز روشن`) with **Heatmap** (`روزنگار`) and **Annualized Pace** (`روند سالانه`)
    4. Live Android ongoing timer notification in the notification shade
  - Minimal Persian headlines above clean Android framing, plus a matching dark-amber feature graphic banner.
- **Store Copy Strategy & Interactive Drafting**:
  - Optimize Title, Short Description (≤150 chars), Full Description, Screenshot Headlines, and v1.0.0 Release Notes for **emotional resonance, discoverability, and installation**.
  - Voice: Honest, human, anti-hype Persian addressing `تو`. The founder's personal story (reclaiming *"یک ساعت برای خودت"* from endless days of working for others) is an authentic emotional touchstone, not a narrow single-persona box.
  - Vocabulary boundary: Natural everyday/search Persian terms (e.g., `تمرکز`, `تایمر`, `پروژهٔ شخصی`, `آفلاین`) are allowed in store metadata for warmth and discoverability; [ADR-0006](../../docs/adr/0006-pure-persian-cohesive-voice.md)'s strict banned-word list remains **in-app only**.
  - No unshipped-feature promises or review-solicitation language (per Cafe Bazaar guidelines).
  - Target title direction: `روزنه | یک ساعت برای خودت` under Tools / Productivity (`ابزارها` / `بهره‌وری`).
  - Final Persian copy will be drafted and iterated together in Ticket 05.

### 4. Code Freeze, QA Gates & Rollout
- **Feature Freeze**: v1.0.0 features are frozen; code changes are strictly limited to release, compliance, side-by-side debug ID, and QA blockers.
- **Hard Pre-Upload Gates**:
  1. `bundletool` APK extraction from the exact release `.aab` + `aapt2 dump permissions` confirming zero `INTERNET` and `ACCESS_NETWORK_STATE` permissions.
  2. Physical Android device smoke test on the `bundletool`-installed release build (side-by-side coexistence with `ir.rowzane.app.debug`, R8/ProGuard survival of `RowzaneTimerModule`/MMKV/SVG, Frame-1 RTL on fresh install, notification pre-prompt on first `آغاز`, ongoing countdown notification while backgrounded, and completion alert at `00:00`).
  3. Confirm Pishkhan accepts `targetSdk 37` cleanly during upload.
- **Rollout**: 100% launch upon Cafe Bazaar approval for v1.0.0.

## Execution Order

1. [01: Side-by-Side Debug and Release App IDs](issues/01-side-by-side-debug-and-release-app-ids.md)
2. [02: AAB Gradle Config and Bundle Signer Workflow](issues/02-aab-gradle-config-and-bundle-signer-workflow.md)
3. [03: Production Launcher and Store Icon](issues/03-production-launcher-and-store-icon.md)
4. [04: GitHub Pages Privacy Policy and Support Contact](issues/04-github-pages-privacy-policy-and-support-contact.md)
5. [05: Store Copy and Release Notes Workshop](issues/05-store-copy-and-release-notes-workshop.md)
6. [06: Store Screenshots and Feature Graphic](issues/06-store-screenshots-and-feature-graphic.md) _(Blocked by 03, 05)_
7. [07: Release AAB Verification and Physical Device QA](issues/07-release-aab-verification-and-physical-device-qa.md) _(Blocked by 01, 02, 03)_
8. [08: Pishkhan Submission and 100% Launch](issues/08-pishkhan-submission-and-100-percent-launch.md) _(Blocked by 04, 05, 06, 07)_
