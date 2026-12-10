# 11: Kotlin TimerForegroundService, Background Completion Alert, and Release Manifest Check

**What to build:** Make the 60-minute timer rock-solid on Xiaomi/MIUI, Samsung, and Huawei Android devices without third-party notification bloat or exact-alarm settings friction. Implement the custom Kotlin `TimerForegroundService` (`specialUse`) and `RowzaneTimerModule` (`startTimer` / `stopTimer`), wire them through `PlatformEnv` into Sitting start, pause, reset, and completion, and verify both native compilation and zero-`INTERNET` release manifest hygiene.

**Blocked by:** 05: Binary Daily Hour Completion, 10: Notification Permission Pre-Prompt Flow

**Status:** ready-for-agent

- [ ] Custom Kotlin `RowzaneTimerModule` and `RowzaneTimerPackage` are registered in `MainApplication` and expose `startTimer(endTimestampMs)` and `stopTimer()` to JS via the `PlatformEnv` native timer seam.
- [ ] `TimerForegroundService` is declared in `AndroidManifest.xml` with `android:foregroundServiceType="specialUse"` (and `PROPERTY_SPECIAL_USE_FGS_SUBTYPE` metadata describing the 60-minute focus countdown timer).
- [ ] Starting or resuming a Sitting invokes `startTimer(endTimestampMs)`, displaying a low-priority ongoing notification titled `روزنه روشن است` with subtitle `یک ساعت برای خودت`, OS-rendered countdown chronometer (`setUsesChronometer(true)` + `setChronometerCountDown(true)` + `setWhen(endTimestampMs)`), and tap-to-open-app intent.
- [ ] Pausing, resetting, or completing in-app invokes `stopTimer()`, cleanly dismissing the ongoing foreground notification and canceling any pending completion trigger.
- [ ] When `endTimestampMs` arrives while backgrounded or even if Android killed the JS process, `TimerForegroundService` stops the ongoing notification and posts a normal-priority completion notification titled `یک ساعتت پر شد` with body `روزنهٔ امروزت روشن شد.`, playing calm default notification sound and vibration while respecting system silent/DND mode.
- [ ] If `POST_NOTIFICATIONS` was denied on Android 13+, starting/stopping the timer degrades gracefully with zero crashes or unhandled rejections.
- [ ] Root-seam Jest tests verify exact `startTimer(endTimestampMs)` and `stopTimer()` invocations across start, pause, resume, reset, and completion; `./gradlew assembleDebug` succeeds cleanly; release manifest check confirms zero `INTERNET` / `ACCESS_NETWORK_STATE` permissions in release APKs.
- [ ] `bunx tsc --noEmit` and `bun run test` pass cleanly.
