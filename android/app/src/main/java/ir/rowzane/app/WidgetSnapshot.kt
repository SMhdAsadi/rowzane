package ir.rowzane.app

import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

enum class WidgetSize(val layout: Int) {
  COMPACT(R.layout.rowzane_widget),
  MEDIUM(R.layout.rowzane_widget_medium),
  EXPANDED(R.layout.rowzane_widget_expanded);

  companion object {
    fun forWidth(widthDp: Int) = when {
      widthDp >= 275 -> EXPANDED
      widthDp >= 180 -> MEDIUM
      else -> COMPACT
    }
  }
}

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

  fun status(size: WidgetSize, zone: TimeZone = TimeZone.getDefault()): String = when (displayPhase) {
    WidgetPhase.RUNNING -> {
      val clock = SimpleDateFormat("HH:mm", Locale.US).apply { timeZone = zone }
      val time = clock.format(Date(requireNotNull(endTimestampMs))).persianDigits()
      val until = "${BuildConfig.WIDGET_UNTIL} $time"
      when (size) {
        WidgetSize.COMPACT -> "${BuildConfig.WIDGET_COMPACT} $time"
        WidgetSize.MEDIUM -> "${BuildConfig.WIDGET_RUNNING} · $until"
        WidgetSize.EXPANDED -> "${BuildConfig.WIDGET_RUNNING}\n$until"
      }
    }
    WidgetPhase.PAUSED -> BuildConfig.WIDGET_PAUSED
    WidgetPhase.COMPLETED -> BuildConfig.WIDGET_COMPLETED
    WidgetPhase.IDLE -> BuildConfig.WIDGET_IDLE
  }

  fun lifetime() = "$totalHours ${BuildConfig.WIDGET_HOURS}".persianDigits()

  fun metrics(size: WidgetSize): String {
    val glow = "${BuildConfig.WIDGET_GLOW} $glowPercentage٪".persianDigits()
    return if (size == WidgetSize.MEDIUM) "$glow · ${lifetime()}" else glow
  }

  private fun String.persianDigits() = buildString {
    for (c in this@persianDigits) append(if (c in '0'..'9') '۰' + (c - '0') else c)
  }
}
