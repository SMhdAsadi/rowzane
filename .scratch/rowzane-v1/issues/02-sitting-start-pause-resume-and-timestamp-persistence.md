# 02: Sitting Start, Pause, Resume, and Timestamp Persistence

**What to build:** Bring the Daily Hour (`یک ساعت خودت`) countdown to life across multiple Sittings (`نشست`) within a Logical Day. Tapping `آغاز` begins counting down smoothly from `۶۰:۰۰` and switches the primary button to outlined/ghost `درنگ`; tapping `درنگ` pauses the Sitting and switches the button to `ادامه`; tapping `ادامه` resumes from the exact accumulated time. Persist `activeDay` (`logicalDayKey`, `accumulatedSeconds`, `activeSittingStartMs`) synchronously via MMKV (`schemaVersion: 1`) and derive elapsed time strictly from timestamps so backgrounding, locking the screen, or killing and reopening the app recovers accurate remaining time with zero blank-frame flicker.

**Blocked by:** 01: Quiet Shell, Shamsi Header, and Idle Daily Hour

**Status:** ready-for-agent

- [ ] Tapping `آغاز` starts a Sitting, persists `activeDay` synchronously to storage, updates the countdown display (`۶۰:۰۰` → `۵۹:۵۹` …) from `accumulatedSeconds + max(0, floor((now - activeSittingStartMs) / 1000))`, and changes the primary button to outlined `درنگ`.
- [ ] Tapping `درنگ` adds the Sitting's elapsed seconds into `accumulatedSeconds`, clears `activeSittingStartMs`, persists the paused state synchronously, and changes the primary button to `ادامه`.
- [ ] Tapping `ادامه` starts a new Sitting on the same Logical Day without losing previously accumulated seconds, allowing a user to finish the hour across multiple split Sittings.
- [ ] Re-mounting the app (simulating process kill/cold launch) or resuming from background (`AppState` change) while a Sitting is active or paused restores the exact remaining countdown immediately from persisted timestamps without relying on in-memory tick counts.
- [ ] Root-seam Jest tests verify start, pause, resume, split Sittings, background time jump, and cold-restart rehydration end-to-end.
- [ ] `bunx tsc --noEmit` and `bun run test` pass cleanly.
