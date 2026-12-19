# 08: Performance and battery optimization

**What to build:** Keep Home responsive through countdown rolls, rapid corrections and completion while limiting the battery cost of a screen-on Daily Hour.

**Blocked by:** 03: Corrections and reset, 04: Completion and undo

**Status:** ready-for-agent

- [ ] Measure release frame pacing on the M2007J20CG during ordinary rolls, rapid corrections and bloom. Record build, settings, sample windows, frame counts, missed deadlines and p95 separately from video capture.
- [ ] Investigate the study’s 21 ms running p95, including whole-second updates and GPU drawing. Target 60 FPS during interactions and verify improvements with repeated comparable samples. Document remaining misses.
- [ ] Lower ambient redraw frequency only where imperceptible. Simplify shadows and volumetric light first, then reflections and grain, breathing and finally digit physics. Preserve legibility, timing and immediate input response.
- [ ] Compare 60-minute screen-on runs against v1.2 on the same phone at fixed brightness under comparable conditions. Accept at most one additional percentage point of drain, investigate through two, and simplify and retest above two. Report missing measurements explicitly.
- [ ] Repeat observable timer and correction tests and compare matched device frames after optimization to verify timing, geometry and light quality.
