package ir.rowzane.app

import java.util.TimeZone
import org.junit.Assert.assertEquals
import org.junit.Test

class WidgetSnapshotTest {
  @Test fun runningUsesLocalPersianClockAndShortensOnCompactWidgets() {
    val snapshot = WidgetSnapshot(phase = "running", endTimestampMs = 0L)
    val tehran = TimeZone.getTimeZone("GMT+03:30")
    assertEquals("روشن تا ۰۳:۳۰", snapshot.status(false, tehran))
    assertEquals("روزنه روشن است · تا ۰۳:۳۰", snapshot.status(true, tehran))
    assertEquals("روشن تا ۲۳:۰۰", snapshot.status(false, TimeZone.getTimeZone("GMT-01:00")))
  }

  @Test fun missingDeadlineFallsBackToIdle() {
    val snapshot = WidgetSnapshot(phase = "running")
    assertEquals(WidgetPhase.IDLE, snapshot.displayPhase)
    assertEquals("یک ساعت برای خودت", snapshot.status(true))
  }

  @Test fun otherPhasesNeverShowAClock() {
    assertEquals("یک ساعت برای خودت", WidgetSnapshot().status(false))
    assertEquals("در انتظار ادامه", WidgetSnapshot(phase = "paused").status(true))
    assertEquals("روزنهٔ امروزت روشن شد", WidgetSnapshot(phase = "completed").status(false))
  }

  @Test fun lifetimeTotalAppearsOnlyOnWideWidgets() {
    val snapshot = WidgetSnapshot(glowPercentage = 93, totalHours = 30)
    assertEquals("فروغ ۹۳٪", snapshot.metrics(false))
    assertEquals("فروغ ۹۳٪ · ۳۰ ساعت", snapshot.metrics(true))
    assertEquals("فروغ ۰٪", WidgetSnapshot().metrics(false))
  }
}
