# 03: Focus Mode Dimming and Glowing Amber Slit

**What to build:** Deliver Rowzaneh's signature dark-room atmosphere: a thin horizontal glowing amber slit (`روزنه`) rendered with `react-native-svg` in the Focus Core that fills smoothly right-to-left as the Daily Hour progresses, paired with Focus Mode (`هنگام نشست`) layout containers that smoothly dim the Top and Bottom zones to `30%` opacity while a Sitting is actively running and return them to `100%` opacity whenever idle, paused, or completed.

**Blocked by:** 02: Sitting Start, Pause, Resume, and Timestamp Persistence

**Status:** ready-for-agent

- [ ] Focus Core renders a thin horizontal glowing amber slit (`#F2A93B` core with soft warm halo over `#181B22` / `#252A34` track) using `react-native-svg` that fills right-to-left proportionally from `0%` at `۶۰:۰۰` to `100%` at `۰۰:۰۰`.
- [ ] Top Quiet Header zone and Bottom Proof & Horizon zone are wrapped in Focus Mode containers using React Native's built-in `Animated` API that smoothly transition to `0.3` opacity while a Sitting is running and back to `1.0` opacity when idle, paused, or completed.
- [ ] Focus Core (amber slit, countdown digits, and primary button) remains at full `1.0` opacity during Focus Mode.
- [ ] The entire single-screen layout (~10% top / ~50% middle / ~40% bottom) fits comfortably without vertical scrolling and preserves space for the Bottom Proof & Horizon cards and Heatmap.
- [ ] Root-seam Jest tests verify Focus Mode dimming state transitions (idle → running → paused → running) and slit progress updates as time elapses.
- [ ] `bunx tsc --noEmit` and `bun run test` pass cleanly.
