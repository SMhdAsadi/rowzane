package ir.rowzane.app

import java.util.TimeZone
import org.junit.Assert.assertEquals
import org.junit.Test

class WidgetSnapshotTest {
  @Test fun runningUsesLocalPersianClockAndShortensOnCompactWidgets() {
    val snapshot = WidgetSnapshot(phase = WidgetPhase.RUNNING, endTimestampMs = 0L)
    val tehran = TimeZone.getTimeZone("GMT+03:30")
    assertEquals("روشن تا ۰۳:۳۰", snapshot.status(WidgetSize.COMPACT, tehran))
    assertEquals("روزنه روشن است · تا ۰۳:۳۰", snapshot.status(WidgetSize.MEDIUM, tehran))
    assertEquals("روشن تا ۲۳:۰۰", snapshot.status(WidgetSize.COMPACT, TimeZone.getTimeZone("GMT-01:00")))
  }

  @Test fun expandedSplitsTheDeadlineAndLifetimeOntoTheirOwnLines() {
    val snapshot = WidgetSnapshot(phase = WidgetPhase.RUNNING, endTimestampMs = 0L, glowPercentage = 70, totalHours = 14)
    val size = WidgetSize.forWidth(350)
    assertEquals("روزنه روشن است\nتا ۰۳:۳۰", snapshot.status(size, TimeZone.getTimeZone("GMT+03:30")))
    assertEquals("فروغ ۷۰٪", snapshot.metrics(size))
    assertEquals("۱۴ ساعت", snapshot.lifetime())
    assertEquals("در انتظار ادامه", WidgetSnapshot(phase = WidgetPhase.PAUSED).status(size))
  }

  @Test fun missingDeadlineFallsBackToIdle() {
    val snapshot = WidgetSnapshot(phase = WidgetPhase.RUNNING)
    assertEquals(WidgetPhase.IDLE, snapshot.displayPhase)
    assertEquals("یک ساعت برای خودت", snapshot.status(WidgetSize.MEDIUM))
  }

  @Test fun otherPhasesNeverShowAClock() {
    assertEquals("یک ساعت برای خودت", WidgetSnapshot().status(WidgetSize.COMPACT))
    assertEquals("در انتظار ادامه", WidgetSnapshot(phase = WidgetPhase.PAUSED).status(WidgetSize.MEDIUM))
    assertEquals("روزنهٔ امروزت روشن شد", WidgetSnapshot(phase = WidgetPhase.COMPLETED).status(WidgetSize.COMPACT))
  }

  @Test fun mediumAppendsLifetimeToGlowWhileCompactOmitsIt() {
    val snapshot = WidgetSnapshot(glowPercentage = 93, totalHours = 30)
    assertEquals("فروغ ۹۳٪", snapshot.metrics(WidgetSize.COMPACT))
    assertEquals("فروغ ۹۳٪ · ۳۰ ساعت", snapshot.metrics(WidgetSize.MEDIUM))
    assertEquals("فروغ ۰٪", WidgetSnapshot().metrics(WidgetSize.COMPACT))
  }

  @Test fun boundsSelectSingleRowAndMultiRowSizesWithDashboardCopy() {
    assertEquals(WidgetSize.COMPACT, WidgetSize.forBounds(120, 50))
    assertEquals(WidgetSize.MEDIUM, WidgetSize.forBounds(200, 50))
    assertEquals(WidgetSize.EXPANDED, WidgetSize.forBounds(300, 50))
    assertEquals(WidgetSize.TALL_COMPACT, WidgetSize.forBounds(180, 120))
    assertEquals(WidgetSize.DASHBOARD, WidgetSize.forBounds(280, 120))

    val calibration = WidgetSnapshot(
      glowPercentage = 35,
      glowTier = "warm",
      totalHours = 5,
      pace = WidgetPace.Calibration(5),
    )
    assertEquals("گرم · ۵ ساعت", calibration.dashboardSummary())
    assertEquals("سنجش روند (۵ از ۷)", calibration.paceLabel())

    val annualized = WidgetSnapshot(
      glowPercentage = 93,
      glowTier = "radiant",
      totalHours = 30,
      pace = WidgetPace.Annualized(hoursPerYear = 329, completedInWindow = 27, windowDays = 30),
    )
    assertEquals("تابان · ۳۰ ساعت", annualized.dashboardSummary())
    assertEquals("۳۲۹ ساعت در سال", annualized.paceLabel())
  }
}
