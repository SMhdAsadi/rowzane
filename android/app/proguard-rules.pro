# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:
# Rowzaneh native timer module and Android components
-keep class ir.rowzane.app.RowzaneTimerPackage { *; }
-keep class ir.rowzane.app.RowzaneTimerModule { *; }
-keep class ir.rowzane.app.TimerForegroundService { *; }
-keep class ir.rowzane.app.TimerCompletionReceiver { *; }

