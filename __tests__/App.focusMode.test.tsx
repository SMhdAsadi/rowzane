import React from 'react';
import ReactTestRenderer, { ReactTestInstance } from 'react-test-renderer';
import App from '../App';
import { FA } from '../src/copy/fa';
import { LogicalDayKey } from '../src/domain/logicalDay';
import { savePersistedState } from '../src/storage/mmkv';
import { createEmptyPersistedState } from '../src/storage/schema';
import {
  createInMemoryStorage,
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
} from './helpers/createTestEnv';

const INITIAL_NOW_MS = new Date(2025, 11, 10, 19, 0, 0).getTime();

test('keeps the screen awake only for opted-in running Sittings', async () => {
  const testEnv = createTestEnv({ initialNowMs: INITIAL_NOW_MS });
  const { env } = testEnv;
  const setKeepScreenAwake = jest.spyOn(env.nativeTimer, 'setKeepScreenAwake');
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App env={env} />);
  });
  const press = (testID: string) => pressTestId(renderer.root, testID);
  const advance = (seconds: number) =>
    ReactTestRenderer.act(async () => testEnv.advanceMs(seconds * 1000));
  const togglePreference = async () => {
    await press('header-settings-button');
    await press('settings-keep-screen-awake-button');
    await press('screen-back-button');
  };
  const expectCalls = (...expected: boolean[]) => {
    expect(setKeepScreenAwake.mock.calls).toEqual(
      expected.map(value => [value]),
    );
    setKeepScreenAwake.mockClear();
  };

  try {
    expectCalls(false);

    await press('primary-action-button'); // Running with the default off
    await advance(10);
    await press('primary-action-button'); // Pause
    expectCalls();
    await press('reset-action-button');
    expectCalls(false);
    await togglePreference();
    expectCalls();

    await press('primary-action-button');
    await advance(10);
    expectCalls(true);
    await press('primary-action-button');
    expectCalls(false);
    await press('reset-action-button');
    expectCalls(false);

    await press('primary-action-button');
    await advance(10);
    await press('primary-action-button');
    await press('primary-action-button'); // Resume
    await advance(3590);
    findByTestId(renderer.root, 'completed-badge');
    expectCalls(true, false, true, false);

    await press('undo-today-button');
    await press('dialog-confirm-button');
    expectCalls(false);
    await togglePreference();
    expectCalls(false);
    await press('primary-action-button');
    expectCalls();

    await press('primary-action-button');
    await togglePreference();
    await press('primary-action-button');
    expectCalls(true);
  } finally {
    await ReactTestRenderer.act(async () => renderer.unmount());
  }
  expectCalls(false);
});

test.each([false, true])(
  'reconciles the persisted Sitting before keeping the screen awake (pending pause=%s)',
  async pendingPause => {
    const storage = createInMemoryStorage();
    savePersistedState(storage, {
      ...createEmptyPersistedState(),
      activeDay: {
        logicalDayKey: '2025-12-10',
        accumulatedSeconds: 0,
        activeSittingStartMs: INITIAL_NOW_MS - 30_000,
      },
      welcomeShown: true,
      keepScreenAwake: true,
    });
    const testEnv = createTestEnv({
      initialNowMs: INITIAL_NOW_MS,
      pendingNativePauseMs: pendingPause ? INITIAL_NOW_MS - 1000 : null,
      storage,
    });
    const { env } = testEnv;
    const setKeepScreenAwake = jest.spyOn(
      env.nativeTimer,
      'setKeepScreenAwake',
    );
    jest
      .spyOn(env.nativeTimer, 'consumePendingNativePause')
      .mockRejectedValueOnce(
        new Error('Native timer unavailable during mount'),
      );
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={env} />);
    });
    try {
      expect(setKeepScreenAwake.mock.calls).toEqual([[false]]);
      await ReactTestRenderer.act(async () => testEnv.triggerForeground());
      expect(setKeepScreenAwake.mock.calls).toEqual(
        pendingPause ? [[false]] : [[false], [true]],
      );
    } finally {
      await ReactTestRenderer.act(async () => renderer.unmount());
    }
  },
);

