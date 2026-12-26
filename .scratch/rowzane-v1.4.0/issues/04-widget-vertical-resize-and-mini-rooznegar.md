# 04: Responsive `horizontal|vertical` Android widget with mini `روزنگار`

**What to build:** Upgrade Rowzaneh’s single Android Home Screen Widget to support vertical resizing (`horizontal|vertical`, keeping `2×1` as the default drop size), adding a `4×2`+ dashboard layout with Glow, Lifetime Total, Pace, and a native mini `روزنگار` (7-day Shamsi strip during Calibration Period → trailing `4×7` 4-week Shamsi grid from day 8 onward), plus dual deep-link tap zones (`rowzane://home` vs `rowzane://rooznegar`).

**Blocked by:** 01 (for final `widget_orb_*.xml` Shamseh drawables)

**Status:** done

- [x] `rowzane_widget_info.xml` enables `android:resizeMode="horizontal|vertical"` while keeping `targetCellWidth="2"`, `targetCellHeight="1"`, and `minResizeHeight="40dp"`.
- [x] Single-row sizes (`height < 110dp`: `COMPACT`, `MEDIUM`, `EXPANDED`) preserve clean 1-row layouts using the new Shamseh drawables.
- [x] Multi-row sizes (`height >= 110dp`) render today’s Amber Slit + status on top and stats + mini `روزنگار` below:
  - `DASHBOARD` (`width >= 250dp`): Glow (Shamseh + `%`), Lifetime Total (`مجموعِ تو`), Pace (`سنجش روند` or `روند سالانه`), and a Saturday-first RTL Shamsi mini `روزنگار` graduating from a 7-day week strip during Calibration Period to a trailing `4×7` (28-day) grid from day 8 onward.
  - Narrow multi-row fallback (`width < 250dp`, e.g. `2×2`/`3×2`): clean 7-day strip + Glow + Lifetime Total without clipping.
- [x] Calibration Period, Annualized Pace, and Shamsi week/4-week tile states are computed natively in Kotlin from `WidgetStore.completedDays` across 04:00 Logical Day rollover with zero JS wakeups; shared Persian labels live in `src/copy/widget.fa.json`.
- [x] Tapping the timer/status zone opens Home (`rowzane://home`), and tapping the `روزنگار`/stats zone opens `Rooznegar` (`rowzane://rooznegar`) with Home below it on the stack so Back returns cleanly to Home.
- [x] Native Kotlin unit tests (widget layout sizing, Calibration vs. Annualized Pace, 7-day & `4×7` Shamsi grid generation across 04:00 rollover) and RN navigation tests pass.

## Comments

- Added `rowzane_widget_dashboard.xml` (`4×2`+ with Calibration 7-day strip and trailing `4×7` Shamsi grid), `rowzane_widget_tall_compact.xml` (`2×2`/`3×2` fallback), and 4 vector tile drawables (`widget_tile_{completed,today,missed,future}.xml`).
- Added native `widgetPace`, `saturdayFirstWeekday`, `widgetFourWeekGrid`, `widgetCurrentWeek`, `WidgetSize.forBounds`, and dual deep-link `PendingIntent`s (`rowzane://home`, `rowzane://rooznegar`) synced via `src/copy/widget.fa.json` and `AppNavigator.tsx`.
- **Verification:** `tsc --noEmit`, `eslint .`, Jest (`30/30` suites, `199/199` tests), and Gradle `:app:testDebugUnitTest` all passed.
