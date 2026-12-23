# Rowzaneh (`روزنه`) — Product Roadmap

> **Living document.** Drop raw ideas into **Inbox / Backlog**, promote only a tight, cohesive slice into the **Active Release**, and delete or move finished items to **Shipped**.

---

## Active Release: `v1.3` — Sensory Craft & Atmosphere

**Phase 2 · Design refinement.** [First review](../.scratch/rowzane-v1.3.0/evaluation.md) complete. Santur is selected. The [fourth prototype and v1.2 comparison](../.scratch/rowzane-v1.3.0/prototypes/compare.html) share a clock. The user endorsed the return to the existing visual identity. Both flame trials were rejected. Lens is the locked Home visual reference. Its brightest point follows the advancing edge toward the left. Glow and Veil remain available for comparison only. The study places the straight Amber Slit below the rolling countdown. Next, run the [grilling session](../.scratch/rowzane-v1.3.0/HANDOFF.md) to resolve open decisions before Android feasibility work. See the [design notes](../.scratch/rowzane-v1.3.0/README.md) and [original gallery](../.scratch/rowzane-v1.3.0/prototypes/index.html).

### Agreed direction

- Pair the mechanical precision of *Not Boring Timer* in the Persian countdown and controls with a luminous amber slit in a quiet, dark room.
- Prioritize continuity with the existing app over visual novelty. Keep Home recognizable alongside Welcome, Settings, the dedicated Heatmap and the Android Home Screen Widget. Leave those surfaces, onboarding and the icons unchanged. Defer new productivity features and themes.
- Preserve the timer rules, persistence schema, Glow formula, backup behavior and offline privacy guarantees.
- Keep movement continuous and barely perceptible during Focus Mode. Reserve expressive motion for deliberate interactions and completion.
- Consider new rendering dependencies where the visual gain justifies the cost in app size and performance. Preserve offline operation and smooth playback on modest Android devices.

### Fourth prototype · Review decisions

[Round 8](../.scratch/rowzane-v1.3.0/evaluation.md) confirmed a direct v1.2 comparison using one clock. Preserve the existing controls, spacing, colors, proof card and typography. Give the straight slit a fine bevel inspired by the launcher icon. Its bright core fills proportionally from right to left. Let soft light reach the lower edges of white Vazirmatn Bold numerals and fade into `#0E1014`. Expand the halo as the hour progresses.

- Place the Amber Slit **below the countdown**. Preserve the long, straight horizontal line shared by Welcome and the app and notification icons. Keep accumulated progress readable at a glance.
- Keep the rolling Persian numerals. Verify all ten glyphs at rest and in motion on compact and larger phones. Match the Lens prototype’s finish and check for glyph clipping on Android.
- Retain the existing interface’s visual language around the timer. Keep atmosphere focused on the light and its effect on the digits. Drop dust, the landscape, the fractured path and the suspended curve.
- The Crack and The Filament are useful references. Neither was chosen as a complete design. The Horizon is out of consideration.

### Original three studies · Phase 1 brief

These were exploratory directions. The fourth prototype follows the review decisions above.

Vary the composition, materials, lighting and treatment of the Persian digits. Keep functionality, interactions, timing and sample data identical.

| Direction | Environment and Amber Slit | Countdown |
| --- | --- | --- |
| The Crack | Light escapes through a fissure in dark, textured stone | Carved, sculptural numerals |
| The Filament | A suspended thread of molten amber radiates over obsidian | Polished, dimensional numerals |
| The Horizon | A distant sunrise emerges from darkness | Softly illuminated numerals |

- Let the slit illuminate a textured, near-black environment. Use subtle grain, shadows, and reflected light on the numerals to give the room depth.
- Tie the light to accumulated Daily Hour progress across Sittings and corrections. Move from near darkness through deep copper at 15 minutes, orange at 30, and the app’s signature amber (`#F2A93B`) toward completion. The completion message uses that same accent. Completion brings a brief orange-amber bloom followed by lasting warmth. Glow continues to reflect consistency across Logical Days independently.
- Keep the existing Persian typeface for interface copy. The countdown may use bespoke, tabular Persian numerals (`۰–۹`) with sculpted edges and the rolling motion of a mechanical drum. Keep the digits free of boxes and exposed machinery.
- Give the primary action depth, a visible press, changing illumination, and tactile feedback. A single tap on `آغاز` ignites the slit as the room settles into Focus Mode.
- Bring the header, spoken hint, Glow, Lifetime Total, and miniature Heatmap into the same environment. Let them recede during Focus Mode while keeping their information accessible.

