# 05: Split-Month Shamsi Heatmap Engine and Lifetime Total

**What to build:** Build and exhaustively verify the pure domain models powering Rowzaneh `1.1.0`'s cohesive proof surfaces: separated Shamsi month blocks (splitting boundary weeks cleanly across consecutive Shamsi months with transparent non-month padding cells), the 7-day current Shamsi week model for Calibration Period (`سنجش روند`), the trailing 30-Logical-Day split-month model for Home's graduated 1-month card, Persian weekday name formatting, and the `Lifetime Total` (`مجموعِ تو`) pure metric.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Pure `Lifetime Total` (`مجموعِ تو`) calculation derives `totalHours` (count of deduplicated `completedDays`) and `firstCompletedDayKey` (earliest Completed Day or `null`), plus formatted Shamsi start date with year (e.g., `۱۵ مهر ۱۴۰۵`).
- [ ] Pure 7-day current-week builder produces Saturday-first (`ش ی د س چ پ ج`) entries for the Logical Day's current Shamsi week with accurate `completed`, `today-incomplete`, `missed`, and `future` states.
- [ ] Pure split-month Shamsi Heatmap builder groups Logical Days into ordered Shamsi month blocks (newest month first for RTL rendering), where each month contains Saturday-first 7-row week columns and marks days outside that Shamsi month or after today as `empty` (transparent) so boundary weeks split cleanly across a visual month gap.
- [ ] Full `روزنگار` mode defaults to at least the last 3–4 Shamsi months and extends backward automatically to include the full Shamsi month of the earliest Completed Day; Home's graduated 1-month mode builds the trailing 30 Logical Days grouped by the same split-month block structure.
- [ ] Pure helper formats full Shamsi dates (`۱۸ آذر`) and Persian weekday names (`شنبه` through `جمعه`) for read-only tile inspection.
- [ ] Exhaustive pure domain unit tests verify month boundaries (29-, 30-, and 31-day Shamsi months), Jalaali leap years (`1399`, `1403`, `1404`), trailing 30-day splits across 1 or 2 Shamsi months, and `Lifetime Total` edge cases; `bun run check` passes cleanly.
