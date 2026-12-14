package ir.rowzane.app

import android.app.Application
import android.view.HapticFeedbackConstants
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.common.LifecycleState
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.facebook.react.modules.i18nmanager.I18nUtil

class MainApplication : Application(), ReactApplication {

  private val reactHostDelegate = lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          add(RowzaneTimerPackage())
        },
    )
  }

  override val reactHost: ReactHost by reactHostDelegate

  internal fun performTimerCompletionHaptic() {
    if (!reactHostDelegate.isInitialized() || reactHost.lifecycleState != LifecycleState.RESUMED) {
      return
    }
    reactHost.currentReactContext?.currentActivity?.window?.decorView
      ?.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
  }

  internal fun emitNativePauseEvent(pausedAtMs: Long) {
    if (!reactHostDelegate.isInitialized()) {
      return
    }
    val reactContext = reactHost.currentReactContext ?: return
    if (!reactContext.hasActiveReactInstance()) {
      return
    }
    reactContext
      .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
      .emit(RowzaneTimerModule.NATIVE_PAUSE_EVENT, pausedAtMs.toDouble())
  }

  override fun onCreate() {
    super.onCreate()
    // Enforce RTL from Frame 1 on first install without requiring an app restart.
    I18nUtil.getInstance().apply {
      allowRTL(this@MainApplication, true)
      forceRTL(this@MainApplication, true)
    }
    loadReactNative(this)
  }
}
