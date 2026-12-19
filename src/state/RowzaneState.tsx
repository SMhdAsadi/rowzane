import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { mergeCompletedDays } from '../domain/backup';
import { getLogicalDayKey, LogicalDayKey } from '../domain/logicalDay';
import {
  SittingAdjustment,
  adjustSittingRemaining,
  computeEndTimestampMs,
  deriveTimerView,
  pauseSitting,
  reconcileState,
  resetActiveDay,
  startOrResumeSitting,
  undoCompletedToday,
} from '../domain/timer';
import { PlatformEnv } from '../native/env';
import { loadPersistedState, savePersistedState } from '../storage/mmkv';
import { PersistedState } from '../storage/schema';

function useRowzaneStateValue(env: PlatformEnv) {
  const [nowMs, setNowMs] = useState(() => env.clock.nowMs());
  const [initialState] = useState(() => loadPersistedState(env.storage));
  const [nativeSyncCount, setNativeSyncCount] = useState(0);
  const [persistedState, setPersistedState] = useState(
    () => reconcileState(initialState, nowMs).state,
  );
  const [completionSeq, setCompletionSeq] = useState(0);
  const persistedStateRef = useRef(initialState);

  const commitState = useCallback(
    (next: PersistedState) => {
      savePersistedState(env.storage, next);
      persistedStateRef.current = next;
      setPersistedState(next);
    },
    [env.storage],
  );

  const notifyCompleted = useCallback(
    (live: boolean) => {
      if (live) {
        setCompletionSeq(seq => seq + 1);
      }
      env.nativeTimer.completeTimer();
    },
    [env.nativeTimer],
  );

  const reconcileAt = useCallback(
    (currentNow: number, { liveCompletion = true } = {}) => {
      const reconciled = reconcileState(persistedStateRef.current, currentNow);
      if (reconciled.changed) {
        setNowMs(currentNow);
        commitState(reconciled.state);
        if (reconciled.justCompletedDayKey !== null) {
          notifyCompleted(liveCompletion);
        }
        return reconciled;
      }
      setNowMs(prev => {
        if (prev === currentNow) {
          return prev;
        }
        const prevView = deriveTimerView(reconciled.state, prev);
        const nextView = deriveTimerView(reconciled.state, currentNow);
        if (
          prevView.phase === nextView.phase &&
          prevView.remainingSeconds === nextView.remainingSeconds &&
          prevView.displayLogicalDayKey === nextView.displayLogicalDayKey
        ) {
          return prev;
        }
        return currentNow;
      });
      return reconciled;
    },
    [commitState, notifyCompleted],
  );

  const applyNativePause = useCallback(
    (pausedAtMs: number, { liveCompletion = false } = {}) => {
      const current = persistedStateRef.current;
      const beforeCompleted = current.completedDays.length;
      const next = pauseSitting(current, pausedAtMs);
      if (next !== current) {
        commitState(next);
        if (next.completedDays.length > beforeCompleted) {
          notifyCompleted(liveCompletion);
        }
      }
    },
    [commitState, notifyCompleted],
  );

  useEffect(() => {
    let cancelled = false;
    let initialSyncDone = false;
    const syncWithClock = (liveCompletion = true) =>
      reconcileAt(env.clock.nowMs(), { liveCompletion });

    const syncWithNativePause = async () => {
      const pendingPauseMs = await env.nativeTimer.consumePendingNativePause();
      if (cancelled) {
        return;
      }
      if (pendingPauseMs !== null) {
        applyNativePause(pendingPauseMs, { liveCompletion: false });
      }
      syncWithClock(false);
      if (!initialSyncDone) {
        const endMs = computeEndTimestampMs(persistedStateRef.current);
        if (endMs !== null) {
          env.nativeTimer.startTimer(endMs);
        }
        initialSyncDone = true;
      }
      setNativeSyncCount(count => count + 1);
    };

    syncWithNativePause().catch(() => {});

    const unsubNativePause = env.nativeTimer.subscribeNativePause(pausedAtMs => {
      applyNativePause(pausedAtMs, { liveCompletion: true });
      setNowMs(env.clock.nowMs());
      env.nativeTimer.consumePendingNativePause().catch(() => {});
    });
    const unsubTick = env.clock.subscribeTick(() => {
      if (initialSyncDone) {
        syncWithClock();
      }
    }, 500);
    const unsubFg = env.clock.subscribeForeground(() => {
      syncWithNativePause().catch(() => {});
    });
    return () => {
      cancelled = true;
      unsubTick();
      unsubFg();
      unsubNativePause();
    };
  }, [applyNativePause, env.clock, env.nativeTimer, reconcileAt]);

  const markNotificationPrePromptShown = useCallback(() => {
    const current = persistedStateRef.current;
    if (!current.notificationPrePromptShown) {
      commitState({ ...current, notificationPrePromptShown: true });
    }
  }, [commitState]);

  const completeWelcome = useCallback(() => {
    const current = persistedStateRef.current;
    if (!current.welcomeShown) {
      commitState({ ...current, welcomeShown: true });
    }
  }, [commitState]);

  const setKeepScreenAwake = useCallback(
    (enabled: boolean) => {
      const current = persistedStateRef.current;
      if (current.keepScreenAwake !== enabled) {
        commitState({ ...current, keepScreenAwake: enabled });
        if (!enabled) {
          env.nativeTimer.setKeepScreenAwake(false);
        }
      }
    },
    [commitState, env.nativeTimer],
  );

  const startOrResume = useCallback(
    (
      hapticKind: 'start' | 'resume',
      { markPrePromptShown = false }: { markPrePromptShown?: boolean } = {},
    ) => {
      env.nativeTimer.triggerSubtleHaptic(hapticKind);
      const currentNow = env.clock.nowMs();
      setNowMs(currentNow);
      const current = persistedStateRef.current;
      const withPrePrompt = markPrePromptShown
        ? { ...current, notificationPrePromptShown: true }
        : current;
      const next = startOrResumeSitting(withPrePrompt, currentNow);
      commitState(next);

      const endMs = computeEndTimestampMs(next);
      if (endMs !== null) {
        env.nativeTimer.startTimer(endMs);
      }
    },
    [commitState, env.clock, env.nativeTimer],
  );

  const pause = useCallback(() => {
    const currentNow = env.clock.nowMs();
    if (reconcileAt(currentNow).justCompletedDayKey !== null) {
      return;
    }
    env.nativeTimer.triggerSubtleHaptic('pause');
    commitState(pauseSitting(persistedStateRef.current, currentNow));
    env.nativeTimer.stopTimer();
  }, [commitState, env.clock, env.nativeTimer, reconcileAt]);

  const adjustSitting = useCallback(
    (deltaSeconds: SittingAdjustment) => {
      const now = env.clock.nowMs();
      const { state } = reconcileAt(now);
      const next = adjustSittingRemaining(state, deltaSeconds, now);
      if (next === state) {
        return;
      }

      commitState(next);
      env.nativeTimer.triggerSubtleHaptic('adjust');
      const endMs = computeEndTimestampMs(next);
      if (endMs !== null) {
        env.nativeTimer.startTimer(endMs);
      } else if (!next.activeDay) {
        env.nativeTimer.stopTimer();
      }
    },
    [commitState, env.clock, env.nativeTimer, reconcileAt],
  );

  const reset = useCallback(() => {
    commitState(resetActiveDay(persistedStateRef.current));
    env.nativeTimer.setKeepScreenAwake(false);
    env.nativeTimer.stopTimer();
  }, [commitState, env.nativeTimer]);

  const undoToday = useCallback(() => {
    const currentNow = env.clock.nowMs();
    setNowMs(currentNow);
    const next = undoCompletedToday(persistedStateRef.current, currentNow);
    if (next !== persistedStateRef.current) {
      commitState(next);
      env.nativeTimer.setKeepScreenAwake(false);
      env.nativeTimer.stopTimer();
    }
  }, [commitState, env.clock, env.nativeTimer]);

  const restoreCompletedDays = useCallback(
    (importedDays: readonly LogicalDayKey[]) => {
      const current = persistedStateRef.current;
      const { completedDays, addedCount } = mergeCompletedDays(
        current.completedDays,
        importedDays,
      );
      if (addedCount === 0) {
        return;
      }

      const activeDayCompleted =
        current.activeDay !== null &&
        completedDays.includes(current.activeDay.logicalDayKey);
      commitState({
        ...current,
        completedDays,
        activeDay: activeDayCompleted ? null : current.activeDay,
      });
      setNowMs(env.clock.nowMs());
      if (activeDayCompleted) {
        env.nativeTimer.stopTimer();
      }
    },
    [commitState, env.clock, env.nativeTimer],
  );

  const timerView = useMemo(
    () => deriveTimerView(persistedState, nowMs),
    [persistedState, nowMs],
  );

  const todayKey = getLogicalDayKey(nowMs);
  const { phase } = timerView;
  useEffect(() => {
    // Wait for a pending notification pause before publishing a restored Sitting.
    if (nativeSyncCount === 0) return;
    const { completedDays } = persistedState;
    env.widget.syncSnapshot({
      completedDays,
      anchoredLogicalDayKey: persistedState.activeDay?.logicalDayKey ?? null,
      phase,
      endTimestampMs: computeEndTimestampMs(persistedState),
    });
  }, [env.widget, nativeSyncCount, persistedState, todayKey, phase]);

  const shouldKeepScreenAwake =
    nativeSyncCount > 0 &&
    persistedState.keepScreenAwake &&
    timerView.phase === 'running';

  useEffect(() => {
    env.nativeTimer.setKeepScreenAwake(shouldKeepScreenAwake);
  }, [env.nativeTimer, shouldKeepScreenAwake]);

  useEffect(() => {
    return () => env.nativeTimer.setKeepScreenAwake(false);
  }, [env.nativeTimer]);

  return {
    env,
    persistedState,
    timerView,
    completionSeq,
    markNotificationPrePromptShown,
    completeWelcome,
    setKeepScreenAwake,
    startOrResume,
    pause,
    adjustSitting,
    reset,
    undoToday,
    restoreCompletedDays,
  };
}

const RowzaneStateContext = createContext<ReturnType<
  typeof useRowzaneStateValue
> | null>(null);

export function RowzaneStateProvider({
  env,
  children,
}: React.PropsWithChildren<{ env: PlatformEnv }>) {
  const value = useRowzaneStateValue(env);
  return (
    <RowzaneStateContext.Provider value={value}>
      {children}
    </RowzaneStateContext.Provider>
  );
}

export function useRowzaneState() {
  const state = useContext(RowzaneStateContext);
  if (state === null) {
    throw new Error('useRowzaneState requires RowzaneStateProvider');
  }
  return state;
}
