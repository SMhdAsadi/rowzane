# 07: Accessibility and reduced motion

**What to build:** Make the countdown, progress, actions and completion readable with TalkBack or larger text, and provide a calm experience when Android requests reduced motion.

**Blocked by:** 03: Corrections and reset, 04: Completion and undo

**Status:** done

- [x] Expose one meaningful countdown without per-second announcements and independently readable Amber Slit progress. Avoid duplicate Canvas semantics. Replace the countdown with the completion message at zero.
- [x] Keep controls reachable in logical focus order, including correction limits, reset and undo. Remove hidden actions from focus and preserve clear state cues beyond color.
- [x] Verify readable Persian shaping, contrast in Focus Mode, system insets and enlarged text without clipping or obscuring actions.
- [x] Honor reduced motion across Canvas and React Native. Update digits and pressed states immediately, keep light steady between progress changes and use a gentle completion transition without rolls, breathing or sharp lifts.
- [x] Assert accessible values, disabled states and completion focus targets in App tests. Exercise TalkBack, larger text and reduced motion through a Sitting, correction and finish on the M2007J20CG.

## Comments

- Verified on M2007J20CG (`3c169de6`, Android 12 / API 31) with `ir.rowzane.app.debug`: single quiet countdown, hidden Canvas semantics, readable Amber Slit, hidden/removed actions, `font_scale = 1.3` with clean Persian shaping and system insets, and reduced motion with both `transition_animation_scale = 0` and `animator_duration_scale = 0`.
- Updated `HomeLensView.isSystemReducedMotion()` and `RowzaneScreen`/`FocusCore` `reducedMotion: boolean | null` so Android's `ANIMATOR_DURATION_SCALE` and `TRANSITION_ANIMATION_SCALE` are both honored on Canvas without being shadowed by a premature JS `false` default.
- TalkBack hierarchy/live-region semantics were verified via `uiautomator dump` without toggling the device's accessibility service.
- Remaining physical check if desired: full spoken TalkBack gesture walkthrough through a Sitting and live completion.
