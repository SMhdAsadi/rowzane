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

class RowzaneWidgetProvider : AppWidgetProvider() {
  override fun onEnabled(context: Context) {
    WidgetRollover.schedule(context, enabled = true)
  }

  override fun onDisabled(context: Context) {
    WidgetRollover.schedule(context, enabled = false)
  }

  override fun onReceive(context: Context, intent: Intent) {
    when (intent.action) {
      WidgetRollover.ACTION, Intent.ACTION_TIMEZONE_CHANGED, Intent.ACTION_TIME_CHANGED ->
        refresh(context, rearm = true)
      else -> super.onReceive(context, intent)
    }
  }

  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    refresh(context, rearm = true)
  }

  override fun onAppWidgetOptionsChanged(
    context: Context, manager: AppWidgetManager, id: Int, options: Bundle,
  ) {
    refresh(context)
  }

  companion object {
    fun refresh(
      context: Context,
      incoming: WidgetState? = null,
      pause: Boolean = false,
      rearm: Boolean = false,
      nowMs: Long = System.currentTimeMillis(),
    ) {
      val manager = AppWidgetManager.getInstance(context)
      val ids = manager.getAppWidgetIds(ComponentName(context, RowzaneWidgetProvider::class.java))
      if (rearm && ids.isEmpty()) return

      val store = WidgetStore(context)
      val previous = incoming ?: store.load()
      val today = logicalDayKey(nowMs)
      val state = previous.reconcile(today, nowMs, pause)
      if (incoming != null || state != previous) store.save(state)

      if (rearm) WidgetRollover.schedule(context, enabled = true)
      if (ids.isEmpty()) return
      val snapshot = state.snapshot(today)
      for (id in ids) render(context, manager, id, manager.getAppWidgetOptions(id), snapshot)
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
