package ir.rowzane.app

import android.app.Activity
import android.content.Intent
import android.net.Uri
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.UiThreadUtil
import java.io.ByteArrayOutputStream
import java.util.concurrent.Executors

class RowzaneBackupModule(
  private val context: ReactApplicationContext,
) : ReactContextBaseJavaModule(context) {

  companion object {
    private const val CREATE_BACKUP = 11021
    private const val OPEN_BACKUP = 11022
    private const val JSON_MIME_TYPE = "application/json"
    // A one-megabyte v1 backup can hold over a century of daily entries.
    private const val MAX_BACKUP_BYTES = 1024 * 1024
  }

  private class BackupTooLarge : Exception("Backup file exceeds the size limit")

  private data class PickerRequest(
    val code: Int,
    val promise: Promise,
    val cancelledResult: Any?,
    val useDocument: (Uri) -> Any,
  )

  private val fileExecutor = Executors.newSingleThreadExecutor()
  // The pending picker and module lifecycle are owned by the UI thread.
  private var pendingPicker: PickerRequest? = null
  private var invalidated = false

  private val activityListener = object : BaseActivityEventListener() {
    override fun onActivityResult(
      activity: Activity,
      requestCode: Int,
      resultCode: Int,
      data: Intent?,
    ) {
      val request = pendingPicker ?: return
      if (request.code != requestCode) return
      pendingPicker = null

      if (resultCode == Activity.RESULT_CANCELED) {
        request.promise.resolve(request.cancelledResult)
        return
      }
      val uri = data?.data
      if (resultCode != Activity.RESULT_OK || uri == null) {
        request.promise.reject("backup_picker_failed", "No backup document was returned")
        return
      }

      fileExecutor.execute {
        try {
          request.promise.resolve(request.useDocument(uri))
        } catch (error: BackupTooLarge) {
          request.promise.reject("backup_too_large", error)
        } catch (error: Exception) {
          request.promise.reject("backup_file_failed", error)
        }
      }
    }
  }

  init {
    context.addActivityEventListener(activityListener)
  }

  override fun getName(): String = "RowzaneBackupModule"

  override fun invalidate() {
    context.removeActivityEventListener(activityListener)
    UiThreadUtil.runOnUiThread {
      invalidated = true
      pendingPicker = null
      fileExecutor.shutdown()
    }
    super.invalidate()
  }

  @ReactMethod
  fun exportJsonFile(suggestedFilename: String, content: String, promise: Promise) {
    val intent = jsonDocumentIntent(Intent.ACTION_CREATE_DOCUMENT).apply {
      putExtra(Intent.EXTRA_TITLE, suggestedFilename)
    }
    launchPicker(intent, PickerRequest(CREATE_BACKUP, promise, false) { uri ->
      val output = checkNotNull(context.contentResolver.openOutputStream(uri, "wt"))
      output.bufferedWriter(Charsets.UTF_8).use { it.write(content) }
      true
    })
  }

  @ReactMethod
  fun pickAndReadJsonFile(promise: Promise) {
    val intent = jsonDocumentIntent(Intent.ACTION_OPEN_DOCUMENT)
    launchPicker(intent, PickerRequest(OPEN_BACKUP, promise, null) { uri ->
      val input = checkNotNull(context.contentResolver.openInputStream(uri))
      input.use { stream ->
        val bytes = ByteArrayOutputStream()
        val buffer = ByteArray(8192)
        var count = stream.read(buffer)
        while (count != -1) {
          if (bytes.size() + count > MAX_BACKUP_BYTES) throw BackupTooLarge()
          bytes.write(buffer, 0, count)
          count = stream.read(buffer)
        }
        bytes.toString(Charsets.UTF_8.name())
      }
    })
  }

  private fun jsonDocumentIntent(action: String) = Intent(action).apply {
    type = JSON_MIME_TYPE
    addCategory(Intent.CATEGORY_OPENABLE)
    putExtra(Intent.EXTRA_LOCAL_ONLY, true)
  }

  private fun launchPicker(intent: Intent, request: PickerRequest) {
    UiThreadUtil.runOnUiThread {
      val activity = context.currentActivity
      if (invalidated || activity == null || pendingPicker != null) {
        request.promise.reject("backup_picker_unavailable", "Backup picker is unavailable")
        return@runOnUiThread
      }

      pendingPicker = request
      try {
        activity.startActivityForResult(intent, request.code)
      } catch (error: RuntimeException) {
        pendingPicker = null
        request.promise.reject("backup_picker_failed", error)
      }
    }
  }
}
