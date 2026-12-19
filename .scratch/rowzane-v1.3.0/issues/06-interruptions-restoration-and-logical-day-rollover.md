# 06: Interruptions, restoration and Logical Day rollover

**What to build:** Return to the correct Sitting or Completed Day after interruptions and keep credit on the original Logical Day across 04:00.

**Blocked by:** 03: Corrections and reset, 04: Completion and undo

**Status:** ready-for-agent

- [x] Reconcile elapsed time, corrections and notification pauses before the first visible frame. A pause after the deadline completes the Sitting once. Returning never replays missed rolls or a past celebration.
- [x] Stop continuous drawing while Home is hidden or the screen is off. Celebrate only a live deadline with Home visible and awake. Preserve the screen-awake preference and show settled state after restoration.
- [x] At 04:00 discard paused partial progress and open today idle. Keep a running Sitting anchored to its original Logical Day. Pausing it after rollover discards the prior partial and shows today idle.
- [x] A 03:30–04:30 Sitting credits yesterday only. On visible Home celebrate then ease back to today’s ۶۰:۰۰. Keep آغاز available throughout and let a tap immediately take over. Never offer yesterday’s undo. An offscreen finish returns directly to today idle.
- [x] Cover both rollover outcomes, immediate restart, notification pause races, interrupted anticipation, restoration and history in clock-controlled App tests. Exercise navigation, backgrounding, locking, unlocking and reopening on the M2007J20CG and verify hidden rendering stops.
