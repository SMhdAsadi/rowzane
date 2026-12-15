package ir.rowzane.app

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class TimerCompletionReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent?) {
    TimerForegroundService.completeTimer(context)
  }
}
