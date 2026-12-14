# 13: Direct Notification Pause Action and Boot Timer Restoration

**What to build:** Make background Sittings (`نشست`) genuinely resilient and practical without adding risky permissions. Add a direct `درنگ` action button on the ongoing foreground notification so users can pause from the lock screen or notification shade in one tap—even if Android terminated the JS process—and add a `BOOT_COMPLETED` receiver (`RECEIVE_BOOT_COMPLETED` only, preserving ADR-0002's zero-exact-alarm posture) so an active Sitting restores or completes reliably after an unexpected device reboot.

**Blocked by:** 12: Foreground Completion Alert Fix and Monochrome Status-Bar Icon

**Status:** ready-for-agent

- [ ] Ongoing foreground notification displays a `درنگ` action button. Tapping `درنگ` immediately cancels the scheduled completion runnable/alarm, dismisses the ongoing notification, stops the foreground service, and records a native pending-pause timestamp (`pausedAtMs`) in private `SharedPreferences`.
- [ ] If the JS runtime is alive when `درنگ` is tapped, native emits an immediate pause event; if JS was backgrounded or killed, JS reconciles the pending native pause via `PlatformEnv.nativeTimer.consumePendingNativePause()` on next foreground/cold launch—applying `pauseSitting(state, pausedAtMs)` accurately (including anchored post-`04:00` discard semantics and clearing the pending record so it is applied at most once).
- [ ] Android manifest adds only `RECEIVE_BOOT_COMPLETED` (zero network permissions, no `SCHEDULE_EXACT_ALARM`) and registers a boot receiver that inspects saved timer state on reboot: if an active end timestamp is still in the future, restarts the foreground timer service; if it already elapsed while powered off, posts the completion notification once and clears saved timer state.
- [ ] Root-seam Jest tests verify live notification pause events, cold-launch pending-pause reconciliation (normal pause, pause across `04:00`, and no double-apply), and exact remaining-time preservation; native Kotlin builds cleanly and `bun run check` passes.
