import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import {
  createInMemoryStorage,
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
} from './helpers/createTestEnv';
import { PERSISTED_STATE_KEY } from '../src/storage/schema';

describe('Slice 11: Native Timer Foreground Service Calls', () => {
  test('invokes startTimer(endTimestampMs) on start/resume and stopTimer() only on pause and reset', async () => {
    const t0 = new Date(2025, 11, 10, 19, 0, 0).getTime();
    const testEnv = createTestEnv({ initialNowMs: t0 });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    // Start -> startTimer(t0 + 3600s)
    await pressTestId(renderer.root, 'primary-action-button');
    expect(testEnv.startTimerCalls).toEqual([t0 + 3600 * 1000]);
    expect(testEnv.stopTimerCount()).toBe(0);

    // Advance 10s and pause -> stopTimer()
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(10 * 1000);
    });
    await pressTestId(renderer.root, 'primary-action-button');
    expect(testEnv.stopTimerCount()).toBe(1);

    // Advance 20s while paused, then resume -> startTimer(now + 3590s)
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(20 * 1000);
    });
    const tResume = testEnv.env.clock.nowMs();
    await pressTestId(renderer.root, 'primary-action-button');
    expect(testEnv.startTimerCalls).toEqual([
      t0 + 3600 * 1000,
      tResume + 3590 * 1000,
    ]);

    // Pause and reset (< 60s) -> stopTimer()
    await pressTestId(renderer.root, 'primary-action-button'); // pause (stop #2)
    await pressTestId(renderer.root, 'reset-action-button'); // reset (stop #3)
    expect(testEnv.stopTimerCount()).toBe(3);

    // Start fresh and run to completion -> completeTimer()
    const tFresh = testEnv.env.clock.nowMs();
    await pressTestId(renderer.root, 'primary-action-button');
    expect(testEnv.startTimerCalls[2]).toBe(tFresh + 3600 * 1000);

    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(3600 * 1000);
      testEnv.triggerForeground();
    });
    expect(testEnv.completeTimerCount()).toBe(1);
    expect(testEnv.stopTimerCount()).toBe(3);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('completes a Sitting if a pause tap arrives after the deadline but before the next tick', async () => {
    const testEnv = createTestEnv();

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    await pressTestId(renderer.root, 'primary-action-button');
    jest
      .spyOn(testEnv.env.clock, 'nowMs')
      .mockReturnValue(testEnv.startTimerCalls[0]);
    await pressTestId(renderer.root, 'primary-action-button');

    expect(testEnv.completeTimerCount()).toBe(1);
    expect(testEnv.stopTimerCount()).toBe(0);
    expect(testEnv.hapticCalls).toEqual(['start']);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('triggers subtle haptic feedback on آغاز, درنگ, and ادامه taps', async () => {
    const testEnv = createTestEnv();

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    await pressTestId(renderer.root, 'primary-action-button'); // آغاز
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(2000);
    });
    await pressTestId(renderer.root, 'primary-action-button'); // درنگ
    await pressTestId(renderer.root, 'primary-action-button'); // ادامه

    expect(testEnv.hapticCalls).toEqual(['start', 'pause', 'resume']);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('applies live native notification pause event, preserves exact remaining time, and does not double-apply', async () => {
    const t0 = new Date(2025, 11, 10, 19, 0, 0).getTime();
    const testEnv = createTestEnv({ initialNowMs: t0 });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    await pressTestId(renderer.root, 'primary-action-button'); // آغاز
    expect(testEnv.startTimerCalls).toEqual([t0 + 3600 * 1000]);

    const tPause = t0 + 120 * 1000;
    await ReactTestRenderer.act(async () => {
      testEnv.setNowMs(tPause);
      testEnv.triggerNativePause(tPause);
      await Promise.resolve();
    });

    expect(
      getTextContent(findByTestId(renderer.root, 'countdown-display')),
    ).toBe('۵۸:۰۰');
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('ادامه');
    expect(testEnv.peekPendingNativePauseMs()).toBeNull();

    // Subsequent foreground event must not re-apply or alter remaining time
    const tForeground = tPause + 30 * 1000;
    await ReactTestRenderer.act(async () => {
      testEnv.setNowMs(tForeground);
      testEnv.triggerForeground();
      await Promise.resolve();
    });

    expect(
      getTextContent(findByTestId(renderer.root, 'countdown-display')),
    ).toBe('۵۸:۰۰');

    // Resuming starts native timer with exact 3480s remaining
    await pressTestId(renderer.root, 'primary-action-button');
    expect(testEnv.startTimerCalls).toEqual([
      t0 + 3600 * 1000,
      tForeground + 3480 * 1000,
    ]);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('reconciles cold-launch pending native pause without false completion and preserves remaining time', async () => {
    const tStart = new Date(2025, 11, 10, 19, 0, 0).getTime();
    const tPause = tStart + 15 * 60 * 1000; // 19:15 (900s elapsed, 2700s remaining)
    const tColdLaunch = tStart + 90 * 60 * 1000; // 20:30 (past original 20:00 deadline)

    const storage = createInMemoryStorage({
      [PERSISTED_STATE_KEY]: JSON.stringify({
        schemaVersion: 1,
        completedDays: [],
        activeDay: {
          logicalDayKey: '2025-12-10',
          accumulatedSeconds: 0,
          activeSittingStartMs: tStart,
        },
        notificationPrePromptShown: true,
      }),
    });

    const testEnv = createTestEnv({
      initialNowMs: tColdLaunch,
      storage,
      pendingNativePauseMs: tPause,
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });
    await ReactTestRenderer.act(async () => {
      await Promise.resolve();
    });

    expect(testEnv.startTimerCalls).toEqual([]);
    expect(testEnv.peekPendingNativePauseMs()).toBeNull();
    expect(
      getTextContent(findByTestId(renderer.root, 'countdown-display')),
    ).toBe('۴۵:۰۰');
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('ادامه');

    const persisted = JSON.parse(storage.snapshot()[PERSISTED_STATE_KEY]);
    expect(persisted.completedDays).toEqual([]);
    expect(persisted.activeDay).toEqual({
      logicalDayKey: '2025-12-10',
      accumulatedSeconds: 900,
      activeSittingStartMs: null,
    });

    // Subsequent foreground does not double-apply
    await ReactTestRenderer.act(async () => {
      testEnv.setNowMs(tColdLaunch + 10 * 1000);
      testEnv.triggerForeground();
      await Promise.resolve();
    });
    expect(
      getTextContent(findByTestId(renderer.root, 'countdown-display')),
    ).toBe('۴۵:۰۰');

    // Resuming preserves exact 2700s remaining
    await pressTestId(renderer.root, 'primary-action-button');
    expect(testEnv.startTimerCalls).toEqual([
      tColdLaunch + 10 * 1000 + 2700 * 1000,
    ]);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('reconciles cold-launch pending native pause across 04:00 by discarding anchored Sitting', async () => {
    const tStartDec11 = new Date(2025, 11, 11, 3, 30, 0).getTime(); // 03:30 -> Logical Day 2025-12-10
    const tPauseAfter4Am = new Date(2025, 11, 11, 4, 10, 0).getTime(); // 04:10 -> Logical Day 2025-12-11
    const tLaunch = new Date(2025, 11, 11, 4, 15, 0).getTime();

    const storage = createInMemoryStorage({
      [PERSISTED_STATE_KEY]: JSON.stringify({
        schemaVersion: 1,
        completedDays: [],
        activeDay: {
          logicalDayKey: '2025-12-10',
          accumulatedSeconds: 0,
          activeSittingStartMs: tStartDec11,
        },
        notificationPrePromptShown: true,
      }),
    });

    const testEnv = createTestEnv({
      initialNowMs: tLaunch,
      storage,
      pendingNativePauseMs: tPauseAfter4Am,
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });
    await ReactTestRenderer.act(async () => {
      await Promise.resolve();
    });

    expect(testEnv.startTimerCalls).toEqual([]);
    expect(testEnv.peekPendingNativePauseMs()).toBeNull();
    expect(
      getTextContent(findByTestId(renderer.root, 'countdown-display')),
    ).toBe('۶۰:۰۰');
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('آغاز');

    const persisted = JSON.parse(storage.snapshot()[PERSISTED_STATE_KEY]);
    expect(persisted.completedDays).toEqual([]);
    expect(persisted.activeDay).toBeNull();

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('pausing or extending during the final 4 seconds cancels completion and preserves active Sitting', async () => {
    const t0 = new Date(2025, 11, 10, 19, 0, 0).getTime();
    const testEnv = createTestEnv({ initialNowMs: t0 });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    await pressTestId(renderer.root, 'primary-action-button'); // آغاز
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs((3600 - 3) * 1000); // 00:03 remaining
    });
    expect(
      getTextContent(findByTestId(renderer.root, 'countdown-display')),
    ).toBe('۰۰:۰۳');

    // Extend by +5m before zero
    await pressTestId(renderer.root, 'add-five-minutes');
    expect(
      getTextContent(findByTestId(renderer.root, 'countdown-display')),
    ).toBe('۰۵:۰۳');
    expect(testEnv.completeTimerCount()).toBe(0);

    // Advance past original deadline -> must not complete
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(5 * 1000);
    });
    expect(
      getTextContent(findByTestId(renderer.root, 'countdown-display')),
    ).toBe('۰۴:۵۸');
    expect(testEnv.completeTimerCount()).toBe(0);

    // Pause during the final 4 seconds -> preserves active Sitting without completing
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs((4 * 60 + 55) * 1000); // 00:03 remaining
    });
    await pressTestId(renderer.root, 'primary-action-button'); // درنگ
    expect(
      getTextContent(findByTestId(renderer.root, 'countdown-display')),
    ).toBe('۰۰:۰۳');
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('ادامه');
    expect(testEnv.completeTimerCount()).toBe(0);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
