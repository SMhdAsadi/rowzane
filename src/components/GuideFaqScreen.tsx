import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { FA } from '../copy/fa';
import { computeGlow } from '../domain/metrics';
import type { AppStackParamList } from '../navigation/AppNavigator';
import { ScreenShell } from '../navigation/ScreenShell';
import { useRowzaneState } from '../state/RowzaneState';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';
import { GlowOrb } from './GlowOrb';
import { GlowTierLadder } from './GlowTierLadder';

export function GuideFaqScreen({
  navigation,
}: NativeStackScreenProps<AppStackParamList, 'Rules'>) {
  const { persistedState, timerView } = useRowzaneState();
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const glow = useMemo(
    () =>
      computeGlow(
        persistedState.completedDays,
        timerView.displayLogicalDayKey,
      ),
    [persistedState.completedDays, timerView.displayLogicalDayKey],
  );

  function toggleFaq(id: string) {
    setOpenFaqId(prev => (prev === id ? null : id));
  }

  return (
    <ScreenShell
      title={FA.guide.title}
      titleTestID="guide-title"
      onBack={navigation.goBack}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        testID="guide-screen"
      >
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            {FA.guide.overviewSection}
          </Text>
          <View style={styles.card}>
            {FA.welcome.rules.map((rule, index) => (
              <View
                key={rule.title}
                style={[
                  styles.ruleItem,
                  index < FA.welcome.rules.length - 1 && styles.divider,
                ]}
                testID={`guide-rule-${index}`}
              >
                <View style={styles.ruleHeader}>
                  {index === 1 ? (
                    <View style={styles.ruleEmblem}>
                      <GlowOrb tier="glowing" size={16} />
                    </View>
                  ) : (
                    <View style={styles.ruleDot} />
                  )}
                  <Text style={styles.ruleTitle}>{rule.title}</Text>
                </View>
                <Text style={styles.ruleBody}>{rule.body}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>
              {FA.guide.glowSection}
            </Text>
            <Text style={styles.sectionHint}>{FA.guide.glowLadderHint}</Text>
          </View>
          <View style={styles.cardPadded}>
            <GlowTierLadder currentTier={glow.tier} mode="interactive" />
          </View>
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            {FA.guide.faqSection}
          </Text>
          <View style={styles.card}>
            {FA.guide.faqs.map((item, index) => {
              const expanded = openFaqId === item.id;
              return (
                <View
                  key={item.id}
                  style={index < FA.guide.faqs.length - 1 && styles.divider}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded }}
                    android_ripple={{ color: COLORS.border }}
                    onPress={() => toggleFaq(item.id)}
                    style={styles.faqTrigger}
                    testID={`guide-faq-trigger-${item.id}`}
                  >
                    <Text style={styles.faqQuestion}>{item.question}</Text>
                    <Svg
                      width={16}
                      height={16}
                      viewBox="0 0 24 24"
                      accessible={false}
                      style={expanded && styles.chevronOpen}
                    >
                      <Path
                        d="m6 9 6 6 6-6"
                        fill="none"
                        stroke={expanded ? COLORS.accent : COLORS.textMuted}
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </Svg>
                  </Pressable>
                  {expanded && (
                    <Text
                      style={styles.faqAnswer}
                      testID={`guide-faq-answer-${item.id}`}
                    >
                      {item.answer}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  content: {
    direction: 'rtl',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xl,
    gap: SPACING.lg,
  },
  section: {
    gap: SPACING.sm,
  },
  sectionHeaderRow: {
    gap: 2,
  },
  sectionTitle: {
    color: COLORS.textMuted,
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    paddingStart: SPACING.xs,
    writingDirection: 'rtl',
  },
  sectionHint: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 12,
    paddingStart: SPACING.xs,
    writingDirection: 'rtl',
    opacity: 0.85,
  },
  card: {
    direction: 'rtl',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADII.card,
    paddingHorizontal: SPACING.md,
    overflow: 'hidden',
  },
  cardPadded: {
    direction: 'rtl',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADII.card,
    padding: SPACING.md,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  ruleItem: {
    direction: 'rtl',
    paddingVertical: SPACING.md,
    gap: SPACING.xs,
  },
  ruleHeader: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  ruleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
  },
  ruleEmblem: {
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleTitle: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
    fontSize: 15,
    writingDirection: 'rtl',
  },
  ruleBody: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13.5,
    lineHeight: 22,
    writingDirection: 'rtl',
    paddingRight: SPACING.sm + 6,
  },
  faqTrigger: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    minHeight: 52,
  },
  faqQuestion: {
    flex: 1,
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    lineHeight: 22,
    writingDirection: 'rtl',
  },
  chevronOpen: {
    transform: [{ rotate: '180deg' }],
  },
  faqAnswer: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13.5,
    lineHeight: 22,
    writingDirection: 'rtl',
    paddingBottom: SPACING.md,
  },
});
