package ir.rowzane.app

import java.util.Calendar
import java.util.Date
import java.util.GregorianCalendar
import java.util.Locale
import java.util.TimeZone
import kotlin.math.pow
import kotlin.math.roundToInt

private const val DAY_START = 4
private val retention = 0.5.pow(1.0 / 8)

fun logicalDayKey(nowMs: Long, zone: TimeZone = TimeZone.getDefault()): String {
  val local = GregorianCalendar(zone).apply { timeInMillis = nowMs }
  if (local.get(Calendar.HOUR_OF_DAY) < DAY_START) local.add(Calendar.DATE, -1)
  return String.format(Locale.US, "%tF", local)
}

fun nextRollover(nowMs: Long, zone: TimeZone = TimeZone.getDefault()): Long {
  val local = GregorianCalendar(zone).apply { timeInMillis = nowMs }
  if (local.get(Calendar.HOUR_OF_DAY) >= DAY_START) local.add(Calendar.DATE, 1)
  local.set(Calendar.HOUR_OF_DAY, DAY_START)
  local.set(Calendar.MINUTE, 0)
  local.set(Calendar.SECOND, 0)
  local.set(Calendar.MILLISECOND, 0)
  return local.timeInMillis
}

data class WidgetGlow(val percentage: Int, val tier: String)

fun widgetGlow(completedDays: Set<String>, today: String): WidgetGlow {
  // Measure calendar distance in UTC, including proleptic Gregorian backup dates.
  val utc = GregorianCalendar(TimeZone.getTimeZone("UTC")).apply {
    gregorianChange = Date(Long.MIN_VALUE)
  }
  fun dayNumber(key: String): Long {
    val (year, month, day) = key.split('-')
    utc.clear()
    utc.set(year.toInt(), month.toInt() - 1, day.toInt())
    return utc.timeInMillis / 86_400_000L
  }

  val end = dayNumber(today) - if (today in completedDays) 0 else 1
  var score = 0.0
  for (key in completedDays.sorted()) {
    val age = end - dayNumber(key)
    if (age >= 0) score += (1 - retention) * retention.pow(age.toDouble())
  }
  val percentage = (score * 100).roundToInt()
  val tier = when {
    percentage >= 90 -> "radiant"
    percentage >= 65 -> "glowing"
    percentage >= 30 -> "warm"
    percentage > 0 -> "spark"
    else -> "unlit"
  }
  return WidgetGlow(percentage, tier)
}
