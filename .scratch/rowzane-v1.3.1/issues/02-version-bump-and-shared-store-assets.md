# 02: Bump to `v1.3.1` (`versionCode 13`) and unify store assets directory

**What to build:** Prepare the repository for the dual-store update by bumping the app version to `1.3.1` (`versionCode 13`) so it strictly exceeds both Myket (`12`) and Cafe Bazaar (`1`), documenting the reason for the jump next to the config and in release/ADR docs, and moving shared store assets out of the Cafe Bazaar-specific folder into a single shared store assets directory.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Android version configuration is bumped to `versionName "1.3.1"` and `versionCode 13`, with a brief comment explaining Myket's live `v1.0.0` `versionCode 12` and Cafe Bazaar's `1`.
- [x] Release documentation and `ADR-0007` note the jump from `versionCode 4` to `13` so future updates never collide with Myket's legacy split APK code.
- [x] All shared store assets (icon, SVG source, feature graphic, and existing screenshots) are moved out of the Cafe Bazaar-specific subdirectory into a shared store assets directory, and the empty Cafe Bazaar subdirectory is removed.
- [x] App version tests/typecheck remain green.

## Comments

- Implemented on branch `feat/v1.3.1-welcome-manifesto` (commit `ab23aa7`).
- Also updated `package.json` (`1.3.1`), `__tests__/helpers/createTestEnv.ts` (`appVersion: '1.3.1'`), and `__tests__/App.settings.test.tsx` (`نسخهٔ ۱.۳.۱`).
- `tsc --noEmit` and Jest (`29/29` suites, `194/194` tests) pass.
