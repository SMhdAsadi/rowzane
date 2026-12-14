package ir.rowzane.app

import android.content.Intent
import android.os.Build
import android.view.HapticFeedbackConstants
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
      "pause" -> {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
          HapticFeedbackConstants.CONTEXT_CLICK
        } else {
          HapticFeedbackConstants.CLOCK_TICK
        }
      }
      else -> HapticFeedbackConstants.CLOCK_TICK
    }

    activity.runOnUiThread {
      // Omit FLAG_IGNORE_GLOBAL_SETTING so system touch-feedback preferences are honored.
      activity.window?.decorView?.performHapticFeedback(feedbackConstant)
    }
  }
}
