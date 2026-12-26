package ir.rowzane.app

// An anchor without a deadline represents a paused Sitting.
data class WidgetState(
  val completedDays: Set<String> = emptySet(),
  val anchor: String? = null,
  val deadline: Long? = null,
) {
  fun reconcile(today: String, nowMs: Long, pause: Boolean = false): WidgetState {
    if (anchor == null) return this
    if (deadline != null && deadline <= nowMs) return WidgetState(completedDays + anchor)
    if (deadline != null && !pause) return this
    return if (anchor == today) copy(deadline = null) else WidgetState(completedDays)
  }

  fun snapshot(today: String): WidgetSnapshot {
    val activeToday = if (deadline != null) requireNotNull(anchor) else today
    val glow = widgetGlow(completedDays, activeToday)
    val pace = widgetPace(completedDays, activeToday)
    val fourWeeks = widgetFourWeekGrid(completedDays, activeToday)
    val phase = when {
      deadline != null -> WidgetPhase.RUNNING
      today in completedDays -> WidgetPhase.COMPLETED
      anchor == today -> WidgetPhase.PAUSED
      else -> WidgetPhase.IDLE
    }
    return WidgetSnapshot(
      phase = phase,
      endTimestampMs = deadline,
      glowPercentage = glow.percentage,
      glowTier = glow.tier,
      totalHours = completedDays.size,
      pace = pace,
      currentWeekTiles = fourWeeks[0],
      fourWeekGrid = fourWeeks,
    )
  }
}
