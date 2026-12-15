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

const settingsIconPaths = {
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-10-1v6m0-10v.1',
  screen: 'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm7 14v3m-4 0h8',
};

function SettingsIcon({ kind }: { kind: keyof typeof settingsIconPaths }) {
  return (
    <View style={[styles.icon, kind === 'bell' && styles.bellIcon]}>
      <Svg width={18} height={18} viewBox="0 0 24 24" accessible={false}>
        <Path
          d={settingsIconPaths[kind]}
          fill="none"
          stroke={kind === 'bell' ? COLORS.accent : COLORS.textMuted}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

export function SettingsScreen({
  navigation,
}: NativeStackScreenProps<AppStackParamList, 'Settings'>) {
  const { env, persistedState, setKeepScreenAwake } = useRowzaneState();
  const { keepScreenAwake } = persistedState;
  const [notificationsEnabled, setNotificationsEnabled] = useState<
    boolean | null
  >(null);
  const [notificationError, setNotificationError] = useState<string | null>(
    null,
  );
  const [showSystemSettings, setShowSystemSettings] = useState(false);
  const [actionPending, setActionPending] = useState(false);
  const actionInFlight = useRef(false);
  const statusRevision = useRef(0);

  const refreshNotificationStatus = useCallback(async () => {
    const revision = ++statusRevision.current;
    try {
      const appEnabled = await env.permissions.areNotificationsEnabled();
      const enabled =
        appEnabled && (await env.permissions.isCompletionChannelEnabled());
      if (revision === statusRevision.current) {
        setNotificationsEnabled(enabled);
        setNotificationError(null);
        if (appEnabled) {
          setShowSystemSettings(false);
        }
      }
      return appEnabled;
    } catch {
      if (revision === statusRevision.current) {
        setNotificationsEnabled(null);
        setNotificationError(FA.settings.notificationError);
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

  async function openSystemNotificationSettings() {
    try {
      await env.permissions.openNotificationSettings();
    } catch {
      if (navigation.isFocused()) {
        setNotificationError(FA.settings.openNotificationError);
      }
    }
  }

  async function handleNotificationPress(openDirectly = false) {
    if (actionInFlight.current) {
      return;
    }
    actionInFlight.current = true;
    setActionPending(true);
    setNotificationError(null);

    try {
      if (openDirectly) {
        await openSystemNotificationSettings();
        return;
      }
      const appEnabled = await refreshNotificationStatus();
      if (appEnabled === null || !navigation.isFocused()) {
        return;
      }
      if (appEnabled || env.permissions.getAndroidApiLevel() < 33) {
        await openSystemNotificationSettings();
        return;
      }

      const result = await env.permissions.requestNotificationPermission();
      if (!navigation.isFocused()) {
        return;
      }
      const appEnabledAfterRequest = await refreshNotificationStatus();
      if (!navigation.isFocused()) {
        return;
      }
      setShowSystemSettings(
        result === 'unconfirmed' && appEnabledAfterRequest === false,
      );
      if (
        result === 'never_ask_again' ||
        (result === 'granted' && appEnabledAfterRequest === false)
      ) {
        await openSystemNotificationSettings();
      }
    } catch {
      if (navigation.isFocused()) {
        setNotificationError(FA.settings.notificationError);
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
      ? FA.settings.statusOn
      : FA.settings.statusOff;

  return (
    <ScreenShell
      title={FA.navigation.settings}
      titleTestID="settings-title"
      onBack={navigation.goBack}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <SettingsSection title={FA.settings.sittingSection}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{
              busy: actionPending,
              disabled: actionPending,
            }}
            android_ripple={{ color: COLORS.border }}
            disabled={actionPending}
            onPress={() => handleNotificationPress()}
            style={styles.row}
            testID="settings-notification-button"
          >
            <SettingsIcon kind="bell" />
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
          {showSystemSettings && (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: actionPending }}
              android_ripple={{ color: COLORS.border }}
              disabled={actionPending}
              onPress={() => handleNotificationPress(true)}
              style={[styles.row, styles.footer]}
              testID="settings-notification-system-button"
            >
              <Text style={styles.link}>
                {FA.settings.openNotificationSettings}
              </Text>
            </Pressable>
          )}
          {notificationError && (
            <Text accessibilityRole="alert" style={styles.error}>
              {notificationError}
            </Text>
          )}
          <Pressable
            accessibilityRole="switch"
            accessibilityLabel={FA.settings.keepScreenAwakeLabel}
            accessibilityHint={FA.settings.keepScreenAwakeDescription}
            accessibilityState={{ checked: keepScreenAwake }}
            android_ripple={{ color: COLORS.border }}
            onPress={() => setKeepScreenAwake(!keepScreenAwake)}
            style={[styles.row, styles.footer]}
            testID="settings-keep-screen-awake-button"
          >
            <SettingsIcon kind="screen" />
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle}>
                {FA.settings.keepScreenAwakeLabel}
              </Text>
              <Text style={styles.detail}>
                {FA.settings.keepScreenAwakeDescription}
              </Text>
            </View>
            <Text
              style={[styles.badge, keepScreenAwake && styles.badgeOn]}
              testID="settings-keep-screen-awake-status"
            >
              {keepScreenAwake ? FA.settings.statusOn : FA.settings.statusOff}
            </Text>
          </Pressable>
        </SettingsSection>
        <SettingsSection title={FA.settings.aboutSection}>
          <Pressable
            accessibilityRole="button"
            android_ripple={{ color: COLORS.border }}
            onPress={() => navigation.navigate('Rules')}
            style={styles.row}
            testID="settings-rules-button"
          >
            <SettingsIcon kind="info" />
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle}>{FA.welcome.rulesTitle}</Text>
              <Text style={styles.detail}>{FA.settings.rulesDescription}</Text>
            </View>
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
          <View
            style={[styles.row, styles.footer, styles.versionRow]}
            testID="settings-footer"
          >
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
    paddingTop: SPACING.sm,
    gap: SPACING.md,
  },
  section: {
    gap: SPACING.sm,
  },
  sectionTitle: {
    color: COLORS.textMuted,
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    paddingStart: SPACING.xs,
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
  icon: {
    width: 32,
    height: 32,
    borderRadius: SPACING.sm,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.border,
  },
  bellIcon: {
    backgroundColor: COLORS.bg,
  },
  rowTitle: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.semiBold,
    fontSize: 16,
    writingDirection: 'rtl',
  },
  detail: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    fontSize: 13,
    writingDirection: 'rtl',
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
  link: {
    color: COLORS.accent,
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    writingDirection: 'rtl',
  },
  footer: {
    borderTopColor: COLORS.border,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  versionRow: {
    paddingVertical: SPACING.sm,
  },
  error: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    writingDirection: 'rtl',
  },
});
