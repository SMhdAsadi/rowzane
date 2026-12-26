package ir.rowzane.app

import java.util.Calendar
import java.util.Date
import java.util.GregorianCalendar
import java.util.Locale
import java.util.TimeZone
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.roundToInt

private const val DAY_START = 4
private const val DAY_MS = 86_400_000L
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

private fun prolepticUtcCalendar(): GregorianCalendar =
  GregorianCalendar(TimeZone.getTimeZone("UTC")).apply {
    gregorianChange = Date(Long.MIN_VALUE)
  }

private fun dayNumber(utc: GregorianCalendar, key: String): Long {
  val (year, month, day) = key.split('-')
  utc.clear()
  utc.set(year.toInt(), month.toInt() - 1, day.toInt())
  return utc.timeInMillis / DAY_MS
}

private fun dayKeyFromNumber(utc: GregorianCalendar, dayNum: Long): String {
  utc.timeInMillis = dayNum * DAY_MS
  return String.format(Locale.US, "%tF", utc)
}

fun saturdayFirstWeekday(key: String): Int {
  val utc = prolepticUtcCalendar()
  val num = dayNumber(utc, key)
  utc.timeInMillis = num * DAY_MS
  return utc.get(Calendar.DAY_OF_WEEK) % 7
}

data class WidgetGlow(val percentage: Int, val tier: String)

fun widgetGlow(completedDays: Set<String>, today: String): WidgetGlow {
  val utc = prolepticUtcCalendar()
  val end = dayNumber(utc, today) - if (today in completedDays) 0 else 1
  var score = 0.0
  for (key in completedDays.sorted()) {
    val age = end - dayNumber(utc, key)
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

sealed class WidgetPace {
  data class Calibration(val elapsedDays: Int) : WidgetPace()
  data class Annualized(
    val hoursPerYear: Int,
    val completedInWindow: Int,
    val windowDays: Int,
  ) : WidgetPace()
}

fun widgetPace(completedDays: Set<String>, today: String): WidgetPace {
  if (completedDays.isEmpty()) return WidgetPace.Calibration(0)
  val utc = prolepticUtcCalendar()
  val sorted = completedDays.sorted()
  val firstNum = dayNumber(utc, sorted.first())
  val todayNum = dayNumber(utc, today)
  val elapsedSinceFirst = max(1L, todayNum - firstNum + 1L).toInt()
  if (elapsedSinceFirst <= 7) return WidgetPace.Calibration(elapsedSinceFirst)

  val windowEndNum = if (today in completedDays) todayNum else todayNum - 1L
  val daysFromFirstToEnd = max(1L, windowEndNum - firstNum + 1L).toInt()
  val windowDays = min(daysFromFirstToEnd, 30)
  val windowStartNum = windowEndNum - (windowDays - 1L)

  var completedInWindow = 0
  for (key in sorted) {
    val num = dayNumber(utc, key)
    if (num in windowStartNum..windowEndNum) {
      completedInWindow += 1
    }
  }
  val hoursPerYear = ((completedInWindow.toDouble() / windowDays) * 365.0).roundToInt()
  return WidgetPace.Annualized(hoursPerYear, completedInWindow, windowDays)
}

enum class WidgetTileState {
  COMPLETED,
  TODAY_INCOMPLETE,
  MISSED,
  FUTURE,
}

/**
 * Returns 4 Saturday-first Shamsi week columns ordered newest-first (index 0 = current week,
 * rightmost in RTL). Each column has 7 tiles (index 0 = Saturday .. index 6 = Friday).
 */
fun widgetFourWeekGrid(
  completedDays: Set<String>,
  today: String,
): List<List<WidgetTileState>> {
  val utc = prolepticUtcCalendar()
  val todayNum = dayNumber(utc, today)
  utc.timeInMillis = todayNum * DAY_MS
  val todayWeekday = utc.get(Calendar.DAY_OF_WEEK) % 7
  val currentWeekStart = todayNum - todayWeekday

  return List(4) { weekIndex ->
    val weekStart = currentWeekStart - weekIndex * 7L
    List(7) { weekday ->
      val dayNum = weekStart + weekday
      when {
        dayNum > todayNum -> WidgetTileState.FUTURE
        dayKeyFromNumber(utc, dayNum) in completedDays -> WidgetTileState.COMPLETED
        dayNum == todayNum -> WidgetTileState.TODAY_INCOMPLETE
        else -> WidgetTileState.MISSED
      }
    }
  }
}

fun widgetCurrentWeek(
  completedDays: Set<String>,
  today: String,
): List<WidgetTileState> = widgetFourWeekGrid(completedDays, today)[0]
