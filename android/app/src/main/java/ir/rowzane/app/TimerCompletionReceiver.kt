package ir.rowzane.app

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class TimerCompletionReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent?) {
    val prefs = context.getSharedPreferences(
      TimerForegroundService.PREFS_NAME,
      Context.MODE_PRIVATE,
    )
    val endTimestampMs = prefs.getLong(TimerForegroundService.KEY_END_TIMESTAMP_MS, -1L)
    if (endTimestampMs <= 0L) {
      return
    }

    prefs.edit().remove(TimerForegroundService.KEY_END_TIMESTAMP_MS).apply()
    context.stopService(Intent(context, TimerForegroundService::class.java))
    TimerNotifications.postCompletionNotification(context)
  }
}
