import { PersistedState } from '../storage/schema';
import {
  DAILY_HOUR_SECONDS,
  LogicalDayKey,
  getLogicalDayKey,
  sortAndDedupeDays,
} from './logicalDay';

export type TimerPhase = 'idle' | 'running' | 'paused' | 'completed';

export interface TimerView {
  displayLogicalDayKey: LogicalDayKey;
  phase: TimerPhase;
  elapsedSeconds: number;
  remainingSeconds: number;
  progress: number;
}

export interface ReconcileResult {
  state: PersistedState;
  changed: boolean;
  justCompletedDayKey: LogicalDayKey | null;
}

export function computeElapsedSeconds(
  accumulatedSeconds: number,
  activeSittingStartMs: number | null,
  nowMs: number,
): number {
  const runningSeconds =
    activeSittingStartMs !== null
      ? Math.max(0, Math.floor((nowMs - activeSittingStartMs) / 1000))
      : 0;
  return Math.min(DAILY_HOUR_SECONDS, accumulatedSeconds + runningSeconds);
}

export function reconcileState(
  state: PersistedState,
  nowMs: number,
): ReconcileResult {
  const currentLogicalDayKey = getLogicalDayKey(nowMs);
  const { activeDay } = state;

  if (!activeDay) {
    return { state, changed: false, justCompletedDayKey: null };
  }

  if (activeDay.activeSittingStartMs !== null) {
    const elapsed = computeElapsedSeconds(
      activeDay.accumulatedSeconds,
      activeDay.activeSittingStartMs,
      nowMs,
    );
    if (elapsed >= DAILY_HOUR_SECONDS) {
      const completedDays = sortAndDedupeDays([
        ...state.completedDays,
        activeDay.logicalDayKey,
      ]);
      return {
        state: {
          ...state,
          completedDays,
          activeDay: null,
        },
        changed: true,
        justCompletedDayKey: activeDay.logicalDayKey,
      };
    }
    return { state, changed: false, justCompletedDayKey: null };
  }

  // Paused activeDay from a prior Logical Day expires cleanly at 04:00.
  if (activeDay.logicalDayKey !== currentLogicalDayKey) {
    return {
      state: {
        ...state,
        activeDay: null,
      },
      changed: true,
      justCompletedDayKey: null,
    };
  }

  return { state, changed: false, justCompletedDayKey: null };
}

export function deriveTimerView(
  state: PersistedState,
  nowMs: number,
): TimerView {
  const currentLogicalDayKey = getLogicalDayKey(nowMs);
  const { activeDay, completedDays } = state;

  if (activeDay && activeDay.activeSittingStartMs !== null) {
    const elapsedSeconds = computeElapsedSeconds(
      activeDay.accumulatedSeconds,
      activeDay.activeSittingStartMs,
      nowMs,
    );
    const remainingSeconds = Math.max(0, DAILY_HOUR_SECONDS - elapsedSeconds);
    return {
      displayLogicalDayKey: activeDay.logicalDayKey,
      phase: 'running',
      elapsedSeconds,
      remainingSeconds,
      progress: elapsedSeconds / DAILY_HOUR_SECONDS,
    };
  }

  if (completedDays.includes(currentLogicalDayKey)) {
    return {
      displayLogicalDayKey: currentLogicalDayKey,
      phase: 'completed',
      elapsedSeconds: DAILY_HOUR_SECONDS,
      remainingSeconds: 0,
      progress: 1,
    };
  }

  if (activeDay && activeDay.logicalDayKey === currentLogicalDayKey) {
    const elapsedSeconds = Math.min(
      DAILY_HOUR_SECONDS,
      activeDay.accumulatedSeconds,
    );
    const remainingSeconds = Math.max(0, DAILY_HOUR_SECONDS - elapsedSeconds);
    return {
      displayLogicalDayKey: currentLogicalDayKey,
      phase: elapsedSeconds > 0 ? 'paused' : 'idle',
      elapsedSeconds,
      remainingSeconds,
      progress: elapsedSeconds / DAILY_HOUR_SECONDS,
    };
  }

  return {
    displayLogicalDayKey: currentLogicalDayKey,
    phase: 'idle',
    elapsedSeconds: 0,
    remainingSeconds: DAILY_HOUR_SECONDS,
    progress: 0,
  };
}

