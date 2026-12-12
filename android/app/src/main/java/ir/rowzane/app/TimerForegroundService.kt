package ir.rowzane.app

import android.app.AlarmManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import kotlin.math.max

class TimerForegroundService : Service() {

  companion object {
    const val EXTRA_END_TIMESTAMP_MS = "end_timestamp_ms"
    const val PREFS_NAME = "rowzane_timer_prefs"
    const val KEY_END_TIMESTAMP_MS = "end_timestamp_ms"
    private const val ALARM_REQUEST_CODE = 2001

    fun actionStart(context: Context): String = "${context.packageName}.action.START_TIMER"

    fun actionStop(context: Context): String = "${context.packageName}.action.STOP_TIMER"
  }

  private val handler = Handler(Looper.getMainLooper())
  private var completionRunnable: Runnable? = null

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    when (intent?.action) {
      actionStop(this) -> {
        stopTimerInternal()
        return START_NOT_STICKY
      }
      actionStart(this) -> {
        val endTimestampMs = intent.getLongExtra(EXTRA_END_TIMESTAMP_MS, -1L)
        if (endTimestampMs > 0L) {
          startTimerInternal(endTimestampMs)
          return START_STICKY
        }
      }
      else -> {
        // Restore after OS restart if an active end timestamp was saved.
        val savedEnd = getSavedEndTimestamp()
        if (savedEnd > System.currentTimeMillis()) {
          startTimerInternal(savedEnd)
          return START_STICKY
        } else if (savedEnd > 0L) {
          completeTimerInternal()
          return START_NOT_STICKY
        }
      }
    }

    stopSelf()
    return START_NOT_STICKY
  }

  override fun onDestroy() {
    cancelScheduledCallbacks()
    super.onDestroy()
  }

  private fun startTimerInternal(endTimestampMs: Long) {
    saveEndTimestamp(endTimestampMs)

    val notification = TimerNotifications.buildOngoingNotification(this, endTimestampMs)
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
        startForeground(
          TimerNotifications.ONGOING_NOTIFICATION_ID,
          notification,
          ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE,
        )
      } else {
        startForeground(TimerNotifications.ONGOING_NOTIFICATION_ID, notification)
      }
    } catch (_: Exception) {
      // Degrade gracefully on Android 13+/14+ if FGS or notification permission is restricted.
    }

    cancelScheduledCallbacks()

    val delayMs = max(0L, endTimestampMs - System.currentTimeMillis())
    if (delayMs == 0L) {
      completeTimerInternal()
      return
    }

    val runnable = Runnable { completeTimerInternal() }
    completionRunnable = runnable
    handler.postDelayed(runnable, delayMs)

    scheduleBackupAlarm(endTimestampMs)
  }

  private fun completeTimerInternal() {
    cancelScheduledCallbacks()
    clearSavedEndTimestamp()
    stopForegroundCompat()
    TimerNotifications.postCompletionNotification(this)
    stopSelf()
  }

  private fun stopTimerInternal() {
    cancelScheduledCallbacks()
    clearSavedEndTimestamp()
    stopForegroundCompat()
    stopSelf()
  }

  private fun stopForegroundCompat() {
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
        stopForeground(STOP_FOREGROUND_REMOVE)
      } else {
        @Suppress("DEPRECATION")
        stopForeground(true)
      }
    } catch (_: Exception) {
      // Ignore if foreground was never started.
    }
  }

  private fun cancelScheduledCallbacks() {
    completionRunnable?.let { handler.removeCallbacks(it) }
    completionRunnable = null
    cancelBackupAlarm()
  }

  private fun createAlarmPendingIntent(): PendingIntent {
    val intent = Intent(this, TimerCompletionReceiver::class.java)
    return PendingIntent.getBroadcast(
      this,
      ALARM_REQUEST_CODE,
      intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
  }

  private fun scheduleBackupAlarm(endTimestampMs: Long) {
    val alarmManager = getSystemService(Context.ALARM_SERVICE) as AlarmManager
    val pendingIntent = createAlarmPendingIntent()
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
        alarmManager.setAndAllowWhileIdle(
          AlarmManager.RTC_WAKEUP,
          endTimestampMs,
          pendingIntent,
        )
      } else {
        alarmManager.set(AlarmManager.RTC_WAKEUP, endTimestampMs, pendingIntent)
      }
    } catch (_: Exception) {
      // Ignore alarm scheduling failures on restricted OEMs; Handler remains active.
    }
  }

  private fun cancelBackupAlarm() {
    val alarmManager = getSystemService(Context.ALARM_SERVICE) as AlarmManager
    alarmManager.cancel(createAlarmPendingIntent())
  }

  private fun saveEndTimestamp(endTimestampMs: Long) {
    getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
      .edit()
      .putLong(KEY_END_TIMESTAMP_MS, endTimestampMs)
      .apply()
  }

  private fun getSavedEndTimestamp(): Long {
    return getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
      .getLong(KEY_END_TIMESTAMP_MS, -1L)
  }

  private fun clearSavedEndTimestamp() {
    getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
      .edit()
      .remove(KEY_END_TIMESTAMP_MS)
      .apply()
  }
}
