import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { FA } from '../copy/fa';
import { COLORS, SPACING } from '../theme/tokens';

interface AmberSlitProps {
  progress: number; // 0..1
  decorative?: boolean;
  drawTrack?: boolean;
}

export function AmberSlit({
  progress,
  decorative = false,
  drawTrack = true,
}: AmberSlitProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const fillPercent = clamped * 100;
  const startPercent = 100 - fillPercent;

  return (
    <View
      style={[styles.wrapper, decorative && styles.decorativeWrapper]}
      testID={decorative ? undefined : 'amber-slit'}
      accessible={!decorative}
      accessibilityLabel={decorative ? undefined : FA.timer.progressLabel}
      accessibilityRole={decorative ? undefined : 'progressbar'}
      accessibilityValue={
        decorative
          ? undefined
          : {
              min: 0,
              max: 100,
              now: Math.round(fillPercent),
            }
      }
    >
      {drawTrack && (
        <Svg width="100%" height={20}>
          <Defs>
            <LinearGradient id="amberHalo" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={COLORS.accent} stopOpacity="0" />
              <Stop offset="0.5" stopColor={COLORS.accent} stopOpacity="0.35" />
              <Stop offset="1" stopColor={COLORS.accent} stopOpacity="0" />
            </LinearGradient>
          </Defs>

          {/* Track */}
          <Rect
            x="0%"
            y={8}
            width="100%"
            height={4}
            rx={2}
            fill={COLORS.surface}
            stroke={COLORS.border}
            strokeWidth={1}
          />

          {/* Soft warm halo filling right-to-left */}
          {clamped > 0 && (
            <Rect
              x={`${startPercent}%`}
              y={2}
              width={`${fillPercent}%`}
              height={16}
              rx={8}
              fill="url(#amberHalo)"
            />
          )}

          {/* Glowing amber core filling right-to-left */}
          {clamped > 0 && (
            <Rect
              x={`${startPercent}%`}
              y={8}
              width={`${fillPercent}%`}
              height={4}
              rx={2}
              fill={COLORS.accent}
            />
          )}
        </Svg>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    maxWidth: 280,
    height: 20,
    marginBottom: SPACING.lg,
    justifyContent: 'center',
  },
  decorativeWrapper: {
    marginBottom: 0,
  },
});
