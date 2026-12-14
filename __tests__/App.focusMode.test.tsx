import React from 'react';
import ReactTestRenderer, { ReactTestInstance } from 'react-test-renderer';
import App from '../App';
import { LogicalDayKey } from '../src/domain/logicalDay';
import { savePersistedState } from '../src/storage/mmkv';
import {
  createInMemoryStorage,
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
} from './helpers/createTestEnv';

const INITIAL_NOW_MS = new Date(2025, 11, 10, 19, 0, 0).getTime();

const isDimmed = (root: ReactTestInstance, testID: string): boolean =>
  Boolean(findByTestId(root, testID).props.accessibilityState.disabled);

const getHintText = (root: ReactTestInstance): string =>
  getTextContent(findByTestId(root, 'spoken-hint'));

async function renderWithCompletedDays(
  completedDays: LogicalDayKey[],
): Promise<ReactTestRenderer.ReactTestRenderer> {
  const storage = createInMemoryStorage();
  savePersistedState(storage, {
    schemaVersion: 1,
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
