import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { GlowTier } from '../domain/metrics';
import { COLORS } from '../theme/tokens';

// Study C (شمسهٔ گُلبرگی): illuminated Persian petaled Shamseh in 48x48 space.
const SPARK_PETALS_4 =
  'M 20.61 20.61 Q 18.28 17.09 24.00 12.50 Q 29.72 17.09 27.39 20.61 Q 30.91 18.28 35.50 24.00 Q 30.91 29.72 27.39 27.39 Q 29.72 30.91 24.00 35.50 Q 18.28 30.91 20.61 27.39 Q 17.09 29.72 12.50 24.00 Q 17.09 18.28 20.61 20.61 Z';

const WARM_OUTER_4 =
  'M 19.40 19.40 Q 15.49 14.35 24.00 7.50 Q 32.51 14.35 28.60 19.40 Q 33.65 15.49 40.50 24.00 Q 33.65 32.51 28.60 28.60 Q 32.51 33.65 24.00 40.50 Q 15.49 33.65 19.40 28.60 Q 14.35 32.51 7.50 24.00 Q 14.35 15.49 19.40 19.40 Z';

const WARM_INNER_4 =
  'M 24.00 19.40 Q 25.03 15.87 31.42 16.58 Q 32.13 22.97 28.60 24.00 Q 32.13 25.03 31.42 31.42 Q 25.03 32.13 24.00 28.60 Q 22.97 32.13 16.58 31.42 Q 15.87 25.03 19.40 24.00 Q 15.87 22.97 16.58 16.58 Q 22.97 15.87 24.00 19.40 Z';

const GLOWING_OUTER_8 =
  'M 20.25 14.95 Q 18.82 9.95 24.00 4.80 Q 29.18 9.95 27.75 14.95 Q 30.27 10.40 37.58 10.42 Q 37.60 17.73 33.05 20.25 Q 38.05 18.82 43.20 24.00 Q 38.05 29.18 33.05 27.75 Q 37.60 30.27 37.58 37.58 Q 30.27 37.60 27.75 33.05 Q 29.18 38.05 24.00 43.20 Q 18.82 38.05 20.25 33.05 Q 17.73 37.60 10.42 37.58 Q 10.40 30.27 14.95 27.75 Q 9.95 29.18 4.80 24.00 Q 9.95 18.82 14.95 20.25 Q 10.40 17.73 10.42 10.42 Q 17.73 10.40 20.25 14.95 Z';

const GLOWING_INNER_8 =
  'M 24.00 16.60 Q 24.72 12.48 29.66 10.33 Q 31.63 15.34 29.23 18.77 Q 32.66 16.37 37.67 18.34 Q 35.52 23.28 31.40 24.00 Q 35.52 24.72 37.67 29.66 Q 32.66 31.63 29.23 29.23 Q 31.63 32.66 29.66 37.67 Q 24.72 35.52 24.00 31.40 Q 23.28 35.52 18.34 37.67 Q 16.37 32.66 18.77 29.23 Q 15.34 31.63 10.33 29.66 Q 12.48 24.72 16.60 24.00 Q 12.48 23.28 10.33 18.34 Q 15.34 16.37 18.77 18.77 Q 16.37 15.34 18.34 10.33 Q 23.28 12.48 24.00 16.60 Z';

const RADIANT_OUTER_12 =
  'M 20.84 12.22 Q 20.06 7.94 24.00 2.80 Q 27.94 7.94 27.16 12.22 Q 28.61 8.12 34.60 5.64 Q 35.45 12.06 32.63 15.37 Q 35.94 12.55 42.36 13.40 Q 39.88 19.39 35.78 20.84 Q 40.06 20.06 45.20 24.00 Q 40.06 27.94 35.78 27.16 Q 39.88 28.61 42.36 34.60 Q 35.94 35.45 32.63 32.63 Q 35.45 35.94 34.60 42.36 Q 28.61 39.88 27.16 35.78 Q 27.94 40.06 24.00 45.20 Q 20.06 40.06 20.84 35.78 Q 19.39 39.88 13.40 42.36 Q 12.55 35.94 15.37 32.63 Q 12.06 35.45 5.64 34.60 Q 8.12 28.61 12.22 27.16 Q 7.94 27.94 2.80 24.00 Q 7.94 20.06 12.22 20.84 Q 8.12 19.39 5.64 13.40 Q 12.06 12.55 15.37 15.37 Q 12.55 12.06 13.40 5.64 Q 19.39 8.12 20.84 12.22 Z';

