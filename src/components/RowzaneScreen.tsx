import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AccessibilityInfo, Animated, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FA } from '../copy/fa';
import { selectSpokenHint } from '../domain/hints';
import { computePaceMetrics, computeGlow } from '../domain/metrics';
import { formatShamsiShortDate } from '../domain/shamsi';
import { isCompletedDayMilestone } from '../domain/shareCard';
import { computeEndTimestampMs } from '../domain/timer';
import type { AppStackParamList } from '../navigation/AppNavigator';
import { useRowzaneState } from '../state/RowzaneState';
import { COLORS, SPACING } from '../theme/tokens';
import { CalmDialog } from './CalmDialog';
import { FocusCore } from './FocusCore';
import { HomeProofCard } from './HomeProofCard';
import { QuietHeader } from './QuietHeader';
import { ShareCardPreviewModal } from './ShareCardPreviewModal';

const FOCUS_DIM_OPACITY = 0.3;
const FULL_OPACITY = 1.0;
const RESET_CONFIRM_THRESHOLD_SECONDS = 60;

export function RowzaneScreen({
  navigation,
}: NativeStackScreenProps<AppStackParamList, 'Home'>) {
  const {
    env,
    persistedState,
    timerView,
    completionSeq,
    markNotificationPrePromptShown,
    startOrResume,
    pause,
    adjustSitting,
    reset,
    undoToday,
  } = useRowzaneState();
  const [resetDialogVisible, setResetDialogVisible] = useState(false);
  const [undoDialogVisible, setUndoDialogVisible] = useState(false);
  const [prePromptVisible, setPrePromptVisible] = useState(false);
  const [sharePreviewVisible, setSharePreviewVisible] = useState(false);

  const isFocused = useIsFocused();
  const isFocusMode = timerView.phase === 'running';
  const [reducedMotion, setReducedMotion] = useState<boolean | null>(null);
  const prevPhaseRef = useRef(timerView.phase);
  const dimOpacity = useRef(
    new Animated.Value(isFocusMode ? FOCUS_DIM_OPACITY : FULL_OPACITY),
  ).current;

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(enabled => {
        if (active) {
          setReducedMotion(Boolean(enabled));
        }
      })
      .catch(() => {});
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      enabled => {
        setReducedMotion(Boolean(enabled));
      },
    );
    return () => {
      active = false;
      subscription?.remove?.();
    };
  }, []);

  useEffect(() => {
    const prevPhase = prevPhaseRef.current;
    prevPhaseRef.current = timerView.phase;
    const isStart = prevPhase === 'idle' && timerView.phase === 'running';
    const isResume = prevPhase === 'paused' && timerView.phase === 'running';
    const target = isFocusMode ? FOCUS_DIM_OPACITY : FULL_OPACITY;

    if (reducedMotion === true) {
      dimOpacity.stopAnimation();
      dimOpacity.setValue(target);
      return;
    }

    const animation = Animated.timing(dimOpacity, {
      toValue: target,
      delay: isStart ? 600 : 0,
      duration: isStart ? 900 : isResume ? 600 : 320,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [dimOpacity, isFocusMode, reducedMotion, timerView.phase]);

  const shamsiDate = useMemo(
    () => formatShamsiShortDate(timerView.displayLogicalDayKey),
    [timerView.displayLogicalDayKey],
  );

  const glow = useMemo(
    () =>
      computeGlow(persistedState.completedDays, timerView.displayLogicalDayKey),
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

  const spokenHint = useMemo(
    () =>
      selectSpokenHint(
        timerView.phase,
        persistedState.completedDays.length,
        timerView.displayLogicalDayKey,
      ),
    [
      persistedState.completedDays.length,
      timerView.phase,
      timerView.displayLogicalDayKey,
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

  const showMilestoneShare =
    timerView.phase === 'completed' &&
    isCompletedDayMilestone(persistedState.completedDays.length);

  return (
    <SafeAreaView style={styles.safeArea} testID="rowzane-screen">
      <Animated.View
        style={[styles.topZone, { opacity: dimOpacity }]}
        testID="focus-dim-top"
        accessibilityState={{ disabled: isFocusMode }}
      >
        <QuietHeader
          shamsiDate={shamsiDate}
          onSettingsPress={() => {
            if (!isFocusMode) navigation.navigate('Settings');
          }}
          disabled={isFocusMode}
        />
      </Animated.View>

      <View style={styles.middleZone}>
        <FocusCore
          hint={spokenHint}
          dimOpacity={dimOpacity}
          phase={timerView.phase}
          elapsedSeconds={timerView.elapsedSeconds}
          remainingSeconds={timerView.remainingSeconds}
          progress={timerView.progress}
          deadlineMs={computeEndTimestampMs(persistedState)}
          visible={isFocused}
          completionSeq={completionSeq}
          reducedMotion={reducedMotion}
          onAdjust={adjustSitting}
          onPrimaryPress={handlePrimaryPress}
          onResetPress={handleResetPress}
          onUndoPress={() => setUndoDialogVisible(true)}
          onMilestoneSharePress={
            showMilestoneShare ? () => setSharePreviewVisible(true) : undefined
          }
        />
      </View>

      <Animated.View
        style={[styles.bottomZone, { opacity: dimOpacity }]}
        testID="focus-dim-bottom"
        accessibilityState={{ disabled: isFocusMode }}
      >
        <HomeProofCard
          completedDays={persistedState.completedDays}
          todayKey={timerView.displayLogicalDayKey}
          glow={glow}
          pace={paceMetrics}
          onPress={() => {
            if (!isFocusMode) navigation.navigate('Rooznegar');
          }}
          disabled={isFocusMode}
        />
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

      <ShareCardPreviewModal
        visible={sharePreviewVisible && showMilestoneShare}
        completedDays={persistedState.completedDays}
        todayKey={timerView.displayLogicalDayKey}
        onClose={() => setSharePreviewVisible(false)}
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
    flex: 3,
    justifyContent: 'flex-end',
    paddingBottom: SPACING.lg,
  },
});
