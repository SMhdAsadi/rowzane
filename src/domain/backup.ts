import {
  LogicalDayKey,
  addDaysToLogicalDayKey,
  getLogicalDayKey,
  sortAndDedupeDays,
} from './logicalDay';

const BACKUP_APP = 'rowzane';
const BACKUP_VERSION = 1;

export function serializeBackup(
  completedDays: readonly LogicalDayKey[],
  nowMs: number,
) {
  return {
    suggestedFilename: `rowzane-backup-${getLogicalDayKey(nowMs)}.json`,
    content: JSON.stringify(
      {
        app: BACKUP_APP,
        backupVersion: BACKUP_VERSION,
        exportedAt: new Date(nowMs).toISOString(),
        completedDays: sortAndDedupeDays(completedDays),
      },
      null,
      2,
    ),
  };
}

function isGregorianDate(value: unknown): value is LogicalDayKey {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function isExportTimestamp(value: unknown): boolean {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(
      value,
    ) &&
    isGregorianDate(value.slice(0, 10)) &&
    Number.isFinite(Date.parse(value))
  );
}

export function parseBackup(
  content: string,
  nowMs: number,
): LogicalDayKey[] | null {
  let raw: unknown;
  try {
    raw = JSON.parse(content);
  } catch {
    return null;
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }

  const { app, backupVersion, exportedAt, completedDays } = raw as Record<
    string,
    unknown
  >;
  if (
    app !== BACKUP_APP ||
    backupVersion !== BACKUP_VERSION ||
    !isExportTimestamp(exportedAt) ||
    !Array.isArray(completedDays)
  ) {
    return null;
  }

  const tomorrow = addDaysToLogicalDayKey(getLogicalDayKey(nowMs), 1);
  if (!completedDays.every(day => isGregorianDate(day) && day <= tomorrow)) {
    return null;
  }
  return sortAndDedupeDays(completedDays);
}

export function mergeCompletedDays(
  localDays: readonly LogicalDayKey[],
  importedDays: readonly LogicalDayKey[],
) {
  const completedDays = sortAndDedupeDays([...localDays, ...importedDays]);
  return {
    completedDays,
    addedCount: completedDays.length - new Set(localDays).size,
  };
}
