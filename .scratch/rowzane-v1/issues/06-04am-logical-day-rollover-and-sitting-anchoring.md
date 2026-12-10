# 06: 04:00 Logical Day Rollover and Sitting Anchoring

**What to build:** Make late-night work seamless by enforcing all `04:00` Logical Day (`روز روزنه`) transitions across live ticks, pauses, completions, foreground resumes, and cold launches. An active Sitting started before `04:00` stays anchored to yesterday's Logical Day until it completes (crediting yesterday) or is paused — then transitions cleanly to today's fresh Logical Day — while any paused incomplete progress from a prior Logical Day expires cleanly at `04:00` with no carryover.

**Blocked by:** 05: Binary Daily Hour Completion

**Status:** ready-for-agent

- [ ] Timestamps at `03:59` resolve to the previous calendar date's Logical Day key, and timestamps at `04:00` resolve to the new calendar date's Logical Day key; the Quiet Header's Shamsi date reflects the active Logical Day.
- [ ] Starting a Sitting at `03:30` and letting it run across `04:00` to `04:30` keeps the Sitting anchored to yesterday's `logicalDayKey`, records yesterday as a Completed Day (`روز روشن`) upon reaching 60 minutes, and immediately presents today's fresh idle Daily Hour (`۶۰:۰۰` / `آغاز`) with today's Shamsi date.
- [ ] Starting a Sitting at `03:30` and tapping `درنگ` at `04:10` (before reaching 60 minutes) ends the anchored Sitting, discards the unfinished partial progress from yesterday, and transitions cleanly to today's fresh idle Daily Hour (`۶۰:۰۰` / `آغاز`).
- [ ] Pausing partial progress at `23:00` (e.g. 30 minutes accumulated) and reopening or foregrounding the app after `04:00` discards the stale `activeDay` and opens today's fresh idle Daily Hour with zero carryover.
- [ ] Leaving the app open in idle or completed state across `04:00` (or resuming from background past `04:00`) refreshes the Shamsi header date and unlocks today's fresh Daily Hour automatically without requiring an app restart.
- [ ] Root-seam Jest tests and pure domain facade tests verify every `03:59`/`04:00` scenario above (anchored completion, anchored pause, paused expiry, completed-day unlock at `04:00`).
- [ ] `bunx tsc --noEmit` and `bun run test` pass cleanly.
