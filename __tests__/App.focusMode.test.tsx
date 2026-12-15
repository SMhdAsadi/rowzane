import React from 'react';
import { Switch } from 'react-native';
import ReactTestRenderer, { ReactTestInstance } from 'react-test-renderer';
import App from '../App';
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
  const changePreference = async (enabled: boolean) => {
    await press('header-settings-button');
    await ReactTestRenderer.act(async () => {
      renderer.root.findByType(Switch).props.onValueChange(enabled);
    });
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
    await changePreference(true);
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
    await changePreference(false);
    expectCalls(false);
    await press('primary-action-button');
    expectCalls();

    await press('primary-action-button');
    await changePreference(true);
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
      'یک ساعت برای خودت؛ آرام بنشین و آغاز کن.',
    );

    // Start Sitting -> Focus Mode active, hint switches to running & dims
    await pressTestId(renderer.root, 'primary-action-button');
    expect(isDimmed(renderer.root, 'focus-dim-top')).toBe(true);
    expect(isDimmed(renderer.root, 'focus-dim-bottom')).toBe(true);
    expect(isDimmed(renderer.root, 'spoken-hint')).toBe(true);
    expect(getHintText(renderer.root)).toBe('در آرامش روی کار خودت بمان.');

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
    expect(getHintText(renderer.root)).toBe('در آرامش روی کار خودت بمان.');

    // Complete -> Focus Mode lifts, hint switches to completed
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(30 * 60 * 1000);
    });
    expect(isDimmed(renderer.root, 'focus-dim-top')).toBe(false);
    expect(isDimmed(renderer.root, 'focus-dim-bottom')).toBe(false);
    expect(isDimmed(renderer.root, 'spoken-hint')).toBe(false);
    expect(getHintText(renderer.root)).toBe(
      'کارت برای امروز تمام شد؛ با خیال آسوده استراحت کن.',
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
      'یک ساعت برای خودت؛ آرام بنشین و آغاز کن.',
    );

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('renders active-streak idle hint with Persian numerals and returning idle hint after broken streak', async () => {
    const activeRenderer = await renderWithCompletedDays([
      '2025-12-08',
      '2025-12-09',
    ]);
    expect(getHintText(activeRenderer.root)).toBe(
      '۲ روز پیوستگی داری؛ امروز هم نوبت توست.',
    );
    await ReactTestRenderer.act(async () => {
      activeRenderer.unmount();
    });

    const returningRenderer = await renderWithCompletedDays(['2025-12-07']);
    expect(getHintText(returningRenderer.root)).toBe(
      'مهم نیست دیروز چه شد؛ امروز دوباره آغاز کن.',
    );
    await ReactTestRenderer.act(async () => {
      returningRenderer.unmount();
    });
  });
});
