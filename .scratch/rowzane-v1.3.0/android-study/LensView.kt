package ir.rowzane.app

import android.content.Context
import android.graphics.*
import android.os.SystemClock
import android.provider.Settings
import android.view.View
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.annotations.ReactProp
import kotlin.math.*

class LensManager : SimpleViewManager<LensView>() {
  override fun getName() = "RowzaneLens"
  override fun createViewInstance(context: ThemedReactContext) = LensView(context)

  @ReactProp(name = "scene")
  fun setScene(view: LensView, scene: ReadableMap?) {
    if (scene != null) view.update(scene)
  }
}

private fun ease(value: Float): Float {
  val t = value.coerceIn(0f, 1f)
  return t * t * (3 - 2 * t)
}

private fun radial(color: Int) = RadialGradient(
  0f, 0f, 1f, intArrayOf(color, color and 0x7fffffff, color and 0x22ffffff, color and 0xffffff),
  floatArrayOf(0f, .28f, .62f, 1f), Shader.TileMode.CLAMP,
)

// Coordinates in dp. Home owns the timer, controls, accessible text and completion copy.
class LensView(context: Context) : View(context) {
  private val density = resources.displayMetrics.density
  private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
  private val type = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    typeface = Typeface.createFromAsset(context.assets, "fonts/Vazirmatn-FD-NL-Bold.ttf")
    textAlign = Paint.Align.CENTER
    fontFeatureSettings = "tnum"
  }
  private val orange = radial(0xfff68426.toInt())
  private val honey = radial(0xffffc16f.toInt())
  private val reflection = LinearGradient(0f, -62f, 0f, -35f, Color.WHITE, 0xffffd8ba.toInt(), Shader.TileMode.CLAMP)
  private val bevel = LinearGradient(0f, -4f, 0f, 4f,
    intArrayOf(0xff30343c.toInt(), 0xff06070a.toInt(), 0xff06070a.toInt(), 0xff383c46.toInt()),
    floatArrayOf(0f, .24f, .78f, 1f), Shader.TileMode.CLAMP)
  private var phase = ""
  private var deadline = 0L
  private var target = 0f
  private var from = 0f
  private var moveAt = 0L
  private var duration = 0f
  private var rollAt = 0L
  private var startAt = 0L
  private var bloomAt = 0L
  private var levelAt = 0L
  private var levelFrom = 0f
  private var levelTo = 0f
  private var digits = ""
  private var previous = ""
  private var direction = 1
  private var reduced = false
  private var visible = false
  private var presented = false
  private fun progress(now: Long): Float {
    val end = if (phase == "running" && !reduced)
      (1f - (deadline - System.currentTimeMillis()) / 3600000f).coerceIn(0f, 1f)
    else target
    return if (duration == 0f) end else from + (end - from) * ease((now - moveAt) / duration)
  }

  private fun level(now: Long) = levelFrom + (levelTo - levelFrom) * ease((now - levelAt) / 600f)

  fun update(scene: ReadableMap) {
    val now = SystemClock.uptimeMillis()
    val next = scene.getString("phase")!!
    val time = scene.getString("digits")!!
    val end = scene.getDouble("deadline").toLong()
    val p = scene.getDouble("progress").toFloat()
    reduced = Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f
    val animate = presented && visible && !reduced
    val transition = next != phase
    val correction = !transition && (if (next == "running") end != deadline else p != target)
    if (transition || correction || !animate) {
      from = progress(now)
      moveAt = now
      duration = when {
        !animate -> 0f
        next == "idle" -> 1000f
        correction -> 800f
        else -> 0f
      }
      levelFrom = level(now)
      levelTo = when (next) { "idle" -> 0f; "paused" -> .74f; else -> 1f }
      if (!animate) levelFrom = levelTo
      levelAt = now
      startAt = if (animate && next == "running" && phase == "idle") now else 0L
      bloomAt = if (animate && next == "completed" && phase == "running") now else 0L
    }
    if (digits != time || transition) {
      previous = if (animate && !transition) digits else time
      direction = if (time > digits) -1 else 1
      digits = time
      rollAt = now
    }
    phase = next
    deadline = end
    target = p
    invalidate()
  }

  override fun onVisibilityAggregated(isVisible: Boolean) {
    super.onVisibilityAggregated(isVisible)
    visible = isVisible
    if (!isVisible) {
      presented = false
      bloomAt = 0
      startAt = 0
      duration = 0f
      previous = digits
      levelFrom = levelTo
    } else invalidate()
  }

  private fun Canvas.flare(shader: Shader, x: Float, y: Float, w: Float, h: Float, gain: Float) {
    if (w <= 0 || gain <= 0) return
    save()
    translate(x, y)
    scale(w, h)
    paint.shader = shader
    paint.alpha = (255 * gain).roundToInt().coerceIn(0, 255)
    drawCircle(0f, 0f, 1f, paint)
    restore()
  }

  private fun Canvas.light(p: Float, power: Float, bloom: Float, ignition: Float, span: Float) {
    val right = span / 2
    val length = span * p
    val edge = right - length
    val head = edge + min(7f, length / 3)
    val center = right - length / 2
    val finish = ease((p - .94f) / .06f)
    val gain = power * (.18f + .82f * ease(p / .055f))
    flare(orange, center, -6f, length * .68f + 18, 50f, gain * .40f)
    flare(orange, head, -6f, 65f, 58f, gain * .74f * (1 - finish))
    flare(orange, center, -6f, length * .68f, 60f, finish * gain * .45f)
    flare(orange, center, -8f, length * .7f, 67f, bloom * .72f)
    flare(honey, head, 0f, 30f, 16f, gain * .82f * (1 - finish) + ignition)
    flare(orange, center, 4f, length * .66f, 7f, gain * .5f)
    flare(orange, right, 0f, 24f, 22f, gain * .6f)
    flare(honey, center, 0f, length * .62f, 14f, gain * .44f)
    paint.shader = bevel
    paint.alpha = 255
    drawRoundRect(-right, -4f, right, 4f, 4f, 4f, paint)
    paint.shader = null
    if (length <= 0) return
    val tint = android.graphics.Color.rgb(
      (217 + 25 * ease(p / .52f)).toInt(),
      (104 + 28 * ease(p / .52f) + 37 * ease((p - .52f) / .48f)).toInt(),
      (33 + 26 * p).toInt())
    paint.color = tint
    paint.alpha = (255 * power).toInt().coerceIn(0, 255)
    drawRect(edge, -1.6f, right, 1.6f, paint)
    paint.color = 0xffffe1b8.toInt()
    paint.alpha = (95 * power + 50 * bloom).toInt().coerceIn(0, 255)
    drawRect(edge, -.55f, right, .55f, paint)
    flare(honey, center, 3.5f, length * .62f, 2.4f, gain * .7f)
    flare(honey, head, .2f, 15f, 3.5f, gain * .72f * (1 - finish))
  }

  private fun Canvas.countdown(now: Long, available: Float) {
    if (phase == "completed" || digits.length != 5) return
    val size = min(64f, available / 3.08f)
    type.textSize = size
    type.shader = if (target > .05f) reflection else null
    type.color = Color.WHITE
    val baseline = -62f + size * .32f
    save()
    clipRect(-available / 2, -102f, available / 2, -22f)
    var stagger = 0
    for (i in 4 downTo 0) {
      val x = when (i) {
        0 -> -1.20f
        1 -> -.52f
        3 -> .52f
        4 -> 1.20f
        else -> 0f
      } * size
      if (previous[i] == digits[i]) {
        drawText(digits, i, i + 1, x, baseline, type)
      } else {
        val t = ease((now - rollAt - stagger) / if (i < 2) 345f else 300f)
        stagger += 30
        if (t < 1) drawText(previous, i, i + 1, x, baseline - direction * t * 80, type)
        if (t > 0) drawText(digits, i, i + 1, x, baseline + direction * (1 - t) * 80, type)
      }
    }
    restore()
  }

  override fun onDraw(canvas: Canvas) {
    if (!visible || phase.isEmpty()) return
    val now = SystemClock.uptimeMillis()
    val remaining = if (phase == "running" && !reduced)
      max(0f, (deadline - System.currentTimeMillis()) / 1000f) else Float.MAX_VALUE
    val alive = bloomAt != 0L && now - bloomAt < 5200
    val decay = if (alive) 1 - ease((now - bloomAt - 320) / 4880f) else 0f
    val bloom = ease((now - bloomAt) / 320f) * decay
    val lift = .16f * ease((4 - remaining) / 4) +
      .06f * ease((2 - remaining) / .12f) + .08f * ease((1 - remaining) / .12f)
    val breath = if (phase == "running" && !reduced)
      .075f * ease((remaining - 4) / 2) * ease((now - levelAt - 3000) / 1500f) * sin((now - levelAt) / 1130f)
    else 0f
    val reveal = if (startAt == 0L) 1f else ease((now - startAt - 300) / 720f)
    val ignition = if (startAt == 0L) 0f else
      ease((now - startAt - 100) / 110f) * (1 - ease((now - startAt - 300) / 1400f))
    val power = level(now) * reveal * (1 + lift + .3f * decay + breath)
    canvas.save()
    canvas.translate(width / 2f, 112 * density)
    canvas.scale(density, density)
    canvas.light(progress(now), power, bloom, ignition, min(280f, width / density - 48))
    canvas.countdown(now, width / density - 144)
    canvas.restore()
    presented = true
    if (reduced) return
    if (alive || remaining <= 4.1f || now - moveAt < duration || now - levelAt < 600 ||
        now - startAt < 1700 || (previous != digits && now - rollAt < 450)) {
      postInvalidateOnAnimation()
    } else if (phase == "running") {
      postInvalidateDelayed(80)
    }
  }
}
