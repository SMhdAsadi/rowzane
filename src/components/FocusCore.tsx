import React from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { FA } from '../copy/fa';
import { formatCountdown } from '../domain/persian';
import {
  canAdjustRemaining,
  isAdjustablePhase,
  SittingAdjustment,
  TimerPhase,
} from '../domain/timer';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';
import { AmberSlit } from './AmberSlit';

interface FocusCoreProps {
  hint: string;
  dimOpacity?: Animated.Value | number;
  phase: TimerPhase;
  elapsedSeconds: number;
  remainingSeconds: number;
  progress: number;
  onAdjust: (deltaSeconds: SittingAdjustment) => void;
  onPrimaryPress: () => void;
  onResetPress: () => void;
  onUndoPress: () => void;
}

export function FocusCore({
  hint,
  dimOpacity = 1,
  phase,
  elapsedSeconds,
  remainingSeconds,
  progress,
  onAdjust,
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

  function adjustmentButton(delta: SittingAdjustment) {
    if (!isAdjustablePhase(phase)) {
      return null;
    }

    const adding = delta > 0;
    const action = adding ? FA.actions.addFive : FA.actions.subtractFive;
    const disabled = !canAdjustRemaining(remainingSeconds, delta);
    return (
      <Animated.View style={{ opacity: dimOpacity }}>
        <Pressable
          testID={adding ? 'add-five-minutes' : 'subtract-five-minutes'}
          accessibilityRole="button"
          accessibilityLabel={action}
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={disabled ? undefined : () => onAdjust(delta)}
          style={({ pressed }) => [
            styles.adjustButton,
            disabled && styles.disabled,
            pressed && styles.buttonPressed,
          ]}>
          <View style={styles.adjustIcon} accessible={false}>
            <Svg width={24} height={24} viewBox="0 0 24 24">
              <Path
                d="M21 12a9 9 0 1 1-1-4m0-5v5h-5"
                transform={adding ? undefined : 'translate(24 0) scale(-1 1)'}
                fill="none"
                stroke={COLORS.textMuted}
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            <Text allowFontScaling={false} style={styles.adjustText}>
              {FA.actions.adjustMinutes}
            </Text>
          </View>
        </Pressable>
      </Animated.View>
    );
  }

  const secondaryAction = showReset
    ? {
        label: FA.actions.reset,
        testID: 'reset-action-button',
        onPress: onResetPress,
      }
    : isCompleted
      ? {
          label: FA.actions.undoToday,
          testID: 'undo-today-button',
          onPress: onUndoPress,
        }
      : null;

  return (
    <View style={styles.container} testID="focus-core">
      <Animated.Text
        style={[styles.hint, { opacity: dimOpacity }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        accessibilityState={{ disabled: isRunning }}
        testID="spoken-hint">
        {hint}
      </Animated.Text>

      <AmberSlit progress={progress} />

      <View style={styles.countdownRow}>
        {adjustmentButton(300)}
        <Text
          style={styles.countdown}
          numberOfLines={1}
          adjustsFontSizeToFit
          testID="countdown-display">
          {formatCountdown(remainingSeconds)}
        </Text>
        {adjustmentButton(-300)}
      </View>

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
        {secondaryAction && (
          <Pressable
            onPress={secondaryAction.onPress}
            style={({ pressed }) => [
              styles.resetButton,
              pressed && styles.buttonPressed,
            ]}
            accessibilityRole="button"
            testID={secondaryAction.testID}>
            <Text style={styles.resetButtonText}>{secondaryAction.label}</Text>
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
  countdownRow: {
    flexDirection: 'row',
    direction: 'rtl',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  adjustButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.65,
  },
  adjustText: {
    position: 'absolute',
    includeFontPadding: false,
    lineHeight: 16,
    color: COLORS.textMuted,
    fontFamily: FONTS.semiBold,
    fontSize: 12,
  },
  disabled: {
    opacity: 0.4,
  },
  countdown: {
    flexShrink: 1,
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontSize: 64,
    lineHeight: 80,
    fontVariant: ['tabular-nums'],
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
