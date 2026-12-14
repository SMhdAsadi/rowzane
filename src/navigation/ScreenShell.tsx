import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { FA } from '../copy/fa';
import { COLORS, FONTS, SPACING } from '../theme/tokens';

type ScreenShellProps = React.PropsWithChildren<{
  title: string;
  titleTestID?: string;
  onBack?: () => void;
}>;

export function ScreenShell({
  title,
  titleTestID,
  onBack,
  children,
}: ScreenShellProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        {onBack && (
          <Pressable
            accessibilityLabel={FA.navigation.back}
            accessibilityRole="button"
            onPress={onBack}
            style={styles.backButton}
            testID="screen-back-button"
          >
            <Svg width={24} height={24} viewBox="0 0 24 24" accessible={false}>
              <Path
                d="M4 12h15m-6-6 6 6-6 6"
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
      </View>
      {children}
    </SafeAreaView>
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
  },
  title: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontSize: 20,
    writingDirection: 'rtl',
  },
});
