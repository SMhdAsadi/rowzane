# 09: Settings Screen, Notification Status, and Permission Recovery

**What to build:** Build the quiet, single-page `تنظیمات` utility room opened from Home's header icon, keeping it strictly operational (never a customization menu). Show live notification status (`روشن` / `خاموش` per ADR-0006, never `فعال`) with a one-tap recovery path for users who declined notifications on Day 1 or disabled them in Android settings, and wire `قوانین و فلسفهٔ روزنه` (re-opening the Welcome manifesto with a back button) plus the `۱۰۰٪ آفلاین` version footer.

**Blocked by:** 01: Native Stack Navigation Shell and Shared App State, 02: First-Launch Welcome Screen and 1.0.0 Upgrade Detection

**Status:** done

- [x] Tapping the Settings icon on Home opens `تنظیمات` with an RTL back button and grouped dark cards (`هنگام نشست`, `داده‌های تو`, `دربارهٔ روزنه`).
- [x] `PlatformEnv.permissions` extends cleanly to expose unified notification enabled status across all Android API levels (`NotificationManagerCompat.areNotificationsEnabled()` natively) and `openNotificationSettings()` (launching Android's App Notification Settings for the package).
- [x] `اعلان پایان یک ساعت` shows live `روشن` or `خاموش` status (refreshing automatically when the user returns to the app from Android settings). When `خاموش`, tapping requests notification permission on Android 13+ if still askable and falls back to `openNotificationSettings()` if permanently denied or on Android ≤12; when `روشن`, tapping opens Android's App Notification Settings so the user can inspect channel preferences.
- [x] Tapping `قوانین و فلسفهٔ روزنه` opens the calm Welcome manifesto screen with a back header returning cleanly to `تنظیمات`; version footer displays the app version and `۱۰۰٪ آفلاین`.
- [x] Root-seam Jest tests verify navigation to/from Settings, `روشن`/`خاموش` live refresh on foreground return, permission request vs. settings-redirect recovery, and re-opening Rules; native Kotlin compiles cleanly and `bun run check` passes.

## Comments

- The alert row also reflects the completion channel switch. If Android reports an outcome that could be either prompt dismissal or an existing permanent denial, the row offers an explicit shortcut to Android notification settings.
- `bun run check` passed with 110 tests. `:app:assembleDebug` passed, including Kotlin compilation. Real-device QA is pending.
- Emulator QA follow-up corrected Persian text alignment, tightened the notification row, and deferred the data section until it has actions. Settings now opens the welcome material under `روزنه چگونه کار می‌کند؟`.
