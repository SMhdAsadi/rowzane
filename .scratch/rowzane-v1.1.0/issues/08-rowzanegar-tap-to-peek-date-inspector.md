# 08: Rooznegar Read-Only Tap-to-Peek Date Inspector

**What to build:** Add a quiet, read-only tap-to-peek bar above the full Shamsi Heatmap inside `روزنگار` so users can inspect any past day's exact Shamsi date, weekday, and completion status without popups or historical editing. Default the peek bar to today's Logical Day (`روز روزنه`) so it is immediately meaningful upon opening the screen.

**Blocked by:** 07: Dedicated Rooznegar Screen (Metrics, Plain-Sight Rules, Separated-Month Heatmap)

**Status:** ready-for-agent

- [ ] Above the Shamsi Heatmap, a calm peek bar displays the active inspected day's Shamsi date (e.g., `۱۸ آذر`), completion status (`روز روشن`, `امروز هنوز روشن نشده`, or `روز خاموش`), and Persian weekday name (`شنبه` through `جمعه`).
- [ ] Before any tile is tapped, the peek bar defaults to today's Logical Day (`امروز هنوز روشن نشده` when incomplete, `روز روشن` when completed) alongside a subtle `برای تاریخ، روی هر روز بزن` hint in the Heatmap footer.
- [ ] Tapping any non-empty tile (completed, missed, or today) selects it with a crisp subtle highlight ring and updates the peek bar to that tile's Shamsi date, weekday, and status; tapping the already-selected tile returns selection to today.
- [ ] Tapping transparent `empty` boundary/future slots does nothing, and no editing or modal popup is ever triggered.
- [ ] Root-seam Jest tests verify default today peek state, selecting completed and missed past tiles, deselecting back to today, and ignoring empty slots; `bun run check` passes cleanly.
