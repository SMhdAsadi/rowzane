package ir.rowzane.app

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class TimerPauseReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent?) {
    if (intent?.action == TimerForegroundService.actionPause(context)) {
      TimerForegroundService.pauseFromNotification(context)
    }
  }
}
