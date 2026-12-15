import {
  mergeCompletedDays,
  parseBackup,
  serializeBackup,
} from '../../src/domain/backup';

test('exports only permanent history in sorted, unique order', () => {
  const now = new Date(2025, 11, 10, 12);
  const backup = serializeBackup(
    ['2025-12-09', '2025-12-03', '2025-12-09'],
    now.getTime(),
  );

  expect(backup.suggestedFilename).toBe('rowzane-backup-2025-12-10.json');
  expect(JSON.parse(backup.content)).toEqual({
    app: 'rowzane',
    backupVersion: 1,
    exportedAt: now.toISOString(),
    completedDays: ['2025-12-03', '2025-12-09'],
  });
});

const beforeRollover = new Date(2025, 11, 10, 3, 59).getTime();

function backupJson(completedDays: unknown, overrides = {}) {
  return JSON.stringify({
    app: 'rowzane',
    backupVersion: 1,
    exportedAt: '2025-12-10T00:00:00.000Z',
    completedDays,
    ...overrides,
  });
}

test('accepts real leap days and tomorrow, returning unique sorted days', () => {
  expect(
    parseBackup(
      backupJson(['2025-12-10', '2000-02-29', '2024-02-29', '2025-12-10']),
      beforeRollover,
    ),
  ).toEqual(['2000-02-29', '2024-02-29', '2025-12-10']);
});

test.each([
  '1900-02-29',
  '2025-02-29',
  '2025-04-31',
  '2025-12-00',
  '2025-00-01',
  '2025-13-01',
  '2025-1-01',
  '2025-12-01\n',
  '2025-12-01T00:00:00Z',
  '2025-12-11',
  null,
  20251201,
])('rejects the entire file for an invalid day (%p)', day => {
  expect(
    parseBackup(backupJson(['2025-12-01', day]), beforeRollover),
  ).toBeNull();
});

test.each([
  '{',
  'null',
  '[]',
  '{}',
  backupJson({}),
  backupJson([], { app: 'other' }),
  backupJson([], { backupVersion: 2 }),
  backupJson([], { backupVersion: '1' }),
  backupJson([], { exportedAt: undefined }),
  backupJson([], { exportedAt: '2025-02-30T12:00:00.000Z' }),
])('rejects malformed and unsupported backups (%s)', content => {
  expect(parseBackup(content, beforeRollover)).toBeNull();
});

test('unions both histories and counts each newly imported day once', () => {
  expect(
    mergeCompletedDays(
      ['2025-12-02', '2025-12-01', '2025-12-02'],
      ['2025-12-03', '2025-12-02', '2025-12-03'],
    ),
  ).toEqual({
    completedDays: ['2025-12-01', '2025-12-02', '2025-12-03'],
    addedCount: 1,
  });
});
