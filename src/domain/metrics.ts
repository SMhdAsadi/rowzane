import {
  LogicalDayKey,
  addDaysToLogicalDayKey,
  diffLogicalDays,
  sortAndDedupeDays,
} from './logicalDay';
import { formatShamsiDateWithYear } from './shamsi';

const GLOW_HALF_LIFE_DAYS = 8;
const RETENTION = 0.5 ** (1 / GLOW_HALF_LIFE_DAYS);
const ALPHA = 1 - RETENTION;

export type GlowTier = 'unlit' | 'spark' | 'warm' | 'glowing' | 'radiant';

export interface Glow {
  percentage: number;
  tier: GlowTier;
}

function glowTier(percentage: number): GlowTier {
  if (percentage >= 90) return 'radiant';
  if (percentage >= 65) return 'glowing';
  if (percentage >= 30) return 'warm';
  if (percentage > 0) return 'spark';
  return 'unlit';
}

export function computeGlow(
  completedDays: readonly LogicalDayKey[],
  todayKey: LogicalDayKey,
): Glow {
  const days = sortAndDedupeDays(completedDays);
  const windowEnd = days.includes(todayKey)
    ? todayKey
    : addDaysToLogicalDayKey(todayKey, -1);

  // Sum each completion's remaining EMA contribution, skipping empty spans.
  let score = 0;
  for (const key of days) {
    const age = diffLogicalDays(key, windowEnd);
    if (age >= 0) {
      score += ALPHA * RETENTION ** age;
    }
  }
  const percentage = Math.round(score * 100);
  return { percentage, tier: glowTier(percentage) };
}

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

export type PaceMetrics =
  | {
      mode: 'calibration';
      elapsedDays: number;
    }
  | {
      mode: 'annualized';
      hoursPerYear: number;
      windowDays: number;
      completedInWindow: number;
    };

export function computePaceMetrics(
  completedDays: readonly LogicalDayKey[],
  todayKey: LogicalDayKey,
): PaceMetrics {
  const sorted = sortAndDedupeDays(completedDays);
  if (sorted.length === 0) {
    return { mode: 'calibration', elapsedDays: 0 };
  }

  const firstDay = sorted[0];
  const elapsedSinceFirst = Math.max(1, diffLogicalDays(firstDay, todayKey) + 1);

  if (elapsedSinceFirst <= 7) {
    return { mode: 'calibration', elapsedDays: elapsedSinceFirst };
  }

  const completedSet = new Set(sorted);
  const windowEnd = completedSet.has(todayKey)
    ? todayKey
    : addDaysToLogicalDayKey(todayKey, -1);

  const daysFromFirstToWindowEnd = Math.max(
    1,
    diffLogicalDays(firstDay, windowEnd) + 1,
  );
  const windowDays = Math.min(daysFromFirstToWindowEnd, 30);
  const windowStart = addDaysToLogicalDayKey(windowEnd, -(windowDays - 1));

  let completedInWindow = 0;
  for (const key of sorted) {
    if (key >= windowStart && key <= windowEnd) {
      completedInWindow += 1;
    }
  }

  const hoursPerYear = Math.round((completedInWindow / windowDays) * 365);

  return {
    mode: 'annualized',
    hoursPerYear,
    windowDays,
    completedInWindow,
  };
}

export interface LifetimeTotal {
  totalHours: number;
  firstCompletedDayKey: LogicalDayKey | null;
  firstCompletedShamsiDate: string | null;
}

export function computeLifetimeTotal(
  completedDays: readonly LogicalDayKey[],
): LifetimeTotal {
  const sorted = sortAndDedupeDays(completedDays);
  const firstCompletedDayKey = sorted[0] ?? null;

  return {
    totalHours: sorted.length,
    firstCompletedDayKey,
    firstCompletedShamsiDate:
      firstCompletedDayKey === null
        ? null
        : formatShamsiDateWithYear(firstCompletedDayKey),
  };
}
