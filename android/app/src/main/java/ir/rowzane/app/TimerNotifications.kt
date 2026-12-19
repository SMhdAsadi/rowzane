package ir.rowzane.app

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.ContentResolver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.media.AudioAttributes
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat

object TimerNotifications {
  const val ONGOING_CHANNEL_ID = "rowzane_timer_ongoing"
  const val COMPLETE_CHANNEL_ID = "rowzane_timer_complete"
  const val ONGOING_NOTIFICATION_ID = 1001
  const val COMPLETE_NOTIFICATION_ID = 1002
  private const val PAUSE_REQUEST_CODE = 1003
  val COMPLETION_VIBRATION_PATTERN = longArrayOf(0L, 120L, 140L, 180L)

  fun completionSoundUri(context: Context): Uri =
    Uri.parse("${ContentResolver.SCHEME_ANDROID_RESOURCE}://${context.packageName}/${R.raw.santur}")

  private fun completionAudioAttributes(): AudioAttributes =
    AudioAttributes.Builder()
      .setUsage(AudioAttributes.USAGE_NOTIFICATION)
      .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
      .build()

  fun ensureChannels(context: Context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val manager =
      context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

    val ongoingChannel = NotificationChannel(
      ONGOING_CHANNEL_ID,
      "روزنه روشن است",
      NotificationManager.IMPORTANCE_LOW,
    ).apply {
      setShowBadge(false)
      enableVibration(false)
      setSound(null, null)
    }
    manager.createNotificationChannel(ongoingChannel)

    // Only set defaults when creating a new completion channel so existing
    // user preferences (sound, vibration, silence, blocking) are preserved.
    if (manager.getNotificationChannel(COMPLETE_CHANNEL_ID) == null) {
      val completeChannel = NotificationChannel(
        COMPLETE_CHANNEL_ID,
        "پایان یک ساعت",
        NotificationManager.IMPORTANCE_HIGH,
      ).apply {
        setSound(completionSoundUri(context), completionAudioAttributes())
        enableVibration(true)
        vibrationPattern = COMPLETION_VIBRATION_PATTERN
      }
      manager.createNotificationChannel(completeChannel)
    }
  }

  private fun createOpenAppIntent(context: Context): PendingIntent {
    val intent = Intent(context, MainActivity::class.java).apply {
      flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
    }
    return PendingIntent.getActivity(
      context,
      0,
      intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
  }

  private fun createPauseActionIntent(context: Context): PendingIntent {
    val intent = Intent(context, TimerPauseReceiver::class.java).apply {
      action = TimerForegroundService.actionPause(context)
    }
    return PendingIntent.getBroadcast(
      context,
      PAUSE_REQUEST_CODE,
      intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
  }

  fun buildOngoingNotification(
    context: Context,
    endTimestampMs: Long,
  ): Notification {
    ensureChannels(context)
    return NotificationCompat.Builder(context, ONGOING_CHANNEL_ID)
      .setSmallIcon(R.drawable.ic_timer_notification)
      .setContentTitle("روزنه روشن است")
      .setContentText("یک ساعت برای خودت")
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setSilent(true)
      .setUsesChronometer(true)
      .setChronometerCountDown(true)
      .setWhen(endTimestampMs)
      .setShowWhen(true)
      .setCategory(NotificationCompat.CATEGORY_PROGRESS)
      .setPriority(NotificationCompat.PRIORITY_LOW)
      .setContentIntent(createOpenAppIntent(context))
      .addAction(0, "درنگ", createPauseActionIntent(context))
      .build()
  }

  fun postCompletionNotification(context: Context) {
    ensureChannels(context)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      val granted = ContextCompat.checkSelfPermission(
        context,
        Manifest.permission.POST_NOTIFICATIONS,
      ) == PackageManager.PERMISSION_GRANTED
      if (!granted) return
    }

    val builder = NotificationCompat.Builder(context, COMPLETE_CHANNEL_ID)
      .setSmallIcon(R.drawable.ic_timer_notification)
      .setContentTitle("یک ساعتت پر شد")
      .setContentText("روزنهٔ امروزت روشن شد.")
      .setAutoCancel(true)
      .setOnlyAlertOnce(true)
      .setPriority(NotificationCompat.PRIORITY_HIGH)
      .setCategory(NotificationCompat.CATEGORY_REMINDER)
      .setContentIntent(createOpenAppIntent(context))

    // Android 7.0/7.1 (API 24-25) have no notification channels, so apply
    // Santur and the gentle double pulse directly on the notification.
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
      builder
        .setSound(completionSoundUri(context))
        .setVibrate(COMPLETION_VIBRATION_PATTERN)
        .setDefaults(NotificationCompat.DEFAULT_LIGHTS)
    }

    val notification = builder.build()

    try {
      NotificationManagerCompat.from(context)
        .notify(COMPLETE_NOTIFICATION_ID, notification)
    } catch (_: SecurityException) {
      // Degrade gracefully when notification permission is revoked.
    }
  }
}
