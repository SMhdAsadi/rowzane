# Rowzaneh 1.3.0 · Light, motion and feedback on Home

**Status:** ready-for-agent

## Problem Statement

When I glance at Home during my Daily Hour, I want to see how far I’ve come without breaking concentration. The static countdown tells me the time, but small changes are easy to miss. When the hour ends, the default Android sound is hard to distinguish from other alerts. I want a clear finish that feels like روزنه, even when my phone is locked.

## Solution

Keep the familiar Home screen. Let the white Persian countdown roll quietly above the Amber Slit. A focused orange reflection travels left with accumulated progress and warms the lower edges of the digits. In the final seconds the light gathers, blooms once and settles. The words **روزنهٔ امروزت روشن شد** take the place of the digits without moving the surrounding screen. Android delivers a single completion alert with Santur and a gentle double pulse when settings allow.

## User Stories

### Reading the Daily Hour

1. As a first-time user, I want a quiet Home after Welcome, so that my first tap on آغاز brings the room to life.
2. As a returning user, I want the familiar controls, spoken hint and proof card in their usual places, so that I can start without relearning Home.
3. As a reader of Persian, I want all ten numerals to stay recognizable while rolling, so that I can read the time through a minute change.
4. As a user checking progress at a glance, I want a clear edge between the lit and unlit portions of the Amber Slit, so that I can judge the fraction completed.
5. As a user working across several Sittings, I want the slit to retain all credited minutes, so that I see progress toward the whole Daily Hour.
6. As a user checking Glow, I want it to keep measuring consistency across Logical Days, so that I can distinguish it from today’s progress.

### Working and making corrections

7. As a user starting a Sitting, I want the timer to start on my tap, so that the opening animation costs me no time.
8. As a user in Focus Mode, I want quiet movement and silent ticks, so that I can concentrate with Home visible.
9. As a user taking a break, I want the light to soften in place, so that I can tell the timer has paused without losing sight of progress.
10. As a user resuming a Sitting, I want the light to return at the saved position, so that I can pick up where I left off.
11. As a user correcting an interruption, I want each accepted five-minute change to update the countdown and light together, so that I can verify the correction.
12. As a user tapping several times quickly, I want the latest value to take effect immediately, so that I never wait for earlier animations.
13. As a user near a correction limit, I want unavailable actions to stay still and silent, so that I can tell when a tap had no effect.
14. As a user pausing from the notification, I want Home to reflect the actual pause, so that a delayed screen update cannot cost me progress.
15. As a user returning from another screen or unlocking my phone, I want the current time and light immediately, so that I never watch missed seconds catch up.

### Finishing and starting again

16. As a user watching the final seconds, I want the light to build continuously, so that the finish feels like one movement.
17. As a user pausing or adding time before zero, I want the finish to stop immediately, so that I never receive a false celebration.
18. As a user completing my Daily Hour on Home, I want the message to appear where I was looking, so that I can read it without a layout shift.
19. As a user who has finished, I want to see my updated progress and a warm, fully lit slit, so that I can recognize a Completed Day at a glance.
20. As a user away from Home, I want one recognizable completion alert, so that I know when my Daily Hour ends even with the screen off.
21. As a user returning to a Completed Day, I want the settled scene immediately, so that opening the app never repeats the celebration.
22. As a user who completed by mistake, I want confirmed undo to return quietly to an idle Daily Hour, so that I can start over deliberately.
23. As a user working through 04:00, I want my Sitting credited to the Logical Day I started in, so that my history remains accurate.
24. As a user finishing yesterday’s Sitting after 04:00, I want today’s آغاز available immediately, so that I can begin again during the celebration.

### Access and device preferences

25. As a TalkBack user, I want one readable countdown and accessible progress on demand, so that I can check time without hearing every tick.
26. As a user who enlarges text, I want the message and controls to remain legible and reachable, so that I can use Home at my preferred scale.
27. As a user sensitive to motion, I want Home to honor reduced motion automatically, so that I can follow progress without rolling or pulsing effects.
28. As a user who finds color differences difficult to perceive, I want explicit text and action cues, so that I can identify each timer state.
29. As a user who silences alerts or touch feedback, I want Android preferences respected, so that a Sitting never overrides my choices.
30. As a user who leaves Home visible, I want restrained battery use and my existing screen-awake preference preserved, so that I can finish a Daily Hour comfortably.
31. As an offline user, I want the typeface, light and chime available locally, so that the experience works without a connection.

## Implementation Decisions

### Ownership and timing

