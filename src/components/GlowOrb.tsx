import React from 'react';
import Svg, { Circle } from 'react-native-svg';
import { GlowTier } from '../domain/metrics';
import { COLORS } from '../theme/tokens';

const warmth = {
  spark: { core: '#BD8036', radius: 6, opacity: 0.12 },
  warm: { core: COLORS.accent, radius: 7, opacity: 0.2 },
  glowing: { core: '#FFC35C', radius: 8, opacity: 0.28 },
  radiant: { core: '#FFDB85', radius: 9, opacity: 0.38 },
};

export function GlowOrb({ tier }: { tier: GlowTier }) {
  const light = tier === 'unlit' ? null : warmth[tier];
  return (
    <Svg width={18} height={18} viewBox="-9 -9 18 18">
      {light ? (
        <>
          <Circle
            r={light.radius}
            fill={COLORS.accent}
            opacity={light.opacity / 3}
          />
          <Circle
            r={light.radius - 1.5}
            fill={COLORS.accent}
            opacity={light.opacity}
          />
          <Circle r={4} fill={light.core} />
        </>
      ) : (
        <Circle
          r={4}
          fill="none"
          stroke={COLORS.textMuted}
          strokeOpacity={0.55}
          strokeWidth={1.5}
        />
      )}
    </Svg>
  );
}
