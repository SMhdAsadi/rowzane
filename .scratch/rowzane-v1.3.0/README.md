# Rowzaneh 1.3.0 · Phase 2 handoff

**Fourth study · Light comparison · 19 December 2026.** Read the [review decisions](evaluation.md) before refining Home. The [roadmap](../../docs/ROADMAP.md) holds the agreed motion, sound, budgets and delivery sequence. The [glossary](../../GLOSSARY.md) distinguishes the Amber Slit from Glow. Read [ADR 0003](../../docs/adr/0003-logical-day-and-metrics-semantics.md) before changing timer behavior.

## Fourth study · Start here

Open [Compare Home](prototypes/compare.html) offline. Both versions share one timer, the same Persian copy, sample history, and Santur. **v1.2 Current** is an HTML reconstruction of the existing screen, including the static digits, slit above the countdown and completed badge. It does not run Android or reproduce the old notification sound. **v1.3 Study** is the fourth prototype, with a straight recessed opening under the rolling numerals, reflected amber light, a warmer finish and no dust. The user endorsed the return to Rowzaneh’s visual identity. Lens is the selected Home reference. Its moving highlight gives the line a clear destination. Use the theme accent `#F2A93B` for the completion message and as the reference for the slit. Keep the halo, reflections and bloom orange even where they overlap.

- The comparison opens on Lens, paused with 45 minutes elapsed. Press **F** to cycle through **Glow** (original), **Lens** (focused light at the moving edge) and **Veil** (broad reflections toward the digits). The URL remembers the treatment. The label “Glow” is unrelated to the historical metric فروغ.
- Watch the last four seconds for a continuous rise, quick lifts at two and one, and a bloom at zero. The message replaces the digits without shifting the slit.
- Select **30** under Elapsed to compare the half-lit line. Use the two version buttons or the left and right arrows. Press ادامه, then **Freeze time** to hold a second in Focus Mode. Unfreeze at 1× for real-time motion. To inspect ۱۰:۰۰ → ۰۹:۵۹, start the timer, then set Elapsed to 50:00.
- **Final 5 seconds** resumes at 1×. Try adding time or pausing before zero. A natural completion plays Santur once. Seeking directly to 60 minutes restores the completed scene silently. Use Listen first if the browser blocks audio.
- On a phone, open the sliders button for playback controls. H or a double tap on empty space toggles controls. Use the same gesture to restore them. The [standalone Home](prototypes/refinement/index.html) also supports arrow keys.
- [Home](prototypes/refinement/home.css) and [sample content](prototypes/refinement/home.js) reproduce the v1.2 layout with a fixed ۲۶ آذر fixture. The Home card shows Glow, annualized pace and a miniature Heatmap. The روزنگار preview includes Lifetime Total. [Numerals](prototypes/refinement/digits.css) and [lighting](prototypes/refinement/light.js) are specific to the fourth study. [Switching](prototypes/refinement/switch.js) changes presentation in place. [Comparison controls](prototypes/refinement/compare.js) live outside Home.

Rebuild the portable file and repeat the Chrome checks from the repo root. The export embeds the fonts, scripts, styles and Santur. Python 3 uses only its standard library. The tests require Playwright and local Chrome.

```sh
rtk proxy python3 -B .scratch/rowzane-v1.3.0/prototypes/refinement/bundle.py /tmp/Rowzaneh-Comparison.html
rtk proxy node .scratch/rowzane-v1.3.0/prototypes/refinement/verify.cjs
rtk proxy node .scratch/rowzane-v1.3.0/prototypes/refinement/verify.cjs /tmp/Rowzaneh-Comparison.html
```

## Original gallery · Preserved for comparison

Open [the gallery](prototypes/index.html) directly in Chrome. It runs offline without a server. For a single file to move to a phone, run the following from the repository root and open the resulting HTML in a browser with JavaScript enabled.

```sh
rtk proxy python3 .scratch/rowzane-v1.3.0/prototypes/export.py /tmp/Rowzaneh.html
```

