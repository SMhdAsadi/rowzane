# 03: Ongoing foreground notification progress bar

**What to build:** Add an amber-tinted `0..59` of `60` elapsed-minute progress bar to the active `TimerForegroundService` notification alongside the native `Chronometer` countdown and `درنگ` action, refreshed silently once per minute and immediately on start, resume, and `±۵` adjustments.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `TimerNotifications.buildOngoingNotification(...)` sets `.setProgress(60, elapsedMinutes, false)` (clamped to `0..59` so it never displays `60/60` before actual completion) and `.setColor(0xFFF2A93B.toInt())`, preserving `setOnlyAlertOnce(true)`, `setSilent(true)`, `Chronometer`, and the `درنگ` action.
- [ ] `TimerForegroundService` schedules a lightweight 60-second `Handler` refresh runnable while running to advance the progress bar silently, cancels it cleanly on stop/pause/completion/destroy, and updates the notification immediately on start, resume, and `±۵` adjustments.
- [ ] Pausing a Sitting continues to stop the foreground service and dismiss the ongoing notification cleanly (no sticky paused notification).
- [ ] Native Kotlin unit tests verify elapsed-minute progress calculation and `0..59` clamping across start, mid-Sitting, `±۵` jumps, and the final 59 seconds.
- [ ] Gradle JVM tests (`./gradlew testDebugUnitTest`) and RN checks pass.

## Comments
