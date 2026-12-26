package ir.rowzane.app

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.DashPathEffect
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import androidx.core.graphics.PathParser
import java.io.File
import java.io.FileOutputStream

object RowzaneShareCardRenderer {
  private const val COLOR_BG = 0xFF0E1014.toInt()
  private const val COLOR_SURFACE = 0xFF181B22.toInt()
  private const val COLOR_BORDER = 0xFF252A34.toInt()
  private const val COLOR_ACCENT = 0xFFF2A93B.toInt()
  private const val COLOR_TEXT_PRIMARY = 0xFFF3F4F6.toInt()
  private const val COLOR_TEXT_MUTED = 0xFF8A909E.toInt()

  private val UNLIT_TICKS = arrayOf(
    38f to 24f,
    24f to 38f,
    10f to 24f,
    24f to 10f,
  )

  private val RADIANT_BEADS = arrayOf(
    44.48f to 29.49f,
    38.99f to 38.99f,
    29.49f to 44.48f,
    18.51f to 44.48f,
    9.01f to 38.99f,
    3.52f to 29.49f,
    3.52f to 18.51f,
    9.01f to 9.01f,
    18.51f to 3.52f,
    29.49f to 3.52f,
    38.99f to 9.01f,
    44.48f to 18.51f,
  )

  private fun loadFont(context: Context, assetPath: String, fallback: Typeface): Typeface =
    try {
      Typeface.createFromAsset(context.assets, assetPath)
    } catch (_: Exception) {
      fallback
    }

  fun renderToPngFile(context: Context, spec: ShareCardSpec, targetFile: File): File {
    val dims = spec.dimensions
    val bitmap = Bitmap.createBitmap(dims.width, dims.height, Bitmap.Config.ARGB_8888)
    try {
      drawCard(context, Canvas(bitmap), spec, dims)
      targetFile.parentFile?.mkdirs()
      FileOutputStream(targetFile).use { out ->
        bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
      }
      return targetFile
    } finally {
      bitmap.recycle()
    }
  }

  private fun drawCard(
    context: Context,
    canvas: Canvas,
    spec: ShareCardSpec,
    dims: ShareCardDimensions,
  ) {
    val regularFont = loadFont(context, "fonts/Vazirmatn-FD-NL-Regular.ttf", Typeface.DEFAULT)
    val semiBoldFont = loadFont(context, "fonts/Vazirmatn-FD-NL-SemiBold.ttf", Typeface.DEFAULT_BOLD)
    val boldFont = loadFont(context, "fonts/Vazirmatn-FD-NL-Bold.ttf", Typeface.DEFAULT_BOLD)

    val w = dims.width.toFloat()
    val h = dims.height.toFloat()
    val cx = w / 2f
    val isStory = spec.aspect == "9:16"
    val topOffset = if (isStory) 220f else 54f

    // 1. Dark room base
    canvas.drawColor(COLOR_BG)

    // 2. Subtle tier-responsive ambient radial warmth behind hero Shamseh
    val shamsehY = topOffset + if (isStory) 340f else 300f
    drawAmbientWash(canvas, cx, shamsehY, spec.glowTier)

    // 3. Top beveled Amber Slit + brand wordmark
    drawAmberSlit(canvas, cx, topOffset + (if (isStory) 22f else 16f), 148f)
    val brandPaint = textPaint(boldFont, 32f, COLOR_ACCENT, Paint.Align.CENTER)
    canvas.drawText(spec.appName, cx, topOffset + (if (isStory) 78f else 68f), brandPaint)

    // 4. Header / Milestone badge + subtitle
    val isHighlightedHeader = spec.headerKind == "milestone" || spec.headerKind == "radiant"
    val badgeCenterY = topOffset + if (isStory) 144f else 128f
    if (isHighlightedHeader) {
      val badgePaint = textPaint(boldFont, 32f, 0xFFFFD673.toInt(), Paint.Align.CENTER)
      val textW = badgePaint.measureText(spec.headerBadge)
      val pillRect = RectF(cx - textW / 2f - 40f, badgeCenterY - 34f, cx + textW / 2f + 40f, badgeCenterY + 34f)
      canvas.drawRoundRect(
        pillRect,
        34f,
        34f,
        Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0x24F2A93B },
      )
      canvas.drawRoundRect(
        pillRect,
        34f,
        34f,
        Paint(Paint.ANTI_ALIAS_FLAG).apply {
          style = Paint.Style.STROKE
          strokeWidth = 2f
          color = 0x66F2A93B
        },
      )
      canvas.drawText(spec.headerBadge, cx, badgeCenterY + 11f, badgePaint)
    } else {
      val titlePaint = textPaint(semiBoldFont, 30f, COLOR_TEXT_PRIMARY, Paint.Align.CENTER)
      canvas.drawText(spec.headerBadge, cx, badgeCenterY + 10f, titlePaint)
    }
    val subPaint = textPaint(regularFont, 24f, COLOR_TEXT_MUTED, Paint.Align.CENTER)
    canvas.drawText(spec.headerSubtitle, cx, topOffset + (if (isStory) 208f else 184f), subPaint)

