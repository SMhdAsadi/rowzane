package ir.rowzane.app

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RadialGradient
import android.graphics.Shader
import android.graphics.Typeface
import android.os.SystemClock
import android.view.View
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.annotations.ReactProp
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin

class HomeLensManager : SimpleViewManager<HomeLensView>() {
  override fun getName() = "RowzaneHomeLens"

  override fun createViewInstance(context: ThemedReactContext) = HomeLensView(context)

  @ReactProp(name = "scene")
  fun setScene(view: HomeLensView, scene: ReadableMap?) {
    val deadlineMs = if (scene?.hasKey("deadlineMs") == true && !scene.isNull("deadlineMs")) {
      scene.getDouble("deadlineMs").toLong()
    } else {
      null
    }
    val completionSeq = if (scene?.hasKey("completionSeq") == true && !scene.isNull("completionSeq")) {
      scene.getInt("completionSeq")
    } else {
      0
    }
    view.present(
      phase = scene?.getString("phase").orEmpty(),
      countdown = scene?.getString("countdown").orEmpty(),
      progress = scene?.getDouble("progress")?.toFloat() ?: 0f,
      deadlineMs = deadlineMs,
      visible = scene?.getBoolean("visible") ?: false,
      completionSeq = completionSeq,
    )
  }
}

/** Draws the Home scene in dp. The countdown and deadline both come from the app timer. */
class HomeLensView(context: Context) : View(context) {
  private companion object {
    const val DAILY_HOUR_MS = 3_600_000f
    const val SLIT_CENTER_Y = 112f
    const val MAX_SLIT_WIDTH = 280f
    const val COUNTDOWN_SIZE = 64f
    const val LIGHT_UPDATE_MS = 80L
    const val LEVEL_DURATION_MS = 600f
    const val CORRECTION_DURATION_MS = 800f
    const val RESET_DURATION_MS = 1000f
    const val START_ACTIVE_MS = 1700L
    const val ROLL_SECONDS_MS = 300f
    const val ROLL_MINUTES_MS = 345f
    const val ROLL_STAGGER_MS = 30
    const val ROLL_ACTIVE_MS = 450L
    const val BLOOM_RISE_MS = 320f
    const val BLOOM_DECAY_MS = 4880f
    const val BLOOM_ACTIVE_MS = 5200L
    const val ANTICIPATION_START_S = 4f
    const val ANTICIPATION_SCHEDULE_S = 4.1f
    const val PAUSED_LEVEL = 0.74f
  }