const RADIANT_INNER_12 =
  'M 24.00 14.80 Q 24.47 11.22 28.24 8.16 Q 29.99 12.69 28.60 16.03 Q 30.80 13.16 35.60 12.40 Q 34.84 17.20 31.97 19.40 Q 35.31 18.01 39.84 19.76 Q 36.78 23.53 33.20 24.00 Q 36.78 24.47 39.84 28.24 Q 35.31 29.99 31.97 28.60 Q 34.84 30.80 35.60 35.60 Q 30.80 34.84 28.60 31.97 Q 29.99 35.31 28.24 39.84 Q 24.47 36.78 24.00 33.20 Q 23.53 36.78 19.76 39.84 Q 18.01 35.31 19.40 31.97 Q 17.20 34.84 12.40 35.60 Q 13.16 30.80 16.03 28.60 Q 12.69 29.99 8.16 28.24 Q 11.22 24.47 14.80 24.00 Q 11.22 23.53 8.16 19.76 Q 12.69 18.01 16.03 19.40 Q 13.16 17.20 12.40 12.40 Q 17.20 13.16 19.40 16.03 Q 18.01 12.69 19.76 8.16 Q 23.53 11.22 24.00 14.80 Z';

const UNLIT_TICKS: ReadonlyArray<readonly [number, number]> = [
  [38, 24],
  [24, 38],
  [10, 24],
  [24, 10],
];

const RADIANT_BEADS: ReadonlyArray<readonly [number, number]> = [
  [44.48, 29.49],
  [38.99, 38.99],
  [29.49, 44.48],
  [18.51, 44.48],
  [9.01, 38.99],
  [3.52, 29.49],
  [3.52, 18.51],
  [9.01, 9.01],
  [18.51, 3.52],
  [29.49, 3.52],
  [38.99, 9.01],
  [44.48, 18.51],
];

export interface GlowOrbProps {
  tier: GlowTier;
  size?: number;
  testID?: string;
}

export function GlowOrb({ tier, size = 18, testID }: GlowOrbProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      accessible={false}
      testID={testID}
    >
      {tier === 'unlit' && (
        <>
          <Circle
            cx={24}
            cy={24}
            r={10.5}
            fill="none"
            stroke={COLORS.textMuted}
            strokeOpacity={0.5}
            strokeWidth={2.3}
          />
          {UNLIT_TICKS.map(([cx, cy], index) => (
            <Circle
              key={index}
              cx={cx}
              cy={cy}
              r={1.4}
              fill={COLORS.textMuted}
              fillOpacity={0.4}
            />
          ))}
        </>
      )}

      {tier === 'spark' && (
        <>
          <Circle cx={24} cy={24} r={14} fill={COLORS.accent} opacity={0.09} />
          <Path d={SPARK_PETALS_4} fill="#C98334" />
          <Circle cx={24} cy={24} r={3.2} fill="#F5C06B" />
        </>
      )}

      {tier === 'warm' && (
        <>
          <Circle
            cx={24}
            cy={24}
            r={17.5}
            fill={COLORS.accent}
            opacity={0.15}
          />
          <Path d={WARM_OUTER_4} fill={COLORS.accent} />
          <Path d={WARM_INNER_4} fill="#FFD17A" opacity={0.85} />
          <Circle cx={24} cy={24} r={3.8} fill="#FFF1C7" />
        </>
      )}

      {tier === 'glowing' && (
        <>
          <Circle
            cx={24}
            cy={24}
            r={20.5}
            fill={COLORS.accent}
            opacity={0.16}
          />
          <Path d={GLOWING_OUTER_8} fill="#E59528" />
          <Path d={GLOWING_INNER_8} fill="#FFC863" />
          <Circle cx={24} cy={24} r={6.4} fill="#FFE7A6" />
          <Circle cx={24} cy={24} r={3.4} fill="#FFF9E6" />
        </>
      )}

      {tier === 'radiant' && (
        <>
          <Circle cx={24} cy={24} r={23} fill={COLORS.accent} opacity={0.16} />
          <Circle cx={24} cy={24} r={18.5} fill="#FFC35C" opacity={0.25} />
          {RADIANT_BEADS.map(([cx, cy], index) => (
            <Circle
              key={index}
              cx={cx}
              cy={cy}
              r={1.25}
              fill="#FFE6A3"
              opacity={0.92}
            />
          ))}
          <Path d={RADIANT_OUTER_12} fill="#EB9B2A" />
          <Path d={RADIANT_INNER_12} fill="#FFD673" />
          <Circle cx={24} cy={24} r={8.2} fill="#FFF0BD" />
          <Circle cx={24} cy={24} r={4.6} fill="#FFFDF5" />
        </>
      )}
    </Svg>
  );
}
