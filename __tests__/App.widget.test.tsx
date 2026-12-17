import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import App from '../App';
import {
  createTestEnv,
  pressTestId,
  queryByTestId,
} from './helpers/createTestEnv';

const start = new Date(2025, 11, 10, 19).getTime();
const primary = 'primary-action-button';
let renderer: ReactTestRenderer.ReactTestRenderer;

async function mount() {
  const controls = createTestEnv({ initialNowMs: start });
  await act(async () => {
    renderer = ReactTestRenderer.create(<App env={controls.env} />);
  });
  return {
    ...controls,
    press: (id: string) => pressTestId(renderer.root, id),
    advance: (ms: number) => act(async () => controls.advanceMs(ms)),
    latest: () => controls.widgetSnapshots.at(-1),
  };
}

afterEach(async () => {
  await act(async () => renderer.unmount());
});

test('publishes on launch, foreground and Logical Day rollover, without per-tick redraws', async () => {
  const app = await mount();
  expect(app.latest()).toEqual({
    phase: 'idle',
    endTimestampMs: null,
    todayKey: '2025-12-10',
    todayCompleted: false,
    glowPercentage: 0,
    glowTier: 'unlit',
    totalHours: 0,
  });
  await app.advance(1000);
  expect(app.widgetSnapshots).toHaveLength(1);
  await act(async () => app.triggerForeground());
  expect(app.widgetSnapshots).toHaveLength(2);
  await app.advance(9 * 3600_000);
  expect(app.latest()?.todayKey).toBe('2025-12-11');
});

test('Sitting changes publish corrected deadlines, pauses, resume and reset', async () => {
  const app = await mount();
  await app.press(primary);
  expect(app.latest()).toMatchObject({
    phase: 'running',
    endTimestampMs: start + 3600000,
  });
  await app.advance(10000);
  expect(app.widgetSnapshots).toHaveLength(2);
  await app.press('subtract-five-minutes');
  expect(app.latest()?.endTimestampMs).toBe(start + 3300000);
  await app.press(primary);
  expect(app.latest()).toMatchObject({ phase: 'paused', endTimestampMs: null });
  const pausedCount = app.widgetSnapshots.length;
  await app.press('add-five-minutes');
  expect(app.widgetSnapshots).toHaveLength(pausedCount + 1);
  expect(app.latest()?.phase).toBe('paused');
  await app.advance(60000);
  await app.press(primary);
  expect(app.latest()).toMatchObject({
    phase: 'running',
    endTimestampMs: start + 3660000,
  });
  await act(async () => app.triggerNativePause(start + 70000));
  expect(app.latest()?.phase).toBe('paused');
  await app.press('reset-action-button');
  expect(app.latest()).toMatchObject({ phase: 'idle', endTimestampMs: null });
});

test('completion and undo refresh Glow and Lifetime Total together', async () => {
  const app = await mount();
  await app.press(primary);
  await app.advance(3600000);
  expect(app.latest()).toMatchObject({
    phase: 'completed',
    todayCompleted: true,
    endTimestampMs: null,
    glowPercentage: 8,
    glowTier: 'spark',
    totalHours: 1,
  });
  await app.press('undo-today-button');
  await app.press('dialog-confirm-button');
  expect(app.latest()).toEqual(app.widgetSnapshots[0]);
});

test('opening Home from the widget dismisses Settings without starting a Sitting', async () => {
  const app = await mount();
  await app.press('header-settings-button');
  expect(queryByTestId(renderer.root, 'settings-title')).not.toBeNull();
  await act(async () => app.tapWidget());
  expect(queryByTestId(renderer.root, 'settings-title')).toBeNull();
  expect(queryByTestId(renderer.root, primary)).not.toBeNull();
  expect(app.startTimerCalls).toEqual([]);
});
