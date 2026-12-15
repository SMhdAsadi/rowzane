# 04:00 Logical Day Boundary and Morning-Drop-Free Metrics

Rowzaneh defines a Logical Day from 04:00 to 03:59 local time, anchors any active Sitting to the Logical Day it started in (discarding paused partial progress at 04:00), and auto-completes on the honor system once 60 minutes elapse. Both Streak and Annualized Pace treat an incomplete current Logical Day as open rather than missed so the user's metrics do not dip every morning at 04:00 and jump back at night.

## Consequences

- Starting a Sitting at 03:30 and running to 04:30 credits yesterday's Logical Day; pausing or finishing past 04:00 transitions the screen to today's fresh Logical Day.
- Daily completion is strictly binary and locked until 04:00, with one deliberate safety valve: if a user forgets to pause during an interruption and auto-completes today by mistake, they may undo the **current** Logical Day's completion before 04:00 (after confirmation), resetting today cleanly to `۶۰:۰۰` idle. All prior Completed Days—including an anchored `03:30`→`04:30` Sitting once 04:00 has passed—remain immutable.
