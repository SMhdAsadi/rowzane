# 12: Foreground Completion Alert Fix and Monochrome Status-Bar Icon

**What to build:** Fix two day-one native notification trust issues: (1) eliminate the race where finishing a Sitting (`نشست`) while Rowzaneh is open in the foreground causes JS to call `stopTimer()` and silently cancel the completion chime/vibration, and (2) replace the full-color launcher mipmap passed as the notification small icon with a proper alpha-only monochrome Rowzaneh slit vector drawable so the Android status bar renders a crisp mark instead of a solid square.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `PlatformEnv.nativeTimer` adds `completeTimer()`, invoked when JS reconciles `elapsed >= 3600` (completion), while `stopTimer()` remains reserved strictly for pause (`درنگ`), reset (`از نو`), or silent teardown.
- [ ] Native Kotlin timer service deduplicates completion via the persisted active end-timestamp guard so whichever trigger fires first (JS foreground `completeTimer()`, service `Handler`, or backup `AlarmManager` receiver) posts the completion notification (`یک ساعتت پر شد` / `روزنهٔ امروزت روشن شد.`) with sound/vibration (respecting silent/DND) exactly once, triggers subtle completion haptic feedback when foregrounded, and stops the ongoing foreground notification cleanly.
- [ ] If the completion alert already fired in the background while the app was closed/backgrounded and the user later opens Rowzaneh, reconciling completion on launch/foreground does **not** double-post a duplicate completion notification.
- [ ] Both ongoing and completion notifications use a dedicated alpha-only monochrome Rowzaneh slit vector drawable for `setSmallIcon(...)` (never `R.mipmap.ic_launcher`).
- [ ] Root-seam Jest tests verify foreground completion calls `completeTimer()` (not `stopTimer()`), pause/reset still call `stopTimer()`, and native Android compiles cleanly; `bun run check` passes.
