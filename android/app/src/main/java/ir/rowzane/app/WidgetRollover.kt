package ir.rowzane.app

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent

object WidgetRollover {
  const val ACTION = "ir.rowzane.app.action.WIDGET_ROLLOVER"

  fun schedule(context: Context, enabled: Boolean) {
    val alarms = context.getSystemService(AlarmManager::class.java)
    val intent = Intent(context, RowzaneWidgetProvider::class.java).setAction(ACTION)
    val event = PendingIntent.getBroadcast(context, 0, intent, PendingIntent.FLAG_IMMUTABLE)
    if (enabled) {
      alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, nextRollover(System.currentTimeMillis()), event)
    } else {
      alarms.cancel(event)
    }
  }
}
