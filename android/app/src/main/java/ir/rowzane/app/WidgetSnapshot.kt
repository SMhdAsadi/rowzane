package ir.rowzane.app

import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

enum class WidgetPhase(val slit: Int) {
  IDLE(R.drawable.widget_slit_idle),
  RUNNING(R.drawable.widget_slit_active),
  PAUSED(R.drawable.widget_slit_active),
  COMPLETED(R.drawable.widget_slit_completed);

  companion object {
    fun decode(value: String, deadline: Long?): WidgetPhase = when (value) {
      "running" -> if (deadline != null) RUNNING else IDLE
      "paused" -> PAUSED
      "completed" -> COMPLETED
      else -> IDLE
    }
  }
}

data class WidgetSnapshot(
  val phase: String = "idle",
  val endTimestampMs: Long? = null,
  val glowPercentage: Int = 0,
  val glowTier: String = "unlit",
  val totalHours: Int = 0,
) {
  val displayPhase = WidgetPhase.decode(phase, endTimestampMs)

  fun status(wide: Boolean, zone: TimeZone = TimeZone.getDefault()): String = when (displayPhase) {
    WidgetPhase.RUNNING -> {
      val clock = SimpleDateFormat("HH:mm", Locale.US).apply { timeZone = zone }
      val time = clock.format(Date(requireNotNull(endTimestampMs))).persianDigits()
      val prefix = if (wide) BuildConfig.WIDGET_RUNNING else BuildConfig.WIDGET_COMPACT
      "$prefix $time"
    }
    WidgetPhase.PAUSED -> BuildConfig.WIDGET_PAUSED
    WidgetPhase.COMPLETED -> BuildConfig.WIDGET_COMPLETED
    WidgetPhase.IDLE -> BuildConfig.WIDGET_IDLE
  }

  fun metrics(wide: Boolean): String {
    val glow = "${BuildConfig.WIDGET_GLOW} $glowPercentage٪"
    return (if (wide) "$glow · $totalHours ${BuildConfig.WIDGET_HOURS}" else glow).persianDigits()
  }

  private fun String.persianDigits() = buildString {
    for (c in this@persianDigits) append(if (c in '0'..'9') '۰' + (c - '0') else c)
  }
}
