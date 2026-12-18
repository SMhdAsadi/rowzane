import { addDaysToLogicalDayKey, computeGlow } from '../../src/domain';

const day = (offset: number) => addDaysToLogicalDayKey('2024-02-01', offset);
const run = (length: number) => Array.from({ length }, (_, i) => day(i));

test.each([
  [0, 0, 'unlit'],
  [1, 8, 'spark'],
  [7, 45, 'warm'],
  [8, 50, 'warm'],
  [14, 70, 'glowing'],
  [30, 93, 'radiant'],
  [60, 99, 'radiant'],
  [61, 99, 'radiant'],
  [62, 100, 'radiant'],
] as const)(
  'Glow after %i consecutive Completed Days',
  (length, percentage, tier) => {
    expect(computeGlow(run(length), day(length))).toEqual({ percentage, tier });
  },
);

test.each([
  [60, 1, 91, 'radiant'],
  [60, 7, 54, 'warm'],
  [1, 33, 0, 'unlit'],
  [1, 20, 1, 'spark'],
  [4, 0, 29, 'spark'],
  [5, 2, 30, 'warm'],
  [14, 1, 64, 'warm'],
  [12, 0, 65, 'glowing'],
  [25, 0, 89, 'glowing'],
  [27, 0, 90, 'radiant'],
] as const)(
  '%i completions and %i missed days yield %i%%',
  (length, missed, percentage, tier) => {
    expect(computeGlow(run(length), day(length + missed))).toEqual({
      percentage,
      tier,
    });
  },
);

test('04:00 keeps yesterday’s Glow until today is completed', () => {
  expect(computeGlow(run(1), day(0)).percentage).toBe(8);
  expect(computeGlow(run(1), day(1)).percentage).toBe(8);
  expect(computeGlow(run(2), day(1)).percentage).toBe(16);
});

test('counts unsorted completions once and ignores future keys across a gap', () => {
  expect(computeGlow([day(8), day(0), day(8), day(9)], day(8))).toEqual({
    percentage: 12,
    tier: 'spark',
  });
});
