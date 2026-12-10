# 04: Accidental-Start Reset and Confirmation Dialog

**What to build:** Allow a user who started a Sitting by mistake to reset today's in-progress countdown cleanly without cluttering the screen or risking accidental loss of real focus work. Display a quiet, muted `از نو` action only when the timer is paused with elapsed time greater than zero; reset immediately to `۶۰:۰۰` when elapsed time is under 60 seconds, and present a warm pure-Persian confirmation dialog (`از نو آغاز کنیم؟`) when 60 seconds or more have elapsed.

**Blocked by:** 02: Sitting Start, Pause, Resume, and Timestamp Persistence

**Status:** ready-for-agent

- [ ] Muted `از نو` reset control is visible **only** when the timer is paused and elapsed seconds are `> 0`; it is never rendered while idle, actively running in Focus Mode, or after the Logical Day is completed.
- [ ] When paused with `< 60` elapsed seconds, tapping `از نو` immediately clears `activeDay` in MMKV, resets the countdown to `۶۰:۰۰`, and returns the primary button to idle `آغاز` with no modal prompt.
- [ ] When paused with `>= 60` elapsed seconds, tapping `از نو` opens a calm dark-themed confirmation modal displaying title `از نو آغاز کنیم؟`, body `بخشی که تا اینجا رفتی پاک می‌شود و دوباره از ۶۰ می‌شماریم.`, and buttons `از نو` and `بماند`.
- [ ] Tapping `بماند` dismisses the dialog and leaves the paused countdown and persisted `activeDay` untouched; tapping `از نو` clears `activeDay` in MMKV and returns to idle `۶۰:۰۰` / `آغاز`.
- [ ] Root-seam Jest tests cover reset visibility across all timer states, instant reset under 60s, dialog cancel (`بماند`), and dialog confirm (`از نو`) at `>= 60s` including cold-restart persistence check.
- [ ] `bunx tsc --noEmit` and `bun run test` pass cleanly.
