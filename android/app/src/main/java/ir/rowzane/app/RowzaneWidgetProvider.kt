package ir.rowzane.app

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.View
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
    private const val HOME_REQUEST_CODE = 0
    private const val ROOZNEGAR_REQUEST_CODE = 1

    private val WEEK_TILE_IDS = intArrayOf(
      R.id.widget_week_tile_0,
      R.id.widget_week_tile_1,
      R.id.widget_week_tile_2,
      R.id.widget_week_tile_3,
      R.id.widget_week_tile_4,
      R.id.widget_week_tile_5,
      R.id.widget_week_tile_6,
    )

    private val FOUR_WEEK_TILE_IDS = arrayOf(
      intArrayOf(
        R.id.widget_grid_w0_d0, R.id.widget_grid_w0_d1, R.id.widget_grid_w0_d2,
        R.id.widget_grid_w0_d3, R.id.widget_grid_w0_d4, R.id.widget_grid_w0_d5,
        R.id.widget_grid_w0_d6,
      ),
      intArrayOf(
        R.id.widget_grid_w1_d0, R.id.widget_grid_w1_d1, R.id.widget_grid_w1_d2,
        R.id.widget_grid_w1_d3, R.id.widget_grid_w1_d4, R.id.widget_grid_w1_d5,
        R.id.widget_grid_w1_d6,
      ),
      intArrayOf(
        R.id.widget_grid_w2_d0, R.id.widget_grid_w2_d1, R.id.widget_grid_w2_d2,
        R.id.widget_grid_w2_d3, R.id.widget_grid_w2_d4, R.id.widget_grid_w2_d5,
        R.id.widget_grid_w2_d6,
      ),
      intArrayOf(
        R.id.widget_grid_w3_d0, R.id.widget_grid_w3_d1, R.id.widget_grid_w3_d2,
        R.id.widget_grid_w3_d3, R.id.widget_grid_w3_d4, R.id.widget_grid_w3_d5,
        R.id.widget_grid_w3_d6,
      ),
    )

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

    private fun launchPendingIntent(
      context: Context,
      uri: String,
      requestCode: Int,
    ): PendingIntent {
      val intent = Intent(context, MainActivity::class.java).apply {
        action = Intent.ACTION_VIEW
        data = Uri.parse(uri)
        flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
      }
      return PendingIntent.getActivity(
        context,
        requestCode,
        intent,
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
      )
    }

    private fun tileDrawable(state: WidgetTileState): Int = when (state) {
      WidgetTileState.COMPLETED -> R.drawable.widget_tile_completed
      WidgetTileState.TODAY_INCOMPLETE -> R.drawable.widget_tile_today
      WidgetTileState.MISSED -> R.drawable.widget_tile_missed
      WidgetTileState.FUTURE -> R.drawable.widget_tile_future
    }

    private fun orbDrawable(glowTier: String): Int = when (glowTier) {
      "spark" -> R.drawable.widget_orb_spark
      "warm" -> R.drawable.widget_orb_warm
      "glowing" -> R.drawable.widget_orb_glowing
      "radiant" -> R.drawable.widget_orb_radiant
      else -> R.drawable.widget_orb_unlit
    }

    private fun render(
      context: Context, manager: AppWidgetManager, id: Int, options: Bundle, snapshot: WidgetSnapshot,
    ) {
      val widthDp = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
      val heightDp = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
      val size = WidgetSize.forBounds(widthDp, heightDp)
      val openHome = launchPendingIntent(context, "rowzane://home", HOME_REQUEST_CODE)
      val openRooznegar = launchPendingIntent(context, "rowzane://rooznegar", ROOZNEGAR_REQUEST_CODE)

      val views = RemoteViews(context.packageName, size.layout).apply {
        setTextViewText(R.id.widget_status, snapshot.status(size))
        setTextViewText(R.id.widget_metrics, snapshot.metrics(size))
        setImageViewResource(R.id.widget_slit, snapshot.displayPhase.slit)
        setImageViewResource(R.id.widget_orb, orbDrawable(snapshot.glowTier))

        if (size.isMultiRow) {
          setOnClickPendingIntent(R.id.widget_status_zone, openHome)
          setOnClickPendingIntent(R.id.widget_stats_zone, openRooznegar)
        } else {
          setOnClickPendingIntent(R.id.widget_surface, openHome)
        }

        when (size) {
          WidgetSize.EXPANDED -> {
            setTextViewText(R.id.widget_lifetime, snapshot.lifetime())
          }
          WidgetSize.TALL_COMPACT -> {
            setTextViewText(R.id.widget_lifetime, snapshot.lifetime())
            snapshot.currentWeekTiles.forEachIndexed { idx, tile ->
              setImageViewResource(WEEK_TILE_IDS[idx], tileDrawable(tile))
            }
          }
          WidgetSize.DASHBOARD -> {
            setTextViewText(R.id.widget_lifetime, snapshot.dashboardSummary())
            setTextViewText(R.id.widget_pace, snapshot.paceLabel())
            val isCalibration = snapshot.pace is WidgetPace.Calibration
            setViewVisibility(
              R.id.widget_calibration_strip,
              if (isCalibration) View.VISIBLE else View.GONE,
            )
            setViewVisibility(
              R.id.widget_four_week_grid,
              if (isCalibration) View.GONE else View.VISIBLE,
            )
            if (isCalibration) {
              snapshot.currentWeekTiles.forEachIndexed { idx, tile ->
                setImageViewResource(WEEK_TILE_IDS[idx], tileDrawable(tile))
              }
            } else {
              for (week in 0 until 4) {
                for (day in 0 until 7) {
                  setImageViewResource(
                    FOUR_WEEK_TILE_IDS[week][day],
                    tileDrawable(snapshot.fourWeekGrid[week][day]),
                  )
                }
              }
            }
          }
          WidgetSize.COMPACT, WidgetSize.MEDIUM -> Unit
        }
      }
      manager.updateAppWidget(id, views)
    }
  }
}
