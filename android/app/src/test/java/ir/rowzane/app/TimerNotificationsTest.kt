package ir.rowzane.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class TimerNotificationsTest {
  private val startMs = 1_700_000_000_000L
  private val hourMs = TimerNotifications.DAILY_HOUR_MS

  @Test
  fun computesElapsedMinutesAcrossStartAdjustmentsAndFinalMinuteClamp() {
    val endMs = startMs + hourMs

    // Fresh start and sub-minute elapsed stay at 0/60.
    assertEquals(0, TimerNotifications.computeOngoingProgressMinutes(endMs, startMs))
    assertEquals(0, TimerNotifications.computeOngoingProgressMinutes(endMs, startMs + 59_999L))

    // Exact minute boundaries advance cleanly.
    assertEquals(1, TimerNotifications.computeOngoingProgressMinutes(endMs, startMs + 60_000L))
    assertEquals(15, TimerNotifications.computeOngoingProgressMinutes(endMs, startMs + 15 * 60_000L))

    // -5 minute adjustment at start jumps immediately to 5/60.
    assertEquals(5, TimerNotifications.computeOngoingProgressMinutes(endMs - 5 * 60_000L, startMs))

    // Final minute and deadline clamp at 59/60 (never full 60/60 before completion).
    assertEquals(59, TimerNotifications.computeOngoingProgressMinutes(endMs, endMs - 59_000L))
    assertEquals(59, TimerNotifications.computeOngoingProgressMinutes(endMs, endMs - 1_000L))
    assertEquals(59, TimerNotifications.computeOngoingProgressMinutes(endMs, endMs))
    assertEquals(59, TimerNotifications.computeOngoingProgressMinutes(endMs, endMs + 10_000L))

    // Clock skew giving >60m remaining clamps at 0/60.
    assertEquals(0, TimerNotifications.computeOngoingProgressMinutes(endMs + 120_000L, startMs))
  }

  @Test
  fun schedulesNextProgressTickAlignedToMinuteBoundaries() {
    val endMs = startMs + hourMs

    // At 60:00 remaining -> ~60s until 1/60.
    assertEquals(60_250L, TimerNotifications.nextProgressDelayMs(endMs, startMs))

    // 10 seconds after a -5 adjustment (54:50 remaining, 5:10 elapsed) -> ~50s until 6/60.
    assertEquals(
      50_250L,
      TimerNotifications.nextProgressDelayMs(endMs - 5 * 60_000L, startMs + 10_000L),
    )

    // Once at 59/60 or past deadline, no further progress updates are scheduled.
    assertNull(TimerNotifications.nextProgressDelayMs(endMs, endMs - 59_000L))
    assertNull(TimerNotifications.nextProgressDelayMs(endMs, endMs))
    assertNull(TimerNotifications.nextProgressDelayMs(endMs, endMs + 5_000L))
  }
}