### Motion and interaction

Carry these timings into the fourth study. Keep the viewpoint fixed without sensor-driven parallax.

- **Countdown.** Roll only the changing digits, starting on the right with about 30 ms between digits. Each roll takes about 300 ms with minimal overshoot. Keep the colon still. Give minute changes slightly more weight than ordinary seconds. Ticks stay silent and produce no haptics.
- **Start.** On `آغاز`, depress the button, give a soft haptic, and start counting immediately. Ignite a point of light at 100 ms, spread light along the slit at 300 ms, and begin dimming secondary content at 600 ms. Settle into Focus Mode by 1.5 seconds and begin the slow breathing motion by 3 seconds. Keep controls responsive throughout.
- **Pause and resume.** On `درنگ`, preserve progress and color temperature. Let the light dim slightly, breathing subside and supporting content return. Rekindle the light over about 600 ms on `ادامه`.
- **Corrections.** Give each accepted `+۵` or `-۵` tap a light tactile click. Roll directly toward the corrected value in the direction of the change. Ease the light toward the updated progress over about 800 ms, retargeting immediately on repeated taps.
- **Final seconds.** Fade out breathing by `۰۰:۰۴`. Increase light continuously through `۰۰:۰۳`, with quick lifts at `۰۰:۰۲` and `۰۰:۰۱`. Carry that brightness into the bloom. Replace the digits with the completion message in place and preserve the action slot so the slit stays fixed. Cancel the sequence immediately on pause or extension. At actual completion, pair a single amber bloom with one chime and gentle tactile feedback. Settle over 4–6 seconds.
- **Completed Day.** Replace the countdown with `روزنهٔ امروزت روشن شد` and bring the updated Glow and Lifetime Total forward. Keep the slit fully lit and the room warm while viewing the Completed Day. Reopening Home restores the scene without replaying the celebration.

### Interruptions and Logical Day boundaries

- **First visit.** Show the same dormant Home after Welcome as at the start of any Logical Day. Let the first tap on `آغاز` reveal the lighting.
- **Return to Home.** Show current remaining time and lighting on the first visible frame. Resume ambient motion without replaying missed transitions.
- **Interruptions.** Apply accepted actions immediately. Redirect in-flight animations from their current appearance toward the latest state without queuing effects or locking controls.
- **04:00 rollover.** Follow [Logical Day rules](adr/0003-logical-day-and-metrics-semantics.md). A Sitting running from 03:30 to 04:30 credits the prior Logical Day. If Home is visible, play the full celebration and ease back to the new Logical Day’s dormant room at `۶۰:۰۰`. Keep today’s start action available throughout. If tapped, start immediately and let the new Sitting take over the scene.
- **Undo.** After confirmation, reset the current Logical Day immediately and let the light recede over about one second as `۶۰:۰۰` returns. Keep the transition silent and free of warning haptics.

### Sound and haptics

- **Chime.** Use [Santur](../.scratch/rowzane-v1.3.0/prototypes/audio/santur.wav) for completion. Bundle this single offline sound. Keep Bronze and Dawn in the original gallery for comparison.
- **Touch.** Give `آغاز` a soft, substantial thump, `درنگ` a short click, `ادامه` a lighter thump, and accepted corrections a tiny tick. Keep disabled controls silent and still. Prefer native Android feedback and simplify patterns on less capable devices.
- **Completion.** Let the native timer deliver one alert with the chime and a gentle double pulse, subject to Android preferences. Use the same alert when Home is visible, the app is in the background, or the phone is locked. Play the visual celebration only when Home is visible at completion.
- **Preferences.** Respect Android sound, vibration, touch feedback and notification settings. Use the selected chime by default on new installs. Preserve existing customizations on upgrade. Test whether unchanged notification channels can safely adopt the new default. Never bypass notification restrictions with separate playback. Keep Settings unchanged.

