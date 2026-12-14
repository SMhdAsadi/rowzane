# 10: Keep Screen Awake During Focus Mode

**What to build:** Add an optional `روشن ماندن صفحه` toggle (off by default) inside `تنظیمات` for users who prop their phone on a desk stand to watch the glowing amber slit fill while working. Persist the preference in MMKV and wire Android's `FLAG_KEEP_SCREEN_ON` window flag through `PlatformEnv.nativeTimer` strictly while a Sitting (`نشست`) is actively running (`Focus Mode`), releasing the flag immediately on pause, completion, undo, reset, or unmount so default OLED battery savings are never compromised.

**Blocked by:** 09: Settings Screen, Notification Status, and Permission Recovery

**Status:** ready-for-agent

- [ ] Persisted state backward-compatibly supports `keepScreenAwake: boolean`, defaulting to `false` on fresh installs and `1.0.0` upgrades.
- [ ] `تنظیمات` renders the `روشن ماندن صفحه` switch with calm subtitle `در حالت خاموش، صفحه برای ذخیرهٔ باتری قفل می‌ماند`, persisting changes immediately.
- [ ] `PlatformEnv.nativeTimer` exposes `setKeepScreenAwake(enabled: boolean)` backed in Kotlin by adding/clearing `WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON` on the active window.
- [ ] Screen-awake is enabled **only** when `keepScreenAwake === true` AND `timerView.phase === 'running'`; pausing (`درنگ`), completing (`روز روشن`), resetting (`از نو`), undoing (`شمارش از نو`), toggling off, or unmounting immediately calls `setKeepScreenAwake(false)`.
- [ ] Root-seam Jest tests verify toggle persistence across restarts and exact `setKeepScreenAwake(true/false)` transitions across idle, running, paused, completed, and toggle changes; Kotlin compiles and `bun run check` passes.
