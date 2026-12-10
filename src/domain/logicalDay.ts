export const DAILY_HOUR_SECONDS = 3600;
export const LOGICAL_DAY_OFFSET_MS = 4 * 60 * 60 * 1000;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type LogicalDayKey = string; // Local ISO Gregorian YYYY-MM-DD

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Computes the Logical Day key (`YYYY-MM-DD`) by shifting local wall-clock time
 * backward by 4 hours so 00:00..03:59 belongs to the previous evening's Logical Day.
 */
export function getLogicalDayKey(nowMs: number): LogicalDayKey {
  const shifted = new Date(nowMs - LOGICAL_DAY_OFFSET_MS);
  const year = shifted.getFullYear();
  const month = pad2(shifted.getMonth() + 1);
  const day = pad2(shifted.getDate());
  return `${year}-${month}-${day}`;
}

export function parseLogicalDayKey(key: LogicalDayKey): {
  year: number;
  month: number;
  day: number;
} {
  const [y, m, d] = key.split('-').map(Number);
  return { year: y, month: m, day: d };
}

function toUtcEpochDays(key: LogicalDayKey): number {
  const { year, month, day } = parseLogicalDayKey(key);
  return Math.floor(Date.UTC(year, month - 1, day) / MS_PER_DAY);
}

/**
 * Adds `deltaDays` to a `YYYY-MM-DD` Logical Day key using UTC calendar arithmetic
 * so DST transitions never cause off-by-one errors.
 */
export function addDaysToLogicalDayKey(
  key: LogicalDayKey,
  deltaDays: number,
): LogicalDayKey {
  const { year, month, day } = parseLogicalDayKey(key);
  const utc = new Date(Date.UTC(year, month - 1, day + deltaDays));
  const y = utc.getUTCFullYear();
  const m = pad2(utc.getUTCMonth() + 1);
  const d = pad2(utc.getUTCDate());
  return `${y}-${m}-${d}`;
}

/**
 * Returns `toKey - fromKey` in whole days.
 */
export function diffLogicalDays(
  fromKey: LogicalDayKey,
  toKey: LogicalDayKey,
): number {
  return toUtcEpochDays(toKey) - toUtcEpochDays(fromKey);
}

export function sortAndDedupeDays(keys: readonly LogicalDayKey[]): LogicalDayKey[] {
  return Array.from(new Set(keys)).sort();
}
