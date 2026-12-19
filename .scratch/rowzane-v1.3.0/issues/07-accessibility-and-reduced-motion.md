# 07: Accessibility and reduced motion

**What to build:** Make the countdown, progress, actions and completion readable with TalkBack or larger text, and provide a calm experience when Android requests reduced motion.

**Blocked by:** 03: Corrections and reset, 04: Completion and undo

**Status:** ready-for-agent

- [ ] Expose one meaningful countdown without per-second announcements and independently readable Amber Slit progress. Avoid duplicate Canvas semantics. Replace the countdown with the completion message at zero.
- [ ] Keep controls reachable in logical focus order, including correction limits, reset and undo. Remove hidden actions from focus and preserve clear state cues beyond color.
- [ ] Verify readable Persian shaping, contrast in Focus Mode, system insets and enlarged text without clipping or obscuring actions.
- [ ] Honor reduced motion across Canvas and React Native. Update digits and pressed states immediately, keep light steady between progress changes and use a gentle completion transition without rolls, breathing or sharp lifts.
- [ ] Assert accessible values, disabled states and completion focus targets in App tests. Exercise TalkBack, larger text and reduced motion through a Sitting, correction and finish on the M2007J20CG.
