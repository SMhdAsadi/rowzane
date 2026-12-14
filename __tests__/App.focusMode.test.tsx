import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { savePersistedState } from '../src/storage/mmkv';
import {
  createInMemoryStorage,
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
} from './helpers/createTestEnv';

describe('Slice 03: Focus Mode Dimming, Spoken Hints, and Glowing Amber Slit', () => {
  test('dims top, bottom, and spoken hint in Focus Mode and restores on pause and completion', async () => {
    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    const getSlitNow = () =>
      findByTestId(renderer.root, 'amber-slit').props.accessibilityValue.now;
    const isDimmed = (testID: string) =>
      findByTestId(renderer.root, testID).props.accessibilityState.disabled;
    const getHintText = () =>
      getTextContent(findByTestId(renderer.root, 'spoken-hint'));

    // Fresh idle: 0% slit, not dimmed, fresh hint
    expect(getSlitNow()).toBe(0);
    expect(isDimmed('focus-dim-top')).toBe(false);
    expect(isDimmed('focus-dim-bottom')).toBe(false);
    expect(isDimmed('spoken-hint')).toBe(false);
    expect(getHintText()).toBe('یک ساعت برای خودت؛ آرام بنشین و آغاز کن.');

    // Start Sitting -> Focus Mode active, hint switches to running & dims
    await pressTestId(renderer.root, 'primary-action-button');
    expect(isDimmed('focus-dim-top')).toBe(true);
    expect(isDimmed('focus-dim-bottom')).toBe(true);
    expect(isDimmed('spoken-hint')).toBe(true);
    expect(getHintText()).toBe('در آرامش روی کار خودت بمان.');

    // Advance 30 minutes -> 50% slit
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(30 * 60 * 1000);
    });
    expect(getSlitNow()).toBe(50);

    // Pause -> Focus Mode lifts immediately, hint switches to paused
    await pressTestId(renderer.root, 'primary-action-button');
    expect(isDimmed('focus-dim-top')).toBe(false);
    expect(isDimmed('focus-dim-bottom')).toBe(false);
    expect(isDimmed('spoken-hint')).toBe(false);
    expect(getSlitNow()).toBe(50);
    expect(getHintText()).toBe('هر وقت آماده بودی، ادامه بده.');

    // Resume -> Focus Mode re-engages, hint dims again
    await pressTestId(renderer.root, 'primary-action-button');
    expect(isDimmed('focus-dim-top')).toBe(true);
    expect(isDimmed('focus-dim-bottom')).toBe(true);
    expect(isDimmed('spoken-hint')).toBe(true);
    expect(getHintText()).toBe('در آرامش روی کار خودت بمان.');

    // Complete -> Focus Mode lifts, hint switches to completed
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(30 * 60 * 1000);
    });
    expect(isDimmed('focus-dim-top')).toBe(false);
    expect(isDimmed('focus-dim-bottom')).toBe(false);
    expect(isDimmed('spoken-hint')).toBe(false);
    expect(getHintText()).toBe(
      'کارت برای امروز تمام شد؛ با خیال آسوده استراحت کن.',
    );

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('restores spoken hint and lifts dimming on reset from paused state', async () => {
    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    const isDimmed = (testID: string) =>
      findByTestId(renderer.root, testID).props.accessibilityState.disabled;
    const getHintText = () =>
      getTextContent(findByTestId(renderer.root, 'spoken-hint'));

    // Start, advance 30s (< 60s threshold for immediate reset), pause, then reset
    await pressTestId(renderer.root, 'primary-action-button');
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(30 * 1000);
    });
    expect(isDimmed('spoken-hint')).toBe(true);

    await pressTestId(renderer.root, 'primary-action-button');
    expect(isDimmed('spoken-hint')).toBe(false);
    expect(getHintText()).toBe('هر وقت آماده بودی، ادامه بده.');

    await pressTestId(renderer.root, 'reset-action-button');
    expect(isDimmed('spoken-hint')).toBe(false);
    expect(getHintText()).toBe('یک ساعت برای خودت؛ آرام بنشین و آغاز کن.');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('renders active-streak idle hint with Persian numerals and returning idle hint after broken streak', async () => {
    const activeStorage = createInMemoryStorage();
    savePersistedState(activeStorage, {
      schemaVersion: 1,
      completedDays: ['2025-12-08', '2025-12-09'],
      activeDay: null,
      notificationPrePromptShown: true,
    });
    const activeEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
      storage: activeStorage,
    });

    let activeRenderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(<App env={activeEnv.env} />);
    });

    expect(
      getTextContent(findByTestId(activeRenderer.root, 'spoken-hint')),
    ).toBe('۲ روز پیوستگی داری؛ امروز هم نوبت توست.');

    await ReactTestRenderer.act(async () => {
      activeRenderer.unmount();
    });

    const returningStorage = createInMemoryStorage();
    savePersistedState(returningStorage, {
      schemaVersion: 1,
      completedDays: ['2025-12-07'],
      activeDay: null,
      notificationPrePromptShown: true,
    });
    const returningEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
      storage: returningStorage,
    });

    let returningRenderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      returningRenderer = ReactTestRenderer.create(
        <App env={returningEnv.env} />,
      );
    });

    expect(
      getTextContent(findByTestId(returningRenderer.root, 'spoken-hint')),
    ).toBe('مهم نیست دیروز چه شد؛ امروز دوباره آغاز کن.');

    await ReactTestRenderer.act(async () => {
      returningRenderer.unmount();
    });
  });
});
