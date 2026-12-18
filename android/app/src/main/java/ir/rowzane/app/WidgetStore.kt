package ir.rowzane.app

import android.content.Context
import org.json.JSONException
import org.json.JSONObject

class WidgetStore(context: Context) {
  private val prefs = context.getSharedPreferences("rowzane_widget", Context.MODE_PRIVATE)

  fun load(): WidgetState {
    val anchor = prefs.getString("anchor", null)
    return WidgetState(
      completedDays = prefs.getStringSet("completedDays", null).orEmpty(),
      anchor = anchor,
      deadline = prefs.getLong("deadline", 0L).takeIf { anchor != null && it > 0 },
    )
  }

  fun save(state: WidgetState) {
    prefs.edit()
      .remove("snapshot")
      .putStringSet("completedDays", state.completedDays)
      .putString("anchor", state.anchor)
      .putLong("deadline", state.deadline ?: 0L)
      .apply()
  }

  companion object {
    private val dayKey = Regex("[0-9]{4}-[0-9]{2}-[0-9]{2}")

    fun decode(json: String): WidgetState? {
      try {
        val data = JSONObject(json)
        val days = data.getJSONArray("completedDays")
        val history = buildSet {
          for (i in 0 until days.length()) {
            val key = days.getString(i)
            if (!dayKey.matches(key)) return null
            add(key)
          }
        }
        val phase = data.getString("phase")
        if (phase != "running" && phase != "paused") return WidgetState(history)
        val anchor = data.getString("anchoredLogicalDayKey")
        if (!dayKey.matches(anchor)) return null
        val deadline = if (phase == "running") data.getLong("endTimestampMs") else null
        return WidgetState(history, anchor, deadline)
      } catch (_: JSONException) {
        return null
      }
    }
  }
}
