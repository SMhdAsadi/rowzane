import {
  computeLifetimeTotal,
  computePaceMetrics,
  computeStreakMetrics,
} from '../../src/domain/metrics';
import {
  deriveTimerView,
  reconcileState,
  startOrResumeSitting,
  undoCompletedToday,
} from '../../src/domain/timer';
import { createEmptyPersistedState } from '../../src/storage/schema';

describe('undoCompletedToday (domain)', () => {
  test('removes only currentLogicalDayKey when today is completed and no Sitting is running', () => {
    const tToday = new Date(2025, 11, 10, 20, 0, 0).getTime(); // 2025-12-10
    const initial = {
      ...createEmptyPersistedState(),
      completedDays: ['2025-12-08', '2025-12-09', '2025-12-10'],
    };

    const next = undoCompletedToday(initial, tToday);

    expect(next.completedDays).toEqual(['2025-12-08', '2025-12-09']);
    expect(next.activeDay).toBeNull();

    const view = deriveTimerView(next, tToday);
    expect(view.phase).toBe('idle');
    expect(view.remainingSeconds).toBe(3600);

    expect(computeStreakMetrics(next.completedDays, '2025-12-10')).toEqual({
      currentStreak: 2,
      bestStreak: 2,
      showBestStreak: false,
    });
    expect(computeLifetimeTotal(next.completedDays)).toEqual({
      totalHours: 2,
      firstCompletedDayKey: '2025-12-08',
      firstCompletedShamsiDate: '۱۷ آذر ۱۴۰۴',
    });
  });

  test('allows undoing current Logical Day before 04:00 (03:50 belongs to yesterday Gregorian date)', () => {
    const t0350 = new Date(2025, 11, 10, 3, 50, 0).getTime(); // Logical Day: 2025-12-09
    const initial = {
      ...createEmptyPersistedState(),
      completedDays: ['2025-12-08', '2025-12-09'],
    };

    const next = undoCompletedToday(initial, t0350);

    expect(next.completedDays).toEqual(['2025-12-08']);
    expect(deriveTimerView(next, t0350).phase).toBe('idle');
  });

  test('keeps anchored 03:30->04:30 Sitting credited to yesterday immutable once 04:00 has passed', () => {
    const tStart = new Date(2025, 11, 10, 3, 30, 0).getTime(); // Logical Day: 2025-12-09
    let state = startOrResumeSitting(createEmptyPersistedState(), tStart);

    const t0430 = new Date(2025, 11, 10, 4, 30, 0).getTime(); // Logical Day: 2025-12-10
    state = reconcileState(state, t0430).state;
    expect(state.completedDays).toEqual(['2025-12-09']);

    const afterUndo = undoCompletedToday(state, t0430);
    expect(afterUndo).toBe(state);
    expect(afterUndo.completedDays).toEqual(['2025-12-09']);
  });

  test('is a no-op when today is not completed', () => {
    const tToday = new Date(2025, 11, 10, 19, 0, 0).getTime();
    const initial = {
      ...createEmptyPersistedState(),
      completedDays: ['2025-12-09'],
    };

    const next = undoCompletedToday(initial, tToday);
    expect(next).toBe(initial);
    expect(next.completedDays).toEqual(['2025-12-09']);
  });

  test('is a no-op when a Sitting is actively running', () => {
    const tStart = new Date(2025, 11, 10, 19, 0, 0).getTime();
    const running = {
      ...startOrResumeSitting(createEmptyPersistedState(), tStart),
      completedDays: ['2025-12-10'],
    };

    const next = undoCompletedToday(running, tStart + 10_000);
    expect(next).toBe(running);
  });

  test('updates Annualized Pace immediately when today is undone', () => {
    // 10 days ago through today completed -> annualized mode
    const tToday = new Date(2025, 11, 10, 20, 0, 0).getTime();
    const completedDays = [
      '2025-12-01',
      '2025-12-02',
      '2025-12-03',
      '2025-12-04',
      '2025-12-05',
      '2025-12-06',
      '2025-12-07',
      '2025-12-08',
      '2025-12-09',
      '2025-12-10',
    ];
    const initial = {
      ...createEmptyPersistedState(),
      completedDays,
    };

    const beforePace = computePaceMetrics(initial.completedDays, '2025-12-10');
    expect(beforePace.mode).toBe('annualized');

    const next = undoCompletedToday(initial, tToday);
    expect(next.completedDays).not.toContain('2025-12-10');
    const afterPace = computePaceMetrics(next.completedDays, '2025-12-10');
    expect(afterPace.mode).toBe('annualized');
    // 10/10 * 365 = 365 vs 9/9 * 365 = 365 (today open is excluded).
    // With a missed day in the window, removing today lowers the ratio:
    const withGap = {
      ...createEmptyPersistedState(),
      completedDays: [
        '2025-12-01',
        '2025-12-03',
        '2025-12-05',
        '2025-12-07',
        '2025-12-09',
        '2025-12-10',
      ],
    };
    const gapBefore = computePaceMetrics(withGap.completedDays, '2025-12-10');
    const gapUndone = undoCompletedToday(withGap, tToday);
    const gapAfter = computePaceMetrics(gapUndone.completedDays, '2025-12-10');
    expect(gapBefore).toEqual({
      mode: 'annualized',
      hoursPerYear: Math.round((6 / 10) * 365),
      completedInWindow: 6,
      windowDays: 10,
    });
    expect(gapAfter).toEqual({
      mode: 'annualized',
      hoursPerYear: Math.round((5 / 9) * 365),
      completedInWindow: 5,
      windowDays: 9,
    });
  });
});
