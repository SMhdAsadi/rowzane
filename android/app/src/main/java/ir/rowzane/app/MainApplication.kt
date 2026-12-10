package ir.rowzane.app

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.facebook.react.modules.i18nmanager.I18nUtil

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          // Custom native packages (e.g. RowzaneTimerPackage) will be registered here.
        },
    )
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
