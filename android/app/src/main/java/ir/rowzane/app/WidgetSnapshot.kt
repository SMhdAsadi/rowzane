package ir.rowzane.app

import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

enum class WidgetSize(val layout: Int) {
  COMPACT(R.layout.rowzane_widget),
  MEDIUM(R.layout.rowzane_widget_medium),
  EXPANDED(R.layout.rowzane_widget_expanded),
  TALL_COMPACT(R.layout.rowzane_widget_tall_compact),
  DASHBOARD(R.layout.rowzane_widget_dashboard);

  val isMultiRow: Boolean
    get() = this == TALL_COMPACT || this == DASHBOARD

  companion object {
    fun forWidth(widthDp: Int) = forBounds(widthDp, 40)

    fun forBounds(widthDp: Int, heightDp: Int) = when {
      heightDp >= 110 && widthDp >= 250 -> DASHBOARD
      heightDp >= 110 -> TALL_COMPACT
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
  COMPLETED(R.drawable.widget_slit_completed),
}

data class WidgetSnapshot(
  val phase: WidgetPhase = WidgetPhase.IDLE,
  val endTimestampMs: Long? = null,
  val glowPercentage: Int = 0,
  val glowTier: String = "unlit",
  val totalHours: Int = 0,
  val pace: WidgetPace = WidgetPace.Calibration(0),
  val currentWeekTiles: List<WidgetTileState> = List(7) { WidgetTileState.MISSED },
  val fourWeekGrid: List<List<WidgetTileState>> = List(4) { List(7) { WidgetTileState.MISSED } },
) {
  val displayPhase = if (phase == WidgetPhase.RUNNING && endTimestampMs == null) WidgetPhase.IDLE else phase

  fun status(size: WidgetSize, zone: TimeZone = TimeZone.getDefault()): String = when (displayPhase) {
    WidgetPhase.RUNNING -> {
      val clock = SimpleDateFormat("HH:mm", Locale.US).apply { timeZone = zone }
      val time = clock.format(Date(requireNotNull(endTimestampMs))).persianDigits()
      val until = "${BuildConfig.WIDGET_UNTIL} $time"
      when (size) {
        WidgetSize.COMPACT, WidgetSize.TALL_COMPACT -> "${BuildConfig.WIDGET_COMPACT} $time"
        WidgetSize.MEDIUM, WidgetSize.DASHBOARD -> "${BuildConfig.WIDGET_RUNNING} · $until"
        WidgetSize.EXPANDED -> "${BuildConfig.WIDGET_RUNNING}\n$until"
      }
    }
    WidgetPhase.PAUSED -> BuildConfig.WIDGET_PAUSED
    WidgetPhase.COMPLETED -> BuildConfig.WIDGET_COMPLETED
    WidgetPhase.IDLE -> BuildConfig.WIDGET_IDLE
  }

  fun lifetime() = "$totalHours ${BuildConfig.WIDGET_HOURS}".persianDigits()

  fun tierLabel(): String = when (glowTier) {
    "spark" -> BuildConfig.WIDGET_TIER_SPARK
    "warm" -> BuildConfig.WIDGET_TIER_WARM
    "glowing" -> BuildConfig.WIDGET_TIER_GLOWING
    "radiant" -> BuildConfig.WIDGET_TIER_RADIANT
    else -> BuildConfig.WIDGET_TIER_UNLIT
  }

  fun dashboardSummary() = "${tierLabel()} · ${lifetime()}"

  fun paceLabel(): String = when (pace) {
    is WidgetPace.Calibration ->
      "${BuildConfig.WIDGET_CALIBRATION} (${pace.elapsedDays} ${BuildConfig.WIDGET_OF_SEVEN})".persianDigits()
    is WidgetPace.Annualized ->
      "${pace.hoursPerYear} ${BuildConfig.WIDGET_HOURS_PER_YEAR}".persianDigits()
  }

  fun metrics(size: WidgetSize): String {
    val glow = "${BuildConfig.WIDGET_GLOW} $glowPercentage٪".persianDigits()
    return if (size == WidgetSize.MEDIUM) "$glow · ${lifetime()}" else glow
  }

  private fun String.persianDigits() = buildString {
    for (c in this@persianDigits) append(if (c in '0'..'9') '۰' + (c - '0') else c)
  }
}
