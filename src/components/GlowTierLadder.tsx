import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FA } from '../copy/fa';
import { GlowTier } from '../domain/metrics';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';
import { GlowOrb } from './GlowOrb';

export const GLOW_TIER_ORDER: readonly GlowTier[] = [
  'unlit',
  'spark',
  'warm',
  'glowing',
  'radiant',
];

interface GlowTierLadderProps {
  currentTier: GlowTier;
  mode: 'compact' | 'interactive';
}

export function GlowTierLadder({ currentTier, mode }: GlowTierLadderProps) {
  const [selectedTier, setSelectedTier] = useState<GlowTier>(currentTier);
  const [reduceMotion, setReduceMotion] = useState(false);
  const detailOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setSelectedTier(currentTier);
  }, [currentTier]);

  useEffect(() => {
    if (mode !== 'interactive') {
      return;
    }
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(enabled => {
        if (mounted) {
          setReduceMotion(enabled);
        }
      })
      .catch(() => {});

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      enabled => {
        setReduceMotion(enabled);
      },
    );
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, [mode]);

  function handleSelectTier(tier: GlowTier) {
    if (tier === selectedTier) {
      return;
    }
    setSelectedTier(tier);
    if (reduceMotion) {
      detailOpacity.setValue(1);
      return;
    }
    detailOpacity.setValue(0.35);
    Animated.timing(detailOpacity, {
      toValue: 1,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }

  if (mode === 'compact') {
    return (
      <View style={styles.compactRow} testID="glow-tier-ladder-compact">
        {GLOW_TIER_ORDER.map(tier => {
          const isCurrent = tier === currentTier;
          const details = FA.guide.glowTierDetails[tier];
          return (
            <View
              key={tier}
              style={[
                styles.compactChip,
                isCurrent && styles.compactChipCurrent,
              ]}
              testID={`glow-dialog-tier-${tier}`}
              accessibilityState={{ selected: isCurrent }}
            >
              <GlowOrb tier={tier} size={22} />
              <Text
                style={[
                  styles.compactName,
                  isCurrent && styles.compactNameCurrent,
                ]}
              >
                {FA.metrics.glowTiers[tier]}
              </Text>
              <Text style={styles.compactRange}>{details.range}</Text>
            </View>
          );
        })}
      </View>
    );
  }

  const activeDetails = FA.guide.glowTierDetails[selectedTier];
  const isSelectedCurrent = selectedTier === currentTier;

  return (
    <View style={styles.interactiveContainer} testID="guide-glow-ladder">
      <View style={styles.chipRow}>
        {GLOW_TIER_ORDER.map(tier => {
          const isSelected = tier === selectedTier;
          const isCurrent = tier === currentTier;
          const details = FA.guide.glowTierDetails[tier];
          return (
            <Pressable
              key={tier}
              accessibilityRole="button"
              accessibilityLabel={`${FA.metrics.glowTiers[tier]} ${details.range}`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => handleSelectTier(tier)}
              style={[
                styles.interactiveChip,
                isSelected && styles.interactiveChipSelected,
              ]}
              testID={`guide-glow-tier-${tier}`}
            >
              <GlowOrb tier={tier} size={26} />
              <Text
                style={[
                  styles.chipName,
                  isSelected && styles.chipNameSelected,
                ]}
              >
                {FA.metrics.glowTiers[tier]}
              </Text>
              <Text style={styles.chipRange}>{details.range}</Text>
              {isCurrent && (
                <View
                  style={styles.currentDot}
                  testID={`guide-glow-current-dot-${tier}`}
                />
              )}
            </Pressable>
          );
        })}
      </View>

      <Animated.View
        style={[styles.detailCard, { opacity: detailOpacity }]}
        testID="guide-glow-tier-detail"
      >
        <View style={styles.detailHeader}>
          <View style={styles.detailIdentity}>
            <GlowOrb
              tier={selectedTier}
              size={44}
              testID="guide-glow-detail-emblem"
            />
            <View style={styles.detailTitles}>
              <Text
                style={styles.detailTitle}
                testID="guide-glow-detail-title"
              >
                {FA.metrics.glowTiers[selectedTier]}
              </Text>
              <Text
                style={styles.detailRange}
                testID="guide-glow-detail-range"
              >
                {activeDetails.range}
              </Text>
            </View>
          </View>
          {isSelectedCurrent && (
            <Text style={styles.currentBadge} testID="guide-glow-current-badge">
              {FA.guide.currentTierBadge}
            </Text>
          )}
        </View>
        <Text style={styles.detailNote} testID="guide-glow-detail-note">
          {activeDetails.note}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  compactRow: {
    direction: 'rtl',
    flexDirection: 'row',
    gap: 5,
  },
  compactChip: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 2,
    gap: 4,
  },
  compactChipCurrent: {
    borderColor: COLORS.accent,
    backgroundColor: 'rgba(242, 169, 59, 0.1)',
  },
  compactName: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
    fontSize: 10.5,
    writingDirection: 'rtl',
  },
  compactNameCurrent: {
    color: COLORS.accent,
  },
  compactRange: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 9.5,
    writingDirection: 'rtl',
  },
  interactiveContainer: {
    direction: 'rtl',
    gap: SPACING.sm + 4,
  },
  chipRow: {
    direction: 'rtl',
    flexDirection: 'row',
    gap: 6,
  },
  interactiveChip: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 3,
    gap: 4,
  },
  interactiveChipSelected: {
    borderColor: COLORS.accent,
    backgroundColor: 'rgba(242, 169, 59, 0.1)',
  },
  chipName: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
    fontSize: 11.5,
    writingDirection: 'rtl',
  },
  chipNameSelected: {
    color: COLORS.accent,
  },
  chipRange: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 10,
    writingDirection: 'rtl',
  },
  currentDot: {
    width: 5,
    height: 5,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.accent,
    marginTop: 2,
  },
  detailCard: {
    direction: 'rtl',
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  detailIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
  },
  detailTitles: {
    gap: 2,
  },
  detailTitle: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontSize: 16,
    writingDirection: 'rtl',
  },
  detailRange: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 12,
    writingDirection: 'rtl',
  },
  currentBadge: {
    color: COLORS.accent,
    backgroundColor: 'rgba(242, 169, 59, 0.14)',
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    writingDirection: 'rtl',
  },
  detailNote: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13.5,
    lineHeight: 22,
    writingDirection: 'rtl',
  },
});
