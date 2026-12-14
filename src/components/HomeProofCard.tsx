import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FA } from '../copy/fa';
import {
  HeatmapTileState,
  SplitHeatmapTileState,
  buildCurrentShamsiWeek,
  buildTrailing30DayHeatmapMonths,
} from '../domain/heatmap';
import { LogicalDayKey } from '../domain/logicalDay';
import { PaceMetrics, StreakMetrics } from '../domain/metrics';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface HomeProofCardProps {
  completedDays: readonly LogicalDayKey[];
  todayKey: LogicalDayKey;
  streak: StreakMetrics;
  pace: PaceMetrics;
  onPress: () => void;
  disabled?: boolean;
}

const MINI_TILE_SIZE = 11;
const MINI_TILE_GAP = 3;
const MINI_WEEKDAY_LABEL_ROWS = new Set([0, 2, 4, 6]);

function getWeekStripTileStyle(state: HeatmapTileState) {
  switch (state) {
    case 'completed':
      return styles.tileCompleted;
    case 'today-incomplete':
      return styles.tileTodayIncomplete;
    case 'missed':
      return styles.tileMissed;
    case 'future':
      return styles.tileFuture;
  }
}

function getMiniTileStyle(state: SplitHeatmapTileState) {
  switch (state) {
    case 'completed':
      return styles.tileCompleted;
    case 'today-incomplete':
      return styles.tileTodayIncomplete;
    case 'missed':
      return styles.tileMissed;
    case 'empty':
      return styles.tileEmpty;
  }
}