const isDimmed = (root: ReactTestInstance, testID: string): boolean =>
  Boolean(findByTestId(root, testID).props.accessibilityState.disabled);

const getHintText = (root: ReactTestInstance): string =>
  getTextContent(findByTestId(root, 'spoken-hint'));

async function renderWithCompletedDays(
  completedDays: LogicalDayKey[],
): Promise<ReactTestRenderer.ReactTestRenderer> {
  const storage = createInMemoryStorage();
  savePersistedState(storage, {
    ...createEmptyPersistedState(),
    completedDays,
    activeDay: null,
    notificationPrePromptShown: true,
    welcomeShown: true,
  });
  const testEnv = createTestEnv({
    initialNowMs: INITIAL_NOW_MS,
    storage,
  });

  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
  });
  return renderer;
}

describe('Slice 03: Focus Mode Dimming, Spoken Hints, and Glowing Amber Slit', () => {
  test('dims top, bottom, and spoken hint in Focus Mode and restores on pause and completion', async () => {
    const testEnv = createTestEnv({ initialNowMs: INITIAL_NOW_MS });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    const getSlitNow = () =>
      findByTestId(renderer.root, 'amber-slit').props.accessibilityValue.now;

    // Fresh idle: 0% slit, not dimmed, fresh hint
    expect(getSlitNow()).toBe(0);
    expect(isDimmed(renderer.root, 'focus-dim-top')).toBe(false);
    expect(isDimmed(renderer.root, 'focus-dim-bottom')).toBe(false);
    expect(isDimmed(renderer.root, 'spoken-hint')).toBe(false);
    expect(getHintText(renderer.root)).toBe(
      'یه ساعت برای خودت؛ هر وقت آماده بودی شروع کن.',
    );

    // Start Sitting -> Focus Mode active, hint switches to running & dims
    await pressTestId(renderer.root, 'primary-action-button');
    expect(isDimmed(renderer.root, 'focus-dim-top')).toBe(true);
    expect(isDimmed(renderer.root, 'focus-dim-bottom')).toBe(true);
    expect(isDimmed(renderer.root, 'spoken-hint')).toBe(true);
    expect(getHintText(renderer.root)).toBe('حالا وقت توئه؛ آروم روی کارت پیش برو.');

    // Advance 30 minutes -> 50% slit
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(30 * 60 * 1000);
    });
    expect(getSlitNow()).toBe(50);

    // Pause -> Focus Mode lifts immediately, hint switches to paused
    await pressTestId(renderer.root, 'primary-action-button');
    expect(isDimmed(renderer.root, 'focus-dim-top')).toBe(false);
    expect(isDimmed(renderer.root, 'focus-dim-bottom')).toBe(false);
    expect(isDimmed(renderer.root, 'spoken-hint')).toBe(false);
    expect(getSlitNow()).toBe(50);
    expect(getHintText(renderer.root)).toBe('هر وقت آماده بودی، ادامه بده.');

    // Resume -> Focus Mode re-engages, hint dims again
    await pressTestId(renderer.root, 'primary-action-button');
    expect(isDimmed(renderer.root, 'focus-dim-top')).toBe(true);
    expect(isDimmed(renderer.root, 'focus-dim-bottom')).toBe(true);
    expect(isDimmed(renderer.root, 'spoken-hint')).toBe(true);
    expect(getHintText(renderer.root)).toBe('حالا وقت توئه؛ آروم روی کارت پیش برو.');

    // Complete -> Focus Mode lifts, hint switches to completed
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(30 * 60 * 1000);
    });
    expect(isDimmed(renderer.root, 'focus-dim-top')).toBe(false);
    expect(isDimmed(renderer.root, 'focus-dim-bottom')).toBe(false);
    expect(isDimmed(renderer.root, 'spoken-hint')).toBe(false);
    expect(getHintText(renderer.root)).toBe(
      'کارت برای امروز تموم شد؛ با خیال راحت استراحت کن.',
    );

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('restores spoken hint and lifts dimming on reset from paused state', async () => {
    const testEnv = createTestEnv({ initialNowMs: INITIAL_NOW_MS });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    // Start, advance 30s (< 60s threshold for immediate reset), pause, then reset
    await pressTestId(renderer.root, 'primary-action-button');
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(30 * 1000);
    });
    expect(isDimmed(renderer.root, 'spoken-hint')).toBe(true);

    await pressTestId(renderer.root, 'primary-action-button');
    expect(isDimmed(renderer.root, 'spoken-hint')).toBe(false);
    expect(getHintText(renderer.root)).toBe('هر وقت آماده بودی، ادامه بده.');

    await pressTestId(renderer.root, 'reset-action-button');
    expect(isDimmed(renderer.root, 'spoken-hint')).toBe(false);
    expect(getHintText(renderer.root)).toBe(
      'یه ساعت برای خودت؛ هر وقت آماده بودی شروع کن.',
    );

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('offers the same invitation on the same Logical Day with or without a break', async () => {
    const activeRenderer = await renderWithCompletedDays([
      '2025-12-08',
      '2025-12-09',
    ]);
    const invitation = getHintText(activeRenderer.root);
    expect(invitation).toBe(FA.hints.idle[1]);
    await ReactTestRenderer.act(async () => {
      activeRenderer.unmount();
    });

    const returningRenderer = await renderWithCompletedDays(['2025-12-07']);
    expect(getHintText(returningRenderer.root)).toBe(invitation);
    await ReactTestRenderer.act(async () => {
      returningRenderer.unmount();
    });
  });

  test('starts timing immediately and sends distinct haptics across start, pause and resume', async () => {
    const testEnv = createTestEnv({ initialNowMs: INITIAL_NOW_MS });
    const haptic = jest.spyOn(testEnv.env.nativeTimer, 'triggerSubtleHaptic');
    const startTimer = jest.spyOn(testEnv.env.nativeTimer, 'startTimer');
    const stopTimer = jest.spyOn(testEnv.env.nativeTimer, 'stopTimer');

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    const countdown = () =>
      getTextContent(findByTestId(renderer.root, 'countdown-display'));
    const slitNow = () =>
      findByTestId(renderer.root, 'amber-slit').props.accessibilityValue.now;

    // Start: timing begins on tap, native deadline matches 60m from now
    await pressTestId(renderer.root, 'primary-action-button');
    expect(haptic).toHaveBeenLastCalledWith('start');
    expect(startTimer).toHaveBeenLastCalledWith(INITIAL_NOW_MS + 3_600_000);
    expect(isDimmed(renderer.root, 'focus-dim-top')).toBe(true);

    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(15 * 60 * 1000);
    });
    expect(countdown()).toBe('۴۵:۰۰');
    expect(slitNow()).toBe(25);

    // Pause: holds progress and restores supporting content
    await pressTestId(renderer.root, 'primary-action-button');
    expect(haptic).toHaveBeenLastCalledWith('pause');
    expect(stopTimer).toHaveBeenCalledTimes(1);
    expect(slitNow()).toBe(25);
    expect(isDimmed(renderer.root, 'focus-dim-top')).toBe(false);

    // Wait while paused -> progress stays held
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(5 * 60 * 1000);
    });
    expect(countdown()).toBe('۴۵:۰۰');
    expect(slitNow()).toBe(25);

    // Resume: lighter thump, deadline synced for remaining 45m
    const resumeAt = testEnv.env.clock.nowMs();
    await pressTestId(renderer.root, 'primary-action-button');
    expect(haptic).toHaveBeenLastCalledWith('resume');
    expect(startTimer).toHaveBeenLastCalledWith(resumeAt + 45 * 60 * 1000);
    expect(isDimmed(renderer.root, 'focus-dim-top')).toBe(true);

    // Pause again after 10m -> 35m remaining, distinct haptic sequence intact
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(10 * 60 * 1000);
    });
    await pressTestId(renderer.root, 'primary-action-button');
    expect(countdown()).toBe('۳۵:۰۰');
    expect(haptic.mock.calls).toEqual([
      ['start'],
      ['pause'],
      ['resume'],
      ['pause'],
    ]);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