### Prototype comparison

- Keep the offline gallery in version control under `.scratch/rowzane-v1.3.0/prototypes/`. Use `index.html` for the gallery, `crack/`, `filament/` and `horizon/` for standalone designs, `shared/` for common assets and behavior, and `audio/` for the chimes and their generation source. Load all resources locally.
- Run a complete Daily Hour in each design with all four timer states, corrections, animated lighting and digits, playable chimes, and representative Glow and Heatmap data. Use the app’s bundled Persian fonts and actual copy. Test realistic Android system insets and multiple screen sizes, including compact phones. On desktop, use a phone-sized viewport without a device frame.
- Hide the testing panel for full-screen mobile viewing. Include scene switching, a 0–60 minute slider, 1× / 10× / 60× playback, a jump to the last five seconds, chime selection, and a reduced-motion preview.
- Retain the dust toggle only in the archived three-way comparison. Omit particles from the fourth prototype and production.
- Allow WebGL and custom shaders in HTML. After choosing a design, measure a small Android implementation before selecting the production renderer. React Native Skia and Reanimated are candidates.

### Performance and accessibility

| Artifact | Target | Review above |
| --- | ---: | ---: |
| ARM64 APK | ~35 MiB | 35 MiB |
| ARM32 APK | ≤20 MiB | 23 MiB |
| Bundled chime | ≤500 KiB | 500 KiB |

- Target 60 FPS for interactions on a representative mid-range Android phone. Keep controls responsive and digit rolls smooth. Lower the ambient frame rate where imperceptible and simplify costly effects on less capable devices. Stop continuous rendering when the screen is off or the app is backgrounded.
- Simplify volumetric lighting and shadows first, followed by dynamic reflections and grain, breathing, then digit physics. Preserve the Persian countdown, Amber Slit, evolving color temperature, readable controls and timer accuracy throughout.
- Repeat 60-minute screen-on tests against v1.2 on the same physical phone at fixed brightness under comparable conditions. Keep the screen-awake preference unchanged. Accept up to 1 percentage point of extra battery drain. Investigate and optimize above 1 through 2 points. Above 2 points, simplify effects and retest before release.
- Require accessibility, timer reliability, offline privacy and acceptable performance regardless of the design score. If the chosen design falls short, simplify it first, then reconsider the runner-up if needed.
- Honor Android reduced motion automatically. Update digits and press feedback immediately, hold illumination steady between progress updates, omit particles, and use a gentle completion transition.
- Expose one meaningful countdown value to TalkBack without automatic announcements every second. Retain accessible slit progress, legible and reachable controls in Focus Mode, larger system text, and timer state cues independent of color and light.

### Delivery phases

1. **Creative exploration · complete.** Three interactive HTML studies and three original chimes are available in the offline gallery.
2. **Design selection and refinement · active.** Compare the fourth study directly with the current app. Check continuity across screens, then assess sustained calm after at least ten uninterrupted minutes at 1×. Record feedback in the [comparison sheet](../.scratch/rowzane-v1.3.0/evaluation.md). Use the refined study as the Android reference only after review.
3. **Android feasibility.** Validate rendering, performance, binary size, native feedback and notification upgrades on the refined design before choosing the production stack.
4. **Production delivery.** Write `spec.md` and individual vertical-slice tickets in `issues/` under `.scratch/rowzane-v1.3.0/`. Implement and run release QA.

---

## Inbox / Backlog (Unscheduled Ideas)

Add new ideas here anytime; pull into a release only when real feedback or priority justifies it.

