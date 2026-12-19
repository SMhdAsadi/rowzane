# 08: Performance and battery optimization

**What to build:** Keep Home responsive through countdown rolls, rapid corrections and completion while limiting the battery cost of a screen-on Daily Hour.

**Blocked by:** 03: Corrections and reset, 04: Completion and undo

**Status:** partial-device-verified

- [x] Measure release frame pacing on the M2007J20CG during ordinary rolls, rapid corrections and bloom. Record build, settings, sample windows, frame counts, missed deadlines and p95 separately from video capture. (Ordinary rolls and rapid corrections measured on release `ir.rowzane.app.lensqa` split arm64-v8a; live bloom window not re-measured in this session — see Comments.)
- [x] Investigate the study’s 21 ms running p95, including whole-second updates and GPU drawing. Target 60 FPS during interactions and verify improvements with repeated comparable samples. Document remaining misses.
- [x] Lower ambient redraw frequency only where imperceptible. Simplify shadows and volumetric light first, then reflections and grain, breathing and finally digit physics. Preserve legibility, timing and immediate input response.
- [ ] Compare 60-minute screen-on runs against v1.2 on the same phone at fixed brightness under comparable conditions. Accept at most one additional percentage point of drain, investigate through two, and simplify and retest above two. Report missing measurements explicitly.
- [x] Repeat observable timer and correction tests and compare matched device frames after optimization to verify timing, geometry and light quality.

## Comments

### 2026-12-19 — Release profiling & optimization (`M2007J20CG`, Android 12 / API 31, 120 Hz)

- **Build & device settings**: Release split APK (`arm64-v8a`, R8 + resource shrinking + Hermes release bundle) built from `release/1.3.0` via Gradle init script with `applicationIdSuffix ".lensqa"` (leaving dogfooded `ir.rowzane.app` v1.2.0 untouched). Display mode `1080×2400 @ 120 Hz` (`presDeadline=8.33 ms`), `screen_brightness=446`, `animator_duration_scale=1.0`, `transition_animation_scale=1.0`. No screen recording during timing samples.
- **Root cause (Android 12 `dumpsys gfxinfo framestats`, baseline `n=120` running frames)**:
  - GPU-bound: `IssueDraw -> SwapBuffers` was `5.18 ms med / 9.71 ms p90 / 12.39 ms p95`; `Total GPU (Issue -> GpuCompleted)` was `9.50 ms med / 14.43 ms p90 / 17.57 ms p95`. Cause: 9 overlapping elliptical `RadialGradient` shader `drawCircle` calls with non-uniform `canvas.scale()` per frame.
  - Per-frame Binder IPC: `HomeLensView.isSystemReducedMotion()` called `Settings.Global.getFloat(...)` twice inside every `onDraw`.
  - Redundant React updates: `RowzaneState.tsx` called `setNowMs(currentNow)` every 500 ms even when the whole-second countdown, phase, and logical day were unchanged.
  - Cold-GPU wake-up spikes: Top slowest frames in the 9 s running sample were spaced exactly `80 ms` apart (`LIGHT_UPDATE_MS = 80L`), spiking `IssueDraw -> SwapBuffers` to ~11 ms.
- **Changes made** (`HomeLensView.kt`, `RowzaneState.tsx`):
  1. Pre-baked `orangeGlow` and `amberGlow` into cached `128×128` `ARGB_8888` `Bitmap` textures (`128 KiB` total) drawn via bilinear-filtered `canvas.drawBitmap` with a reused `RectF`, eliminating per-fragment `RadialGradient` evaluation and per-flare `save/translate/scale/restore`.
  2. Cached `systemReducedMotion` on init, `onVisibilityAggregated(true)`, and relevant prop changes (zero `Settings.Global` IPC inside `onDraw`), and skipped redundant `present()` invalidations when props are unchanged.
  3. Lowered ambient breathing cadence (`LIGHT_UPDATE_MS`) from `80L` (12.5 Hz) to `160L` (6.25 Hz) between rolls (still 47 samples per 7.1 s sine breath cycle; full display refresh rate during start/resume, rolls, corrections, anticipation, and bloom).
  4. Skipped `setNowMs` in `RowzaneState.reconcileAt` when `phase`, `remainingSeconds`, and `displayLogicalDayKey` are unchanged (0 re-renders/s idle/paused, 1/s running instead of 2/s).
- **Comparable `dumpsys gfxinfo` results (no video capture)**:

| Scenario | Build | Frames | Janky (deadline missed) | Legacy jank | p50 | p90 | p95 | p99 | Slow UI |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Running 9 s (run 1) | Baseline (`33c6157`) | 550 | 59 (10.73%) | 72.36% | 12 ms | 16 ms | 21 ms | 23 ms | 20 |
| Running 9 s (run 2) | Baseline (`33c6157`) | 546 | 42 (7.69%) | 63.92% | 11 ms | 14 ms | 20 ms | 22 ms | 7 |
| Running 9 s (run 1) | Bitmaps + cache (`80 ms`) | 586 | 43 (7.34%) | 41.81% | 11 ms | 14 ms | 20 ms | 22 ms | 19 |
| Running 9 s (run 2) | Bitmaps + cache (`80 ms`) | 587 | 49 (8.35%) | 63.20% | 11 ms | 14 ms | 20 ms | 22 ms | 6 |
| Running 9 s (run 1) | Optimized (`160 ms`) | 525 | 34 (6.48%) | 43.81% | 11 ms | 13 ms | 19 ms | 23 ms | 21 |
| Running 9 s (run 2) | Optimized (`160 ms`) | 522 | 31 (5.94%) | 59.96% | 11 ms | 14 ms | **15 ms** | 20 ms | 13 |
| Rapid corrections 2.5 s (4 taps) | Baseline (`33c6157`) | 326 | 9 (2.76%) | 80.37% | 13 ms | 17 ms | 18 ms | 22 ms | 5 |
| Rapid corrections 2.5 s (4 taps) | Bitmaps + cache (`80 ms`) | 314 | 6 (1.91%) | 41.40% | 11 ms | 13 ms | **14 ms** | 19 ms | 1 |
| Rapid corrections 2.5 s (4 taps) | Optimized (`160 ms`) | 324 | **2 (0.62%)** | 47.84% | 11 ms | 15 ms | **16 ms** | 19 ms | 1 |
| Paused 2 s | Optimized (`160 ms`) | **0** | 0 | 0% | — | — | — | — | 0 |

  - GPU histogram (`≥ 7 ms`): rapid corrections dropped from `82/326 (25.2%)` to `25/314 (8.0%)` at `80 ms`; running run 2 at `160 ms` had only `4/522 (0.8%)` frames `≥ 7 ms` (`99.2% ≤ 6 ms`).
  - Cold start `am start -S -W`: `384 ms` baseline → `305 ms` optimized.
  - Remaining misses: 120 Hz display vsync budget is `8.33 ms`, so occasional cold-queue ambient wake-ups after `160 ms` idle gaps still land around `15–19 ms` p95 on run 1.
- **Visual & automated verification**:
  - Matched device screenshots before vs after at ~45 min elapsed confirmed identical glow gradient, leading edge reflection, digit reflection tint, and slit bevel with no banding or clipping.
  - `npm run check` (`tsc --noEmit && eslint . && jest`): 29/29 suites, 194/194 tests passed.
- **Missing measurements (explicitly unverified in this session)**:
  - Paired **60-minute screen-on battery drain runs** against v1.2 at fixed brightness were not executed.
  - **Live bloom release sample** (`00:04` → settled) was not re-measured in this session (left on `lensqa` at `~10:30` paused).

