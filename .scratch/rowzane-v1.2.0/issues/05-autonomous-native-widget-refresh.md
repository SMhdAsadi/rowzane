# 05: Autonomous Native Widget Refresh (Background, Notification Pause, Reboot, and `04:00` Rollover)

**What to build:** Ensure placed Android Home Screen Widgets remain accurate even when the React Native UI process is closed. Persist the minimal `completedDays` and active Sitting metadata in Android private `SharedPreferences` so native Kotlin can compute the `04:00` Logical Day and 8-day half-life Glow (`فروغ`) identically to TypeScript, trigger widget redraws directly from background Sitting completion, direct notification `درنگ` pause, and `BOOT_COMPLETED`, and manage a single lightweight daily `04:00` rollover refresh alarm (`setAndAllowWhileIdle`, zero new permissions) only while at least one widget is placed on the user's home screen.

**Blocked by:** 04 (Android Home Screen Widget and JS Snapshot Sync)

**Status:** ready-for-agent

- [ ] Native Kotlin Logical Day (`04:00` boundary) and 8-day half-life Glow (`فروغ`) calculator produces exact parity with TypeScript domain checkpoints (`0d`, `1d`, `7d`, `8d`, `14d`, `30d`, `60d`, `62d`, single missed day, 7 missed days, morning-drop-free open today, and all 5 tier boundaries), verified by Kotlin JVM unit tests.
- [ ] Completing a Sitting in the background (service handler or backup alarm) updates persisted widget state and refreshes all placed widgets immediately to `روزنهٔ امروزت روشن شد` with the incremented `فروغ` and Lifetime Total.
- [ ] Tapping `درنگ` on the ongoing foreground notification refreshes placed widgets immediately to `در انتظار ادامه` even if the app UI is not running.
- [ ] On `BOOT_COMPLETED`, placed widgets restore cleanly (showing `روزنه روشن است · تا HH:MM` if a Sitting is still active, `روزنهٔ امروزت روشن شد` if it completed while powered off, or the current Logical Day state) and re-arm the `04:00` rollover refresh alarm if widgets exist.
- [ ] A lightweight daily `04:00` rollover refresh alarm (`setAndAllowWhileIdle`, requiring zero new manifest permissions) is scheduled when the first widget is placed and cancelled cleanly when the last widget is removed, flipping yesterday's lit widget back to unlit `یک ساعت برای خودت` at `04:00`.
- [ ] Android Kotlin unit tests, debug Gradle build, and `bun run check` pass cleanly.
