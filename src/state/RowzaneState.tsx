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
} from '../domain/timer';
import { PlatformEnv } from '../native/env';
import { loadPersistedState, savePersistedState } from '../storage/mmkv';
import { PersistedState } from '../storage/schema';

function useRowzaneStateValue(env: PlatformEnv) {
  const [nowMs, setNowMs] = useState(() => env.clock.nowMs());
  const [persistedState, setPersistedState] = useState(() => {
    const loaded = loadPersistedState(env.storage);
    const reconciled = reconcileState(loaded, nowMs);
    if (reconciled.changed) {
      savePersistedState(env.storage, reconciled.state);
    }
    return reconciled.state;
  });
  const persistedStateRef = useRef(persistedState);

  const commitState = useCallback(
    (next: PersistedState) => {
      savePersistedState(env.storage, next);
      persistedStateRef.current = next;
      setPersistedState(next);
    },
    [env.storage],
  );

  useEffect(() => {
    const endMs = computeEndTimestampMs(persistedStateRef.current);
    if (endMs !== null) {
      env.nativeTimer.startTimer(endMs);
    }
  }, [env.nativeTimer]);

  const syncWithClock = useCallback(() => {
    const currentNow = env.clock.nowMs();
    setNowMs(currentNow);
    const reconciled = reconcileState(persistedStateRef.current, currentNow);
    if (reconciled.changed) {
      commitState(reconciled.state);
      if (
        reconciled.justCompletedDayKey !== null ||
        reconciled.state.activeDay === null
      ) {
        env.nativeTimer.stopTimer();
      }
    }
  }, [commitState, env.clock, env.nativeTimer]);

  useEffect(() => {
    const unsubTick = env.clock.subscribeTick(syncWithClock, 500);
    const unsubFg = env.clock.subscribeForeground(syncWithClock);
    return () => {
      unsubTick();
      unsubFg();
    };
  }, [env.clock, syncWithClock]);

  const markNotificationPrePromptShown = useCallback(() => {
    const current = persistedStateRef.current;
    if (!current.notificationPrePromptShown) {
      commitState({ ...current, notificationPrePromptShown: true });
    }
  }, [commitState]);

  const startOrResume = useCallback(
    (hapticKind: 'start' | 'resume', markPrePromptShown = false) => {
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
    env.nativeTimer.triggerSubtleHaptic('pause');
    const currentNow = env.clock.nowMs();
    setNowMs(currentNow);
    commitState(pauseSitting(persistedStateRef.current, currentNow));
    env.nativeTimer.stopTimer();
  }, [commitState, env.clock, env.nativeTimer]);

  const reset = useCallback(() => {
    commitState(resetActiveDay(persistedStateRef.current));
    env.nativeTimer.stopTimer();
  }, [commitState, env.nativeTimer]);

  const timerView = useMemo(
    () => deriveTimerView(persistedState, nowMs),
    [persistedState, nowMs],
  );

  return {
    env,
    persistedState,
    timerView,
    markNotificationPrePromptShown,
    startOrResume,
    pause,
    reset,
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