- [ ] **Offline shareable milestone card** — Export a clean dark-mode progress image (e.g., 30 days / 100 hours + mini `روزنگار`) via Android Share sheet for organic word-of-mouth.
- [ ] **Single-line silent north star** — One optional muted line naming what the user’s Daily Hour is for (strictly one string, never project lists or tags).
- [ ] **Intentional manual offline-hour log** — Heavily gated way to log today’s hour if done without the phone.
- [ ] **Deep-Doze backup alarm tuning** — Revisit `setAndAllowWhileIdle` in `TimerForegroundService.kt` only if aggressive OEM ROMs report noticeable completion drift.
- [ ] **Desk-Mode Web/PWA companion** — Lightweight standalone web shell reusing `src/domain/` for Iranian iOS/desktop users (only if demand warrants it; note iOS Safari PWA background-timer/haptic limitations).
- [ ] **Free Iran-hosted OTA updates (`hot-updater` + ArvanCloud Object Storage & CDN)** — Bypass Cafe Bazaar's multi-day review queue for JS/asset-only releases using `hot-updater` (bare RN, no Expo) with a zero-server static manifest and bundles hosted on ArvanCloud S3 (free tier: 5 GB / 100k reads/mo) behind ArvanCloud CDN (free tier), structured with per-app bucket prefixes so the same setup is reusable across future apps. *Note: requires adding `INTERNET` / `ACCESS_NETWORK_STATE` permissions and updating the zero-network guardrail, `README.md`, and privacy docs before implementation.*
- [ ] **Ongoing notification progress bar** — Show a visual progress bar alongside the remaining time in the active `TimerForegroundService` notification so users can gauge their Daily Hour progress at a glance instead of reading digits alone.
- [ ] **Android Home Screen Widget improvements** — Expand the resizable widget layouts to surface recent history (e.g. mini `روزنگار` / recent days), Glow (`فروغ`), Lifetime Total (`مجموعِ تو`), and other key statistics directly from the home screen.
- [ ] **Guide / FAQ screen & contextual Glow (`فروغ`) explanation** — Keep the 4-card Welcome manifesto concise (optionally adding a mini `GlowOrb` visual anchor for `فروغ`), split the `Rules` screen (`روزنه در یک نگاه` in Settings) into a scannable Guide/FAQ covering Glow’s 5 tiers (`خاموش`–`تابان` with `GlowOrb` visuals and half-life intuition), `نشست` & `±۵` adjustments, 04:00 Logical Day (`روز روزنه`), Calibration Period (`سنجش روند`) vs. Annualized Pace (`روند سالانه`), `روزنگار`, and offline backup, and add just-in-time info cues/dialogs on `RooznegarScreen` so users understand metrics where confusion happens.

---

## Guardrails (Explicit Non-Goals)

Protect Rowzaneh’s edge across every release:
- **No customizable timer goals or Pomodoro intervals (25/5, 45/15):** Keep the fixed 60-minute Daily Hour (`یک ساعت خودت`) intact.
- **No streak freezes, rest-day tokens, or partial-hour credit:** Show recent consistency through Glow and cumulative progress through Lifetime Total.
- **No multiple projects, habits, tags, or task lists:** Stay a single quiet room.
- **No ambient soundscapes (rain, cafe, lo-fi):** Avoid APK bloat and audio-focus conflicts with the user’s own audio.
- **No cloud sync, accounts, ads, or `INTERNET` permission:** Keep zero-network privacy verifiable.
- **No light mode or multi-theme bloat:** Protect the dark-room + warm amber slit identity.

---

## Shipped

- **`v1.2.0`** — Glow (`فروغ`) replaced raw streaks on Home and `روزنگار`. Users can correct the remaining time by five minutes during an active or paused Sitting. The resizable Android Home Screen Widget shows the timer state and Glow, with Lifetime Total on wider layouts. It refreshes on timer events, reboot, and Logical Day rollover. [Spec](../.scratch/rowzane-v1.2.0/spec.md) · [Release verification](../.scratch/rowzane-v1.2.0/issues/06-release-version-bump-and-verification.md)
- **`v1.1.0`** — 3-surface calm architecture (Welcome manifesto, Home with spoken hints & dynamic 7-day→1-month proof card, dedicated `روزنگار` with split-month Shamsi heatmap & tap-to-peek, `تنظیمات`), offline JSON backup & union-merge restore, keep-screen-awake toggle, foreground completion alert fix, monochrome notification icon, direct notification `درنگ` action, `BOOT_COMPLETED` restoration, same-day undo, and notification permission recovery.
- **`v1.0.0`** — Core 60-minute Daily Hour timer, 04:00 Logical Day (`روز روزنه`) & Anchored Sitting, 7-day Calibration Period (`سنجش روند`), offline Android foreground timer, Cafe Bazaar & Myket launch.
