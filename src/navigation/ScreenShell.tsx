import React, { useContext } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { FA } from '../copy/fa';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

type ScreenShellProps = React.PropsWithChildren<{
  title: string;
  titleTestID?: string;
  onBack?: () => void;
  headerAccessory?: React.ReactNode;
}>;

const ZERO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };

export function ScreenShell({
  title,
  titleTestID,
  onBack,
  headerAccessory,
  children,
}: ScreenShellProps) {
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;

  return (
    <View
      style={[
        styles.safeArea,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      <View style={styles.header}>
        {onBack && (
          <Pressable
            accessibilityLabel={FA.navigation.back}
            accessibilityRole="button"
            android_ripple={{ color: COLORS.border }}
            onPress={onBack}
            style={styles.backButton}
            testID="screen-back-button"
          >
            <Svg width={18} height={18} viewBox="0 0 24 24" accessible={false}>
              <Path
                d="m9 5 7 7-7 7"
                fill="none"
                stroke={COLORS.textPrimary}
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Pressable>
        )}
        <Text
          accessibilityRole="header"
          style={styles.title}
          testID={titleTestID}
        >
          {title}
        </Text>
        {headerAccessory}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderRadius: RADII.button,
    borderWidth: 1,
    overflow: 'hidden',
  },
  title: {
    flex: 1,
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontSize: 20,
    writingDirection: 'rtl',
  },
});
