import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { FA } from '../copy/fa';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface QuietHeaderProps {
  shamsiDate: string;
  onBrandPress?: () => void;
  onSettingsPress: () => void;
  disabled?: boolean;
}

export function QuietHeader({
  shamsiDate,
  onBrandPress,
  onSettingsPress,
  disabled = false,
}: QuietHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.identity}>
        <Pressable
          onPress={onBrandPress}
          disabled={disabled}
          hitSlop={8}
          accessibilityRole="button"
          testID="header-brand-button"
        >
          <Text style={styles.brand} testID="header-brand">
            {FA.appName}
          </Text>
        </Pressable>
        <View style={styles.separator} />
        <Text style={styles.date} testID="header-shamsi-date">
          {shamsiDate}
        </Text>
      </View>
      <Pressable
        onPress={onSettingsPress}
        disabled={disabled}
        accessibilityLabel={FA.navigation.settings}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        style={styles.settingsButton}
        testID="header-settings-button"
      >
        <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
          <Path
            d="M3 7h4m4 0h10M3 17h10m4 0h4"
            stroke={COLORS.textMuted}
            strokeWidth={1.75}
            strokeLinecap="round"
          />
          <Circle
            cx={9}
            cy={7}
            r={2}
            fill="none"
            stroke={COLORS.textMuted}
            strokeWidth={1.75}
          />
          <Circle
            cx={15}
            cy={17}
            r={2}
            fill="none"
            stroke={COLORS.textMuted}
            strokeWidth={1.75}
          />
        </Svg>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  separator: {
    width: 2,
    height: 2,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.border,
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
  settingsButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderRadius: RADII.button,
    borderWidth: 1,
  },
});
