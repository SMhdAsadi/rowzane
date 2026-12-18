# 04: Android Home Screen Widget (`2×1` Resizable) and JS Snapshot Sync

**What to build:** Deliver Rowzaneh's minimal dark Android Home Screen Widget (`2×1` default, horizontally resizable up to `4×1`) wired end-to-end from the app's single `PlatformEnv` seam. Push a compact state snapshot whenever app state changes (launch, foreground, Sitting start/pause/resume/`+۵`/`-۵`/reset/complete/undo, backup restore, or rollover) into Android private `SharedPreferences`, and render a calm RTL dark widget showing a mini amber slit (unlit / half-lit / lit), the 5-tier Glow (`فروغ`) orb and percentage (revealing Lifetime Total `مجموعِ تو` when resized wider to `3×1`/`4×1`), natural Persian state labels across all four timer phases, and a calm tap-to-open Home action that never auto-starts a Sitting.

**Blocked by:** 01 (Glow Engine, Warmth Orb, and Home Surface Migration), 03 (Mid-Sitting Time Correction End-to-End)

**Status:** ready-for-agent

- [ ] `PlatformEnv` gains a thin `widget.syncSnapshot(...)` outer adapter called automatically whenever persisted state or Logical Day changes (including Sitting adjustments, completions, undo, and backup restore), with an in-memory spy in the shared test helper.
- [ ] Android registers one `AppWidgetProvider` configured at `2×1` default size with horizontal resizing up to `4×1`, dark rounded surface matching Rowzaneh's palette, and clean RTL layout.
- [ ] The widget displays a mini amber slit indicator (dim unlit for `idle`, half-lit amber for `running`/`paused`, full warm amber for `completed`) alongside the 5-tier Glow orb and `فروغ XX٪` in Persian digits, and additionally displays Lifetime Total (`· YY ساعت`) when resized wider than compact `2×1`.
- [ ] Widget status text uses natural Persian without Latin-digit chronometers: `یک ساعت برای خودت` (`idle`), `روزنه روشن است · تا HH:MM` with narrow-width fallback `روشن تا HH:MM` in Persian digits (`running`), `در انتظار ادامه` (`paused`), and `روزنهٔ امروزت روشن شد` (`completed`).
- [ ] Tapping anywhere on the widget launches Rowzaneh's Home screen calmly without auto-starting a Sitting.
- [ ] Root-seam JS tests verify snapshot sync across all timer/metric transitions, Kotlin unit tests verify Persian time/label formatting, and Android debug Gradle build + `bun run check` pass cleanly.
