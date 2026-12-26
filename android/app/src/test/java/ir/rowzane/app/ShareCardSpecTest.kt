package ir.rowzane.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class ShareCardSpecTest {
  @Test
  fun selectsExactDimensionsForPostAndStoryAspects() {
    assertEquals(ShareCardDimensions(1080, 1350), ShareCardDimensions.forAspect("4:5"))
    assertEquals(ShareCardDimensions(1080, 1920), ShareCardDimensions.forAspect("9:16"))
    assertEquals(ShareCardDimensions(1080, 1350), ShareCardDimensions.forAspect("unknown"))
  }

  @Test
  fun resolvesSpecDimensionsAndIncludesAllStudyCShamsehPaths() {
    val storySpec = ShareCardSpec(
      aspect = "9:16",
      headerKind = "milestone",
      headerBadge = "۳۰ روز روشن",
      headerSubtitle = "۱۹ آذر ۱۴۰۴",
      glowPercentageLabel = "۹۳٪",
      glowTier = "radiant",
      glowSummaryLabel = "فروغ · تابان",
      lifetimeLabel = "مجموعِ تو",
      lifetimeValue = "۳۰ ساعت",
      lifetimeSubtitle = "از ۲۰ آبان ۱۴۰۴",
      paceLabel = "روند سالانه",
      paceValue = "۳۶۵ ساعت در سال",
      paceSubtitle = "۳۰ از ۳۰ روز گذشته",
      heatmapLabel = "روزنگار",
      heatmapMode = "weeks",
      weekdayShort = listOf("ش", "ی", "د", "س", "چ", "پ", "ج"),
      weekTiles = List(7) { "completed" },
      weeksGrid = List(12) { List(7) { "completed" } },
      footerText = "روزنه · یک ساعت برای خودت",
      appName = "روزنه",
    )

    assertEquals(ShareCardDimensions(1080, 1920), storySpec.dimensions)
    assertEquals(ShareCardDimensions(1080, 1350), storySpec.copy(aspect = "4:5").dimensions)

    // Verify all 7 Study C Shamseh SVG paths are closed vector paths.
    val paths = listOf(
      ShareCardSpec.SPARK_PETALS_4,
      ShareCardSpec.WARM_OUTER_4,
      ShareCardSpec.WARM_INNER_4,
      ShareCardSpec.GLOWING_OUTER_8,
      ShareCardSpec.GLOWING_INNER_8,
      ShareCardSpec.RADIANT_OUTER_12,
      ShareCardSpec.RADIANT_INNER_12,
    )
    for (p in paths) {
      assertTrue(p.startsWith("M ") && p.endsWith(" Z"))
    }
  }
}
