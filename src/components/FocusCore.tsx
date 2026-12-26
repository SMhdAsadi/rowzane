import React from 'react';
import {
  Animated,
  Platform,
  Pressable,
  requireNativeComponent,
  StyleSheet,
  Text,
  View,
  ViewProps,
} from 'react-native';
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

const HomeLens = Platform.OS === 'android'
  ? requireNativeComponent<ViewProps & {
      scene: {
        phase: TimerPhase;
        countdown: string;
        progress: number;
        deadlineMs: number | null;
        visible: boolean;
        completionSeq: number;
        reducedMotion?: boolean | null;
      };
    }>('RowzaneHomeLens')
  : null;

interface FocusCoreProps {
  hint: string;
  dimOpacity?: Animated.Value | number;
  phase: TimerPhase;
  elapsedSeconds: number;
  remainingSeconds: number;
  progress: number;
  deadlineMs: number | null;
  visible: boolean;
  completionSeq: number;
  reducedMotion?: boolean | null;
  onAdjust: (deltaSeconds: SittingAdjustment) => void;
  onPrimaryPress: () => void;
  onResetPress: () => void;
  onUndoPress: () => void;
  onMilestoneSharePress?: () => void;
}

export function FocusCore({
  hint,
  dimOpacity = 1,
  phase,
  elapsedSeconds,
  remainingSeconds,
  progress,
  deadlineMs,
  visible,
  completionSeq,
  reducedMotion = null,
  onAdjust,
  onPrimaryPress,
  onResetPress,
  onUndoPress,
  onMilestoneSharePress,
}: FocusCoreProps) {
  const countdown = formatCountdown(remainingSeconds);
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
          <View
            style={styles.adjustIcon}
            accessible={false}
            importantForAccessibility="no-hide-descendants">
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

      <View style={styles.scene}>
        {HomeLens && (
          <HomeLens
            pointerEvents="none"
            importantForAccessibility="no-hide-descendants"
            style={styles.lens}
            scene={{
              phase,
              countdown,
              progress,
              deadlineMs,
              visible,
              completionSeq,
              reducedMotion,
            }}
          />
        )}
        <View style={styles.countdownRow}>
          {adjustmentButton(300)}
          {isCompleted ? (
            <Text
              accessible
              accessibilityRole="text"
              accessibilityLiveRegion="polite"
              style={styles.completionMessage}
              numberOfLines={2}
              adjustsFontSizeToFit
              testID="completed-badge">
              {FA.completion.badge}
            </Text>
          ) : (
            <Text
              accessible
              accessibilityLiveRegion="none"
              style={[styles.countdown, HomeLens && styles.canvasCountdown]}
              numberOfLines={1}
              adjustsFontSizeToFit
              testID="countdown-display">
              {countdown}
            </Text>
          )}
          {adjustmentButton(-300)}
        </View>
        <AmberSlit progress={progress} drawTrack={!HomeLens} />
      </View>

      <View style={styles.primaryActionSlot}>
        {!isCompleted && (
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
      </View>

      <View style={styles.resetSlot}>
        {isCompleted && onMilestoneSharePress ? (
          <View style={styles.completedActionsRow}>
            <Pressable
              onPress={onMilestoneSharePress}
              style={({ pressed }) => [
                styles.resetButton,
                pressed && styles.buttonPressed,
              ]}
              accessibilityRole="button"
              testID="milestone-share-button">
              <Text style={styles.milestoneShareText}>
                {FA.shareCard.shareAction}
              </Text>
            </Pressable>
            <Text style={styles.completedActionDot} accessible={false}>
              ·
            </Text>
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
          </View>
        ) : (
          secondaryAction && (
            <Pressable
              onPress={secondaryAction.onPress}
              style={({ pressed }) => [
                styles.resetButton,
                pressed && styles.buttonPressed,
              ]}
              accessibilityRole="button"
              testID={secondaryAction.testID}>
              <Text style={styles.resetButtonText}>
                {secondaryAction.label}
              </Text>
            </Pressable>
          )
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
  scene: {
    width: '100%',
    alignItems: 'center',
  },
  lens: {
    position: 'absolute',
    top: -10,
    left: -SPACING.lg,
    right: -SPACING.lg,
    height: 180,
  },
  countdownRow: {
    width: '100%',
    minHeight: 80,
    flexDirection: 'row',
    direction: 'rtl',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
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
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  canvasCountdown: {
    flex: 1,
    height: '100%',
    color: 'transparent',
  },
  primaryButton: {
    minWidth: 168,
    minHeight: 52,
    borderRadius: RADII.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm,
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
    minHeight: 44,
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
  completedActionsRow: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  milestoneShareText: {
    color: COLORS.accent,
    fontFamily: FONTS.semiBold,
    fontSize: 15,
  },
  completedActionDot: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 15,
  },
  completionMessage: {
    flex: 1,
    color: COLORS.accent,
    fontFamily: FONTS.semiBold,
    fontSize: 22,
    lineHeight: 34,
    textAlign: 'center',
    writingDirection: 'rtl',
    paddingHorizontal: SPACING.sm,
  },
  primaryActionSlot: {
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
