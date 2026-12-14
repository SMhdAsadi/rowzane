# 04: Same-Day Undo on Completed Home Screen

**What to build:** Give users who forgot to tap `درنگ` during an interruption an obvious, calm way to discard an accidental same-day auto-completion directly on the Home screen. When today is a Completed Day (`روز روشن`), show a quiet `شمارش از نو` action directly beneath `روزنهٔ امروزت روشن شد` gated behind a warm confirmation dialog (`امروز را از نو بشماریم؟`), resetting only the current Logical Day (`روز روزنه`) before `04:00` cleanly back to `۶۰:۰۰` idle while keeping all prior Completed Days immutable (per updated `GLOSSARY.md` and `ADR-0003`).

**Blocked by:** 01: Native Stack Navigation Shell and Shared App State

**Status:** ready-for-agent

- [ ] Pure domain operation `undoCompletedToday` removes only `currentLogicalDayKey` from `completedDays` when today is completed and no Sitting is running, never mutating prior Completed Days (including an anchored `03:30`→`04:30` Sitting credited to yesterday once `04:00` has passed).
- [ ] When Home is in `completed` phase, a quiet `شمارش از نو` button renders directly beneath `روزنهٔ امروزت روشن شد` (never shown in idle, running, or paused phases).
- [ ] Tapping `شمارش از نو` opens a `CalmDialog` with pure-Persian ADR-0006 copy (zero `لغو`): title `امروز را از نو بشماریم؟`, body `روز روشنِ امروز پاک می‌شود و دوباره می‌توانی یک ساعتت را از ۶۰ دقیقه آغاز کنی.`, confirm `از نو بشمار`, cancel `بماند`.
- [ ] Tapping `بماند` closes the dialog with zero state changes; tapping `از نو بشمار` persists the updated `completedDays`, immediately recalculates Streak (`پیوستگی`), Best Streak (`بهترین`), Lifetime Total (`مجموعِ تو`), Annualized Pace (`روند سالانه`), and Heatmap (`روزنگار`), and transitions Home to `۶۰:۰۰` idle ready for `آغاز`.
- [ ] Pure domain tests and root-seam Jest tests verify undo confirmation, cancel, immediate metric recalculation, cold-restart persistence, and immutability past `04:00`; `bun run check` passes cleanly.
