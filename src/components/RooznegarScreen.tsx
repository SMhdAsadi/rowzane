import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  I18nManager,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { FA } from '../copy/fa';
import {
  SplitHeatmapTileState,
  buildShamsiHeatmapMonths,
} from '../domain/heatmap';
import { LogicalDayKey } from '../domain/logicalDay';
import {
  computeLifetimeTotal,
  computePaceMetrics,
  computeStreakMetrics,
} from '../domain/metrics';
import {
  formatPersianWeekdayName,
  formatShamsiShortDate,
} from '../domain/shamsi';
import type { AppStackParamList } from '../navigation/AppNavigator';
import { ScreenShell } from '../navigation/ScreenShell';
import { useRowzaneState } from '../state/RowzaneState';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

const TILE_SIZE = 18;
const TILE_GAP = 5;
const MONTH_HEADER_HEIGHT = 24;
const MONTH_GAP = 14;
const WEEKDAY_ANCHOR_ROWS = new Set([0, 2, 4, 6]);

type VisibleTileState = Exclude<SplitHeatmapTileState, 'empty'>;

export function RooznegarScreen({
  navigation,
}: NativeStackScreenProps<AppStackParamList, 'Rooznegar'>) {
  const { persistedState, timerView } = useRowzaneState();
  const todayKey = timerView.displayLogicalDayKey;
  const [selectedDayKey, setSelectedDayKey] = useState<LogicalDayKey | null>(
    null,
  );
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const hasAnchoredScrollRef = useRef(false);

  const streakMetrics = useMemo(
    () => computeStreakMetrics(persistedState.completedDays, todayKey),
    [persistedState.completedDays, todayKey],
  );

  const lifetimeTotal = useMemo(
    () => computeLifetimeTotal(persistedState.completedDays),
    [persistedState.completedDays],
  );

  const paceMetrics = useMemo(
    () => computePaceMetrics(persistedState.completedDays, todayKey),
    [persistedState.completedDays, todayKey],
  );

  const months = useMemo(
    () => buildShamsiHeatmapMonths(persistedState.completedDays, todayKey),
    [persistedState.completedDays, todayKey],
  );

  const completedSet = useMemo(
    () => new Set(persistedState.completedDays),
    [persistedState.completedDays],
  );

  const peekDayKey =
    selectedDayKey !== null && selectedDayKey <= todayKey
      ? selectedDayKey
      : todayKey;

  const peekStatus: VisibleTileState = completedSet.has(peekDayKey)
    ? 'completed'
    : peekDayKey === todayKey
      ? 'today-incomplete'
      : 'missed';

  const peekStatusLabel =
    peekStatus === 'completed'
      ? FA.rooznegar.statusCompleted
      : peekStatus === 'today-incomplete'
        ? FA.rooznegar.statusTodayOpen
        : FA.rooznegar.statusMissed;

  const handleTilePress = useCallback((dayKey: LogicalDayKey) => {
    setSelectedDayKey(prev => (prev === dayKey ? null : dayKey));
  }, []);

  const handleHeatmapContentSizeChange = useCallback(() => {
    if (!I18nManager.isRTL && !hasAnchoredScrollRef.current) {
      hasAnchoredScrollRef.current = true;
      scrollViewRef.current?.scrollToEnd({ animated: false });
    }
  }, []);

  return (
    <ScreenShell
      title={FA.metrics.heatmapLabel}
      titleTestID="rooznegar-title"
      onBack={navigation.goBack}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        testID="rooznegar-screen"
      >
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard} testID="rooznegar-streak-card">
            <Text style={styles.cardLabel}>{FA.metrics.streakLabel}</Text>
            <View style={styles.streakValueRow}>
              <View
                style={[
                  styles.streakDot,
                  streakMetrics.currentStreak === 0 && styles.streakDotMuted,
                ]}
              />
              <Text
                style={styles.summaryValue}
                testID="rooznegar-streak-value"
              >
                {FA.metrics.daysCount(streakMetrics.currentStreak)}
              </Text>
            </View>
            {streakMetrics.showBestStreak && (
              <Text
                style={styles.summarySubtext}
                testID="rooznegar-best-streak"
              >
                {FA.metrics.bestStreak(streakMetrics.bestStreak)}
              </Text>
            )}
          </View>

          <View style={styles.summaryCard} testID="rooznegar-lifetime-card">
            <Text style={styles.cardLabel}>
              {FA.metrics.lifetimeTotalLabel}
            </Text>
            <Text
              style={styles.lifetimeValue}
              testID="rooznegar-lifetime-value"
            >
              {FA.metrics.hoursCount(lifetimeTotal.totalHours)}
            </Text>
            <Text
              style={styles.summarySubtext}
              testID="rooznegar-lifetime-subtitle"
            >
              {lifetimeTotal.totalHours > 0 &&
              lifetimeTotal.firstCompletedShamsiDate !== null
                ? FA.metrics.sinceShamsiDate(
                    lifetimeTotal.firstCompletedShamsiDate,
                  )
                : FA.metrics.lifetimeEmptySubtitle}
            </Text>
          </View>
        </View>

        <View style={styles.card} testID="rooznegar-pace-card">
          <View style={styles.paceHeaderRow}>
            <Text style={styles.cardLabel}>{FA.metrics.paceLabel}</Text>
            {paceMetrics.mode === 'annualized' && (
              <View style={styles.pacePill} testID="rooznegar-pace-pill">
                <Text style={styles.pacePillText}>
                  {FA.metrics.paceWindowSummary(
                    paceMetrics.completedInWindow,
                    paceMetrics.windowDays,
                  )}
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.paceValue} testID="rooznegar-pace-value">
            {paceMetrics.mode === 'calibration'
              ? FA.metrics.calibrationFull(paceMetrics.elapsedDays)
              : FA.metrics.annualizedPace(paceMetrics.hoursPerYear)}
          </Text>

          <Text
            style={styles.paceExplanation}
            testID="rooznegar-pace-explanation"
          >
            {paceMetrics.mode === 'calibration'
              ? FA.rooznegar.paceCalibrationNote
              : FA.rooznegar.paceAnnualizedNote(paceMetrics.windowDays)}
          </Text>
        </View>

        <View style={styles.card} testID="rooznegar-heatmap-card">
          <View style={styles.peekBar} testID="heatmap-peek-bar">
            <View style={styles.peekPrimary}>
              <View
                style={[
                  styles.peekDot,
                  peekStatus === 'completed'
                    ? styles.peekDotCompleted
                    : styles.peekDotMuted,
                ]}
              />
              <Text style={styles.peekDate} testID="heatmap-peek-date">
                {formatShamsiShortDate(peekDayKey)}
              </Text>
              <Text style={styles.peekSeparator}>·</Text>
              <Text
                style={[
                  styles.peekStatus,
                  peekStatus === 'completed' && styles.peekStatusCompleted,
                ]}
                testID="heatmap-peek-status"
              >
                {peekStatusLabel}
              </Text>
            </View>
            <Text style={styles.peekWeekday} testID="heatmap-peek-weekday">
              {formatPersianWeekdayName(peekDayKey)}
            </Text>
          </View>

          <View style={styles.heatmapBody}>
            <View
              style={styles.weekdayAnchorsCol}
              testID="rooznegar-weekday-anchors"
            >
              <View style={styles.monthHeaderSpacer} />
              {FA.metrics.weekdayShort.map((letter, rowIndex) => (
                <View key={letter} style={styles.weekdayAnchorBox}>
                  {WEEKDAY_ANCHOR_ROWS.has(rowIndex) && (
                    <Text style={styles.weekdayAnchorText}>{letter}</Text>
                  )}
                </View>
              ))}
            </View>

            <ScrollView
              ref={scrollViewRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              onContentSizeChange={handleHeatmapContentSizeChange}
              contentContainerStyle={styles.monthsScrollContent}
              testID="rooznegar-heatmap-scroll"
            >
              {months.map(month => (
                <View
                  key={`${month.year}-${month.month}`}
                  style={styles.monthBlock}
                  testID={`rooznegar-heatmap-month-${month.year}-${month.month}`}
                >
                  <Text
                    style={styles.monthHeader}
                    testID={`rooznegar-month-header-${month.year}-${month.month}`}
                  >
                    {month.label}
                  </Text>
                  <View style={styles.weeksRow}>
                    {month.weeks.map(week => (
                      <View key={week.weekStartKey} style={styles.weekCol}>
                        {week.cells.map(cell =>
                          cell.state === 'empty' ? (
                            <View
                              key={cell.logicalDayKey}
                              style={[styles.tile, styles.tileEmpty]}
                              testID={`rooznegar-heatmap-empty-${cell.logicalDayKey}`}
                            />
                          ) : (
                            <Pressable
                              key={cell.logicalDayKey}
                              onPress={() =>
                                handleTilePress(cell.logicalDayKey)
                              }
                              accessibilityRole="button"
                              accessibilityLabel={formatShamsiShortDate(
                                cell.logicalDayKey,
                              )}
                              accessibilityHint={cell.state}
                              accessibilityState={{
                                selected: selectedDayKey === cell.logicalDayKey,
                              }}
                              style={[
                                styles.tile,
                                TILE_STATE_STYLES[cell.state],
                                selectedDayKey === cell.logicalDayKey &&
                                  styles.tileSelected,
                              ]}
                              testID={`rooznegar-heatmap-cell-${cell.logicalDayKey}`}
                            />
                          ),
                        )}
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>

          <View style={styles.legendRow} testID="rooznegar-heatmap-legend">
            <View style={styles.legendItems}>
              <View style={styles.legendItem}>
                <View style={[styles.legendTile, styles.tileCompleted]} />
                <Text style={styles.legendLabel}>
                  {FA.rooznegar.legendCompleted}
                </Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendTile, styles.tileTodayIncomplete]} />
                <Text style={styles.legendLabel}>
                  {FA.rooznegar.legendToday}
                </Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendTile, styles.tileMissed]} />
                <Text style={styles.legendLabel}>
                  {FA.rooznegar.legendEmpty}
                </Text>
              </View>
            </View>
            <Text style={styles.legendHint}>{FA.rooznegar.tapToPeekHint}</Text>
          </View>
        </View>

        <View style={styles.noteCard} testID="rooznegar-logical-day-note">
          <Text style={styles.noteText}>
            <Text style={styles.noteLead}>
              {FA.rooznegar.logicalDayNoteLead}
            </Text>{' '}
            {FA.rooznegar.logicalDayNoteBody}
          </Text>
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    direction: 'rtl',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
    gap: SPACING.md,
  },
  summaryRow: {
    direction: 'rtl',
    flexDirection: 'row',
    gap: SPACING.md,
  },
  summaryCard: {
    flex: 1,
    direction: 'rtl',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: SPACING.md,
    alignItems: 'flex-start',
    gap: SPACING.xs,
  },
  card: {
    direction: 'rtl',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  cardLabel: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
    writingDirection: 'rtl',
  },
  streakValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: 2,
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
  summaryValue: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontSize: 22,
    writingDirection: 'rtl',
  },
  lifetimeValue: {
    color: COLORS.accent,
    fontFamily: FONTS.bold,
    fontSize: 22,
    writingDirection: 'rtl',
    marginTop: 2,
  },
  summarySubtext: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 18,
    writingDirection: 'rtl',
  },
  paceHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  pacePill: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
  },
  pacePillText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    writingDirection: 'rtl',
  },
  paceValue: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontSize: 22,
    writingDirection: 'rtl',
  },
  paceExplanation: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 21,
    writingDirection: 'rtl',
  },
  peekBar: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.button,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    gap: SPACING.sm,
  },
  peekPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  peekDot: {
    width: 8,
    height: 8,
    borderRadius: RADII.pill,
  },
  peekDotCompleted: {
    backgroundColor: COLORS.accent,
  },
  peekDotMuted: {
    backgroundColor: COLORS.border,
  },
  peekDate: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    writingDirection: 'rtl',
  },
  peekSeparator: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
  },
  peekStatus: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
    writingDirection: 'rtl',
  },
  peekStatusCompleted: {
    color: COLORS.accent,
  },
  peekWeekday: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
    writingDirection: 'rtl',
  },
  heatmapBody: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  weekdayAnchorsCol: {
    gap: TILE_GAP,
    alignItems: 'center',
  },
  monthHeaderSpacer: {
    height: MONTH_HEADER_HEIGHT,
  },
  weekdayAnchorBox: {
    height: TILE_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  weekdayAnchorText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 11,
    lineHeight: TILE_SIZE,
  },
  monthsScrollContent: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: MONTH_GAP,
  },
  monthBlock: {
    alignItems: 'flex-start',
  },
  monthHeader: {
    height: MONTH_HEADER_HEIGHT,
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 12,
    writingDirection: 'rtl',
  },
  weeksRow: {
    flexDirection: 'row',
    gap: TILE_GAP,
  },
  weekCol: {
    gap: TILE_GAP,
  },
  tile: {
    width: TILE_SIZE,
    height: TILE_SIZE,
    borderRadius: RADII.tile,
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
  tileEmpty: {
    backgroundColor: 'transparent',
  },
  tileSelected: {
    borderWidth: 2,
    borderColor: COLORS.textPrimary,
  },
  legendRow: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
    flexWrap: 'wrap',
  },
  legendItems: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  legendTile: {
    width: 11,
    height: 11,
    borderRadius: 3,
  },
  legendLabel: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    writingDirection: 'rtl',
  },
  legendHint: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    writingDirection: 'rtl',
  },
  noteCard: {
    direction: 'rtl',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: SPACING.md,
  },
  noteText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    lineHeight: 20,
    writingDirection: 'rtl',
  },
  noteLead: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
  },
});

const TILE_STATE_STYLES: Record<VisibleTileState, ViewStyle> = {
  completed: styles.tileCompleted,
  'today-incomplete': styles.tileTodayIncomplete,
  missed: styles.tileMissed,
};
