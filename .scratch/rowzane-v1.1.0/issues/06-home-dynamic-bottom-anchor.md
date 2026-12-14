# 06: Home Dynamic Bottom Anchor (7-Day Strip to Cohesive 1-Month Card)

**What to build:** Replace v1's cramped two metric cards and full 16-week Heatmap on Home with a single calm, tappable bottom proof card (dimmed to `30%` opacity and disabled during Focus Mode) that adapts automatically as the user builds history: during the 7-day Calibration Period (`سنجش روند`), display the unmistakable 7-day current-week strip (`ش ی د س چ پ ج`); once Annualized Pace (`روند سالانه`) unlocks, graduate automatically to a cohesive 1-month mini-`روزنگار` matching the full `روزنگار` screen's Saturday-first weekday labels (`ش`, `د`, `چ`, `ج`) and Shamsi month gap beside Streak and Annualized Pace.

**Blocked by:** 01: Native Stack Navigation Shell and Shared App State, 05: Split-Month Shamsi Heatmap Engine and Lifetime Total

**Status:** ready-for-agent

- [ ] When `pace.mode === 'calibration'` (including Day 0 before first completion), Home renders the 7-day current-week card displaying Streak, `سنجش روند (X از ۷)`, `روزنگار ‹` link cue, and 7 labeled RTL weekday tiles (`ش ی د س چ پ ج`) with today's letter and tile outlined amber.
- [ ] Once `pace.mode === 'annualized'` (Day 8+ after first Completed Day), Home automatically graduates to the cohesive split 1-month card: mini-`روزنگار` on the RTL start showing the trailing 30 Logical Days in Saturday-first columns with subtle `ش / د / چ / ج` labels and separated Shamsi month blocks/headers, paired on the RTL end with `پیوستگی`, `روند سالانه` (`X ساعت در سال` + `C از W روز گذشته`), and `روزنگار کامل ‹`.
- [ ] Completing today's Daily Hour updates the bottom anchor immediately (lighting today's tile amber, updating Streak/Pace, and graduating to 1-month view when crossing out of Calibration).
- [ ] Tapping the bottom card navigates to the `روزنگار` route when idle, paused, or completed; during `Focus Mode` (`هنگام نشست`), the entire bottom card dims to `30%` opacity and ignores taps.
- [ ] Root-seam Jest tests verify Day-0/Calibration 7-day strip, automatic graduation to 1-month cohesive view, live completion update, and Focus Mode dimming/disable; `bun run check` passes cleanly.
