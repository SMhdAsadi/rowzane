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
import androidx.annotation.MainThread
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat

class TimerForegroundService : Service() {

  companion object {
    const val EXTRA_END_TIMESTAMP_MS = "end_timestamp_ms"
    const val PREFS_NAME = "rowzane_timer_prefs"
    const val KEY_END_TIMESTAMP_MS = "end_timestamp_ms"
    const val KEY_PENDING_PAUSE_AT_MS = "pending_pause_at_ms"
    private const val ALARM_REQUEST_CODE = 2001

    fun actionStart(context: Context): String = "${context.packageName}.action.START_TIMER"

    fun actionStop(context: Context): String = "${context.packageName}.action.STOP_TIMER"

    fun actionPause(context: Context): String = "${context.packageName}.action.PAUSE_TIMER"

    @MainThread
    fun completeTimer(context: Context) {
      val endTimestampMs = getSavedEndTimestamp(context)
      if (endTimestampMs <= 0L || endTimestampMs > System.currentTimeMillis()) return

      // Service, alarm, and bridge requests all share the main thread. Clear the
      // saved Sitting before posting so only the first completion can alert.
      stopTimer(context)
      RowzaneWidgetProvider.refresh(context)
      TimerNotifications.postCompletionNotification(context)
    }

    @MainThread
    fun pauseFromNotification(context: Context) {
      val endTimestampMs = getSavedEndTimestamp(context)
      if (endTimestampMs <= 0L) {
        stopTimer(context)
        return
      }

      val pausedAtMs = System.currentTimeMillis()
      context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        .edit()
        .putLong(KEY_PENDING_PAUSE_AT_MS, pausedAtMs)
        .commit()

      stopTimer(context)
      RowzaneWidgetProvider.refresh(context, pause = true, nowMs = pausedAtMs)
      (context.applicationContext as? MainApplication)?.emitNativePauseEvent(pausedAtMs)
    }

    @MainThread
    fun restoreAfterBoot(context: Context) {
      val endTimestampMs = getSavedEndTimestamp(context)
      if (endTimestampMs <= 0L) return

      if (endTimestampMs > System.currentTimeMillis()) {
        val serviceIntent = Intent(context, TimerForegroundService::class.java).apply {
          action = actionStart(context)
          putExtra(EXTRA_END_TIMESTAMP_MS, endTimestampMs)
        }
        try {
          ContextCompat.startForegroundService(context, serviceIntent)
        } catch (_: Exception) {
          // A restricted foreground service still needs a completion alarm after reboot.
          scheduleBackupAlarm(context, endTimestampMs)
        }
      } else {
        completeTimer(context)
      }
    }

    fun consumePendingNativePause(context: Context): Long? {
      val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
      val pausedAtMs = prefs.getLong(KEY_PENDING_PAUSE_AT_MS, -1L)
      if (pausedAtMs <= 0L) return null
      prefs.edit().remove(KEY_PENDING_PAUSE_AT_MS).apply()
      return pausedAtMs
    }

    @MainThread
    fun stopTimer(context: Context) {
      context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        .edit()
        .remove(KEY_END_TIMESTAMP_MS)
        .apply()
      val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
      alarmManager.cancel(createAlarmPendingIntent(context))
      NotificationManagerCompat.from(context).cancel(TimerNotifications.ONGOING_NOTIFICATION_ID)
      context.stopService(Intent(context, TimerForegroundService::class.java))
    }

    private fun getSavedEndTimestamp(context: Context): Long {
      return context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        .getLong(KEY_END_TIMESTAMP_MS, -1L)
    }

    private fun scheduleBackupAlarm(context: Context, endTimestampMs: Long) {
      val alarms = context.getSystemService(AlarmManager::class.java)
      try {
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, endTimestampMs, createAlarmPendingIntent(context))
      } catch (_: SecurityException) {
        // Restricted OEMs may deny scheduling. The service handler still runs when available.
      }
    }

    private fun createAlarmPendingIntent(context: Context): PendingIntent {
      val intent = Intent(context, TimerCompletionReceiver::class.java)
      return PendingIntent.getBroadcast(
        context,
        ALARM_REQUEST_CODE,
        intent,
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
      )
    }
  }

  private val handler = Handler(Looper.getMainLooper())
  private var completionRunnable: Runnable? = null
  private var progressRunnable: Runnable? = null

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    when (intent?.action) {
      actionStop(this) -> {
        cancelScheduledCallbacks()
        stopTimer(this)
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
        val savedEnd = getSavedEndTimestamp(this)
        if (savedEnd > System.currentTimeMillis()) {
          startTimerInternal(savedEnd)
          return START_STICKY
        } else if (savedEnd > 0L) {
          completeTimer(this)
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

    val nowMs = System.currentTimeMillis()
    val notification = TimerNotifications.buildOngoingNotification(this, endTimestampMs, nowMs)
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
    scheduleBackupAlarm(this, endTimestampMs)
    scheduleCompletionCallback(endTimestampMs)
    scheduleProgressCallback(endTimestampMs, nowMs)
  }

  private fun scheduleProgressCallback(
    endTimestampMs: Long,
    nowMs: Long = System.currentTimeMillis(),
  ) {
    val delayMs = TimerNotifications.nextProgressDelayMs(endTimestampMs, nowMs) ?: return
    val runnable = Runnable {
      if (getSavedEndTimestamp(this) != endTimestampMs) return@Runnable
      val tickNowMs = System.currentTimeMillis()
      if (endTimestampMs <= tickNowMs) return@Runnable
      TimerNotifications.updateOngoingNotification(this, endTimestampMs, tickNowMs)
      scheduleProgressCallback(endTimestampMs, tickNowMs)
    }
    progressRunnable = runnable
    handler.postDelayed(runnable, delayMs)
  }

  private fun scheduleCompletionCallback(endTimestampMs: Long) {
    val delayMs = endTimestampMs - System.currentTimeMillis()
    if (delayMs <= 0L) {
      completeTimer(this)
      return
    }

    val runnable = Runnable { scheduleCompletionCallback(endTimestampMs) }
    completionRunnable = runnable
    handler.postDelayed(runnable, delayMs)
  }

  private fun cancelScheduledCallbacks() {
    completionRunnable?.let { handler.removeCallbacks(it) }
    completionRunnable = null
    progressRunnable?.let { handler.removeCallbacks(it) }
    progressRunnable = null
  }

  private fun saveEndTimestamp(endTimestampMs: Long) {
    getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
      .edit()
      .putLong(KEY_END_TIMESTAMP_MS, endTimestampMs)
      .remove(KEY_PENDING_PAUSE_AT_MS)
      .apply()
  }
}
