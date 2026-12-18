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
}
