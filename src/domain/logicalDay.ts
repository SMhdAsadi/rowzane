export const DAILY_HOUR_SECONDS = 3600;
const LOGICAL_DAY_START_HOUR = 4;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type LogicalDayKey = string; // Local ISO Gregorian YYYY-MM-DD

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Assigns local wall-clock times before 04:00 to the previous calendar day,
 * including when the device's UTC offset changes overnight.
 */
export function getLogicalDayKey(nowMs: number): LogicalDayKey {
  const local = new Date(nowMs);
  const dayKey = formatLogicalDayKey(
    local.getFullYear(),
    local.getMonth() + 1,
    local.getDate(),
  );
  return local.getHours() < LOGICAL_DAY_START_HOUR
    ? addDaysToLogicalDayKey(dayKey, -1)
    : dayKey;
}

function formatLogicalDayKey(year: number, month: number, day: number) {
  const paddedYear = String(Math.abs(year)).padStart(4, '0');
  return `${year < 0 ? '-' : ''}${paddedYear}-${pad2(month)}-${pad2(day)}`;
}

export function parseLogicalDayKey(key: LogicalDayKey): {
  year: number;
  month: number;
  day: number;
} {
  return {
    year: Number(key.slice(0, -6)),
    month: Number(key.slice(-5, -3)),
    day: Number(key.slice(-2)),
  };
}

function toUtcDate(key: LogicalDayKey, deltaDays = 0): Date {
  const { year, month, day } = parseLogicalDayKey(key);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day + deltaDays);
  return date;
}

export function getUtcWeekday(key: LogicalDayKey): number {
  return toUtcDate(key).getUTCDay();
}

/**
 * Adds `deltaDays` to a `YYYY-MM-DD` Logical Day key using UTC calendar arithmetic
 * so DST transitions never cause off-by-one errors.
 */
export function addDaysToLogicalDayKey(
  key: LogicalDayKey,
  deltaDays: number,
): LogicalDayKey {
  const utc = toUtcDate(key, deltaDays);
  return formatLogicalDayKey(
    utc.getUTCFullYear(),
    utc.getUTCMonth() + 1,
    utc.getUTCDate(),
  );
}

/**
 * Returns `toKey - fromKey` in whole days.
 */
export function diffLogicalDays(
  fromKey: LogicalDayKey,
  toKey: LogicalDayKey,
): number {
  return (
    (toUtcDate(toKey).getTime() - toUtcDate(fromKey).getTime()) / MS_PER_DAY
  );
}

export function sortAndDedupeDays(
  keys: readonly LogicalDayKey[],
): LogicalDayKey[] {
  return Array.from(new Set(keys)).sort();
}
