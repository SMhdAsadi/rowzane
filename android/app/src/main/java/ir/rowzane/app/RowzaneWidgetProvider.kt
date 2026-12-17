package ir.rowzane.app

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.widget.RemoteViews
import org.json.JSONObject

class RowzaneWidgetProvider : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    updateWidgets(context, manager, ids)
  }

  override fun onAppWidgetOptionsChanged(
    context: Context, manager: AppWidgetManager, id: Int, options: Bundle,
  ) {
    render(context, manager, id, options, loadSnapshot(context))
  }

  companion object {
    private fun preferences(context: Context) =
      context.getSharedPreferences("rowzane_widget", Context.MODE_PRIVATE)

    fun syncSnapshot(context: Context, json: String) {
      preferences(context).edit().putString("snapshot", json).apply()
      val manager = AppWidgetManager.getInstance(context)
      val ids = manager.getAppWidgetIds(ComponentName(context, RowzaneWidgetProvider::class.java))
      updateWidgets(context, manager, ids)
    }

    private fun updateWidgets(context: Context, manager: AppWidgetManager, ids: IntArray) {
      if (ids.isEmpty()) return
      val snapshot = loadSnapshot(context)
      for (id in ids) render(context, manager, id, manager.getAppWidgetOptions(id), snapshot)
    }

    private fun loadSnapshot(context: Context): WidgetSnapshot {
      val json = preferences(context).getString("snapshot", null) ?: return WidgetSnapshot()
      return try {
        val data = JSONObject(json)
        WidgetSnapshot(
          phase = data.getString("phase"),
          endTimestampMs = if (data.isNull("endTimestampMs")) null else data.getLong("endTimestampMs"),
          glowPercentage = data.getInt("glowPercentage"),
          glowTier = data.getString("glowTier"),
          totalHours = data.getInt("totalHours"),
        )
      } catch (_: org.json.JSONException) {
        WidgetSnapshot()
      }
    }

    private fun render(
      context: Context, manager: AppWidgetManager, id: Int, options: Bundle, snapshot: WidgetSnapshot,
    ) {
      val size = WidgetSize.forWidth(options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH))
      val home = Intent(context, MainActivity::class.java).apply {
        action = Intent.ACTION_VIEW
        data = Uri.parse("rowzane://home")
        flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
      }
      val openHome = PendingIntent.getActivity(
        context, 0, home, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
      )
      val views = RemoteViews(context.packageName, size.layout).apply {
        setOnClickPendingIntent(R.id.widget_surface, openHome)
        setTextViewText(R.id.widget_status, snapshot.status(size))
        setTextViewText(R.id.widget_metrics, snapshot.metrics(size))
        if (size == WidgetSize.EXPANDED) {
          setTextViewText(R.id.widget_lifetime, snapshot.lifetime())
        }
        setImageViewResource(R.id.widget_slit, snapshot.displayPhase.slit)
        setImageViewResource(R.id.widget_orb, when (snapshot.glowTier) {
          "spark" -> R.drawable.widget_orb_spark
          "warm" -> R.drawable.widget_orb_warm
          "glowing" -> R.drawable.widget_orb_glowing
          "radiant" -> R.drawable.widget_orb_radiant
          else -> R.drawable.widget_orb_unlit
        })
      }
      manager.updateAppWidget(id, views)
    }
  }
}
