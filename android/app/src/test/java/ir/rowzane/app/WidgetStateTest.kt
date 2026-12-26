package ir.rowzane.app

import org.junit.Assert.assertEquals
import org.junit.Test

class WidgetStateTest {
  private val today = "2026-12-17"
  private val tomorrow = "2026-12-18"
  private val running = WidgetState(emptySet(), today, 1000L)

  private fun assertCore(
    expectedPhase: WidgetPhase,
    expectedGlow: Int,
    expectedTier: String,
    expectedHours: Int,
    actual: WidgetSnapshot,
  ) {
    assertEquals(expectedPhase, actual.phase)
    assertEquals(null, actual.endTimestampMs)
    assertEquals(expectedGlow, actual.glowPercentage)
    assertEquals(expectedTier, actual.glowTier)
    assertEquals(expectedHours, actual.totalHours)
  }

  @Test fun bootBeforeDeadlineKeepsRunningAndExpiredSittingCompletesOnlyOnce() {
    assertEquals(running, running.reconcile(today, 999))
    assertEquals(WidgetPhase.RUNNING, running.snapshot(today).displayPhase)
    val completed = running.reconcile(today, 1000)
    assertEquals(WidgetState(setOf(today)), completed)
    assertEquals(completed, completed.reconcile(today, 1200))
    val completedToday = completed.snapshot(today)
    assertCore(WidgetPhase.COMPLETED, 8, "spark", 1, completedToday)
    assertEquals(WidgetPace.Calibration(1), completedToday.pace)
    assertEquals(WidgetTileState.COMPLETED, completedToday.currentWeekTiles[saturdayFirstWeekday(today)])

    val nextDay = completed.snapshot(tomorrow)
    assertCore(WidgetPhase.IDLE, 8, "spark", 1, nextDay)
    assertEquals(WidgetPace.Calibration(2), nextDay.pace)
    assertEquals(WidgetTileState.TODAY_INCOMPLETE, nextDay.currentWeekTiles[saturdayFirstWeekday(tomorrow)])
  }

  @Test fun notificationPauseSurvivesDeadlineButExpiresOnNextLogicalDay() {
    val paused = running.reconcile(today, 900, pause = true)
    assertEquals(WidgetPhase.PAUSED, paused.reconcile(today, 1200).snapshot(today).displayPhase)
    assertEquals(WidgetState(), paused.reconcile(tomorrow, 1200))
    assertEquals(WidgetState(setOf(today)), running.reconcile(today, 1000, pause = true))
  }

  @Test fun crossingFourPreservesTheRunningAnchorAndCreditsOnlyThatLogicalDay() {
    assertEquals(running, running.reconcile(tomorrow, 999))
    assertEquals(WidgetState(), running.reconcile(tomorrow, 999, pause = true))
    val completed = running.reconcile(tomorrow, 1100)
    assertEquals(WidgetState(setOf(today)), completed)
    assertCore(WidgetPhase.IDLE, 8, "spark", 1, completed.snapshot(tomorrow))
  }
}
