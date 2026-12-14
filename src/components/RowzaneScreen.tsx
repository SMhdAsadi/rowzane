import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FA } from '../copy/fa';
import { buildHeatmapWeeks } from '../domain/heatmap';
import { selectSpokenHint } from '../domain/hints';
import { computePaceMetrics, computeStreakMetrics } from '../domain/metrics';
import { formatShamsiShortDate } from '../domain/shamsi';
import type { AppStackParamList } from '../navigation/AppNavigator';
import { useRowzaneState } from '../state/RowzaneState';
import { COLORS } from '../theme/tokens';
import { CalmDialog } from './CalmDialog';
import { FocusCore } from './FocusCore';
import { MetricCards } from './MetricCards';
import { QuietHeader } from './QuietHeader';
import { ShamsiHeatmap } from './ShamsiHeatmap';

const FOCUS_DIM_OPACITY = 0.3;
const FULL_OPACITY = 1.0;
const RESET_CONFIRM_THRESHOLD_SECONDS = 60;

type InfoDialogKind = 'about' | 'streak' | 'pace' | null;

export function RowzaneScreen({
  navigation,
}: NativeStackScreenProps<AppStackParamList, 'Home'>) {
  const {
    env,
    persistedState,
    timerView,
    markNotificationPrePromptShown,
    startOrResume,
    pause,
    reset,
    undoToday,
  } = useRowzaneState();
  const [resetDialogVisible, setResetDialogVisible] = useState(false);
  const [undoDialogVisible, setUndoDialogVisible] = useState(false);
  const [prePromptVisible, setPrePromptVisible] = useState(false);
  const [activeInfoDialog, setActiveInfoDialog] =
    useState<InfoDialogKind>(null);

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

  const spokenHint = useMemo(
    () =>
      selectSpokenHint(
        timerView.phase,
        streakMetrics.currentStreak,
        persistedState.completedDays.length,
      ),
    [
      persistedState.completedDays.length,
      streakMetrics.currentStreak,
      timerView.phase,
    ],
  );

  const handlePrimaryPress = useCallback(async () => {
    if (timerView.phase === 'running') {
      pause();
      return;
    }

    if (
      env.permissions.getAndroidApiLevel() >= 33 &&
      !persistedState.notificationPrePromptShown
    ) {
      const alreadyGranted = await env.permissions.hasNotificationPermission();
      if (!navigation.isFocused()) {
        return;
      }
      if (!alreadyGranted) {
        setPrePromptVisible(true);
        return;
      }
    }

    startOrResume(timerView.phase === 'paused' ? 'resume' : 'start');
  }, [
    env.permissions,
    navigation,
    pause,
    persistedState.notificationPrePromptShown,
    startOrResume,
    timerView.phase,
  ]);

  const handlePrePromptConfirm = useCallback(async () => {
    setPrePromptVisible(false);
    markNotificationPrePromptShown();
    await env.permissions.requestNotificationPermission();
    if (navigation.isFocused()) {
      startOrResume('start');
    }
  }, [
    env.permissions,
    markNotificationPrePromptShown,
    navigation,
    startOrResume,
  ]);

  const handlePrePromptCancel = useCallback(() => {
    setPrePromptVisible(false);
    startOrResume('start', { markPrePromptShown: true });
  }, [startOrResume]);

  const performReset = useCallback(() => {
    setResetDialogVisible(false);
    reset();
  }, [reset]);

  const performUndoToday = useCallback(() => {
    setUndoDialogVisible(false);
    undoToday();
  }, [undoToday]);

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
        accessibilityState={{ disabled: isFocusMode }}
      >
        <QuietHeader
          shamsiDate={shamsiDate}
          onBrandPress={() => {
            if (!isFocusMode) setActiveInfoDialog('about');
          }}
          onSettingsPress={() => {
            if (!isFocusMode) navigation.navigate('Settings');
          }}
          disabled={isFocusMode}
        />
      </Animated.View>

      <View style={styles.middleZone}>
        <FocusCore
          hint={spokenHint}
          hintOpacity={dimOpacity}
          phase={timerView.phase}
          elapsedSeconds={timerView.elapsedSeconds}
          remainingSeconds={timerView.remainingSeconds}
          progress={timerView.progress}
          onPrimaryPress={handlePrimaryPress}
          onResetPress={handleResetPress}
          onUndoPress={() => setUndoDialogVisible(true)}
        />
      </View>

      <Animated.View
        style={[styles.bottomZone, { opacity: dimOpacity }]}
        testID="focus-dim-bottom"
        accessibilityState={{ disabled: isFocusMode }}
      >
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
        visible={undoDialogVisible && timerView.phase === 'completed'}
        title={FA.undoDialog.title}
        body={FA.undoDialog.body}
        confirmLabel={FA.undoDialog.confirm}
        cancelLabel={FA.undoDialog.cancel}
        onConfirm={performUndoToday}
        onCancel={() => setUndoDialogVisible(false)}
        testID="undo-confirm-dialog"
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
