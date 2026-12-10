import { computeStreakMetrics } from '../../src/domain/metrics';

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
