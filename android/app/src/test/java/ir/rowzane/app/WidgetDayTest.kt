package ir.rowzane.app

import java.util.Calendar
import java.util.GregorianCalendar
import java.util.TimeZone
import org.junit.Assert.assertEquals
import org.junit.Test

class WidgetDayTest {
  private val zone = TimeZone.getTimeZone("America/New_York")
  private fun march(day: Int, hour: Int) = GregorianCalendar(zone).apply {
    clear()
    set(2024, Calendar.MARCH, day, hour, 0)
  }.timeInMillis

  @Test fun logicalDayAndNextRolloverUseLocalFourAcrossDaylightSaving() {
    val before = march(10, 4) - 1
    assertEquals("2024-03-09", logicalDayKey(before, zone))
    assertEquals("2024-03-10", logicalDayKey(before + 1, zone))
    assertEquals(march(10, 4), nextRollover(march(9, 4), zone))
    assertEquals(march(10, 4), nextRollover(before, zone))
    assertEquals(march(11, 4), nextRollover(before + 1, zone))
  }

  @Test fun travellingEastRecomputesTheLogicalDayAndNextLocalRollover() {
    val now = march(11, 1)
    val london = TimeZone.getTimeZone("Europe/London")
    assertEquals("2024-03-10", logicalDayKey(now, zone))
    assertEquals("2024-03-11", logicalDayKey(now, london))
    assertEquals(march(11, 4), nextRollover(now, zone))
    assertEquals(march(12, 0), nextRollover(now, london))
  }

  @Test fun glowMatchesTypeScriptAcrossLeapDayAndAllTierBoundaries() {
    fun check(days: Int, missed: Int, percentage: Int, tier: String) {
      val history = (0 until days).map { logicalDayKey(march(it - 28, 12), zone) }.toSet()
      val today = logicalDayKey(march(days + missed - 28, 12), zone)
      assertEquals("$days completed, $missed missed", WidgetGlow(percentage, tier), widgetGlow(history, today))
    }
    check(0, 0, 0, "unlit")
    check(1, 0, 8, "spark")
    check(7, 0, 45, "warm")
    check(8, 0, 50, "warm")
    check(14, 0, 70, "glowing")
    check(30, 0, 93, "radiant")
    check(60, 0, 99, "radiant")
    check(61, 0, 99, "radiant")
    check(62, 0, 100, "radiant")
    check(60, 1, 91, "radiant")
    check(60, 7, 54, "warm")
    check(1, 33, 0, "unlit")
    check(1, 20, 1, "spark")
    check(4, 0, 29, "spark")
    check(5, 2, 30, "warm")
    check(14, 1, 64, "warm")
    check(12, 0, 65, "glowing")
    check(25, 0, 89, "glowing")
    check(27, 0, 90, "radiant")
  }

  @Test fun paceMatchesCalibrationAndMorningDropFreeAnnualizedRules() {
    assertEquals(WidgetPace.Calibration(0), widgetPace(emptySet(), "2025-12-10"))
    assertEquals(WidgetPace.Calibration(1), widgetPace(setOf("2025-12-10"), "2025-12-10"))
    assertEquals(WidgetPace.Calibration(7), widgetPace(setOf("2025-12-04"), "2025-12-10"))

    // Day 8 with today incomplete -> excludes today, window = 7 closed days (Dec 3..9).
    val eightDayHistory = setOf("2025-12-03", "2025-12-04", "2025-12-05")
    assertEquals(
      WidgetPace.Annualized(hoursPerYear = 156, completedInWindow = 3, windowDays = 7),
      widgetPace(eightDayHistory, "2025-12-10"),
    )

    // Completing today lifts window to 8 days immediately.
    assertEquals(
      WidgetPace.Annualized(hoursPerYear = 183, completedInWindow = 4, windowDays = 8),
      widgetPace(eightDayHistory + "2025-12-10", "2025-12-10"),
    )

    // Long history caps rolling window at 30 days.
    val history = setOf("2025-11-01", "2025-12-08", "2025-12-09")
    assertEquals(
      WidgetPace.Annualized(hoursPerYear = 24, completedInWindow = 2, windowDays = 30),
      widgetPace(history, "2025-12-10"),
    )
  }

  @Test fun fourWeekGridAlignsToSaturdayFirstShamsiWeeksAndNewestRightColumn() {
    // 2025-12-10 is Wednesday -> weekday index 4 (Sat=0, Sun=1, Mon=2, Tue=3, Wed=4, Thu=5, Fri=6).
    assertEquals(0, saturdayFirstWeekday("2025-12-06"))
    assertEquals(4, saturdayFirstWeekday("2025-12-10"))
    assertEquals(6, saturdayFirstWeekday("2025-12-12"))

    val completed = setOf("2025-12-06", "2025-12-09", "2025-11-29", "2025-11-15")
    val grid = widgetFourWeekGrid(completed, "2025-12-10")
    assertEquals(4, grid.size)

    // Week 0 (current week: Dec 6..12)
    assertEquals(
      listOf(
        WidgetTileState.COMPLETED,        // Sat Dec 6
        WidgetTileState.MISSED,           // Sun Dec 7
        WidgetTileState.MISSED,           // Mon Dec 8
        WidgetTileState.COMPLETED,        // Tue Dec 9
        WidgetTileState.TODAY_INCOMPLETE, // Wed Dec 10 (today)
        WidgetTileState.FUTURE,           // Thu Dec 11
        WidgetTileState.FUTURE,           // Fri Dec 12
      ),
      grid[0],
    )

    // Week 1 starts Sat Nov 29 (completed)
    assertEquals(WidgetTileState.COMPLETED, grid[1][0])
    assertEquals(WidgetTileState.MISSED, grid[1][1])

    // Week 3 starts Sat Nov 15 (completed)
    assertEquals(WidgetTileState.COMPLETED, grid[3][0])
  }
}
