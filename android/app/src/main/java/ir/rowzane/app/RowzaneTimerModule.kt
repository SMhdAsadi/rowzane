package ir.rowzane.app

import android.content.Intent
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class RowzaneTimerModule(
  reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = "RowzaneTimerModule"

  @ReactMethod
  fun startTimer(endTimestampMs: Double) {
    val context = reactApplicationContext
    val intent = Intent(context, TimerForegroundService::class.java).apply {
      action = TimerForegroundService.ACTION_START
      putExtra(TimerForegroundService.EXTRA_END_TIMESTAMP_MS, endTimestampMs.toLong())
    }
    try {
      ContextCompat.startForegroundService(context, intent)
    } catch (_: Exception) {
      // Degrade gracefully if OS blocks background FGS start or notifications are denied.
    }
  }

  @ReactMethod
  fun stopTimer() {
    val context = reactApplicationContext
    val intent = Intent(context, TimerForegroundService::class.java).apply {
      action = TimerForegroundService.ACTION_STOP
    }
    try {
      context.startService(intent)
    } catch (_: Exception) {
      try {
        context.stopService(Intent(context, TimerForegroundService::class.java))
      } catch (_: Exception) {
        // Ignore if service is not running.
      }
    }
  }
}
