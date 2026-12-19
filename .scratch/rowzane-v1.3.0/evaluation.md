# Light studies · Review and refinement

## First review · 18 December 2026

**Cohesion takes priority over novelty.** The user found the first studies more visually expressive, but the surrounding interface changed so much that Home felt disconnected from the rest of روزنه. The straight Amber Slit connects the launcher, notification, Welcome and Home. Losing that shape would weaken the identity of the whole app.

| Element | User feedback and decision |
| --- | --- |
| Santur | Selected as the completion chime. Retain the original [WAV](prototypes/audio/santur.wav) and [generator](prototypes/audio/generate.py). |
| The Crack and The Filament | Both compelling starting points. The visual finish falls short. Leave the jagged path and hanging curve behind. |
| The Horizon | Rejected. No further iterations. |
| Progress | Keep the new position below the digits. Restore the long, straight horizontal line. |
| Countdown | Keep the rolling effect. The user saw clipped digits in both remaining studies. Resolve that in the next prototype. |
| Dust | Remove. Its contribution was too small to justify keeping it. |
| Surrounding UI | Preserve the existing app’s character across screens. The earlier freedom to redesign all of Home is superseded. |

The feedback was qualitative. No viewing duration, device or numerical scores were reported. Keep the [three studies](prototypes/index.html) available for reference.

### Clipping check

In Chrome with Vazirmatn Bold at 100 px, the ink of ۳ measured 60.69 px across. The [shared digit window](prototypes/shared/base.css) is only 59 px at that size and clips overflow. This reproduces one horizontal cut in both studies. Check the other glyphs during motion as well. Size the slots from the widest tabular advance, allow room for ink and highlights, and constrain the rolling motion vertically.

## Fourth study · Confirmed in round 8

The user approved all six decisions on 18 December 2026.

1. **Q54 · Home.** Reproduce v1.2 components, spacing conventions, colors and typography. Concentrate the changes on the timer.
2. **Q55 · Material.** Make the slit look like a precision opening in a smooth, dark surface with finely lit edges. Use the launcher icon as the reference.
3. **Q56 · Progress.** Keep the bright core straight and proportional, filling from right to left. Allow a softer halo beyond its boundary.
4. **Q57 · Numerals.** Retain white Vazirmatn Bold. Add slight depth and a restrained amber reflection from below. Preserve the silent roll.
5. **Q58 · Atmosphere.** Keep light near the slit and digits. Expand its reach gradually as completion approaches. Fade to the existing cool `#0E1014` surface.
6. **Q59 · Comparison.** Switch between v1.2 and the fourth study at identical timer states.

### Visual checks

Start with [Home](../../src/components/RowzaneScreen.tsx), the [current timer](../../src/components/FocusCore.tsx) and the [existing palette and typography](../../src/theme/tokens.ts). Compare with v1.2 at identical times and states. Keep the header, spoken hint, correction icons, primary button states, proof card and mini Heatmap familiar.

Borrow the sense of depth from The Crack and the fine luminous edge from The Filament. The [launcher foreground](../../android/app/src/main/res/drawable/ic_launcher_foreground.xml) already pairs a cool dark surface with warm diffusion. [Welcome](../../src/components/RulesManifesto.tsx) uses the same [Amber Slit](../../src/components/AmberSlit.tsx) as Home. The [notification icon](../../android/app/src/main/res/drawable/ic_timer_notification.xml) reduces that idea to a single horizontal stroke.

- Keep the line’s physical length constant. Its bright core fills from the right in exact proportion to elapsed time. At 15 minutes the right quarter is lit. At 45 minutes the right three quarters are lit. The surrounding light can spread farther, while the boundary stays legible.
- At start, light the right edge immediately without suggesting that minutes have elapsed. Let the halo breathe gently. Pause keeps the boundary fixed. Corrections move the boundary and redirect the lighting. Keep the completion bloom centered on the line.
- Try the existing Vazirmatn Bold digits with a restrained warm reflection along their lower edges. Check all ten glyphs, including at ۱۰:۰۰ → ۰۹:۵۹ and during corrections. Use stable spacing and a still colon.
- Compare the fourth study alongside Welcome and Settings before evaluating the effects in isolation. Require a convincing result in the browser before selecting an Android renderer. A platform change alone cannot guarantee better finish.

