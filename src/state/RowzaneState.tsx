import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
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
  const [persistedState, setPersistedState] = useState(
    () => reconcileState(initialState, nowMs).state,
  );
  const persistedStateRef = useRef(initialState);

  const commitState = useCallback(
    (next: PersistedState) => {
      savePersistedState(env.storage, next);
      persistedStateRef.current = next;
      setPersistedState(next);
    },
    [env.storage],
  );

  const reconcileAt = useCallback(
    (currentNow: number) => {
      setNowMs(currentNow);
      const reconciled = reconcileState(persistedStateRef.current, currentNow);
      if (reconciled.changed) {
        commitState(reconciled.state);
        if (reconciled.justCompletedDayKey !== null) {
          env.nativeTimer.completeTimer();
        }
      }
      return reconciled;
    },
    [commitState, env.nativeTimer],
  );

  const applyNativePause = useCallback(
    (pausedAtMs: number) => {
      const current = persistedStateRef.current;
      const beforeCompleted = current.completedDays.length;
      const next = pauseSitting(current, pausedAtMs);
      if (next !== current) {
        commitState(next);
        if (next.completedDays.length > beforeCompleted) {
          env.nativeTimer.completeTimer();
        }
      }
    },
    [commitState, env.nativeTimer],
  );

  useEffect(() => {
    let cancelled = false;
    let initialSyncDone = false;
    const syncWithClock = () => reconcileAt(env.clock.nowMs());

    const syncWithNativePause = async (isInitialMount: boolean) => {
      const pendingPauseMs = await env.nativeTimer.consumePendingNativePause();
      if (cancelled) {
        return;
      }
      if (pendingPauseMs !== null) {
        applyNativePause(pendingPauseMs);
      }
      initialSyncDone = true;
      syncWithClock();
      if (isInitialMount) {
        const endMs = computeEndTimestampMs(persistedStateRef.current);
        if (endMs !== null) {
          env.nativeTimer.startTimer(endMs);
        }
      }
    };

    syncWithNativePause(true).catch(() => {});

    const unsubNativePause = env.nativeTimer.subscribeNativePause(pausedAtMs => {
      applyNativePause(pausedAtMs);
      setNowMs(env.clock.nowMs());
      env.nativeTimer.consumePendingNativePause().catch(() => {});
    });
    const unsubTick = env.clock.subscribeTick(() => {
      if (initialSyncDone) {
        syncWithClock();
      }
    }, 500);
    const unsubFg = env.clock.subscribeForeground(() => {
      syncWithNativePause(false).catch(() => {});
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

  const reset = useCallback(() => {
    commitState(resetActiveDay(persistedStateRef.current));
    env.nativeTimer.stopTimer();
  }, [commitState, env.nativeTimer]);

  const undoToday = useCallback(() => {
    const currentNow = env.clock.nowMs();
    setNowMs(currentNow);
    const next = undoCompletedToday(persistedStateRef.current, currentNow);
    if (next !== persistedStateRef.current) {
      commitState(next);
      env.nativeTimer.stopTimer();
    }
  }, [commitState, env.clock, env.nativeTimer]);

  const timerView = useMemo(
    () => deriveTimerView(persistedState, nowMs),
    [persistedState, nowMs],
  );

  return {
    env,
    persistedState,
    timerView,
    markNotificationPrePromptShown,
    completeWelcome,
    startOrResume,
    pause,
    reset,
    undoToday,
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