export function HomeProofCard({
  completedDays,
  todayKey,
  streak,
  pace,
  onPress,
  disabled = false,
}: HomeProofCardProps) {
  const weekCells = useMemo(
    () =>
      pace.mode === 'calibration'
        ? buildCurrentShamsiWeek(completedDays, todayKey)
        : [],
    [completedDays, pace.mode, todayKey],
  );

  const trailingMonths = useMemo(
    () =>
      pace.mode === 'annualized'
        ? buildTrailing30DayHeatmapMonths(completedDays, todayKey)
        : [],
    [completedDays, pace.mode, todayKey],
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.card,
        pressed && !disabled && styles.cardPressed,
      ]}
      testID="home-proof-card"
    >
      {pace.mode === 'calibration' ? (
        <View testID="home-proof-7day">
          <View style={styles.calibrationHeader}>
            <View style={styles.calibrationSummary}>
              <View
                style={[
                  styles.streakDot,
                  streak.currentStreak === 0 && styles.streakDotMuted,
                ]}
              />
              <Text style={styles.calibrationStreak} testID="streak-value">
                {FA.metrics.streakDaysSummary(streak.currentStreak)}
              </Text>
              <Text style={styles.metaSeparator}>·</Text>
              <Text
                style={styles.calibrationPace}
                numberOfLines={1}
                testID="pace-value"
              >
                {FA.metrics.calibrationShort(pace.elapsedDays)}
              </Text>
            </View>
            <Text style={styles.linkCue} testID="home-proof-link">
              {`${FA.metrics.heatmapLabel} ‹`}
            </Text>
          </View>

          <View style={styles.weekStripRow}>
            {weekCells.map(cell => {
              const isToday = cell.logicalDayKey === todayKey;
              return (
                <View key={cell.logicalDayKey} style={styles.weekStripCol}>
                  <Text
                    style={[
                      styles.weekStripLabel,
                      isToday && styles.weekStripLabelToday,
                    ]}
                    testID={`week-strip-label-${cell.weekday}`}
                  >
                    {FA.metrics.weekdayShort[cell.weekday]}
                  </Text>
                  <View
                    style={[
                      styles.weekStripTile,
                      getWeekStripTileStyle(cell.state),
                    ]}
                    testID={`heatmap-cell-${cell.logicalDayKey}`}
                    accessibilityHint={cell.state}
                    accessibilityState={{
                      selected: cell.state === 'completed',
                    }}
                  />
                </View>
              );
            })}
          </View>
        </View>
      ) : (
        <View style={styles.annualizedRow} testID="home-proof-1month">
          <View style={styles.miniHeatmapSection} testID="home-mini-heatmap">
            <View style={styles.miniWeekdayColumn}>
              <View style={styles.miniMonthHeaderSpacer} />
              {FA.metrics.weekdayShort.map((letter, rowIndex) => (
                <View key={letter} style={styles.miniWeekdayLabelBox}>
                  {MINI_WEEKDAY_LABEL_ROWS.has(rowIndex) && (
                    <Text style={styles.miniWeekdayLabel}>{letter}</Text>
                  )}
                </View>
              ))}
            </View>

            <View style={styles.miniMonthsRow}>
              {trailingMonths.map(month => (
                <View
                  key={`${month.year}-${month.month}`}
                  style={styles.miniMonthBlock}
                  testID={`mini-heatmap-month-${month.year}-${month.month}`}
                >
                  <Text style={styles.miniMonthHeader}>{month.label}</Text>
                  <View style={styles.miniWeeksRow}>
                    {month.weeks.map(week => (
                      <View key={week.weekStartKey} style={styles.miniWeekCol}>
                        {week.cells.map(cell => (
                          <View
                            key={cell.logicalDayKey}
                            style={[styles.miniTile, getMiniTileStyle(cell.state)]}
                            testID={`heatmap-cell-${cell.logicalDayKey}`}
                            accessibilityHint={cell.state}
                            accessibilityState={{
                              selected: cell.state === 'completed',
                            }}
                          />
                        ))}
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.verticalDivider} />

          <View style={styles.annualizedMetricsCol}>
            <View style={styles.metricBlock}>
              <Text style={styles.metricLabel}>{FA.metrics.streakLabel}</Text>
              <View style={styles.metricValueRow}>
                <View
                  style={[
                    styles.streakDot,
                    streak.currentStreak === 0 && styles.streakDotMuted,
                  ]}
                />
                <Text style={styles.metricValue} testID="streak-value">
                  {FA.metrics.daysCount(streak.currentStreak)}
                </Text>
              </View>
              {streak.showBestStreak && (
                <Text style={styles.metricSubValue} testID="best-streak-value">
                  {FA.metrics.bestStreak(streak.bestStreak)}
                </Text>
              )}
            </View>

            <View style={styles.metricBlock}>
              <Text style={styles.metricLabel}>{FA.metrics.paceLabel}</Text>
              <Text
                style={styles.metricValue}
                numberOfLines={1}
                adjustsFontSizeToFit
                testID="pace-value"
              >
                {FA.metrics.annualizedPace(pace.hoursPerYear)}
              </Text>
              <Text style={styles.metricSubValue} testID="pace-window-value">
                {FA.metrics.paceWindowSummary(
                  pace.completedInWindow,
                  pace.windowDays,
                )}
              </Text>
            </View>

            <Text style={styles.fullLinkCue} testID="home-proof-link">
              {`${FA.metrics.fullHeatmapLink} ‹`}
            </Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    direction: 'rtl',
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  cardPressed: {
    opacity: 0.86,
  },
  calibrationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  calibrationSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  streakDot: {
    width: 8,
    height: 8,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.accent,
  },
  streakDotMuted: {
    backgroundColor: COLORS.border,
  },
  calibrationStreak: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    writingDirection: 'rtl',
  },
  metaSeparator: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
  },
  calibrationPace: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 12,
    writingDirection: 'rtl',
  },
  linkCue: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 12,
    writingDirection: 'rtl',
  },
  weekStripRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    gap: 6,
  },
  weekStripCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  weekStripLabel: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 12,
    writingDirection: 'rtl',
  },
  weekStripLabelToday: {
    color: COLORS.accent,
    fontFamily: FONTS.semiBold,
  },
  weekStripTile: {
    width: 34,
    height: 34,
    borderRadius: 9,
  },
  tileCompleted: {
    backgroundColor: COLORS.accent,
  },
  tileTodayIncomplete: {
    backgroundColor: COLORS.bg,
    borderWidth: 1.5,
    borderColor: COLORS.accent,
  },
  tileMissed: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tileFuture: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    opacity: 0.6,
  },
  tileEmpty: {
    backgroundColor: 'transparent',
  },
  annualizedRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  miniHeatmapSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  miniWeekdayColumn: {
    gap: MINI_TILE_GAP,
    alignItems: 'center',
  },
  miniMonthHeaderSpacer: {
    height: 18,
  },
  miniWeekdayLabelBox: {
    height: MINI_TILE_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniWeekdayLabel: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 9,
    lineHeight: MINI_TILE_SIZE,
  },
  miniMonthsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  miniMonthBlock: {
    alignItems: 'flex-start',
  },
  miniMonthHeader: {
    height: 18,
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 11,
    writingDirection: 'rtl',
  },
  miniWeeksRow: {
    flexDirection: 'row',
    gap: MINI_TILE_GAP,
  },
  miniWeekCol: {
    gap: MINI_TILE_GAP,
  },
  miniTile: {
    width: MINI_TILE_SIZE,
    height: MINI_TILE_SIZE,
    borderRadius: 3,
  },
  verticalDivider: {
    width: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.md,
  },
  annualizedMetricsCol: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  metricBlock: {
    alignItems: 'flex-start',
    gap: 2,
  },
  metricLabel: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 11,
    writingDirection: 'rtl',
  },
  metricValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metricValue: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
    fontSize: 16,
    writingDirection: 'rtl',
  },
  metricSubValue: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 11,
    writingDirection: 'rtl',
  },
  fullLinkCue: {
    alignSelf: 'flex-end',
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 11,
    writingDirection: 'rtl',
  },
});
