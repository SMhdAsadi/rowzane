package ir.rowzane.app

import org.junit.Assert.assertEquals
import org.junit.Test

class WidgetStateTest {
  private val today = "2026-12-17"
  private val tomorrow = "2026-12-18"
  private val running = WidgetState(emptySet(), today, 1000L)

  @Test fun bootBeforeDeadlineKeepsRunningAndExpiredSittingCompletesOnlyOnce() {
    assertEquals(running, running.reconcile(today, 999))
    assertEquals(WidgetPhase.RUNNING, running.snapshot(today).displayPhase)
    val completed = running.reconcile(today, 1000)
    assertEquals(WidgetState(setOf(today)), completed)
    assertEquals(completed, completed.reconcile(today, 1200))
    assertEquals(WidgetSnapshot(WidgetPhase.COMPLETED, null, 8, "spark", 1), completed.snapshot(today))
    assertEquals(WidgetSnapshot(WidgetPhase.IDLE, null, 8, "spark", 1), completed.snapshot(tomorrow))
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
    assertEquals(WidgetSnapshot(WidgetPhase.IDLE, null, 8, "spark", 1), completed.snapshot(tomorrow))
  }
}
