import React from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { FA } from '../copy/fa';
import { formatCountdown } from '../domain/persian';
import { TimerPhase } from '../domain/timer';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';
import { AmberSlit } from './AmberSlit';

interface FocusCoreProps {
  hint: string;
  hintOpacity?: Animated.Value | number;
  phase: TimerPhase;
  elapsedSeconds: number;
  remainingSeconds: number;
  progress: number;
  onPrimaryPress: () => void;
  onResetPress: () => void;
  onUndoPress: () => void;
}

export function FocusCore({
  hint,
  hintOpacity = 1,
  phase,
  elapsedSeconds,
  remainingSeconds,
  progress,
  onPrimaryPress,
  onResetPress,
  onUndoPress,
}: FocusCoreProps) {
  const isRunning = phase === 'running';
  const isCompleted = phase === 'completed';
  const showReset = phase === 'paused' && elapsedSeconds > 0;
  const buttonLabel =
    phase === 'running'
      ? FA.actions.pause
      : phase === 'paused'
        ? FA.actions.resume
        : FA.actions.start;

  return (
    <View style={styles.container} testID="focus-core">
      <Animated.Text
        style={[styles.hint, { opacity: hintOpacity }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        accessibilityState={{ disabled: isRunning }}
        testID="spoken-hint">
        {hint}
      </Animated.Text>

      <AmberSlit progress={progress} />

      <Text style={styles.countdown} testID="countdown-display">
        {formatCountdown(remainingSeconds)}
      </Text>

      {isCompleted ? (
        <View style={styles.completedBadge} testID="completed-badge">
          <Text style={styles.completedBadgeText}>{FA.completion.badge}</Text>
        </View>
      ) : (
        <Pressable
          onPress={onPrimaryPress}
          style={({ pressed }) => [
            styles.primaryButton,
            isRunning ? styles.outlinedButton : styles.filledButton,
            pressed && styles.buttonPressed,
          ]}
          accessibilityRole="button"
          testID="primary-action-button">
          <Text
            style={[
              styles.primaryButtonText,
              isRunning ? styles.outlinedButtonText : styles.filledButtonText,
            ]}>
            {buttonLabel}
          </Text>
        </Pressable>
      )}

      <View style={styles.resetSlot}>
        {showReset && (
          <Pressable
            onPress={onResetPress}
            style={({ pressed }) => [
              styles.resetButton,
              pressed && styles.buttonPressed,
            ]}
            accessibilityRole="button"
            testID="reset-action-button">
            <Text style={styles.resetButtonText}>{FA.actions.reset}</Text>
          </Pressable>
        )}
        {isCompleted && (
          <Pressable
            onPress={onUndoPress}
            style={({ pressed }) => [
              styles.resetButton,
              pressed && styles.buttonPressed,
            ]}
            accessibilityRole="button"
            testID="undo-today-button">
            <Text style={styles.resetButtonText}>{FA.actions.undoToday}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  hint: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    writingDirection: 'rtl',
    marginBottom: SPACING.md,
  },
  countdown: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontSize: 64,
    lineHeight: 80,
    fontVariant: ['tabular-nums'],
    marginBottom: SPACING.xl,
  },
  primaryButton: {
    minWidth: 168,
    height: 52,
    borderRadius: RADII.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  filledButton: {
    backgroundColor: COLORS.accent,
  },
  outlinedButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  buttonPressed: {
    opacity: 0.84,
  },
  primaryButtonText: {
    fontFamily: FONTS.semiBold,
    fontSize: 18,
  },
  filledButtonText: {
    color: COLORS.textOnAccent,
  },
  outlinedButtonText: {
    color: COLORS.textPrimary,
  },
  resetSlot: {
    height: 44,
    marginTop: SPACING.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  resetButtonText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 15,
  },
  completedBadge: {
    minWidth: 200,
    height: 52,
    borderRadius: RADII.button,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  completedBadgeText: {
    color: COLORS.accent,
    fontFamily: FONTS.semiBold,
    fontSize: 16,
    writingDirection: 'rtl',
  },
});
