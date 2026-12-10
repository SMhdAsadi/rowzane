# 05: Binary Daily Hour Completion

**What to build:** Complete the core habit loop when a user reaches 60 minutes of focused time within a Logical Day (`روز روزنه`). Whether the timer hits `۰۰:۰۰` live on screen or reaches `>= 3600` elapsed seconds while backgrounded/unattended (honor system), automatically record the Logical Day as a Completed Day (`روز روشن`) in `completedDays`, clear `activeDay`, lift Focus Mode dimming, replace the primary button with the calm confirmation badge `روزنهٔ امروزت روشن شد`, and lock timer starts until the next Logical Day.

**Blocked by:** 02: Sitting Start, Pause, Resume, and Timestamp Persistence

**Status:** ready-for-agent

- [ ] When elapsed time reaches `3600` seconds live during an active Sitting, the Logical Day's local ISO Gregorian key (`timestamp - 4 hours`) is appended (sorted and deduplicated) to `completedDays` in MMKV and `activeDay` is cleared.
- [ ] When the app resumes from background or cold-launches with a running Sitting whose computed elapsed time is `>= 3600` seconds, the Logical Day auto-completes immediately on the honor system without any confirmation dialog.
- [ ] On a Completed Day (`روز روشن`), the Focus Core displays the calm badge `روزنهٔ امروزت روشن شد` (with `۰۰:۰۰` and full amber slit if visible) and hides `آغاز`, `درنگ`, `ادامه`, and `از نو` — strictly binary completion with no overtime or second Sitting allowed.
- [ ] Reopening the app later during the same Logical Day preserves the completed locked state directly from `completedDays`.
- [ ] Root-seam Jest tests verify live completion at `60:00`, unattended background/cold-launch completion at `> 60:00`, deduplication in `completedDays`, and locked UI across restarts.
- [ ] `bunx tsc --noEmit` and `bun run test` pass cleanly.
