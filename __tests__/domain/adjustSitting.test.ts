import {
  adjustSittingRemaining,
  computeEndTimestampMs,
  deriveTimerView,
  pauseSitting,
  startOrResumeSitting,
} from '../../src/domain';
import { createEmptyPersistedState } from '../../src/storage/schema';

const start = new Date(2026, 11, 18, 3, 55).getTime();
const empty = createEmptyPersistedState();
const running = startOrResumeSitting(empty, start);
const afterTenMinutes = start + 600_000;

test('subtracting across 04:00 keeps the original Logical Day and advances the deadline', () => {
  const next = adjustSittingRemaining(running, -300, afterTenMinutes);
  expect(next.activeDay).toEqual({
    logicalDayKey: '2026-12-17',
    accumulatedSeconds: 900,
    activeSittingStartMs: afterTenMinutes,
  });
  expect(computeEndTimestampMs(next)).toBe(start + 3_300_000);
});

test.each([
  [120, 300, 3600],
  [600, 300, 3300],
  [3300, -300, 60],
  [3539, -300, 60],
  [3550, -300, 50],
  [3599, 300, 301],
] as const)(
  'at %is elapsed a %is step leaves %is running',
  (seconds, step, expected) => {
    const now = start + seconds * 1000;
    const next = adjustSittingRemaining(running, step, now);
    expect(deriveTimerView(next, now)).toMatchObject({
      phase: 'running',
      remainingSeconds: expected,
      displayLogicalDayKey: '2026-12-17',
    });
    expect(computeEndTimestampMs(next)).toBe(now + expected * 1000);
  },
);

test.each([-300, 300] as const)(
  'a %is step cannot start or resurrect a Sitting',
  step => {
    const end = start + 3_600_000;
    expect(adjustSittingRemaining(empty, step, start)).toBe(empty);
    const completed = adjustSittingRemaining(running, step, end);
    expect(completed.completedDays).toEqual(['2026-12-17']);
    expect(completed.activeDay).toBeNull();
    expect(adjustSittingRemaining(completed, step, start)).toBe(completed);
    const paused = pauseSitting(running, start + 1000);
    expect(
      adjustSittingRemaining(paused, step, afterTenMinutes).activeDay,
    ).toBeNull();
    const idle = pauseSitting(running, start);
    expect(adjustSittingRemaining(idle, step, start)).toBe(idle);
  },
);

test('paused steps preserve the pause until all elapsed time is removed', () => {
  const now = start + 120_000;
  const paused = pauseSitting(running, now);
  const shorter = adjustSittingRemaining(paused, -300, now);
  expect(deriveTimerView(shorter, now + 1000)).toMatchObject({
    phase: 'paused',
    remainingSeconds: 3180,
  });
  const restored = adjustSittingRemaining(shorter, 300, now);
  expect(restored).toEqual(paused);
  expect(adjustSittingRemaining(restored, 300, now)).toEqual(empty);
});
