package ir.rowzane.app

import android.content.Intent
import android.net.Uri
import androidx.core.content.FileProvider
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.UiThreadUtil
import java.io.File
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicLong

class RowzaneShareCardModule(
  reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {

  private val executor = Executors.newSingleThreadExecutor()
  private val previewSeq = AtomicLong(0L)

  override fun getName(): String = "RowzaneShareCardModule"

  override fun invalidate() {
    executor.shutdownNow()
    super.invalidate()
  }

  private fun shareCacheDir(): File = File(reactApplicationContext.cacheDir, "share").apply {
    mkdirs()
  }

  private fun pruneOldPreviews(dir: File, keepFile: File) {
    dir.listFiles()?.forEach { file ->
      if (file.name.startsWith("rowzane-preview-") && file.name != keepFile.name) {
        file.delete()
      }
    }
  }

  @ReactMethod
  fun renderPreview(payloadJson: String, promise: Promise) {
    executor.execute {
      try {
        val spec = ShareCardSpec.parse(payloadJson)
        val dir = shareCacheDir()
        val seq = previewSeq.incrementAndGet()
        val aspectTag = if (spec.aspect == "9:16") "9x16" else "4x5"
        val outFile = File(dir, "rowzane-preview-$aspectTag-$seq.png")
        RowzaneShareCardRenderer.renderToPngFile(reactApplicationContext, spec, outFile)
        pruneOldPreviews(dir, outFile)
        promise.resolve(Uri.fromFile(outFile).toString())
      } catch (error: Exception) {
        promise.reject("share_card_render_failed", error)
      }
    }
  }

  @ReactMethod
  fun shareCard(payloadJson: String, chooserTitle: String, promise: Promise) {
    executor.execute {
      try {
        val spec = ShareCardSpec.parse(payloadJson)
        val outFile = File(shareCacheDir(), "rowzane-share-card.png")
        RowzaneShareCardRenderer.renderToPngFile(reactApplicationContext, spec, outFile)

        val context = reactApplicationContext
        val uri = FileProvider.getUriForFile(
          context,
          "${context.packageName}.fileprovider",
          outFile,
        )
        val sendIntent = Intent(Intent.ACTION_SEND).apply {
          type = "image/png"
          putExtra(Intent.EXTRA_STREAM, uri)
          addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        val chooser = Intent.createChooser(sendIntent, chooserTitle).apply {
          addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }

        UiThreadUtil.runOnUiThread {
          try {
            val activity = context.currentActivity
            if (activity != null) {
              chooser.removeFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
              activity.startActivity(chooser)
            } else {
              context.startActivity(chooser)
            }
            promise.resolve(true)
          } catch (error: Exception) {
            promise.reject("share_card_launch_failed", error)
          }
        }
      } catch (error: Exception) {
        promise.reject("share_card_export_failed", error)
      }
    }
  }
}
