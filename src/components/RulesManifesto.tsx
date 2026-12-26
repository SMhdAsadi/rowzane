import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FA } from '../copy/fa';
import { ScreenShell } from '../navigation/ScreenShell';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';
import { AmberSlit } from './AmberSlit';
import { GlowOrb } from './GlowOrb';

export type RulesManifestoProps =
  | {
      mode: 'welcome';
      onEnter: () => void;
    }
  | {
      mode: 'rules';
      onBack: () => void;
    };

export function RulesManifesto(props: RulesManifestoProps) {
  const manifestoBody = (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.hero}>
        <View style={styles.emblemWrap} testID="welcome-amber-slit">
          <AmberSlit progress={1} decorative />
        </View>
        <Text style={styles.brand} testID="welcome-brand">
          {FA.appName}
        </Text>
        <Text style={styles.headline} testID="welcome-headline">
          {FA.welcome.headline}
        </Text>
        <Text style={styles.subtitle} testID="welcome-subtitle">
          {FA.welcome.subtitle}
        </Text>
      </View>

      <View style={styles.rulesCard}>
        {FA.welcome.rules.map((rule, index) => (
          <View
            key={rule.title}
            style={[
              styles.ruleItem,
              index < FA.welcome.rules.length - 1 && styles.ruleDivider,
            ]}
            testID={`welcome-rule-${index}`}
          >
            <View style={styles.ruleHeader}>
              {index === 1 ? (
                <View style={styles.ruleEmblem}>
                  <GlowOrb
                    tier="glowing"
                    size={16}
                    testID="welcome-glow-emblem"
                  />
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

      {props.mode === 'welcome' && (
        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            onPress={props.onEnter}
            style={styles.enterButton}
            testID="welcome-enter-button"
          >
            <Text style={styles.enterButtonText}>{FA.welcome.enterButton}</Text>
          </Pressable>
          <Text style={styles.settingsHint} testID="welcome-settings-hint">
            {FA.welcome.settingsHint}
          </Text>
        </View>
      )}
    </ScrollView>
  );

  if (props.mode === 'rules') {
    return (
      <ScreenShell
        title={FA.welcome.rulesTitle}
        titleTestID="rules-title"
        onBack={props.onBack}
      >
        <View style={styles.rulesContainer} testID="rules-screen">
          {manifestoBody}
        </View>
      </ScreenShell>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} testID="welcome-screen">
      {manifestoBody}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  rulesContainer: {
    flex: 1,
  },
  scrollContent: {
    direction: 'rtl',
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
    gap: SPACING.lg,
  },
  hero: {
    direction: 'rtl',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  emblemWrap: {
    width: 72,
    height: 20,
    marginBottom: SPACING.xs,
  },
  brand: {
    color: COLORS.accent,
    fontFamily: FONTS.bold,
    fontSize: 15,
    writingDirection: 'rtl',
  },
  headline: {
    alignSelf: 'stretch',
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontSize: 28,
    lineHeight: 42,
    writingDirection: 'rtl',
  },
  subtitle: {
    alignSelf: 'stretch',
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 15,
    lineHeight: 26,
    writingDirection: 'rtl',
    marginTop: SPACING.xs,
  },
  rulesCard: {
    direction: 'rtl',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADII.card,
    paddingHorizontal: SPACING.md,
  },
  ruleItem: {
    direction: 'rtl',
    paddingVertical: SPACING.md,
    gap: SPACING.xs,
  },
  ruleDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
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
  footer: {
    direction: 'rtl',
    gap: SPACING.md,
    alignItems: 'center',
  },
  enterButton: {
    width: '100%',
    backgroundColor: COLORS.accent,
    borderRadius: RADII.button,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  enterButtonText: {
    color: COLORS.textOnAccent,
    fontFamily: FONTS.bold,
    fontSize: 16,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  settingsHint: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
});
