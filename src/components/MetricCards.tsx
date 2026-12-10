import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FA } from '../copy/fa';
import { PaceMetrics, StreakMetrics } from '../domain/metrics';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface MetricCardsProps {
  streak: StreakMetrics;
  pace: PaceMetrics;
}

export function MetricCards({ streak, pace }: MetricCardsProps) {
  const paceText =
    pace.mode === 'calibration'
      ? FA.metrics.calibrationProgress(pace.elapsedDays)
      : FA.metrics.annualizedPace(pace.hoursPerYear);

  return (
    <View style={styles.row}>
      {/* RTL start (right): Streak */}
      <View style={styles.card} testID="streak-card">
        <Text style={styles.label}>{FA.metrics.streakLabel}</Text>
        <Text style={styles.value} testID="streak-value">
          {FA.metrics.daysCount(streak.currentStreak)}
        </Text>
        {streak.showBestStreak && (
          <Text style={styles.subValue} testID="best-streak-value">
            {FA.metrics.bestStreak(streak.bestStreak)}
          </Text>
        )}
      </View>

      {/* RTL end (left): Annualized Pace / Calibration */}
      <View style={styles.card} testID="pace-card">
        <Text style={styles.label}>{FA.metrics.paceLabel}</Text>
        <Text
          style={
            pace.mode === 'calibration' ? styles.calibrationValue : styles.value
          }
          testID="pace-value">
          {paceText}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  card: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    minHeight: 92,
    justifyContent: 'center',
  },
  label: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginBottom: SPACING.xs,
  },
  value: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
    fontSize: 18,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  calibrationValue: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  subValue: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 12,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginTop: SPACING.xs,
  },
});
