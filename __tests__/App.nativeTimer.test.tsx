import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import {
  createTestEnv,
  pressTestId,
} from './helpers/createTestEnv';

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
});
