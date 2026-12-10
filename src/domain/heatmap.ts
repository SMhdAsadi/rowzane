import {
  LogicalDayKey,
  addDaysToLogicalDayKey,
  diffLogicalDays,
  sortAndDedupeDays,
} from './logicalDay';
import { getSaturdayFirstWeekday } from './shamsi';

export type HeatmapTileState =
  | 'completed'
  | 'today-incomplete'
  | 'missed'
  | 'future';

export interface HeatmapCell {
  logicalDayKey: LogicalDayKey;
  weekday: number; // 0 = Saturday .. 6 = Friday
  state: HeatmapTileState;
}

export interface HeatmapWeekColumn {
  weekStartKey: LogicalDayKey; // Saturday's LogicalDayKey
  cells: HeatmapCell[];
}

export const DEFAULT_HEATMAP_WEEKS = 15;

/**
 * Builds Saturday-first weekly columns ordered newest-first (index 0 = current week)
 * so an RTL horizontal FlatList anchors the newest week on the right edge.
 */
export function buildHeatmapWeeks(
  completedDays: readonly LogicalDayKey[],
  todayKey: LogicalDayKey,
  minWeeks: number = DEFAULT_HEATMAP_WEEKS,
): HeatmapWeekColumn[] {
  const sorted = sortAndDedupeDays(completedDays);
  const completedSet = new Set(sorted);

  const todayWeekday = getSaturdayFirstWeekday(todayKey);
  const currentWeekStart = addDaysToLogicalDayKey(todayKey, -todayWeekday);

  let totalWeeks = minWeeks;
  if (sorted.length > 0) {
    const earliestDay = sorted[0];
    if (earliestDay < currentWeekStart) {
      const earliestWeekday = getSaturdayFirstWeekday(earliestDay);
      const earliestWeekStart = addDaysToLogicalDayKey(
        earliestDay,
        -earliestWeekday,
      );
      const weeksNeeded =
        Math.floor(diffLogicalDays(earliestWeekStart, currentWeekStart) / 7) +
        1;
      if (weeksNeeded > totalWeeks) {
        totalWeeks = weeksNeeded;
      }
    }
  }

  const weeks: HeatmapWeekColumn[] = [];
  for (let w = 0; w < totalWeeks; w += 1) {
    const weekStartKey = addDaysToLogicalDayKey(currentWeekStart, -w * 7);
    const cells: HeatmapCell[] = [];
    for (let weekday = 0; weekday < 7; weekday += 1) {
      const key = addDaysToLogicalDayKey(weekStartKey, weekday);
      let state: HeatmapTileState;
      if (key > todayKey) {
        state = 'future';
      } else if (completedSet.has(key)) {
        state = 'completed';
      } else if (key === todayKey) {
        state = 'today-incomplete';
      } else {
        state = 'missed';
      }
      cells.push({
        logicalDayKey: key,
        weekday,
        state,
      });
    }
    weeks.push({ weekStartKey, cells });
  }

  return weeks;
}