- Keep the existing App, Home, Focus Mode and timer boundaries. Home presents the current Sitting, remaining time, progress and visibility. The domain rules and Kotlin foreground service retain responsibility for credit, deadlines and alerts. Animation completion never advances the timer or writes history.
- Derive smooth light from fractional remaining time against the current deadline. Use the existing whole-second countdown for text. Reconcile native actions and elapsed deadlines before presenting the first visible frame. A pause arriving after the deadline still completes the Sitting.
- Animate a completion only when Home is visible and awake as the live deadline passes. Background completion, cold launch, restore, seeking and navigation back show the settled state directly. Stop continuous rendering when Home is hidden or the screen is off. Preserve the existing screen-awake opt-in.
- Keep the MMKV schema, backup format, derived metrics, widget synchronization and Persian copy conventions. Persist no animation state. The Amber Slit measures accumulated Daily Hour progress. Glow remains independent.

### Lens on Home

- Use the latest orange Lens study as the reference. Preserve the existing Home composition, controls, proof card and cool `#0E1014` surface. Keep the camera fixed.
- Render white Vazirmatn Bold Persian numerals with restrained reflection from below. Allow for the widest glyph and its ink during motion. Roll only changed digits, rightmost first, about 300 ms per digit with 30 ms stagger. Keep the colon stationary. Give minute changes slightly more weight. Ticks produce no sound or vibration.
- Place a straight, finely beveled Amber Slit below the countdown. Its length stays fixed. At 15, 30 and 45 elapsed minutes the bright core fills exactly one quarter, half and three quarters from the right. Only the softer light extends past the boundary.
- Concentrate the brightest point at the advancing left edge and reflect it along the lower lip. Broaden the reflection over the final 6% of progress. Move from deep copper through orange to amber. Use warmer orange layers where light overlaps to avoid a yellow cast. Fade the halo cleanly into the surface without hard edges.

### Interactions

| Event | Visible response | Native touch feedback |
| --- | --- | --- |
| آغاز | Count immediately. Light the right edge at 100 ms without implying elapsed minutes. Spread light at 300 ms, begin dimming secondary content at 600 ms, settle into Focus Mode by 1.5 s and begin subtle breathing by 3 s. | Soft, substantial thump |
| درنگ | Hold progress and color temperature, soften the light, stop breathing and restore supporting content. | Short click |
| ادامه | Rekindle from the current position over about 600 ms. | Lighter thump |
| Accepted ±۵ | Roll directly toward the corrected value in the direction of change. Ease the light over about 800 ms. | Tiny tick per accepted tap |
| Confirmed reset or undo | Apply the reset immediately. Return to ۶۰:۰۰ as the light recedes over about one second. | Silent, no warning vibration |

Retarget from the current appearance on every interruption. Never queue effects or lock controls. Preserve existing running and paused correction rules, the ۰۱:۰۰ floor, the ۶۰:۰۰ ceiling and the original Logical Day anchor. Keep the native deadline synchronized. Disabled actions give no feedback.

### Completion and rollover

- End breathing by ۰۰:۰۴. Increase intensity continuously through ۰۰:۰۳, with 120 ms lifts at ۰۰:۰۲ and ۰۰:۰۱. Carry full intensity into a 320 ms bloom followed by a 4,880 ms decay. A pause or extension accepted before zero cancels anticipation immediately.
- Replace the countdown with **روزنهٔ امروزت روشن شد** in `#F2A93B` inside the same box. Reserve the primary action’s space without leaving a hidden focusable button. The hint, slit, reset area and metrics retain their positions. Restore supporting content and reflect updated metrics. Keep the settled slit fully lit and warm.
- Only today’s completion can be undone after confirmation before 04:00. At rollover, open the new Logical Day idle and discard paused partial progress. A running Sitting stays anchored. If paused after crossing 04:00, discard the prior partial and show today idle.
- A 03:30–04:30 Sitting credits only the previous Logical Day. If Home is visible, celebrate and then ease back to today’s dormant ۶۰:۰۰. Keep today’s آغاز available throughout. Tapping it immediately takes over the scene. Never offer undo for yesterday. If completion happened offscreen, show today idle on return.

### Android feedback and accessibility

- Deliver one completion notification through the existing Kotlin timer service whether Home is visible, backgrounded or locked. Bundle only Santur as the default completion sound and request a gentle double pulse. Keep the ongoing notification quiet. Never trigger separate playback from Home.
- Set defaults when creating a new completion channel. Preserve existing channels, including their sound, vibration and blocked state. On Android versions without channels, use notification-level defaults for Santur and the pulse. Respect Android restrictions, permissions and user preferences. Use native touch feedback with simpler patterns where necessary.
- With reduced motion, update digits and pressed states immediately, keep illumination steady between progress updates and use a gentle completion transition. Omit rolls, breathing and sharp lifts.
- Expose one meaningful countdown value to TalkBack without per-second announcements. Keep slit progress independently readable. Replace countdown semantics with the completion message at zero. Preserve reachable controls, text cues, Persian shaping and sufficient contrast in Focus Mode. Allow room for larger text and real system insets.

### Renderer decision

