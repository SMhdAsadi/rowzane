import {
  LogicalDayKey,
  addDaysToLogicalDayKey,
  diffLogicalDays,
  sortAndDedupeDays,
} from './logicalDay';

export interface StreakMetrics {
  currentStreak: number;
  bestStreak: number;
  showBestStreak: boolean;
}

export function computeStreakMetrics(
  completedDays: readonly LogicalDayKey[],
  todayKey: LogicalDayKey,
): StreakMetrics {
  const sorted = sortAndDedupeDays(completedDays);
  if (sorted.length === 0) {
    return { currentStreak: 0, bestStreak: 0, showBestStreak: false };
  }

  const completedSet = new Set(sorted);
  const yesterdayKey = addDaysToLogicalDayKey(todayKey, -1);

  let currentStreak = 0;
  let cursor: LogicalDayKey | null = completedSet.has(todayKey)
    ? todayKey
    : completedSet.has(yesterdayKey)
      ? yesterdayKey
      : null;

  while (cursor !== null && completedSet.has(cursor)) {
    currentStreak += 1;
    cursor = addDaysToLogicalDayKey(cursor, -1);
  }

  let bestStreak = 0;
  let run = 0;
  let prevKey: LogicalDayKey | null = null;
  for (const key of sorted) {
    if (prevKey !== null && diffLogicalDays(prevKey, key) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > bestStreak) {
      bestStreak = run;
    }
    prevKey = key;
  }

  return {
    currentStreak,
    bestStreak,
    showBestStreak: bestStreak > currentStreak && bestStreak > 0,
  };
}