export function startOrResumeSitting(
  state: PersistedState,
  nowMs: number,
): PersistedState {
  const reconciled = reconcileState(state, nowMs).state;
  const currentLogicalDayKey = getLogicalDayKey(nowMs);

  if (reconciled.completedDays.includes(currentLogicalDayKey)) {
    return reconciled;
  }

  if (reconciled.activeDay) {
    if (reconciled.activeDay.activeSittingStartMs !== null) {
      return reconciled;
    }
    return {
      ...reconciled,
      activeDay: {
        ...reconciled.activeDay,
        activeSittingStartMs: nowMs,
      },
    };
  }

  return {
    ...reconciled,
    activeDay: {
      logicalDayKey: currentLogicalDayKey,
      accumulatedSeconds: 0,
      activeSittingStartMs: nowMs,
    },
  };
}

export function pauseSitting(
  state: PersistedState,
  nowMs: number,
): PersistedState {
  const reconciled = reconcileState(state, nowMs).state;
  const { activeDay } = reconciled;
  if (!activeDay || activeDay.activeSittingStartMs === null) {
    return reconciled;
  }

  const elapsed = computeElapsedSeconds(
    activeDay.accumulatedSeconds,
    activeDay.activeSittingStartMs,
    nowMs,
  );

  if (elapsed >= DAILY_HOUR_SECONDS) {
    return {
      ...reconciled,
      completedDays: sortAndDedupeDays([
        ...reconciled.completedDays,
        activeDay.logicalDayKey,
      ]),
      activeDay: null,
    };
  }

  const currentLogicalDayKey = getLogicalDayKey(nowMs);
  // If an anchored Sitting crossed 04:00 and is paused before completion,
  // discard yesterday's unfinished progress and open today's fresh Logical Day.
  if (activeDay.logicalDayKey !== currentLogicalDayKey) {
    return {
      ...reconciled,
      activeDay: null,
    };
  }

  return {
    ...reconciled,
    activeDay: {
      logicalDayKey: activeDay.logicalDayKey,
      accumulatedSeconds: elapsed,
      activeSittingStartMs: null,
    },
  };
}

export type SittingAdjustment = -300 | 300;

const MIN_ADJUSTED_SECONDS = 60;

export function isAdjustablePhase(phase: TimerPhase): boolean {
  return phase === 'running' || phase === 'paused';
}

export function canAdjustRemaining(
  remainingSeconds: number,
  deltaSeconds: SittingAdjustment,
): boolean {
  return deltaSeconds > 0
    ? remainingSeconds < DAILY_HOUR_SECONDS
    : remainingSeconds > MIN_ADJUSTED_SECONDS;
}

export function adjustSittingRemaining(
  state: PersistedState,
  deltaSeconds: SittingAdjustment,
  nowMs: number,
): PersistedState {
  const reconciled = reconcileState(state, nowMs).state;
  const { activeDay } = reconciled;
  if (!activeDay) {
    return reconciled;
  }

  const { phase, remainingSeconds } = deriveTimerView(reconciled, nowMs);
  if (
    !isAdjustablePhase(phase) ||
    !canAdjustRemaining(remainingSeconds, deltaSeconds)
  ) {
    return reconciled;
  }

  const remaining = Math.max(
    MIN_ADJUSTED_SECONDS,
    Math.min(DAILY_HOUR_SECONDS, remainingSeconds + deltaSeconds),
  );
  const accumulatedSeconds = DAILY_HOUR_SECONDS - remaining;
  if (phase === 'paused' && accumulatedSeconds === 0) {
    return resetActiveDay(reconciled);
  }

  return {
    ...reconciled,
    activeDay: {
      ...activeDay,
      accumulatedSeconds,
      activeSittingStartMs: phase === 'running' ? nowMs : null,
    },
  };
}

export function resetActiveDay(state: PersistedState): PersistedState {
  if (!state.activeDay) {
    return state;
  }
  return {
    ...state,
    activeDay: null,
  };
}

/**
 * Removes only the current Logical Day from `completedDays` when today is
 * completed and no Sitting is actively running, leaving all prior Completed
 * Days untouched.
 */
export function undoCompletedToday(
  state: PersistedState,
  nowMs: number,
): PersistedState {
  if (state.activeDay && state.activeDay.activeSittingStartMs !== null) {
    return state;
  }

  const currentLogicalDayKey = getLogicalDayKey(nowMs);
  if (!state.completedDays.includes(currentLogicalDayKey)) {
    return state;
  }

  return {
    ...state,
    completedDays: state.completedDays.filter(
      (day) => day !== currentLogicalDayKey,
    ),
    activeDay: null,
  };
}

export function computeEndTimestampMs(state: PersistedState): number | null {
  const { activeDay } = state;
  if (!activeDay || activeDay.activeSittingStartMs === null) {
    return null;
  }
  const remainingFromStart = Math.max(
    0,
    DAILY_HOUR_SECONDS - activeDay.accumulatedSeconds,
  );
  return activeDay.activeSittingStartMs + remainingFromStart * 1000;
}
