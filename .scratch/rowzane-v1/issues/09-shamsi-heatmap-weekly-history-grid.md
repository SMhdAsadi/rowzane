# 09: Shamsi Heatmap Weekly History Grid

**What to build:** Add the read-only Shamsi Heatmap (`روزنگار`) beneath the two metric cards in the dimmed Bottom Zone so users see tangible, quiet visual proof of their Daily Hours over months. Anchor the newest week on the right edge in RTL with Saturday (`شنبه`) on the top row, show 14–16 weeks by default with horizontal scrolling into older history, light up Completed Days (`روز روشن`) in warm amber, and outline today while still incomplete.

**Blocked by:** 03: Focus Mode Dimming and Glowing Amber Slit, 05: Binary Daily Hour Completion

**Status:** ready-for-agent

- [ ] Heatmap (`روزنگار`) renders in the Bottom Zone below the metric cards as a horizontally scrollable virtualized RTL list of week columns (7 tiles per column, Saturday `شنبه` on top row through Friday `جمعه` on bottom row, newest week anchored at the right edge).
- [ ] Displays 14–16 recent weeks by default within the single-screen viewport (no vertical scroll) and dynamically extends older week columns when `completedDays` contains history older than the default span.
- [ ] Renders distinct tile states: Completed Day (`روز روشن`) filled `#F2A93B`, incomplete today filled `#181B22` with a thin `#F2A93B` border, missed past days filled `#181B22`, and future slots in the current week left subtle/empty without looking like missed days.
- [ ] Tiles are strictly read-only (no tap tooltips, popups, or historical editing) and the entire Heatmap dims to `30%` opacity during Focus Mode (`هنگام نشست`).
- [ ] Completing today's Daily Hour lights up today's tile to `#F2A93B` immediately without requiring a restart.
- [ ] Pure domain tests verify Saturday-first week alignment across Shamsi months/years and week-span generation; root-seam Jest tests verify tile states on fresh install, historical completions, and live completion update.
- [ ] `bunx tsc --noEmit` and `bun run test` pass cleanly.