Use **native Android Canvas** for v1.3. One hardware-accelerated Kotlin View draws the Persian digits, reflections, Amber Slit and bloom together. React Native owns Home layout, controls, accessibility, Focus Mode and the completion message. Pass the current phase, countdown, accumulated progress, deadline, motion preference and visibility to the view. Its frame callbacks only update presentation.

Keep Android 7.0 support and both release ABIs. Add no rendering dependency or Android 13-only shader requirement. Use the orange Lens study for visual acceptance. Keep the experiment’s fixture launcher, seeded history and forced screen-awake setting out of production.

## Testing Decisions

Test what a person can see, hear, feel or recover after reopening the app. Assert observable state and timing outcomes. Avoid assertions about drawing primitives, animation objects, component structure or a specific renderer.

### Automated behavior

Use the existing App test environment as the primary test boundary. It already provides a controllable clock, in-memory persistence, native timer events and user actions. Extend the existing completion, Focus Mode, Sitting adjustment, native timer, reset, undo and rollover tests. Reuse the domain tests for credit and correction rules.

- Drive start, pause, resume, repeated corrections, correction limits and notification pause. Check the displayed Persian time, accessible progress, available actions, native deadline and accepted touch feedback.
- Replace the v1.2 expectation of simultaneous ۰۰:۰۰ and a separate badge. Assert one completion message, no active countdown or phantom action, one credited Logical Day and correct state after remount.
- Exercise pause and extension during anticipation, a pause arriving just after the deadline, background completion, restoration and confirmed undo. Check that interrupted or restored states never trigger another completion.
- Cover both 03:30 rollover outcomes, immediate start during the prior day’s celebration and the absence of prior-day undo. Retain existing metrics, persistence, widget and screen-awake regression coverage.

### Physical acceptance

Use **only the M2007J20CG running Android 12 (API 31)** for Android checks. Record the build type, settings and observed results. Use the offline comparison for visual reference and the installed v1.2 app for the device baseline.

| Check | Evidence |
| --- | --- |
| Progress and typography | Matching captures at idle, 15, 30 and 45 minutes elapsed, including paused and running at 45. Inspect all ten digits, ۱۰:۰۰ → ۰۹:۵۹, rapid corrections and the endpoint. |
| Finish | Record four seconds through settled completion. Compare the four-to-three brightness change, both lifts, zero, peak and settled frames. Require no brightness dip, clipped halo or vertical jump. |
| Interruptions | Pause or extend before zero, undo, navigate away and return, and lock and unlock. Confirm immediate retargeting, no replay and no continuous rendering while hidden. |
| Feedback | Observe a live finish on Home, in the background and while locked. Expect one native alert when permitted and a visual celebration only on visible Home. Record the actual channel settings when judging Santur. |
| Accessibility | Exercise TalkBack, larger system text and reduced motion on the same phone. Check focus order, readable Persian text, controls and system insets. |

### Release measurements

- Target 60 FPS during interactions. Record frame pacing during rolls, corrections and bloom. Lower ambient frame rate only where imperceptible. Simplify shadows and volumetric light first, then reflections and grain, breathing, and finally digit physics. Preserve time accuracy and legibility throughout.
- Compare release APKs against v1.2 ARM64 at 21.03 MiB and ARM32 at 15.98 MiB. Target about 35 MiB and at most 20 MiB respectively. Review above 35 MiB ARM64 or 23 MiB ARM32. Santur is 122,924 bytes against a 500 KiB budget. Verify the release manifest still omits INTERNET.
- Compare 60-minute screen-on runs against v1.2 on the same phone at fixed brightness under comparable conditions. Accept up to one additional percentage point of battery drain. Investigate through two points. Above two, simplify and retest. Report missing measurements explicitly.

## Out of Scope

- The ten-minute viewing exercise, cross-screen design review, extra devices, emulators and notification upgrade test matrix.
- Notification channel migration work, a sound picker, new settings or playback that bypasses Android controls.
- Redesigning Welcome, Settings, Heatmap, the widget or icons. Additional compositions, flames, dust and alternative chimes remain outside production.
- Changes to the Daily Hour, Logical Day, Glow formula, persistence, backup behavior or offline privacy guarantees.

## Further Notes

The browser study simulates one foreground day. Its visual checks cannot establish Android performance, haptic quality or background delivery. Keep device observations separate from browser results. Single-phone testing leaves other Android versions and hardware unverified. Existing installations may retain their previous completion sound.

The [Android study](android-study/README.md) reproduced Lens on the M2007J20CG with about 0.12 MiB added per ABI. Ordinary countdown frames took 21 ms at the 95th percentile in both samples. Skipping alternate refreshes increased missed deadlines. Profile whole-second updates and drawing costs in production. Consistent 60 FPS, battery drain and physical feedback quality remain unverified.
