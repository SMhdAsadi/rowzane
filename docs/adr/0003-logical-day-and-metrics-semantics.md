# 04:00 Logical Day Boundary and Morning-Drop-Free Metrics

Rowzaneh defines a Logical Day from 04:00 to 03:59 local time, anchors any active Sitting to the Logical Day it started in (discarding paused partial progress at 04:00), and auto-completes on the honor system once 60 minutes elapse. Both Glow (`فروغ`) and Annualized Pace (`روند سالانه`) treat an incomplete current Logical Day as open rather than missed so the user's metrics do not dip every morning at 04:00 and jump back at night.

## Consequences

- Starting a Sitting at 03:30 and running to 04:30 credits yesterday's Logical Day; pausing or finishing past 04:00 transitions the screen to today's fresh Logical Day.
- An active or paused Sitting supports honor-system `±5` minute adjustments to remaining time—clamped to `[01:00, 60:00]` so `-۵` never jumps directly to completion—while keeping the fixed 60-minute Daily Hour and any 04:00 anchor intact.
- Daily completion is strictly binary and locked until 04:00, with one deliberate safety valve: if a user forgets to pause during an interruption and auto-completes today by mistake, they may undo the **current** Logical Day's completion before 04:00 (after confirmation), resetting today cleanly to `۶۰:۰۰` idle. All prior Completed Days—including an anchored `03:30`→`04:30` Sitting once 04:00 has passed—remain immutable.
