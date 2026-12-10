import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FA } from '../copy/fa';
import { buildHeatmapWeeks } from '../domain/heatmap';
import {
  computePaceMetrics,
  computeStreakMetrics,
} from '../domain/metrics';
import { formatShamsiShortDate } from '../domain/shamsi';
import {
  computeEndTimestampMs,
  deriveTimerView,
  pauseSitting,
  reconcileState,
  resetActiveDay,
  startOrResumeSitting,
} from '../domain/timer';
import { PlatformEnv } from '../native/env';
import { loadPersistedState, savePersistedState } from '../storage/mmkv';
import { PersistedState } from '../storage/schema';
import { COLORS } from '../theme/tokens';
import { CalmDialog } from './CalmDialog';
import { FocusCore } from './FocusCore';
import { MetricCards } from './MetricCards';
import { QuietHeader } from './QuietHeader';
import { ShamsiHeatmap } from './ShamsiHeatmap';

interface RowzaneScreenProps {
  env: PlatformEnv;
}

const FOCUS_DIM_OPACITY = 0.3;
const FULL_OPACITY = 1.0;
const RESET_CONFIRM_THRESHOLD_SECONDS = 60;

type InfoDialogKind = 'about' | 'streak' | 'pace' | null;

export function RowzaneScreen({ env }: RowzaneScreenProps) {
  const [nowMs, setNowMs] = useState<number>(() => env.clock.nowMs());
  const [resetDialogVisible, setResetDialogVisible] = useState(false);
  const [prePromptVisible, setPrePromptVisible] = useState(false);
  const [activeInfoDialog, setActiveInfoDialog] =
    useState<InfoDialogKind>(null);
  const [persistedState, setPersistedState] = useState<PersistedState>(() => {
    const loaded = loadPersistedState(env.storage);
    const reconciled = reconcileState(loaded, env.clock.nowMs());
    if (reconciled.changed) {
      savePersistedState(env.storage, reconciled.state);
    }
    return reconciled.state;
  });

  const persistedStateRef = useRef(persistedState);
  persistedStateRef.current = persistedState;

  useEffect(() => {
    const endMs = computeEndTimestampMs(
      persistedStateRef.current,
      env.clock.nowMs(),
    );
    if (endMs !== null) {
      env.nativeTimer.startTimer(endMs);
    }
  }, [env]);

  const syncWithClock = useCallback(() => {
    const currentNow = env.clock.nowMs();
    setNowMs(currentNow);
    const prev = persistedStateRef.current;
    const reconciled = reconcileState(prev, currentNow);
    if (reconciled.changed) {
      savePersistedState(env.storage, reconciled.state);
      persistedStateRef.current = reconciled.state;
      setPersistedState(reconciled.state);
      if (reconciled.justCompletedDayKey !== null || reconciled.state.activeDay === null) {
        env.nativeTimer.stopTimer();
      }
    }
  }, [env]);

  useEffect(() => {
    const unsubTick = env.clock.subscribeTick(syncWithClock, 500);
    const unsubFg = env.clock.subscribeForeground(syncWithClock);
    return () => {
      unsubTick();
      unsubFg();
    };
  }, [env, syncWithClock]);

  const timerView = useMemo(
    () => deriveTimerView(persistedState, nowMs),
    [persistedState, nowMs],
  );

  const isFocusMode = timerView.phase === 'running';
  const dimOpacity = useRef(
    new Animated.Value(isFocusMode ? FOCUS_DIM_OPACITY : FULL_OPACITY),
  ).current;

  useEffect(() => {
    Animated.timing(dimOpacity, {
      toValue: isFocusMode ? FOCUS_DIM_OPACITY : FULL_OPACITY,
      duration: 320,
      useNativeDriver: true,
    }).start();
  }, [dimOpacity, isFocusMode]);

  const shamsiDate = useMemo(
    () => formatShamsiShortDate(timerView.displayLogicalDayKey),
    [timerView.displayLogicalDayKey],
  );

  const streakMetrics = useMemo(
    () =>
      computeStreakMetrics(
        persistedState.completedDays,
        timerView.displayLogicalDayKey,
      ),
    [persistedState.completedDays, timerView.displayLogicalDayKey],
  );

  const paceMetrics = useMemo(
    () =>
      computePaceMetrics(
        persistedState.completedDays,
        timerView.displayLogicalDayKey,
      ),
    [persistedState.completedDays, timerView.displayLogicalDayKey],
  );

  const heatmapWeeks = useMemo(
    () =>
      buildHeatmapWeeks(
        persistedState.completedDays,
        timerView.displayLogicalDayKey,
      ),
    [persistedState.completedDays, timerView.displayLogicalDayKey],
  );

  const commitStartOrResume = useCallback(
    (markPrePromptShown = false, hapticKind?: 'start' | 'resume') => {
      if (hapticKind) {
        env.nativeTimer.triggerSubtleHaptic(hapticKind);
      }
      const currentNow = env.clock.nowMs();
      setNowMs(currentNow);
      const prev = persistedStateRef.current;
      const withFlag = markPrePromptShown
        ? { ...prev, notificationPrePromptShown: true }
        : prev;
      const next = startOrResumeSitting(withFlag, currentNow);
      savePersistedState(env.storage, next);
      persistedStateRef.current = next;
      setPersistedState(next);

      const endMs = computeEndTimestampMs(next, currentNow);
      if (endMs !== null) {
        env.nativeTimer.startTimer(endMs);
      }
    },
    [env],
  );

  const handlePrimaryPress = useCallback(async () => {
    if (timerView.phase === 'running') {
      env.nativeTimer.triggerSubtleHaptic('pause');
      const currentNow = env.clock.nowMs();
      setNowMs(currentNow);
      const next = pauseSitting(persistedStateRef.current, currentNow);
      savePersistedState(env.storage, next);
      persistedStateRef.current = next;
      setPersistedState(next);
      env.nativeTimer.stopTimer();
      return;
    }

    const hapticKind = timerView.phase === 'paused' ? 'resume' : 'start';

    if (
      env.permissions.getAndroidApiLevel() >= 33 &&
      !persistedStateRef.current.notificationPrePromptShown
    ) {
      const alreadyGranted = await env.permissions.hasNotificationPermission();
      if (!alreadyGranted) {
        setPrePromptVisible(true);
        return;
      }
    }

    commitStartOrResume(false, hapticKind);
  }, [commitStartOrResume, env, timerView.phase]);

  const handlePrePromptConfirm = useCallback(async () => {
    setPrePromptVisible(false);
    const updated = {
      ...persistedStateRef.current,
      notificationPrePromptShown: true,
    };
    savePersistedState(env.storage, updated);
    persistedStateRef.current = updated;
    setPersistedState(updated);
    await env.permissions.requestNotificationPermission();
    commitStartOrResume(true, 'start');
  }, [commitStartOrResume, env]);

  const handlePrePromptCancel = useCallback(() => {
    setPrePromptVisible(false);
    commitStartOrResume(true, 'start');
  }, [commitStartOrResume]);

  const performReset = useCallback(() => {
    setResetDialogVisible(false);
    const next = resetActiveDay(persistedStateRef.current);
    savePersistedState(env.storage, next);
    persistedStateRef.current = next;
    setPersistedState(next);
    env.nativeTimer.stopTimer();
  }, [env]);

  const handleResetPress = useCallback(() => {
    if (timerView.elapsedSeconds < RESET_CONFIRM_THRESHOLD_SECONDS) {
      performReset();
    } else {
      setResetDialogVisible(true);
    }
  }, [performReset, timerView.elapsedSeconds]);

  const infoDialogContent = useMemo(() => {
    if (activeInfoDialog === 'about') {
      return FA.infoDialogs.about;
    }
    if (activeInfoDialog === 'streak') {
      return FA.infoDialogs.streak;
    }
    if (activeInfoDialog === 'pace') {
      return paceMetrics.mode === 'calibration'
        ? FA.infoDialogs.paceCalibration
        : FA.infoDialogs.paceAnnualized;
    }
    return null;
  }, [activeInfoDialog, paceMetrics.mode]);

  return (
    <SafeAreaView style={styles.safeArea} testID="rowzane-screen">
      <Animated.View
        style={[styles.topZone, { opacity: dimOpacity }]}
        testID="focus-dim-top"
        accessibilityState={{ disabled: isFocusMode }}>
        <QuietHeader
          shamsiDate={shamsiDate}
          onBrandPress={() => {
            if (!isFocusMode) setActiveInfoDialog('about');
          }}
          disabled={isFocusMode}
        />
      </Animated.View>

      <View style={styles.middleZone}>
        <FocusCore
          phase={timerView.phase}
          elapsedSeconds={timerView.elapsedSeconds}
          remainingSeconds={timerView.remainingSeconds}
          progress={timerView.progress}
          onPrimaryPress={handlePrimaryPress}
          onResetPress={handleResetPress}
        />
      </View>

      <Animated.View
        style={[styles.bottomZone, { opacity: dimOpacity }]}
        testID="focus-dim-bottom"
        accessibilityState={{ disabled: isFocusMode }}>
        <MetricCards
          streak={streakMetrics}
          pace={paceMetrics}
          onStreakPress={() => {
            if (!isFocusMode) setActiveInfoDialog('streak');
          }}
          onPacePress={() => {
            if (!isFocusMode) setActiveInfoDialog('pace');
          }}
          disabled={isFocusMode}
        />
        <ShamsiHeatmap weeks={heatmapWeeks} />
      </Animated.View>

      <CalmDialog
        visible={resetDialogVisible}
        title={FA.resetDialog.title}
        body={FA.resetDialog.body}
        confirmLabel={FA.resetDialog.confirm}
        cancelLabel={FA.resetDialog.cancel}
        onConfirm={performReset}
        onCancel={() => setResetDialogVisible(false)}
        testID="reset-confirm-dialog"
      />

      <CalmDialog
        visible={prePromptVisible}
        title={FA.notificationPrePrompt.title}
        body={FA.notificationPrePrompt.body}
        confirmLabel={FA.notificationPrePrompt.confirm}
        cancelLabel={FA.notificationPrePrompt.cancel}
        onConfirm={handlePrePromptConfirm}
        onCancel={handlePrePromptCancel}
        testID="notification-preprompt-dialog"
      />

      <CalmDialog
        visible={infoDialogContent !== null}
        title={infoDialogContent?.title ?? ''}
        body={infoDialogContent?.body ?? ''}
        confirmLabel={FA.infoDialogs.dismiss}
        onConfirm={() => setActiveInfoDialog(null)}
        testID="info-dialog"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  topZone: {
    flex: 1,
    justifyContent: 'center',
  },
  middleZone: {
    flex: 5,
    justifyContent: 'center',
  },
  bottomZone: {
    flex: 4,
  },
});
