import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { FA } from '../copy/fa';
import type { AppStackParamList } from '../navigation/AppNavigator';
import { ScreenShell } from '../navigation/ScreenShell';
import { useRowzaneState } from '../state/RowzaneState';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

function SettingsSection({
  title,
  children,
}: React.PropsWithChildren<{ title: string }>) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>
        {title}
      </Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

export function SettingsScreen({
  navigation,
}: NativeStackScreenProps<AppStackParamList, 'Settings'>) {
  const { env } = useRowzaneState();
  const [notificationsEnabled, setNotificationsEnabled] = useState<
    boolean | null
  >(null);
  const [notificationError, setNotificationError] = useState(false);
  const [actionPending, setActionPending] = useState(false);
  const actionInFlight = useRef(false);
  const statusRevision = useRef(0);

  const refreshNotificationStatus = useCallback(async () => {
    const revision = ++statusRevision.current;
    try {
      const enabled = await env.permissions.areNotificationsEnabled();
      if (revision === statusRevision.current) {
        setNotificationsEnabled(enabled);
        setNotificationError(false);
      }
      return enabled;
    } catch {
      if (revision === statusRevision.current) {
        setNotificationsEnabled(null);
        setNotificationError(true);
      }
      return null;
    }
  }, [env.permissions]);

  useFocusEffect(
    useCallback(() => {
      refreshNotificationStatus();
      const unsubscribe = env.clock.subscribeForeground(
        refreshNotificationStatus,
      );
      return () => {
        statusRevision.current += 1;
        unsubscribe();
      };
    }, [env.clock, refreshNotificationStatus]),
  );

  async function handleNotificationPress() {
    if (actionInFlight.current) {
      return;
    }
    actionInFlight.current = true;
    setActionPending(true);

    try {
      const enabled = await refreshNotificationStatus();
      if (enabled === null || !navigation.isFocused()) {
        return;
      }
      if (enabled || env.permissions.getAndroidApiLevel() < 33) {
        await env.permissions.openNotificationSettings();
        return;
      }

      const result = await env.permissions.requestNotificationPermission();
      if (!navigation.isFocused()) {
        return;
      }
      const enabledAfterRequest = await refreshNotificationStatus();
      if (
        navigation.isFocused() &&
        (result === 'never_ask_again' ||
          (result === 'granted' && enabledAfterRequest === false))
      ) {
        await env.permissions.openNotificationSettings();
      }
    } catch {
      if (navigation.isFocused()) {
        setNotificationError(true);
      }
    } finally {
      actionInFlight.current = false;
      setActionPending(false);
    }
  }

  const status =
    notificationsEnabled === null
      ? null
      : notificationsEnabled
      ? FA.settings.notificationsOn
      : FA.settings.notificationsOff;

  return (
    <ScreenShell
      title={FA.navigation.settings}
      titleTestID="settings-title"
      onBack={navigation.goBack}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <SettingsSection title={FA.settings.sittingSection}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{
              busy: actionPending,
              disabled: actionPending,
            }}
            android_ripple={{ color: COLORS.border }}
            disabled={actionPending}
            onPress={handleNotificationPress}
            style={styles.row}
            testID="settings-notification-button"
          >
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle}>
                {FA.settings.notificationLabel}
              </Text>
              <Text style={styles.detail}>
                {FA.settings.notificationDescription}
              </Text>
            </View>
            {status && (
              <Text
                style={[styles.badge, notificationsEnabled && styles.badgeOn]}
                testID="settings-notification-status"
              >
                {status}
              </Text>
            )}
          </Pressable>
          {notificationError && (
            <Text accessibilityRole="alert" style={styles.error}>
              {FA.settings.notificationError}
            </Text>
          )}
        </SettingsSection>
        <SettingsSection title={FA.settings.dataSection}>
          <Text style={[styles.detail, styles.data]}>
            {FA.settings.localData}
          </Text>
        </SettingsSection>
        <SettingsSection title={FA.settings.aboutSection}>
          <Pressable
            accessibilityRole="button"
            android_ripple={{ color: COLORS.border }}
            onPress={() => navigation.navigate('Rules')}
            style={styles.row}
            testID="settings-rules-button"
          >
            <Text style={[styles.rowCopy, styles.rowTitle]}>
              {FA.welcome.rulesTitle}
            </Text>
            <Svg width={16} height={16} viewBox="0 0 16 16" accessible={false}>
              <Path
                d="m10 3-5 5 5 5"
                fill="none"
                stroke={COLORS.textMuted}
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Pressable>
          <View style={[styles.row, styles.footer]} testID="settings-footer">
            <Text style={[styles.rowCopy, styles.detail]}>
              {FA.settings.version(env.appVersion)}
            </Text>
            <Text style={styles.badge}>{FA.settings.offline}</Text>
          </View>
        </SettingsSection>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  content: {
    direction: 'rtl',
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
  section: {
    gap: SPACING.sm,
  },
  sectionTitle: {
    color: COLORS.textMuted,
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    paddingStart: SPACING.xs,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  rowCopy: {
    flex: 1,
    gap: SPACING.xs,
  },
  rowTitle: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
    fontSize: 16,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  detail: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  data: {
    padding: SPACING.md,
  },
  badge: {
    color: COLORS.textMuted,
    backgroundColor: COLORS.bg,
    borderRadius: RADII.pill,
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    writingDirection: 'rtl',
  },
  badgeOn: {
    color: COLORS.accent,
  },
  footer: {
    borderTopColor: COLORS.border,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  error: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
