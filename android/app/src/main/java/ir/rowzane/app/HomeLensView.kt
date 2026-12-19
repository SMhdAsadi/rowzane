package ir.rowzane.app

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import android.os.SystemClock
import android.provider.Settings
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
    val reducedMotion = if (scene?.hasKey("reducedMotion") == true && !scene.isNull("reducedMotion")) {
      scene.getBoolean("reducedMotion")
    } else {
      null
    }
    view.present(
      phase = scene?.getString("phase").orEmpty(),
      countdown = scene?.getString("countdown").orEmpty(),
      progress = scene?.getDouble("progress")?.toFloat() ?: 0f,
      deadlineMs = deadlineMs,
      visible = scene?.getBoolean("visible") ?: false,
      completionSeq = completionSeq,
      reducedMotion = reducedMotion,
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
    const val LIGHT_UPDATE_MS = 160L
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
    const val BLOOM_POWER_BOOST = 0.30f
    const val GENTLE_BLOOM_RISE_MS = 600f
    const val GENTLE_BLOOM_DECAY_MS = 1800f
    const val GENTLE_BLOOM_ACTIVE_MS = 2400L
    const val GENTLE_BLOOM_POWER_BOOST = 0.10f
    const val GENTLE_SLIT_BLOOM_SCALE = 0.22f
    const val REDUCED_LIGHT_UPDATE_MS = 1000L
    const val ANTICIPATION_START_S = 4f
    const val ANTICIPATION_SCHEDULE_S = 4.1f
    const val PAUSED_LEVEL = 0.74f
    const val GLOW_BITMAP_SIZE = 128

    private var cachedOrangeGlow: Bitmap? = null
    private var cachedAmberGlow: Bitmap? = null

    private fun glowBitmap(color: Int, isOrange: Boolean): Bitmap {
      val cached = if (isOrange) cachedOrangeGlow else cachedAmberGlow
      if (cached != null && !cached.isRecycled) return cached
      val bitmap = Bitmap.createBitmap(GLOW_BITMAP_SIZE, GLOW_BITMAP_SIZE, Bitmap.Config.ARGB_8888)
      val canvas = Canvas(bitmap)
      val half = GLOW_BITMAP_SIZE / 2f
      val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        shader = RadialGradient(
          half, half, half,
          intArrayOf(color, color and 0x7fffffff, color and 0x22ffffff, color and 0xffffff),
          floatArrayOf(0f, .28f, .62f, 1f),
          Shader.TileMode.CLAMP,
        )
      }
      canvas.drawCircle(half, half, half, paint)
      if (isOrange) {
        cachedOrangeGlow = bitmap
      } else {
        cachedAmberGlow = bitmap
      }
      return bitmap
    }
  }

  init {
    importantForAccessibility = IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
  }

  private val density = resources.displayMetrics.density
  private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
  private val glowPaint = Paint(Paint.FILTER_BITMAP_FLAG)
  private val flareDest = RectF()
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

  private val orangeGlow = glowBitmap(0xfff68426.toInt(), isOrange = true)
  private val amberGlow = glowBitmap(0xffffc16f.toInt(), isOrange = false)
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
  private var reducedMotionOverride: Boolean? = null
  private var systemReducedMotion = readSystemReducedMotion()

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

  private fun readSystemReducedMotion(): Boolean {
    val resolver = context.contentResolver
    return Settings.Global.getFloat(resolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f ||
      Settings.Global.getFloat(resolver, Settings.Global.TRANSITION_ANIMATION_SCALE, 1f) == 0f
  }

  private fun isReducedMotion(): Boolean =
    reducedMotionOverride == true || systemReducedMotion

  private fun bloomActiveMs(reduced: Boolean) =
    if (reduced) GENTLE_BLOOM_ACTIVE_MS else BLOOM_ACTIVE_MS

  private fun bloomRiseMs(reduced: Boolean) =
    if (reduced) GENTLE_BLOOM_RISE_MS else BLOOM_RISE_MS

  private fun powerFor(
    level: Float,
    reveal: Float,
    lift: Float,
    decay: Float,
    breathWave: Float,
    reduced: Boolean,
  ): Float {
    val bloomBoost = if (reduced) GENTLE_BLOOM_POWER_BOOST else BLOOM_POWER_BOOST
    return (level * reveal * (1f + lift + bloomBoost * decay + 0.075f * breathWave)).coerceAtLeast(0f)
  }

  fun present(
    phase: String,
    countdown: String,
    progress: Float,
    deadlineMs: Long?,
    visible: Boolean,
    completionSeq: Int = 0,
    reducedMotion: Boolean? = null,
  ) {
    val clampedProgress = progress.coerceIn(0f, 1f)
    val prevReducedOverride = reducedMotionOverride
    reducedMotionOverride = reducedMotion
    if (!presented || (visible && !homeVisible) || reducedMotion != prevReducedOverride) {
      systemReducedMotion = readSystemReducedMotion()
    }
    if (
      presented &&
      homeVisible &&
      windowVisible &&
      visible &&
      phase == this.phase &&
      countdown == this.countdown &&
      clampedProgress == this.progress &&
      deadlineMs == this.deadlineMs &&
      completionSeq == this.completionSeq &&
      reducedMotion == prevReducedOverride
    ) {
      return
    }
    val reduced = isReducedMotion()
    val now = SystemClock.uptimeMillis()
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
      fillFrom = if (priorDayCompletion) 1f else currentFill(now, reduced = reduced)
      moveAt = now
      moveDuration = when {
        !animate || priorDayCompletion || reduced -> 0f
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
        liveCompletion -> (level(now) * reveal(now, reduced)).coerceAtLeast(0f)
        else -> currentPower(now, prevRemainingSec, reduced)
      }
      levelTo = targetLevel(phase)
      levelDuration = when {
        priorDayCompletion -> bloomActiveMs(reduced).toFloat()
        reduced -> 0f
        animate && phase == "idle" && transition -> RESET_DURATION_MS
        else -> LEVEL_DURATION_MS
      }
      levelAt = now
      startAt = if (animate && !reduced && phase == "running" && this.phase == "idle") now else 0L
      bloomAt = if (liveCompletion) now else 0L
    }

    if (countdown != this.countdown || transition) {
      previous = if (animate && !reduced && !transition && this.countdown.length == 5) this.countdown else countdown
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
    if (isVisible) {
      systemReducedMotion = readSystemReducedMotion()
    }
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

  private fun bloomDecay(now: Long, reduced: Boolean): Float {
    val activeMs = bloomActiveMs(reduced)
    val riseMs = bloomRiseMs(reduced)
    val decayMs = if (reduced) GENTLE_BLOOM_DECAY_MS else BLOOM_DECAY_MS
    return if (bloomAt != 0L && now - bloomAt < activeMs) {
      1f - ease((now - bloomAt - riseMs) / decayMs)
    } else {
      0f
    }
  }

  private fun currentFill(
    now: Long,
    remainingMs: Long? = if (phase == "running") deadlineMs?.minus(System.currentTimeMillis()) else null,
    reduced: Boolean = isReducedMotion(),
  ): Float {
    if (phase == "idle" && bloomAt != 0L && now - bloomAt < bloomActiveMs(reduced)) {
      return bloomDecay(now, reduced)
    }
    val end = targetFill(remainingMs)
    return if (moveDuration == 0f || reduced) end else fillFrom + (end - fillFrom) * ease((now - moveAt) / moveDuration)
  }

  private fun level(now: Long) =
    if (levelDuration <= 0f) levelTo else levelFrom + (levelTo - levelFrom) * ease((now - levelAt) / levelDuration)

  private fun reveal(now: Long, reduced: Boolean) =
    if (reduced || startAt == 0L) 1f else ease((now - startAt - 300f) / 720f)

  private fun breath(now: Long, running: Boolean, remainingSec: Float, reduced: Boolean) =
    if (running && !reduced) {
      ease((remainingSec - ANTICIPATION_START_S) / 2f) *
        ease((now - levelAt - 3000f) / 1500f) *
        sin((now - levelAt) / 1130f)
    } else {
      0f
    }

  private fun anticipationLift(running: Boolean, remainingSec: Float, reduced: Boolean) =
    if (running && !reduced) {
      0.16f * ease((ANTICIPATION_START_S - remainingSec) / ANTICIPATION_START_S) +
        0.06f * ease((2f - remainingSec) / 0.12f) +
        0.08f * ease((1f - remainingSec) / 0.12f)
    } else {
      0f
    }

  private fun currentPower(now: Long, remainingSec: Float, reduced: Boolean): Float = powerFor(
    level = level(now),
    reveal = reveal(now, reduced),
    lift = anticipationLift(phase == "running", remainingSec, reduced),
    decay = bloomDecay(now, reduced),
    breathWave = breath(now, phase == "running", remainingSec, reduced),
    reduced = reduced,
  )

  override fun onDraw(canvas: Canvas) {
    if (!homeVisible || !windowVisible || phase.isEmpty() || (phase != "completed" && countdown.length != 5)) return
    val now = SystemClock.uptimeMillis()
    val reduced = isReducedMotion()
    val running = phase == "running"
    val remainingMs = if (running) deadlineMs?.minus(System.currentTimeMillis()) else null
    val remainingSec = if (remainingMs != null) max(0f, remainingMs / 1000f) else Float.MAX_VALUE
    val fill = currentFill(now, remainingMs, reduced)
    val widthDp = width / density

    val bloomAlive = bloomAt != 0L && now - bloomAt < bloomActiveMs(reduced)
    val decay = bloomDecay(now, reduced)
    val bloom = ease((now - bloomAt) / bloomRiseMs(reduced)) * decay
    val slitBloom = if (reduced) bloom * GENTLE_SLIT_BLOOM_SCALE else bloom
    val lift = anticipationLift(running, remainingSec, reduced)

    val ignition = if (reduced || startAt == 0L) 0f else {
      ease((now - startAt - 100f) / 110f) * (1f - ease((now - startAt - 300f) / 1400f))
    }
    val breathWave = breath(now, running, remainingSec, reduced)
    val power = powerFor(level(now), reveal(now, reduced), lift, decay, breathWave, reduced)
    val spread = 1f + 0.065f * breathWave

    canvas.save()
    canvas.translate(width / 2f, SLIT_CENTER_Y * density)
    canvas.scale(density, density)
    drawSlit(canvas, fill, power, slitBloom, spread, ignition, min(MAX_SLIT_WIDTH, widthDp - 48f))
    if (phase != "completed" && countdown.length == 5) {
      drawCountdown(canvas, now, fill, widthDp - 144f, reduced)
    }
    canvas.restore()

    presented = true
    val animating = bloomAlive || (!reduced && (
      (running && remainingSec <= ANTICIPATION_SCHEDULE_S) ||
        (startAt != 0L && now - startAt < START_ACTIVE_MS) ||
        (moveDuration > 0f && now - moveAt < moveDuration) ||
        (now - levelAt < levelDuration) ||
        (previous != countdown && now - rollAt < ROLL_ACTIVE_MS)
    ))

    if (animating) {
      postInvalidateOnAnimation()
    } else if (running) {
      val interval = if (reduced) REDUCED_LIGHT_UPDATE_MS else LIGHT_UPDATE_MS
      val delay = if (remainingMs != null && remainingMs > 0) min(interval, remainingMs) else interval
      postDelayed(redraw, delay)
    }
  }

  private fun drawCountdown(canvas: Canvas, now: Long, fill: Float, available: Float, reduced: Boolean) {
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

      if (reduced || index == 2 || previous.length != 5 || previous[index] == countdown[index]) {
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
    bitmap: Bitmap,
    x: Float,
    y: Float,
    radiusX: Float,
    radiusY: Float,
    intensity: Float,
  ) {
    if (intensity <= 0f || radiusX <= 0f || radiusY <= 0f) return
    flareDest.set(x - radiusX, y - radiusY, x + radiusX, y + radiusY)
    glowPaint.alpha = (255 * intensity).roundToInt().coerceIn(0, 255)
    canvas.drawBitmap(bitmap, null, flareDest, glowPaint)
  }

  private fun ease(value: Float): Float {
    val t = value.coerceIn(0f, 1f)
    return t * t * (3 - 2 * t)
  }
}