  private val density = resources.displayMetrics.density
  private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
  private val digitsPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    typeface = Typeface.createFromAsset(context.assets, "fonts/Vazirmatn-FD-NL-Bold.ttf")
    textAlign = Paint.Align.CENTER
    textSize = COUNTDOWN_SIZE
    fontFeatureSettings = "tnum"
    color = Color.WHITE
  }
  private val digitWidth = ('۰'..'۹').maxOf { digitsPaint.measureText(it.toString()) }
  private val colonWidth = digitsPaint.measureText(":")
  private val slotWidth = maxOf(COUNTDOWN_SIZE * .68f, digitWidth)
  private val innerDigitCenter = maxOf(COUNTDOWN_SIZE * .52f, (digitWidth + colonWidth) / 2)
  private val countdownWidth = 2 * (innerDigitCenter + slotWidth) + digitWidth

  private val orangeGlow = radial(0xfff68426.toInt())
  private val amberGlow = radial(0xffffc16f.toInt())
  private val reflection = LinearGradient(
    0f, -62f, 0f, -35f, Color.WHITE, 0xffffd8ba.toInt(), Shader.TileMode.CLAMP,
  )
  private val bevel = LinearGradient(
    0f, -4f, 0f, 4f,
    intArrayOf(0xff30343c.toInt(), 0xff06070a.toInt(), 0xff06070a.toInt(), 0xff383c46.toInt()),
    floatArrayOf(0f, .24f, .78f, 1f), Shader.TileMode.CLAMP,
  )

  private var phase = ""
  private var countdown = ""
  private var previous = ""
  private var direction = 1
  private var progress = 0f
  private var deadlineMs: Long? = null
  private var homeVisible = false
  private var windowVisible = false
  private var presented = false
  private var completionSeq = 0

  private var startAt = 0L
  private var bloomAt = 0L
  private var levelAt = 0L
  private var levelFrom = 0f
  private var levelTo = 0f
  private var levelDuration = LEVEL_DURATION_MS
  private var moveAt = 0L
  private var fillFrom = 0f
  private var moveDuration = 0f
  private var rollAt = 0L
  private val redraw = Runnable { invalidate() }

  fun present(
    phase: String,
    countdown: String,
    progress: Float,
    deadlineMs: Long?,
    visible: Boolean,
    completionSeq: Int = 0,
  ) {
    val now = SystemClock.uptimeMillis()
    val clampedProgress = progress.coerceIn(0f, 1f)
    val animate = presented && homeVisible && windowVisible && visible
    val transition = phase != this.phase
    val completedNow = completionSeq != this.completionSeq
    val priorDayCompletion = animate && phase == "idle" && this.phase == "running" && completedNow
    val liveCompletion = animate && this.phase == "running" && (phase == "completed" || priorDayCompletion)
    val correction = !transition && (
      if (phase == "running") deadlineMs != this.deadlineMs else clampedProgress != this.progress
    )

    if (transition || correction || !animate) {
      val midRetreat = moveDuration > 0f && now - moveAt < moveDuration
      fillFrom = if (priorDayCompletion) 1f else currentFill(now)
      moveAt = now
      moveDuration = when {
        !animate || priorDayCompletion -> 0f
        phase == "idle" -> RESET_DURATION_MS
        correction || (transition && phase == "running" && midRetreat) -> CORRECTION_DURATION_MS
        else -> 0f
      }
    }

    if (transition || !animate) {
      val prevRemainingSec = if (this.phase == "running" && this.deadlineMs != null) {
        max(0f, (this.deadlineMs!! - System.currentTimeMillis()) / 1000f)
      } else {
        Float.MAX_VALUE
      }
      levelFrom = when {
        !animate -> targetLevel(phase)
        liveCompletion -> (level(now) * reveal(now)).coerceAtLeast(0f)
        else -> currentPower(now, prevRemainingSec)
      }
      levelTo = targetLevel(phase)
      levelDuration = when {
        priorDayCompletion -> BLOOM_ACTIVE_MS.toFloat()
        animate && phase == "idle" && transition -> RESET_DURATION_MS
        else -> LEVEL_DURATION_MS
      }
      levelAt = now
      startAt = if (animate && phase == "running" && this.phase == "idle") now else 0L
      bloomAt = if (liveCompletion) now else 0L
    }

    if (countdown != this.countdown || transition) {
      previous = if (animate && !transition && this.countdown.length == 5) this.countdown else countdown
      direction = if (countdown > this.countdown) -1 else 1
      this.countdown = countdown
      rollAt = now
    }

    this.phase = phase
    this.progress = clampedProgress
    this.deadlineMs = deadlineMs
    this.completionSeq = completionSeq
    homeVisible = visible
    removeCallbacks(redraw)
    if (!visible) {
      resetTransientState()
    } else if (windowVisible) {
      invalidate()
    }
  }

  override fun onVisibilityAggregated(isVisible: Boolean) {
    super.onVisibilityAggregated(isVisible)
    windowVisible = isVisible
    if (isVisible && homeVisible) {
      invalidate()
    } else {
      removeCallbacks(redraw)
      resetTransientState()
    }
  }

  override fun onDetachedFromWindow() {
    removeCallbacks(redraw)
    resetTransientState()
    super.onDetachedFromWindow()
  }

  private fun resetTransientState() {
    presented = false
    startAt = 0L
    bloomAt = 0L
    moveDuration = 0f
    levelFrom = levelTo
    previous = countdown
  }

  private fun targetLevel(phase: String) = when (phase) {
    "idle" -> 0f
    "paused" -> PAUSED_LEVEL
    else -> 1f
  }

  private fun targetFill(remainingMs: Long? = null): Float =
    if (remainingMs == null) progress else (1f - remainingMs / DAILY_HOUR_MS).coerceIn(0f, 1f)

  private fun bloomDecay(now: Long): Float =
    if (bloomAt != 0L && now - bloomAt < BLOOM_ACTIVE_MS) {
      1f - ease((now - bloomAt - BLOOM_RISE_MS) / BLOOM_DECAY_MS)
    } else {
      0f
    }

  private fun currentFill(
    now: Long,
    remainingMs: Long? = if (phase == "running") deadlineMs?.minus(System.currentTimeMillis()) else null,
  ): Float {
    if (phase == "idle" && bloomAt != 0L && now - bloomAt < BLOOM_ACTIVE_MS) {
      return bloomDecay(now)
    }
    val end = targetFill(remainingMs)
    return if (moveDuration == 0f) end else fillFrom + (end - fillFrom) * ease((now - moveAt) / moveDuration)
  }

  private fun level(now: Long) =
    levelFrom + (levelTo - levelFrom) * ease((now - levelAt) / levelDuration)

  private fun reveal(now: Long) =
    if (startAt == 0L) 1f else ease((now - startAt - 300f) / 720f)

  private fun breath(now: Long, running: Boolean, remainingSec: Float) = if (running) {
    ease((remainingSec - ANTICIPATION_START_S) / 2f) *
      ease((now - levelAt - 3000f) / 1500f) *
      sin((now - levelAt) / 1130f)
  } else {
    0f
  }

  private fun anticipationLift(running: Boolean, remainingSec: Float) = if (running) {
    0.16f * ease((ANTICIPATION_START_S - remainingSec) / ANTICIPATION_START_S) +
      0.06f * ease((2f - remainingSec) / 0.12f) +
      0.08f * ease((1f - remainingSec) / 0.12f)
  } else {
    0f
  }

  private fun currentPower(now: Long, remainingSec: Float): Float {
    val decay = bloomDecay(now)
    val lift = anticipationLift(phase == "running", remainingSec)
    val breathWave = breath(now, phase == "running", remainingSec)
    return (level(now) * reveal(now) * (1f + lift + 0.30f * decay + 0.075f * breathWave)).coerceAtLeast(0f)
  }

  override fun onDraw(canvas: Canvas) {
    if (!homeVisible || !windowVisible || phase.isEmpty() || (phase != "completed" && countdown.length != 5)) return
    val now = SystemClock.uptimeMillis()
    val running = phase == "running"
    val remainingMs = if (running) deadlineMs?.minus(System.currentTimeMillis()) else null
    val remainingSec = if (remainingMs != null) max(0f, remainingMs / 1000f) else Float.MAX_VALUE
    val fill = currentFill(now, remainingMs)
    val widthDp = width / density

    val bloomAlive = bloomAt != 0L && now - bloomAt < BLOOM_ACTIVE_MS
    val decay = bloomDecay(now)
    val bloom = ease((now - bloomAt) / BLOOM_RISE_MS) * decay
    val lift = anticipationLift(running, remainingSec)

    val ignition = if (startAt == 0L) 0f else {
      ease((now - startAt - 100f) / 110f) * (1f - ease((now - startAt - 300f) / 1400f))
    }
    val breathWave = breath(now, running, remainingSec)
    val power = (level(now) * reveal(now) * (1f + lift + 0.30f * decay + 0.075f * breathWave)).coerceAtLeast(0f)
    val spread = 1f + 0.065f * breathWave

    canvas.save()
    canvas.translate(width / 2f, SLIT_CENTER_Y * density)
    canvas.scale(density, density)
    drawSlit(canvas, fill, power, bloom, spread, ignition, min(MAX_SLIT_WIDTH, widthDp - 48f))
    if (phase != "completed" && countdown.length == 5) {
      drawCountdown(canvas, now, fill, widthDp - 144f)
    }
    canvas.restore()

    presented = true
    val animating = bloomAlive ||
      (running && remainingSec <= ANTICIPATION_SCHEDULE_S) ||
      (startAt != 0L && now - startAt < START_ACTIVE_MS) ||
      (moveDuration > 0f && now - moveAt < moveDuration) ||
      (now - levelAt < levelDuration) ||
      (previous != countdown && now - rollAt < ROLL_ACTIVE_MS)

    if (animating) {
      postInvalidateOnAnimation()
    } else if (running) {
      val delay = if (remainingMs != null && remainingMs > 0) min(LIGHT_UPDATE_MS, remainingMs) else LIGHT_UPDATE_MS
      postDelayed(redraw, delay)
    }
  }

  private fun drawCountdown(canvas: Canvas, now: Long, fill: Float, available: Float) {
    if (available <= 0) return
    val scale = min(1f, available / countdownWidth)
    val size = COUNTDOWN_SIZE * scale
    val baseline = -62f + size * .32f
    val travel = 80f * scale
    digitsPaint.textSize = size
    digitsPaint.shader = if (fill > .05f) reflection else null

    canvas.save()
    canvas.clipRect(-available / 2f, -104f, available / 2f, -18f)
    var stagger = 0
    for (index in 4 downTo 0) {
      val center = when (index) {
        0 -> -innerDigitCenter - slotWidth
        1 -> -innerDigitCenter
        3 -> innerDigitCenter
        4 -> innerDigitCenter + slotWidth
        else -> 0f // The colon stays centered as the digits change.
      } * scale

      if (index == 2 || previous.length != 5 || previous[index] == countdown[index]) {
        canvas.drawText(countdown, index, index + 1, center, baseline, digitsPaint)
      } else {
        val duration = if (index < 2) ROLL_MINUTES_MS else ROLL_SECONDS_MS
        val t = ease((now - rollAt - stagger) / duration)
        stagger += ROLL_STAGGER_MS
        if (t < 1f) {
          canvas.drawText(previous, index, index + 1, center, baseline - direction * t * travel, digitsPaint)
        }
        if (t > 0f) {
          canvas.drawText(countdown, index, index + 1, center, baseline + direction * (1f - t) * travel, digitsPaint)
        }
      }
    }
    canvas.restore()
  }

  private fun drawSlit(
    canvas: Canvas,
    fill: Float,
    power: Float,
    bloom: Float,
    spread: Float,
    ignition: Float,
    span: Float,
  ) {
    if (span <= 0) return
    val right = span / 2
    val length = span * fill
    val edge = right - length
    val head = edge + min(7f, length / 3)
    val center = right - length / 2
    val finish = ease((fill - .94f) / .06f)
    val intensity = power * if (length > 0) .18f + .82f * ease(fill / .055f) else 0f

    flare(canvas, orangeGlow, center, -6f, (length * .68f + 18f) * spread, 50f * spread, intensity * .40f)
    flare(canvas, orangeGlow, head, -6f, 65f * spread, 58f * spread, intensity * .74f * (1 - finish))
    flare(canvas, orangeGlow, center, -6f, length * .68f * spread, 60f * spread, finish * intensity * .45f)
    flare(canvas, orangeGlow, center, -8f, length * .70f * spread, 67f * spread, bloom * .72f)
    flare(canvas, amberGlow, head, 0f, 30f * spread, 16f * spread, intensity * .82f * (1 - finish) + ignition)
    flare(canvas, orangeGlow, center, 4f, length * .66f * spread, 7f * spread, intensity * .50f)
    flare(canvas, amberGlow, center, 0f, length * .62f * spread, 14f * spread, intensity * .44f)

    paint.shader = bevel
    paint.alpha = 255
    canvas.drawRoundRect(-right, -4f, right, 4f, 4f, 4f, paint)
    if (length <= 0) return

    paint.shader = null
    paint.color = Color.rgb(
      (217 + 25 * ease(fill / .52f)).toInt(),
      (104 + 28 * ease(fill / .52f) + 37 * ease((fill - .52f) / .48f)).toInt(),
      (33 + 26 * fill).toInt(),
    )
    paint.alpha = (255 * power).roundToInt().coerceIn(0, 255)
    canvas.drawRect(edge, -1.6f, right, 1.6f, paint)
    paint.color = 0xffffe1b8.toInt()
    paint.alpha = (95 * power + 50 * bloom).roundToInt().coerceIn(0, 255)
    canvas.drawRect(edge, -.55f, right, .55f, paint)

    flare(canvas, amberGlow, center, 3.5f, length * .62f, 2.4f, intensity * .70f)
    canvas.save()
    canvas.clipRect(edge, -1.6f, right, 1.6f)
    flare(canvas, amberGlow, head, .2f, 15f, 3.5f, intensity * .72f * (1 - finish))
    canvas.restore()
  }

  private fun flare(
    canvas: Canvas,
    shader: Shader,
    x: Float,
    y: Float,
    radiusX: Float,
    radiusY: Float,
    intensity: Float,
  ) {
    if (intensity <= 0) return
    canvas.save()
    canvas.translate(x, y)
    canvas.scale(radiusX, radiusY)
    paint.shader = shader
    paint.alpha = (255 * intensity).roundToInt().coerceIn(0, 255)
    canvas.drawCircle(0f, 0f, 1f, paint)
    canvas.restore()
  }

  private fun radial(color: Int) = RadialGradient(
    0f, 0f, 1f,
    intArrayOf(color, color and 0x7fffffff, color and 0x22ffffff, color and 0xffffff),
    floatArrayOf(0f, .28f, .62f, 1f), Shader.TileMode.CLAMP,
  )

  private fun ease(value: Float): Float {
    val t = value.coerceIn(0f, 1f)
    return t * t * (3 - 2 * t)
  }
}
