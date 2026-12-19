# Rowzaneh v1.3 · From Lens to Android

## Current scope · 19 December 2026

Read the [v1.3 spec](spec.md) first. The [Android study](android-study/README.md) records the isolated Canvas experiment. Production integration and tickets remain pending. The original brief below is historical.

The user dropped the ten-minute viewing test, cross-screen review and notification upgrade test matrix. Use the physical M2007J20CG for all Android checks. Skip emulators and additional device profiles. These decisions supersede the earlier review requirements below and in the roadmap.

The spec carries forward the recommendations for Q60, Q63 and Q65–67. Keep orange Lens, the fixed layout and Santur. Default new completion channels to Santur and leave existing channels alone. Upgraded users may retain their old sound. Coverage of other phones, Android versions and upgrade configurations remains unknown.

The user selected native Android Canvas after the phone experiment. Use the spec for production acceptance and the study for matched frames and measurements. Keep the fixture isolated. Ordinary countdown pacing, battery drain, accessibility, physical feedback and lifecycle behavior still need verification.

## Original pre-session brief (historical)

**Start with a grilling session.** Use the `grilling` skill to stress-test the v1.3 plan with the user before writing code, installing dependencies or choosing a renderer. Read the references below, then ask the first round of questions and wait for answers.

Treat Lens, Santur and the fixed completion layout as settled. Focus on what remains open, including how to evaluate the latest orange treatment, which devices and Android upgrade scenarios matter, and what evidence would justify a renderer choice. Resolve factual questions from the repository first. Group independent decisions into numbered rounds, recommend an answer for each and use the replies to guide follow-ups.

Finish the session by recording decisions, unresolved risks and the agreed scope of the first feasibility experiment. Leave implementation for a subsequent step.

The user chose Lens and Santur. The latest requested change shifted the light and completion text toward the app’s orange accent. That revision is implemented in HTML and browser-tested. The user hasn’t yet commented on the recolor. Keep it as the working reference. Production React Native and Kotlin are unchanged.

The reference files live on `release/1.3.0` under `.scratch/rowzane-v1.3.0/`. Follow `AGENTS.md`, including RTK and the codebase-memory skill for structural exploration. No GitLab access is needed.

## See the target first

1. Open [Compare Home](prototypes/compare.html) offline and select **v1.3 Study → Lens**. The repository contains the latest orange treatment. To generate a portable HTML copy, use the commands at the end of this document.
2. The clock opens paused at 45 minutes elapsed, showing `۱۵:۰۰`. Resume to see the leading highlight. Press **Final 5 seconds** and watch through settlement. Compare the start, pause, resume and repeated corrections. The v1.2 panel is an HTML reconstruction. Use the real app for the device baseline.
3. Read the [roadmap](../../docs/ROADMAP.md), [design notes](README.md), [review history](evaluation.md) and [Logical Day rules](../../docs/adr/0003-logical-day-and-metrics-semantics.md). The roadmap still lists Phase 2 as active. Cross-screen continuity and ten uninterrupted minutes at 1× remain human review items. Record actual observations separately from automated results.

## Preserve these decisions

- Keep the familiar Home composition on `#0E1014`. White Vazirmatn Bold Persian digits roll above a straight, proportional right-to-left Amber Slit. Only changed digits roll, rightmost first, about 300 ms each with 30 ms stagger. Keep the colon still.
- The user liked that the bar appears to be reaching for the opposite end. Concentrate light at the advancing left edge, catch a reflection on the lower lip and soften it into a broad reflection over the last 6%. Keep the endpoint legible. Match `src/theme/tokens.ts` accent `#F2A93B` for the message. Use warmer orange in overlapping light layers to prevent a yellow cast.
- **Two regressions to guard against.** There was a brightness dip from four to three seconds and a 26 px vertical jump at zero. Use fractional time for light. End breathing by four seconds, brighten continuously, add 120 ms lifts at two and one, then carry full intensity into a 320 ms bloom and 4,880 ms decay. Replace the digits with **روزنهٔ امروزت روشن شد** in the same box. Reserve the action slot. The hint, slit, reset area and metrics must stay put.
- Pause or extension interrupts the finish immediately. A restored Completed Day stays warm and fully lit. Never replay the celebration on restore, seek or return from background. Keep the original studies archived. Both flame experiments, dust and the three alternative compositions were rejected. Glow and Veil are comparison controls only.

The visual source is [light.js](prototypes/refinement/light.js). See [home.css](prototypes/refinement/home.css), [digits.css](prototypes/refinement/digits.css), [home.js](prototypes/refinement/home.js) and [switch.js](prototypes/refinement/switch.js) for typography, geometry, motion and message placement. [timer.js](prototypes/shared/timer.js) simulates one foreground day. The app’s native timer and domain rules remain authoritative.

## Proposed Android feasibility work after grilling

1. Trace the existing Home, timer events, lifecycle, notification channel and feedback paths. Identify a minimal reversible way to drive the Android scene with repeatable states. Capture the existing app first. Evaluate the simplest viable renderer against the reference. Skia and Reanimated are candidates. Measure before adopting dependencies.
2. Capture side-by-side frames at idle, 45 minutes paused and running, four through zero seconds, peak bloom and settled completion. Check real insets, compact screens, Persian shaping, large text, reduced motion and TalkBack. Expose one meaningful countdown without per-second announcements. Check rapid corrections, pause during the finish, undo and return from background. Stop rendering when hidden or screen-off.
3. Verify one native completion alert with [Santur](prototypes/audio/santur.wav) and gentle double pulse in foreground, background and locked states. Only celebrate visually on live visible completion. Test fresh installs and notification channel upgrades, preserving customizations and system restrictions. Avoid duplicate playback. Check a 03:30–04:30 Sitting credits the prior Logical Day and today’s start remains available.
4. Record device, build type, frame pacing, per-ABI release size and battery evidence. Target 60 FPS on mid-range hardware. v1.2 ARM64/ARM32 baselines were 21.03/15.98 MiB. Targets are about 35/20 MiB, with ARM32 review above 23 MiB. Santur is 122,924 bytes against 500 KiB. Compare 60-minute screen-on runs against v1.2 on the same physical phone at fixed brightness. Up to one extra percentage point is acceptable. Investigate through two points, simplify and retest above two. Label unavailable measurements explicitly.
5. Return a renderer recommendation with screenshots, measurements, tradeoffs and outstanding device checks. After feasibility, write `spec.md` and separate `issues/NN-slug.md` files here per the [local tracker](../../docs/agents/issue-tracker.md). Keep production delivery separate from the experiment.

## Reproduce the browser baseline

Both the repository comparison and standalone Amber export passed Chrome checks. These cover the HTML behavior only. Run from the repo root on this Mac with Chrome installed.

```sh
export NODE_PATH="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules"
REF=.scratch/rowzane-v1.3.0/prototypes/refinement
rtk proxy node "$REF/verify.cjs"
rtk proxy python3 -B "$REF/bundle.py" /tmp/Rowzaneh-Amber.html
rtk proxy node "$REF/verify.cjs" /tmp/Rowzaneh-Amber.html
```
