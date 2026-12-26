# 05: Offline Share Card (`قابِ روزنه`) native Canvas generator & WYSIWYG preview

**What to build:** Implement `RowzaneShareCardModule.kt` to render `۴:۵` (`1080×1350`) and `۹:۱۶` (`1080×1920`) dark-mode Share Cards (`قابِ روزنه`) natively on Android `Canvas` (bundled `Vazirmatn` + chosen Shamseh vector + Heatmap window + footer), expose offline PNG sharing via `FileProvider` (`ACTION_SEND`) with zero network permissions, and wire a WYSIWYG in-app preview sheet (`۴:۵`/`۹:۱۶` toggle + `اشتراک‌گذاری`) from `RooznegarScreen`’s header (hidden when `completedDays` is empty).

**Blocked by:** 01 (Glow Persian Shamseh emblem & tier card warmth)

**Status:** done

- [x] `RowzaneShareCardModule.kt` renders crisp RTL dark-mode (`#0E1014`) PNGs in both `۴:۵` (`1080×1350`) and `۹:۱۶` (`1080×1920`) using bundled `Vazirmatn-FD-NL`, beveled Amber Slit, chosen Shamseh Glow emblem with subtle tier card warmth, Glow `%` + tier name, Lifetime Total (`مجموعِ تو` + since Shamsi date), Annualized Pace (when past Calibration Period) or Calibration progress, Heatmap window (7-day Shamsi week strip during Calibration Period → trailing 10–12 week Shamsi Heatmap afterward), and quiet footer `روزنه · یک ساعت برای خودت`.
- [x] `AndroidManifest.xml` configures `androidx.core.content.FileProvider` (`${applicationId}.fileprovider`) restricted to `cache-path` (`share/`) with zero new permissions (`INTERNET` / `ACCESS_NETWORK_STATE` remain absent), and `shareCard(...)` launches `Intent.ACTION_SEND` (`image/png`, `FLAG_GRANT_READ_URI_PERMISSION`).
- [x] `RooznegarScreen` displays a quiet `اشتراک‌گذاری` icon/button in its header when `completedDays.length >= 1` and hides it completely when `completedDays.length === 0`.
- [x] Tapping `اشتراک‌گذاری` opens a lightweight in-app preview modal/sheet displaying the exact cached PNG returned by `RowzaneShareCardModule.renderPreview(...)` (100% WYSIWYG), with a `۴:۵` / `۹:۱۶` format switch and a primary `اشتراک‌گذاری` CTA.
- [x] Domain + RN + Kotlin unit tests cover Heatmap window payload generation, `0`-day hiding, preview switching, and native PNG rendering dimensions (`1080×1350` and `1080×1920`).

## Comments

- Built `ShareCardSpec.kt`, `RowzaneShareCardRenderer.kt` (Android `Canvas` + bundled `Vazirmatn-FD-NL` + Study C Shamseh via `PathParser`), `RowzaneShareCardModule.kt` (`FileProvider` + `ACTION_SEND`), `share_card_file_paths.xml`, `ShareCardPreviewModal.tsx`, and `ScreenShell` `headerAccessory` wiring in `RooznegarScreen.tsx`.
- **Verification:** `tsc --noEmit`, `eslint .`, Jest (`32/32` suites, `205/205` tests), and Gradle `:app:testDebugUnitTest` (18/18 tests) all passed.
