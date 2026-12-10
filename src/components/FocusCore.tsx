import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FA } from '../copy/fa';
import { formatCountdown } from '../domain/persian';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface FocusCoreProps {
  remainingSeconds: number;
  onStartPress: () => void;
}

export function FocusCore({ remainingSeconds, onStartPress }: FocusCoreProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.countdown} testID="countdown-display">
        {formatCountdown(remainingSeconds)}
      </Text>

      <Pressable
        onPress={onStartPress}
        style={({ pressed }) => [
          styles.primaryButton,
          pressed && styles.primaryButtonPressed,
        ]}
        accessibilityRole="button"
        testID="primary-action-button">
        <Text style={styles.primaryButtonText}>{FA.actions.start}</Text>
      </Pressable>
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
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  primaryButtonPressed: {
    opacity: 0.88,
  },
  primaryButtonText: {
    color: COLORS.textOnAccent,
    fontFamily: FONTS.semiBold,
    fontSize: 18,
  },
});
