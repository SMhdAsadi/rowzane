import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import App from '../App';
import { loadPersistedState } from '../src/storage/mmkv';
import {
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
  queryByTestId,
} from './helpers/createTestEnv';

const add = 'add-five-minutes';
const subtract = 'subtract-five-minutes';
const primary = 'primary-action-button';
const start = new Date(2026, 11, 18, 3, 55).getTime();
let renderer: ReactTestRenderer.ReactTestRenderer;

async function mount(initialNowMs = start) {
  const controls = createTestEnv({ initialNowMs });
  await act(async () => {
    renderer = ReactTestRenderer.create(<App env={controls.env} />);
  });
  const root = renderer.root;
  return {
    ...controls,
    press: (id: string) => pressTestId(root, id),
    advance: (ms: number) => act(async () => controls.advanceMs(ms)),
    countdown: () => getTextContent(findByTestId(root, 'countdown-display')),
    disabled: (id: string) =>
      findByTestId(root, id).props.accessibilityState.disabled,
    hidden: (id: string) => queryByTestId(root, id) === null,
  };
}

afterEach(async () => {
  await act(async () => renderer.unmount());
});

test('running corrections replace the native deadline and preserve the original Logical Day past 04:00', async () => {
  const app = await mount();
  expect(app.hidden(add)).toBe(true);
  expect(app.hidden(subtract)).toBe(true);
  await app.press(primary);
  expect(app.disabled(add)).toBe(true);
  await app.press(add);
  expect(app.hapticCalls).toEqual(['start']);
  await app.advance(120_000);
  expect(app.disabled(add)).toBe(false);
  await app.press(add);
  expect(app.countdown()).toBe('۶۰:۰۰');
  expect(app.disabled(add)).toBe(true);
  await app.advance(300_000);
  await app.press(subtract);
  expect(app.countdown()).toBe('۵۰:۰۰');
  expect(app.widgetSnapshots.at(-1)).toMatchObject({
    anchoredLogicalDayKey: '2026-12-17',
    endTimestampMs: start + 3_420_000,
  });
  expect(app.startTimerCalls).toEqual([
    start + 3_600_000,
    start + 3_720_000,
    start + 3_420_000,
  ]);
  expect(app.hapticCalls).toEqual(['start', 'adjust', 'adjust']);
  expect(loadPersistedState(app.storage)).toMatchObject({
    schemaVersion: 1,
    activeDay: {
      logicalDayKey: '2026-12-17',
      accumulatedSeconds: 600,
      activeSittingStartMs: start + 420_000,
    },
  });
  await app.advance(3_000_000);
  expect(app.completeTimerCount()).toBe(1);
  expect(loadPersistedState(app.storage).completedDays).toEqual(['2026-12-17']);
});

const noon = new Date(2026, 11, 18, 12).getTime();

test('paused corrections stay silent on the service until a full hour clears the pause', async () => {
  const app = await mount(noon);
  await app.press(primary);
  await app.advance(120_000);
  await app.press(primary);
  expect(findByTestId(renderer.root, add).props.accessibilityLabel).toBe(
    'اضافه‌کردن ۵ دقیقه',
  );
  expect(findByTestId(renderer.root, subtract).props.accessibilityLabel).toBe(
    'کم‌کردن ۵ دقیقه',
  );
  await app.press(subtract);
  await app.advance(60_000);
  expect(app.countdown()).toBe('۵۳:۰۰');
  expect(app.stopTimerCount()).toBe(1);
  expect(loadPersistedState(app.storage).activeDay).toMatchObject({
    accumulatedSeconds: 420,
    activeSittingStartMs: null,
  });
  await app.press(add);
  expect(app.countdown()).toBe('۵۸:۰۰');
  await app.press(add);
  expect(app.countdown()).toBe('۶۰:۰۰');
  expect(getTextContent(findByTestId(renderer.root, primary))).toBe('شروع');
  expect(app.hidden('reset-action-button')).toBe(true);
  expect(app.hidden(add)).toBe(true);
  expect(app.hidden(subtract)).toBe(true);
  expect(loadPersistedState(app.storage).activeDay).toBeNull();
  expect(app.hapticCalls).toEqual([
    'start',
    'pause',
    'adjust',
    'adjust',
    'adjust',
  ]);
  expect(app.stopTimerCount()).toBe(2);
  expect(app.startTimerCalls).toEqual([noon + 3_600_000]);
});

test.each(['running', 'paused'])(
  '%s corrections leave the final minute to run before completion',
  async phase => {
    const app = await mount(noon);
    await app.press(primary);
    await app.advance(3_500_000);
    if (phase === 'paused') {
      await app.press(primary);
    }
    await app.press(subtract);
    expect(app.countdown()).toBe('۰۱:۰۰');
    expect(app.disabled(subtract)).toBe(true);
    expect(app.disabled(add)).toBe(false);
    await app.press(subtract);
    expect(app.hapticCalls.filter(kind => kind === 'adjust')).toHaveLength(1);
    if (phase === 'paused') {
      await app.advance(60_000);
      expect(app.countdown()).toBe('۰۱:۰۰');
      await app.press(primary);
    }
    expect(app.startTimerCalls).toEqual([
      noon + 3_600_000,
      app.env.clock.nowMs() + 60_000,
    ]);
    await app.advance(59_000);
    expect(app.disabled(subtract)).toBe(true);
    expect(app.countdown()).toBe('۰۰:۰۱');
    expect(app.completeTimerCount()).toBe(0);
    await app.advance(1000);
    expect(app.completeTimerCount()).toBe(1);
    expect(app.hidden(add)).toBe(true);
    expect(app.hidden(subtract)).toBe(true);
    expect(app.hidden('completed-badge')).toBe(false);
  },
);

test('a tap before the next display tick reconciles an expired deadline without restarting', async () => {
  const app = await mount(noon);
  await app.press(primary);
  await app.advance(3_599_000);
  app.env.clock.nowMs = () => noon + 3_600_000;
  await app.press(add);
  expect(app.completeTimerCount()).toBe(1);
  expect(app.hapticCalls).toEqual(['start']);
  expect(app.startTimerCalls).toEqual([noon + 3_600_000]);
  expect(app.hidden('completed-badge')).toBe(false);
});

test('rapid ±۵ reversals retarget immediately and keep the latest deadline and feedback', async () => {
  const app = await mount(noon);
  await app.press(primary);
  await app.press(subtract);
  await app.press(subtract);
  await app.press(add);
  await app.press(subtract);
  expect(app.countdown()).toBe('۵۰:۰۰');
  expect(app.hapticCalls).toEqual([
    'start',
    'adjust',
    'adjust',
    'adjust',
    'adjust',
  ]);
  expect(app.startTimerCalls.at(-1)).toBe(noon + 3_000_000);
  expect(loadPersistedState(app.storage).activeDay).toMatchObject({
    accumulatedSeconds: 600,
    activeSittingStartMs: noon,
  });
});
