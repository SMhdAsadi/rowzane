import {
  LogicalDayKey,
  addDaysToLogicalDayKey,
  diffLogicalDays,
  sortAndDedupeDays,
} from './logicalDay';
import {
  getSaturdayFirstWeekday,
  getShamsiDate,
  PERSIAN_MONTHS,
} from './shamsi';

type VisibleTileState = 'completed' | 'today-incomplete' | 'missed';

export type HeatmapTileState = VisibleTileState | 'future';

export interface HeatmapCell<State = HeatmapTileState> {
  logicalDayKey: LogicalDayKey;
  weekday: number; // 0 = Saturday .. 6 = Friday
  state: State;
}

export interface HeatmapWeekColumn<State = HeatmapTileState> {
  weekStartKey: LogicalDayKey; // Saturday's LogicalDayKey
  cells: HeatmapCell<State>[];
}

export type SplitHeatmapTileState = VisibleTileState | 'empty';

export interface ShamsiHeatmapMonth {
  year: number;
  month: number;
  label: string;
  weeks: HeatmapWeekColumn<SplitHeatmapTileState>[];
}

export interface ShamsiHeatmapMonthRange {
  firstDayKey: LogicalDayKey;
  lastDayKey: LogicalDayKey;
  weekCount: number;
}

export const DEFAULT_HEATMAP_WEEKS = 16;
const DEFAULT_HEATMAP_MONTHS = 4;

function getWeekStartKey(key: LogicalDayKey): LogicalDayKey {
  return addDaysToLogicalDayKey(key, -getSaturdayFirstWeekday(key));
}

function getVisibleTileState(
  key: LogicalDayKey,
  todayKey: LogicalDayKey,
  completedDays: ReadonlySet<LogicalDayKey>,
): VisibleTileState {
  if (completedDays.has(key)) {
    return 'completed';
  }
  return key === todayKey ? 'today-incomplete' : 'missed';
}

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

  const currentWeekStart = getWeekStartKey(todayKey);

  let totalWeeks = minWeeks;
  if (sorted.length > 0) {
    const earliestDay = sorted[0];
    if (earliestDay < currentWeekStart) {
      const earliestWeekStart = getWeekStartKey(earliestDay);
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
    weeks.push(buildContinuousWeek(weekStartKey, todayKey, completedSet));
  }

  return weeks;
}

export function buildCurrentShamsiWeek(
  completedDays: readonly LogicalDayKey[],
  todayKey: LogicalDayKey,
): HeatmapCell[] {
  const completedSet = new Set(completedDays);
  return buildContinuousWeek(getWeekStartKey(todayKey), todayKey, completedSet)
    .cells;
}

function buildContinuousWeek(
  weekStartKey: LogicalDayKey,
  todayKey: LogicalDayKey,
  completedSet: ReadonlySet<LogicalDayKey>,
): HeatmapWeekColumn {
  return buildWeek(weekStartKey, key =>
    key > todayKey
      ? 'future'
      : getVisibleTileState(key, todayKey, completedSet),
  );
}

function buildWeek<State extends HeatmapTileState | SplitHeatmapTileState>(
  weekStartKey: LogicalDayKey,
  getState: (key: LogicalDayKey) => State,
): HeatmapWeekColumn<State> {
  const cells = Array.from({ length: 7 }, (_, weekday) => {
    const key = addDaysToLogicalDayKey(weekStartKey, weekday);
    return { logicalDayKey: key, weekday, state: getState(key) };
  });
  return { weekStartKey, cells };
}

function getMonthStartKey(key: LogicalDayKey): LogicalDayKey {
  return addDaysToLogicalDayKey(key, 1 - getShamsiDate(key).jd);
}

/**
 * Includes the current Shamsi month and at least three previous months,
 * extending through the full month of the oldest Completed Day.
 */
export function buildShamsiHeatmapMonths(
  completedDays: readonly LogicalDayKey[],
  todayKey: LogicalDayKey,
): ShamsiHeatmapMonth[] {
  const completedSet = new Set(completedDays);
  return getShamsiHeatmapMonthRanges(completedDays, todayKey).map(range =>
    buildShamsiHeatmapMonth(range, todayKey, completedSet),
  );
}

export function getShamsiHeatmapMonthRanges(
  completedDays: readonly LogicalDayKey[],
  todayKey: LogicalDayKey,
): ShamsiHeatmapMonthRange[] {
  let startKey = getMonthStartKey(todayKey);
  for (let month = 1; month < DEFAULT_HEATMAP_MONTHS; month += 1) {
    startKey = getMonthStartKey(addDaysToLogicalDayKey(startKey, -1));
  }

  const [firstCompletedDayKey] = sortAndDedupeDays(completedDays);
  if (firstCompletedDayKey !== undefined && firstCompletedDayKey < startKey) {
    startKey = getMonthStartKey(firstCompletedDayKey);
  }

  return getHeatmapMonthRanges(startKey, todayKey);
}

/** Shows the last 30 Logical Days, including today while it is still open. */
export function buildTrailing30DayHeatmapMonths(
  completedDays: readonly LogicalDayKey[],
  todayKey: LogicalDayKey,
): ShamsiHeatmapMonth[] {
  const startKey = addDaysToLogicalDayKey(todayKey, -29);
  const completedSet = new Set(completedDays);
  return getHeatmapMonthRanges(startKey, todayKey).map(range =>
    buildShamsiHeatmapMonth(range, todayKey, completedSet),
  );
}

function getHeatmapMonthRanges(
  startKey: LogicalDayKey,
  todayKey: LogicalDayKey,
): ShamsiHeatmapMonthRange[] {
  const ranges: ShamsiHeatmapMonthRange[] = [];
  let lastDayKey = todayKey;
  while (lastDayKey >= startKey) {
    const monthStartKey = getMonthStartKey(lastDayKey);
    const firstDayKey = startKey > monthStartKey ? startKey : monthStartKey;
    const weekCount =
      1 +
      diffLogicalDays(
        getWeekStartKey(firstDayKey),
        getWeekStartKey(lastDayKey),
      ) /
        7;
    ranges.push({ firstDayKey, lastDayKey, weekCount });
    lastDayKey = addDaysToLogicalDayKey(monthStartKey, -1);
  }

  return ranges;
}

export function buildShamsiHeatmapMonth(
  { firstDayKey, lastDayKey, weekCount }: ShamsiHeatmapMonthRange,
  todayKey: LogicalDayKey,
  completedSet: ReadonlySet<LogicalDayKey>,
): ShamsiHeatmapMonth {
  const { jy, jm } = getShamsiDate(lastDayKey);
  const lastWeekStartKey = getWeekStartKey(lastDayKey);
  const weeks = Array.from({ length: weekCount }, (_, index) =>
    buildWeek<SplitHeatmapTileState>(
      addDaysToLogicalDayKey(lastWeekStartKey, -7 * index),
      key =>
        key < firstDayKey || key > lastDayKey
          ? 'empty'
          : getVisibleTileState(key, todayKey, completedSet),
    ),
  );
  return { year: jy, month: jm, label: PERSIAN_MONTHS[jm - 1], weeks };
}
