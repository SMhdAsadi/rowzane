import {
  computeLifetimeTotal,
  computePaceMetrics,
  computeStreakMetrics,
} from '../../src/domain/metrics';

describe('computeStreakMetrics', () => {
  test('fresh install returns 0 current and 0 best without showing best', () => {
    expect(computeStreakMetrics([], '2025-12-10')).toEqual({
      currentStreak: 0,
      bestStreak: 0,
      showBestStreak: false,
    });
  });

  test('stays alive when yesterday is completed and today is still open', () => {
    expect(
      computeStreakMetrics(['2025-12-08', '2025-12-09'], '2025-12-10'),
    ).toEqual({
      currentStreak: 2,
      bestStreak: 2,
      showBestStreak: false,
    });
  });

  test('increments immediately when today completes', () => {
    expect(
      computeStreakMetrics(
        ['2025-12-08', '2025-12-09', '2025-12-10'],
        '2025-12-10',
      ),
    ).toEqual({
      currentStreak: 3,
      bestStreak: 3,
      showBestStreak: false,
    });
  });

  test('resets strictly to 0 when a full Logical Day is missed, and shows bestStreak', () => {
    expect(
      computeStreakMetrics(
        ['2025-12-05', '2025-12-06', '2025-12-07', '2025-12-08'],
        '2025-12-10', // missed 2025-12-09
      ),
    ).toEqual({
      currentStreak: 0,
      bestStreak: 4,
      showBestStreak: true,
    });
  });

  test('shows bestStreak when rebuilding a smaller current streak', () => {
    expect(
      computeStreakMetrics(
        ['2025-12-01', '2025-12-02', '2025-12-03', '2025-12-09', '2025-12-10'],
        '2025-12-10',
      ),
    ).toEqual({
      currentStreak: 2,
      bestStreak: 3,
      showBestStreak: true,
    });
  });
});

describe('computePaceMetrics', () => {
  test('Day 0 (empty completedDays) returns calibration 0', () => {
    expect(computePaceMetrics([], '2025-12-10')).toEqual({
      mode: 'calibration',
      elapsedDays: 0,
    });
  });

  test('Days 1 through 7 return calibration with inclusive elapsed days even on skipped days', () => {
    // First completion on 2025-12-01
    expect(computePaceMetrics(['2025-12-01'], '2025-12-01')).toEqual({
      mode: 'calibration',
      elapsedDays: 1,
    });
    // Day 5 (skipped 2, 3, 4, 5)
    expect(computePaceMetrics(['2025-12-01'], '2025-12-05')).toEqual({
      mode: 'calibration',
      elapsedDays: 5,
    });
    // Day 7
    expect(
      computePaceMetrics(['2025-12-01', '2025-12-03'], '2025-12-07'),
    ).toEqual({
      mode: 'calibration',
      elapsedDays: 7,
    });
  });

  test('Day 8 transitions to annualized pace excluding incomplete today (no morning drop)', () => {
    // First day Dec 1. Today Dec 8 (elapsed=8 > 7). Completed Dec 1..7 (7 days). Today incomplete -> window is Dec 1..7 (7 days)
    const days = [
      '2025-12-01',
      '2025-12-02',
      '2025-12-03',
      '2025-12-04',
      '2025-12-05',
      '2025-12-06',
      '2025-12-07',
    ];
    expect(computePaceMetrics(days, '2025-12-08')).toEqual({
      mode: 'annualized',
      hoursPerYear: 365,
      windowDays: 7,
      completedInWindow: 7,
    });

    // When Dec 8 completes, window grows to 8 days (8/8 * 365 = 365)
    expect(computePaceMetrics([...days, '2025-12-08'], '2025-12-08')).toEqual({
      mode: 'annualized',
      hoursPerYear: 365,
      windowDays: 8,
      completedInWindow: 8,
    });
  });

  test('caps trailing rolling window at 30 closed Logical Days', () => {
    // Completed 2025-11-01 (day 1) and 2025-11-20..2025-12-09 (20 days).
    // Today is 2025-12-10 (incomplete), so windowEnd = 2025-12-09, windowDays = 30 (2025-11-10..2025-12-09).
    const days: string[] = ['2025-11-01'];
    for (let d = 20; d <= 30; d++) {
      days.push(`2025-11-${String(d).padStart(2, '0')}`);
    }
    for (let d = 1; d <= 9; d++) {
      days.push(`2025-12-${String(d).padStart(2, '0')}`);
    }

    // 20 completed days inside the 30-day window (2025-11-01 is outside)
    expect(computePaceMetrics(days, '2025-12-10')).toEqual({
      mode: 'annualized',
      hoursPerYear: Math.round((20 / 30) * 365), // 243
      windowDays: 30,
      completedInWindow: 20,
    });
  });
});

describe('computeLifetimeTotal', () => {
  test('counts each Completed Day once and formats the earliest date with its Shamsi year', () => {
    expect(
      computeLifetimeTotal(['2026-10-15', '2026-10-07', '2026-10-15']),
    ).toEqual({
      totalHours: 2,
      firstCompletedDayKey: '2026-10-07',
      firstCompletedShamsiDate: '۱۵ مهر ۱۴۰۵',
    });
  });

  test('has no start date before the first Completed Day', () => {
    expect(computeLifetimeTotal([])).toEqual({
      totalHours: 0,
      firstCompletedDayKey: null,
      firstCompletedShamsiDate: null,
    });
  });

  test('counts the first Completed Day as one hour at Nowruz', () => {
    expect(computeLifetimeTotal(['2026-03-21'])).toEqual({
      totalHours: 1,
      firstCompletedDayKey: '2026-03-21',
      firstCompletedShamsiDate: '۱ فروردین ۱۴۰۵',
    });
  });
});
