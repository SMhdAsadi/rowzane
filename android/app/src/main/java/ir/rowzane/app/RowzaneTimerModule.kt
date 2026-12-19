package ir.rowzane.app

import android.Manifest
import android.app.NotificationManager
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.view.HapticFeedbackConstants
import android.view.WindowManager
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.UiThreadUtil

class RowzaneTimerModule(
  reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {

  companion object {
    const val NATIVE_PAUSE_EVENT = "RowzaneNativePause"
  }

  override fun getName(): String = "RowzaneTimerModule"

  override fun getConstants(): Map<String, Any> =
    mapOf("appVersion" to BuildConfig.VERSION_NAME)

  @ReactMethod
  fun syncWidgetSnapshot(snapshot: String) {
    val state = WidgetStore.decode(snapshot) ?: return
    UiThreadUtil.runOnUiThread {
      RowzaneWidgetProvider.refresh(reactApplicationContext, incoming = state)
    }
  }

  @ReactMethod
  fun areNotificationsEnabled(promise: Promise) {
    promise.resolve(NotificationManagerCompat.from(reactApplicationContext).areNotificationsEnabled())
  }

  @ReactMethod
  fun isCompletionChannelEnabled(promise: Promise) {
    val channel = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      NotificationManagerCompat.from(reactApplicationContext)
        .getNotificationChannel(TimerNotifications.COMPLETE_CHANNEL_ID)
    } else {
      null
    }
    promise.resolve(channel?.importance != NotificationManager.IMPORTANCE_NONE)
  }

  @ReactMethod
  fun shouldShowNotificationPermissionRationale(promise: Promise) {
    UiThreadUtil.runOnUiThread {
      val activity = reactApplicationContext.currentActivity
      if (activity == null) {
        promise.reject("notification_permission_unavailable", "No active Android activity")
      } else {
        promise.resolve(activity.shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS))
      }
    }
  }

  @ReactMethod
  fun openNotificationSettings(promise: Promise) {
    val context = reactApplicationContext
    val notificationSettings = Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
      addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
      } else {
        putExtra("app_package", context.packageName)
        putExtra("app_uid", context.applicationInfo.uid)
      }
    }
    val appDetails = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
      addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      data = Uri.fromParts("package", context.packageName, null)
    }

    try {
      TimerNotifications.ensureChannels(context)
      try {
        context.startActivity(notificationSettings)
      } catch (_: ActivityNotFoundException) {
        context.startActivity(appDetails)
      }
      promise.resolve(null)
    } catch (error: RuntimeException) {
      promise.reject("notification_settings_unavailable", error)
    }
  }

  @ReactMethod
  fun startTimer(endTimestampMs: Double) {
    val context = reactApplicationContext
    val intent = Intent(context, TimerForegroundService::class.java).apply {
      action = TimerForegroundService.actionStart(context)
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
      action = TimerForegroundService.actionStop(context)
    }
    try {
      context.startService(intent)
    } catch (_: Exception) {
      UiThreadUtil.runOnUiThread { TimerForegroundService.stopTimer(context) }
    }
  }

  @ReactMethod
  fun completeTimer() {
    UiThreadUtil.runOnUiThread {
      TimerForegroundService.completeTimer(reactApplicationContext)
    }
  }

  @ReactMethod
  fun setKeepScreenAwake(enabled: Boolean) {
    UiThreadUtil.runOnUiThread {
      val window = reactApplicationContext.currentActivity?.window ?: return@runOnUiThread
      val flag = WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
      if (enabled) {
        window.addFlags(flag)
      } else {
        window.clearFlags(flag)
      }
    }
  }

  @ReactMethod
  fun consumePendingNativePause(promise: Promise) {
    val pausedAtMs = TimerForegroundService.consumePendingNativePause(reactApplicationContext)
    promise.resolve(pausedAtMs?.toDouble())
  }

  @ReactMethod
  fun addListener(eventName: String) {
    // Required for React Native NativeEventEmitter.
  }

  @ReactMethod
  fun removeListeners(count: Int) {
    // Required for React Native NativeEventEmitter.
  }

  @ReactMethod
  fun triggerSubtleHaptic(kind: String) {
    val activity = reactApplicationContext.currentActivity ?: return
    val feedbackConstant = when (kind) {
      "start" -> HapticFeedbackConstants.LONG_PRESS
      "pause" -> {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
          HapticFeedbackConstants.CONTEXT_CLICK
        } else {
          HapticFeedbackConstants.CLOCK_TICK
        }
      }
      "resume" -> HapticFeedbackConstants.VIRTUAL_KEY
      else -> HapticFeedbackConstants.CLOCK_TICK
    }

    activity.runOnUiThread {
      // Omit FLAG_IGNORE_GLOBAL_SETTING so system touch-feedback preferences are honored.
      activity.window?.decorView?.performHapticFeedback(feedbackConstant)
    }
  }
}
