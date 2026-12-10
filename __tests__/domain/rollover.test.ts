import {
  deriveTimerView,
  pauseSitting,
  reconcileState,
  startOrResumeSitting,
} from '../../src/domain/timer';
import { createEmptyPersistedState } from '../../src/storage/schema';

describe('04:00 Logical Day rollover and Sitting anchoring (domain)', () => {
  test('anchored Sitting started at 03:30 completes at 04:30 crediting yesterday and unlocking today', () => {
    const tStart = new Date(2025, 11, 10, 3, 30, 0).getTime(); // Logical Day: 2025-12-09
    let state = startOrResumeSitting(createEmptyPersistedState(), tStart);
    expect(state.activeDay?.logicalDayKey).toBe('2025-12-09');

    // At 04:05, still anchored to 2025-12-09
    const t0405 = new Date(2025, 11, 10, 4, 5, 0).getTime();
    const midView = deriveTimerView(state, t0405);
    expect(midView.displayLogicalDayKey).toBe('2025-12-09');
    expect(midView.phase).toBe('running');
    expect(midView.elapsedSeconds).toBe(35 * 60);

    // At 04:30, reaches 60m -> credits 2025-12-09 and opens fresh 2025-12-10
    const t0430 = new Date(2025, 11, 10, 4, 30, 0).getTime();
    const rec = reconcileState(state, t0430);
    expect(rec.changed).toBe(true);
    expect(rec.justCompletedDayKey).toBe('2025-12-09');
    expect(rec.state.completedDays).toEqual(['2025-12-09']);
    expect(rec.state.activeDay).toBeNull();

    const postView = deriveTimerView(rec.state, t0430);
    expect(postView.displayLogicalDayKey).toBe('2025-12-10');
    expect(postView.phase).toBe('idle');
    expect(postView.remainingSeconds).toBe(3600);
  });

  test('anchored Sitting started at 03:30 and paused at 04:10 discards partial and opens today', () => {
    const tStart = new Date(2025, 11, 10, 3, 30, 0).getTime(); // 2025-12-09
    let state = startOrResumeSitting(createEmptyPersistedState(), tStart);

    const t0410 = new Date(2025, 11, 10, 4, 10, 0).getTime(); // 2025-12-10
    state = pauseSitting(state, t0410);

    expect(state.completedDays).toEqual([]);
    expect(state.activeDay).toBeNull();

    const view = deriveTimerView(state, t0410);
    expect(view.displayLogicalDayKey).toBe('2025-12-10');
    expect(view.phase).toBe('idle');
    expect(view.remainingSeconds).toBe(3600);
  });

  test('paused partial progress expires at 04:00 with zero carryover', () => {
    const tStart = new Date(2025, 11, 9, 23, 0, 0).getTime(); // 2025-12-09
    let state = startOrResumeSitting(createEmptyPersistedState(), tStart);
    state = pauseSitting(state, tStart + 30 * 60 * 1000);
    expect(state.activeDay?.accumulatedSeconds).toBe(1800);

    const tAfter0400 = new Date(2025, 11, 10, 4, 0, 1).getTime();
    const rec = reconcileState(state, tAfter0400);
    expect(rec.changed).toBe(true);
    expect(rec.state.activeDay).toBeNull();
    expect(deriveTimerView(rec.state, tAfter0400).remainingSeconds).toBe(3600);
  });
});