    // 5. Hero Shamseh + Glow percentage & tier summary
    drawShamseh(canvas, cx, shamsehY, if (isStory) 212f else 192f, spec.glowTier)
    val pctPaint = textPaint(boldFont, if (isStory) 84f else 80f, COLOR_TEXT_PRIMARY, Paint.Align.CENTER)
    canvas.drawText(spec.glowPercentageLabel, cx, shamsehY + (if (isStory) 188f else 168f), pctPaint)
    val glowSummaryPaint = textPaint(semiBoldFont, if (isStory) 30f else 28f, COLOR_ACCENT, Paint.Align.CENTER)
    canvas.drawText(spec.glowSummaryLabel, cx, shamsehY + (if (isStory) 236f else 212f), glowSummaryPaint)

    // 6. Two-column proof metrics card (RTL: Lifetime on right, Pace on left)
    val cardMarginX = 76f
    val cardW = w - cardMarginX * 2f
    val metricsTop = shamsehY + if (isStory) 286f else 252f
    val metricsH = if (isStory) 196f else 184f
    val metricsRect = RectF(cardMarginX, metricsTop, cardMarginX + cardW, metricsTop + metricsH)
    drawSurfaceCard(canvas, metricsRect, spec.glowTier, highlightBorder = true)

    // Divider line in center
    canvas.drawLine(
      cx,
      metricsTop + 32f,
      cx,
      metricsTop + metricsH - 32f,
      Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = COLOR_BORDER
        strokeWidth = 2f
      },
    )

    val labelRightPaint = textPaint(regularFont, 24f, COLOR_TEXT_MUTED, Paint.Align.RIGHT)
    val subRightPaint = textPaint(regularFont, 22f, COLOR_TEXT_MUTED, Paint.Align.RIGHT)
    val lifetimeValPaint = textPaint(boldFont, 44f, COLOR_ACCENT, Paint.Align.RIGHT)
    val paceValPaint = textPaint(boldFont, 36f, COLOR_TEXT_PRIMARY, Paint.Align.RIGHT)

    val labelOffset = if (isStory) 54f else 50f
    val valueOffset = if (isStory) 114f else 106f
    val subOffset = if (isStory) 160f else 150f

    val rightColAnchor = metricsRect.right - 36f
    canvas.drawText(spec.lifetimeLabel, rightColAnchor, metricsTop + labelOffset, labelRightPaint)
    canvas.drawText(spec.lifetimeValue, rightColAnchor, metricsTop + valueOffset, lifetimeValPaint)
    canvas.drawText(spec.lifetimeSubtitle, rightColAnchor, metricsTop + subOffset, subRightPaint)

    val leftColAnchor = cx - 36f
    canvas.drawText(spec.paceLabel, leftColAnchor, metricsTop + labelOffset, labelRightPaint)
    canvas.drawText(spec.paceValue, leftColAnchor, metricsTop + valueOffset - 2f, paceValPaint)
    canvas.drawText(spec.paceSubtitle, leftColAnchor, metricsTop + subOffset, subRightPaint)

    // 7. Heatmap Proof Card
    val heatmapTop = metricsTop + metricsH + if (isStory) 28f else 24f
    val heatmapH = if (spec.heatmapMode == "week") 254f else if (isStory) 424f else 400f
    val heatmapRect = RectF(cardMarginX, heatmapTop, cardMarginX + cardW, heatmapTop + heatmapH)
    drawSurfaceCard(canvas, heatmapRect, spec.glowTier, highlightBorder = false)

    canvas.drawText(spec.heatmapLabel, heatmapRect.right - 36f, heatmapTop + (if (isStory) 54f else 48f), labelRightPaint)
    if (spec.heatmapMode == "week") {
      drawCalibrationWeekStrip(canvas, heatmapRect, spec, regularFont)
    } else {
      drawTrailingWeeksGrid(canvas, heatmapRect, spec, regularFont, isStory)
    }

    // 8. Quiet Footer
    val footerY = if (isStory) h - 140f else h - 46f
    canvas.drawLine(
      cardMarginX + 120f,
      footerY - 42f,
      w - cardMarginX - 120f,
      footerY - 42f,
      Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = 0xFF1E222B.toInt()
        strokeWidth = 2f
      },
    )
    val footerPaint = textPaint(regularFont, 24f, COLOR_TEXT_MUTED, Paint.Align.CENTER)
    canvas.drawText(spec.footerText, cx, footerY, footerPaint)
  }

  private fun drawAmbientWash(canvas: Canvas, cx: Float, cy: Float, tier: String) {
    val (color, radius) = when (tier) {
      "warm" -> 0x1EF2A93B to 460f
      "glowing" -> 0x2EFFC35C to 520f
      "radiant" -> 0x3DFFE08A to 580f
      else -> return
    }
    val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      shader = RadialGradient(
        cx,
        cy,
        radius,
        intArrayOf(color, color and 0x00FFFFFF),
        floatArrayOf(0f, 1f),
        Shader.TileMode.CLAMP,
      )
    }
    canvas.drawCircle(cx, cy, radius, paint)
  }

  private fun drawAmberSlit(canvas: Canvas, cx: Float, cy: Float, width: Float) {
    val glowRect = RectF(cx - width * 0.65f, cy - 22f, cx + width * 0.65f, cy + 22f)
    val haloPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      shader = RadialGradient(
        cx,
        cy,
        width * 0.65f,
        intArrayOf(0x55F2A93B, 0x00F2A93B),
        floatArrayOf(0f, 1f),
        Shader.TileMode.CLAMP,
      )
    }
    canvas.drawOval(glowRect, haloPaint)

    val slitRect = RectF(cx - width / 2f, cy - 3.5f, cx + width / 2f, cy + 3.5f)
    val slitPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      shader = LinearGradient(
        slitRect.left,
        cy,
        slitRect.right,
        cy,
        intArrayOf(0xFFC97F1F.toInt(), COLOR_ACCENT, 0xFFFFDB85.toInt(), COLOR_ACCENT, 0xFFC97F1F.toInt()),
        floatArrayOf(0f, 0.25f, 0.5f, 0.75f, 1f),
        Shader.TileMode.CLAMP,
      )
    }
    canvas.drawRoundRect(slitRect, 4f, 4f, slitPaint)
  }

  private fun drawSurfaceCard(
    canvas: Canvas,
    rect: RectF,
    tier: String,
    highlightBorder: Boolean,
  ) {
    val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = COLOR_SURFACE }
    canvas.drawRoundRect(rect, 28f, 28f, fillPaint)
    val borderColor = if (highlightBorder) {
      when (tier) {
        "warm" -> 0x47F2A93B
        "glowing" -> 0x6BFFC35C
        "radiant" -> 0x94FFDB85.toInt()
        else -> COLOR_BORDER
      }
    } else {
      COLOR_BORDER
    }
    val strokePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      style = Paint.Style.STROKE
      strokeWidth = 2f
      color = borderColor
    }
    canvas.drawRoundRect(rect, 28f, 28f, strokePaint)
  }

  private fun drawCalibrationWeekStrip(
    canvas: Canvas,
    rect: RectF,
    spec: ShareCardSpec,
    regularFont: Typeface,
  ) {
    val tileSize = 84f
    val gap = 24f
    val totalW = 7f * tileSize + 6f * gap
    val startRight = rect.centerX() + totalW / 2f
    val labelY = rect.top + 114f
    val tileTop = rect.top + 134f
    val labelPaint = textPaint(regularFont, 22f, COLOR_TEXT_MUTED, Paint.Align.CENTER)

    for (i in 0 until 7) {
      val state = spec.weekTiles.getOrElse(i) { "missed" }
      val rightEdge = startRight - i * (tileSize + gap)
      val tileRect = RectF(rightEdge - tileSize, tileTop, rightEdge, tileTop + tileSize)
      val dayLabel = spec.weekdayShort.getOrElse(i) { "" }
      canvas.drawText(dayLabel, tileRect.centerX(), labelY, labelPaint)
      drawHeatmapTile(canvas, tileRect, state, 18f)
    }
  }

  private fun drawTrailingWeeksGrid(
    canvas: Canvas,
    rect: RectF,
    spec: ShareCardSpec,
    regularFont: Typeface,
    isStory: Boolean,
  ) {
    val weeksCount = spec.weeksGrid.size.coerceAtMost(12)
    if (weeksCount == 0) return

    val tileSize = if (isStory) 36f else 34f
    val gap = if (isStory) 10f else 9f
    val anchorWidth = 34f
    val gridW = weeksCount * tileSize + (weeksCount - 1) * gap
    val totalW = gridW + anchorWidth + 14f
    val anchorX = rect.centerX() + totalW / 2f - anchorWidth / 2f
    val newestColRight = anchorX - anchorWidth / 2f - 14f
    val gridTop = rect.top + if (isStory) 82f else 74f

    val anchorPaint = textPaint(regularFont, 20f, COLOR_TEXT_MUTED, Paint.Align.CENTER)
    val anchorRows = setOf(0, 2, 4, 6)
    for (row in 0 until 7) {
      if (row in anchorRows) {
        val label = spec.weekdayShort.getOrElse(row) { "" }
        val cy = gridTop + row * (tileSize + gap) + tileSize / 2f + 7f
        canvas.drawText(label, anchorX, cy, anchorPaint)
      }
    }

    for (w in 0 until weeksCount) {
      val week = spec.weeksGrid[w]
      val rightEdge = newestColRight - w * (tileSize + gap)
      for (row in 0 until 7) {
        val state = week.getOrElse(row) { "missed" }
        val top = gridTop + row * (tileSize + gap)
        val tileRect = RectF(rightEdge - tileSize, top, rightEdge, top + tileSize)
        drawHeatmapTile(canvas, tileRect, state, 8f)
      }
    }
  }

  private fun drawHeatmapTile(
    canvas: Canvas,
    rect: RectF,
    state: String,
    radius: Float,
  ) {
    when (state) {
      "completed" -> {
        canvas.drawRoundRect(
          rect,
          radius,
          radius,
          Paint(Paint.ANTI_ALIAS_FLAG).apply { color = COLOR_ACCENT },
        )
      }
      "today-incomplete" -> {
        canvas.drawRoundRect(
          rect,
          radius,
          radius,
          Paint(Paint.ANTI_ALIAS_FLAG).apply { color = COLOR_BG },
        )
        canvas.drawRoundRect(
          rect,
          radius,
          radius,
          Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 3f
            color = COLOR_ACCENT
          },
        )
      }
      "future" -> {
        canvas.drawRoundRect(
          rect,
          radius,
          radius,
          Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 2f
            color = 0x80252A34.toInt()
            pathEffect = DashPathEffect(floatArrayOf(6f, 5f), 0f)
          },
        )
      }
      else -> {
        canvas.drawRoundRect(
          rect,
          radius,
          radius,
          Paint(Paint.ANTI_ALIAS_FLAG).apply { color = COLOR_BG },
        )
        canvas.drawRoundRect(
          rect,
          radius,
          radius,
          Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 2f
            color = COLOR_BORDER
          },
        )
      }
    }
  }

  private fun drawShamseh(
    canvas: Canvas,
    cx: Float,
    cy: Float,
    size: Float,
    tier: String,
  ) {
    canvas.save()
    canvas.translate(cx - size / 2f, cy - size / 2f)
    val scale = size / 48f
    canvas.scale(scale, scale)

    val fill = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }
    when (tier) {
      "spark" -> {
        fill.color = 0x17F2A93B
        canvas.drawCircle(24f, 24f, 14f, fill)
        fill.color = 0xFFC98334.toInt()
        drawSvgPath(canvas, ShareCardSpec.SPARK_PETALS_4, fill)
        fill.color = 0xFFF5C06B.toInt()
        canvas.drawCircle(24f, 24f, 3.2f, fill)
      }
      "warm" -> {
        fill.color = 0x26F2A93B
        canvas.drawCircle(24f, 24f, 17.5f, fill)
        fill.color = COLOR_ACCENT
        drawSvgPath(canvas, ShareCardSpec.WARM_OUTER_4, fill)
        fill.color = 0xD9FFD17A.toInt()
        drawSvgPath(canvas, ShareCardSpec.WARM_INNER_4, fill)
        fill.color = 0xFFFFF1C7.toInt()
        canvas.drawCircle(24f, 24f, 3.8f, fill)
      }
      "glowing" -> {
        fill.color = 0x29F2A93B
        canvas.drawCircle(24f, 24f, 20.5f, fill)
        fill.color = 0xFFE59528.toInt()
        drawSvgPath(canvas, ShareCardSpec.GLOWING_OUTER_8, fill)
        fill.color = 0xFFFFC863.toInt()
        drawSvgPath(canvas, ShareCardSpec.GLOWING_INNER_8, fill)
        fill.color = 0xFFFFE7A6.toInt()
        canvas.drawCircle(24f, 24f, 6.4f, fill)
        fill.color = 0xFFFFF9E6.toInt()
        canvas.drawCircle(24f, 24f, 3.4f, fill)
      }
      "radiant" -> {
        fill.color = 0x29F2A93B
        canvas.drawCircle(24f, 24f, 23f, fill)
        fill.color = 0x40FFC35C
        canvas.drawCircle(24f, 24f, 18.5f, fill)
        fill.color = 0xEBFFE6A3.toInt()
        for ((bx, by) in RADIANT_BEADS) {
          canvas.drawCircle(bx, by, 1.25f, fill)
        }
        fill.color = 0xFFEB9B2A.toInt()
        drawSvgPath(canvas, ShareCardSpec.RADIANT_OUTER_12, fill)
        fill.color = 0xFFFFD673.toInt()
        drawSvgPath(canvas, ShareCardSpec.RADIANT_INNER_12, fill)
        fill.color = 0xFFFFF0BD.toInt()
        canvas.drawCircle(24f, 24f, 8.2f, fill)
        fill.color = 0xFFFFFDF5.toInt()
        canvas.drawCircle(24f, 24f, 4.6f, fill)
      }
      else -> {
        val stroke = Paint(Paint.ANTI_ALIAS_FLAG).apply {
          style = Paint.Style.STROKE
          strokeWidth = 2.3f
          color = 0x808A909E.toInt()
        }
        canvas.drawCircle(24f, 24f, 10.5f, stroke)
        fill.color = 0x668A909E
        for ((tx, ty) in UNLIT_TICKS) {
          canvas.drawCircle(tx, ty, 1.4f, fill)
        }
      }
    }

    canvas.restore()
  }

  private fun drawSvgPath(canvas: Canvas, pathData: String, paint: Paint) {
    val path: Path = PathParser.createPathFromPathData(pathData)
    canvas.drawPath(path, paint)
  }

  private fun textPaint(
    typeface: Typeface,
    sizePx: Float,
    color: Int,
    align: Paint.Align,
  ): Paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    this.typeface = typeface
    textSize = sizePx
    this.color = color
    textAlign = align
  }
}
