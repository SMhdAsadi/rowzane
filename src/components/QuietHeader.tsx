import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FA } from '../copy/fa';
import { COLORS, FONTS, SPACING } from '../theme/tokens';

interface QuietHeaderProps {
  shamsiDate: string;
  onBrandPress?: () => void;
  disabled?: boolean;
}

export function QuietHeader({
  shamsiDate,
  onBrandPress,
  disabled = false,
}: QuietHeaderProps) {
  return (
    <View style={styles.container}>
      <Pressable
        onPress={onBrandPress}
        disabled={disabled}
        hitSlop={8}
        accessibilityRole="button"
        testID="header-brand-button">
        <Text style={styles.brand} testID="header-brand">
          {FA.appName}
        </Text>
      </Pressable>
      <Text style={styles.date} testID="header-shamsi-date">
        {shamsiDate}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  brand: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontSize: 20,
    writingDirection: 'rtl',
  },
  date: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 15,
    writingDirection: 'rtl',
  },
});