- Choose [The Crack](prototypes/crack/index.html), [The Filament](prototypes/filament/index.html) or [The Horizon](prototypes/horizon/index.html). The gallery preserves the clock across designs. Each standalone page starts fresh with Bronze. The gallery also accepts `?variant=horizon` and the other folder names.
- Start with آغاز. Pause with درنگ and resume with ادامه. Adjust remaining time with ±۵. Confirm از نو while paused or شمارش از نو after completion. The gallery Reset control skips confirmation for testing.
- On mobile, tap the sliders icon. On desktop, use the left and right arrow keys to compare. Press H or double-tap empty space inside Home to hide or restore the controls. Escape also restores them. Full-screen support varies by browser.
- Scrub elapsed time or use 10× or 60× to inspect the color progression. Accelerated ticks skip the drum animation. Use 1× for judging motion. Scrubbing to the end silently restores a Completed Day. **Final 5 seconds** runs at 1× and triggers the bloom and selected sound. Try pausing and adding time during anticipation.
- Use Listen to audition [Bronze](prototypes/audio/bronze.wav), [Santur](prototypes/audio/santur.wav) and [Dawn](prototypes/audio/dawn.wav). A browser may require this tap before allowing completion audio. Vibrate is an opt-in approximation on browsers that expose vibration. Reduced motion follows the system initially and suppresses rolls and dust.

## Where the work lives

Each folder owns its HTML, CSS and Canvas 2D scene. All three share [timer behavior](prototypes/shared/timer.js), [typography](prototypes/shared/base.css) and [gallery controls](prototypes/shared/gallery.js). See the [interface notes](prototypes/CONTRACT.md) when editing a scene. The prototypes use the repository’s Vazirmatn fonts and Persian copy. The sample metrics and mini Heatmap are illustrative. Settings and روزنگار open preview dialogs. State lives only in memory.

The [audio generator](prototypes/audio/generate.py) uses Python’s standard library. Rerunning it regenerates all three WAVs. Each is 2.56 seconds, mono 24 kHz 16-bit PCM, 122,924 bytes, measured at −23.1 LUFS integrated. True peaks for Bronze, Santur and Dawn were −5.3, −2.0 and −3.4 dBFS respectively. Only the chosen sound will ship.

## Verification

Chrome on desktop opened the gallery from disk. All three completed a simulated Daily Hour at 60×. The interaction checks covered running scene switches, pause and resume, corrections at both limits, reset, undo, scrubbing, speeds, reduced motion, dust, audition and one playback per natural completion. Compact and larger phone viewports were inspected, including 320 × 568. The single-file export loaded local fonts, switched scenes and played embedded audio. Browser playback events confirm playback, while timbre and sustained calm await human evaluation.

To repeat the interaction checks with Chrome and a Node-resolvable Playwright installation, run the following. There is no runtime dependency on Playwright.

```sh
rtk proxy node .scratch/rowzane-v1.3.0/prototypes/verify.cjs
```

## Next session

**Begin with the [grilling session](HANDOFF.md).** Use the notes below as context for the discussion and subsequent Android feasibility work.

1. Continue from the [first review](evaluation.md). Santur is selected. Drop dust and The Horizon. Preserve the three original studies and their audition controls as built.
2. Round 8 confirmed all six details. Use Lens with Santur as the Home visual reference. Both flame trials were rejected. Verify glyphs, finish geometry and performance on Android.
3. Validate the renderer and notification upgrade path on Android before committing to an architecture. Native haptic fidelity, system preferences, background and locked-screen completion, 04:00 rollover, TalkBack, large text, real insets, frame pacing and battery use require device testing. The HTML studies simulate a single day in the foreground.
4. Use the roadmap budgets. The v1.2.0 local release baseline was 21.03 MiB ARM64, 15.98 MiB ARM32 and 24.83 MiB for the dual-ABI AAB. The revised ARM64 target is about 35 MiB and the chosen chime has a 500 KiB budget. ARM32 retains its 20 MiB target with review above 23 MiB.
5. After feasibility, write the implementation spec and separate issues following [the local tracker](../../docs/agents/issue-tracker.md). Production React Native and Kotlin files remain unchanged in this phase.
