import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FA } from '../copy/fa';
import { PaceMetrics, StreakMetrics } from '../domain/metrics';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface MetricCardsProps {
  streak: StreakMetrics;
  pace: PaceMetrics;
  onStreakPress?: () => void;
  onPacePress?: () => void;
  disabled?: boolean;
}

export function MetricCards({
  streak,
  pace,
  onStreakPress,
  onPacePress,
  disabled = false,
}: MetricCardsProps) {
  const paceText =
    pace.mode === 'calibration'
      ? FA.metrics.calibrationProgress(pace.elapsedDays)
      : FA.metrics.annualizedPace(pace.hoursPerYear);

  return (
    <View style={styles.row}>
      {/* RTL start (right): Streak */}
      <Pressable
        onPress={onStreakPress}
        disabled={disabled}
        style={({ pressed }) => [
          styles.card,
          pressed && !disabled && styles.cardPressed,
        ]}
        accessibilityRole="button"
        testID="streak-card">
        <Text style={styles.label}>{FA.metrics.streakLabel}</Text>
        <Text style={styles.value} testID="streak-value">
          {FA.metrics.daysCount(streak.currentStreak)}
        </Text>
        {streak.showBestStreak && (
          <Text style={styles.subValue} testID="best-streak-value">
            {FA.metrics.bestStreak(streak.bestStreak)}
          </Text>
        )}
      </Pressable>

      {/* RTL end (left): Annualized Pace / Calibration */}
      <Pressable
        onPress={onPacePress}
        disabled={disabled}
        style={({ pressed }) => [
          styles.card,
          pressed && !disabled && styles.cardPressed,
        ]}
        accessibilityRole="button"
        testID="pace-card">
        <Text style={styles.label}>{FA.metrics.paceLabel}</Text>
        <Text
          style={
            pace.mode === 'calibration' ? styles.calibrationValue : styles.value
          }
          numberOfLines={1}
          adjustsFontSizeToFit
          testID="pace-value">
          {paceText}
        </Text>
      </Pressable>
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
    alignItems: 'flex-start',
  },
  cardPressed: {
    opacity: 0.86,
  },
  label: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
    writingDirection: 'rtl',
    marginBottom: SPACING.xs,
  },
  value: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
    fontSize: 18,
    writingDirection: 'rtl',
  },
  calibrationValue: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    writingDirection: 'rtl',
  },
  subValue: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 12,
    writingDirection: 'rtl',
    marginTop: SPACING.xs,
  },
});