## Review the fourth study

[Open the offline comparison](prototypes/compare.html). The six decisions above are implemented for evaluation. The study uses 0.68 em digit slots with a 0.36 em fixed colon. At a 100 px font size, the 68 px slot accommodates the measured 67.87 px tabular advance. Chrome checks covered the ۱۰:۰۰ → ۰۹:۵۹ roll, switching with a frozen timer, the 50% progress value in both versions, interrupting the final seconds, one completion playback, undo, reduced motion and compact layouts from 320 × 568 to 430 × 932. These are browser checks. Android measurements are still pending.

### Fourth study feedback · 18 December 2026

The user said the study felt like Rowzaneh again and preferred it to v1.2. Preserve the familiar Home and the straight slit. The user asked for a smoother edge at completion and suggested exploring a burning light.

**Defect fixed.** The peak flare extended below the drawing surface. The light now fades to transparent at all boundaries before the bevel and core are drawn. The browser regression suite samples the top and bottom rows at peak bloom for Lens and Veil. Separate Chrome checks at 320 px and 1160 px found zero alpha on all four edges.

### Light comparison · 19 December 2026

The user rejected both continuous flame and the completion-only accent. Both have been removed. Keep the straight Amber Slit and explore depth in the reflected light.

In [Compare Home](prototypes/compare.html), press **F** to cycle through Glow, Lens and Veil at the same instant. Glow preserves the original diffuse field. Lens concentrates light at the advancing edge and catches the lower bevel. Veil spreads overlapping reflections toward the digits. Compare at 15, 30 and 45 minutes elapsed, then play **Final 5 seconds** with Santur. All three share a 320 ms rise and 4.88 second decay. Check whether the light competes with روزنهٔ امروزت روشن شد.

The offline study uses Canvas 2D. For Android feasibility, compare a small [AGSL shader on Android 13 and later](https://developer.android.com/develop/ui/views/graphics/agsl) against a simpler approach compatible with older supported phones. Measure frame pacing and battery use against the existing budgets before choosing a renderer.

### Home visual decision · 19 December 2026

Lens is selected. The focal point makes the right-to-left progress feel directed toward its destination. Keep Glow and Veil as references. No further Home visual studies are planned.

The previous finish narrowed the halo at three seconds and removed the action slot at zero, moving the slit 26 CSS pixels. The revised finish increases continuously from four seconds, with 120 ms lifts at two and one. It carries that intensity into the orange-amber bloom. The completion message occupies the digit box while the action slot stays in the layout. Chrome checks found no vertical movement at zero across five layouts.

### Android validation

- Does the study still feel like the same app as Welcome and Settings?
- With 15, 30 and 45 minutes elapsed, can you see exactly where progress ends? Does the light feel like it comes from the slit?
- Are all digits clear at rest, while rolling, and after rapid corrections? Does the motion remain calm during a full sitting?
- How does the bloom feel alongside Santur? Record any changes needed before using this as the Android reference.

Inspect idle, running, paused and completed states. Spend at least ten uninterrupted minutes at 1× to judge calm. Check compact screens, larger text and reduced motion. A design that loses visual continuity, legibility, timer reliability, offline privacy or acceptable performance needs revision regardless of its score.

### Original scorecard for reference

| Criterion | Weight | Crack | Filament | Horizon |
| --- | ---: | ---: | ---: | ---: |
| Emotional impact and distinctiveness | 30% | | | |
| Sustained calm | 25% | | | |
| Typography and interaction craft | 15% | | | |
| Legibility and accessibility | 15% | | | |
| Android feasibility and efficiency | 15% | | | |
| Weighted result | 100% | | | |
