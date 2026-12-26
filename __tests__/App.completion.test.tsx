import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { loadPersistedState, savePersistedState } from '../src/storage/mmkv';
import { createEmptyPersistedState } from '../src/storage/schema';
import {
  createInMemoryStorage,
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
  queryByTestId,
} from './helpers/createTestEnv';

describe('Slice 05: Binary Daily Hour Completion', () => {
  test('completes live at 60:00, records completedDays, lifts Focus Mode, and locks until next Logical Day', async () => {
    const storage = createInMemoryStorage();
    const t0 = new Date(2025, 11, 10, 19, 0, 0).getTime();
    const env1 = createTestEnv({ initialNowMs: t0, storage });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={env1.env} />);
    });

    await pressTestId(renderer.root, 'primary-action-button');

    // Advance exactly 3600 seconds
    await ReactTestRenderer.act(async () => {
      env1.advanceMs(3600 * 1000);
    });

    expect(queryByTestId(renderer.root, 'countdown-display')).toBeNull();
    expect(findByTestId(renderer.root, 'amber-slit').props.accessibilityValue.now).toBe(
      100,
    );
    expect(
      renderer.root.findAll(
        node =>
          node.props?.testID === 'completed-badge' &&
          typeof node.type === 'string',
      ),
    ).toHaveLength(1);
    expect(getTextContent(findByTestId(renderer.root, 'completed-badge'))).toBe(
      'روزنه‌ی امروزت روشن شد',
    );
    expect(queryByTestId(renderer.root, 'primary-action-button')).toBeNull();
    expect(queryByTestId(renderer.root, 'reset-action-button')).toBeNull();
    expect(env1.completeTimerCount()).toBe(1);
    expect(
      findByTestId(renderer.root, 'focus-dim-top').props.accessibilityState.disabled,
    ).toBe(false);

    const persisted = loadPersistedState(storage);
    expect(persisted.completedDays).toEqual(['2025-12-10']);
    expect(persisted.activeDay).toBeNull();

    // Cold restart later same Logical Day preserves locked completed state
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
    const env2 = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 23, 45, 0).getTime(),
      storage,
    });
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={env2.env} />);
    });

    expect(queryByTestId(renderer.root, 'countdown-display')).toBeNull();
    expect(
      renderer.root.findAll(
        node =>
          node.props?.testID === 'completed-badge' &&
          typeof node.type === 'string',
      ),
    ).toHaveLength(1);
    expect(getTextContent(findByTestId(renderer.root, 'completed-badge'))).toBe(
      'روزنه‌ی امروزت روشن شد',
    );
    expect(queryByTestId(renderer.root, 'primary-action-button')).toBeNull();
    expect(env2.completeTimerCount()).toBe(0);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('auto-completes unattended on cold launch when > 60 minutes elapsed and deduplicates completedDays', async () => {
    const storage = createInMemoryStorage();
    savePersistedState(storage, {
      ...createEmptyPersistedState(),
      completedDays: ['2025-12-09', '2025-12-10'],
      activeDay: {
        logicalDayKey: '2025-12-10',
        accumulatedSeconds: 600,
        activeSittingStartMs: new Date(2025, 11, 10, 18, 0, 0).getTime(),
      },
      notificationPrePromptShown: true,
      welcomeShown: true,
    });

    // Cold launch 90 minutes later
    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 30, 0).getTime(),
      storage,
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    expect(queryByTestId(renderer.root, 'countdown-display')).toBeNull();
    expect(queryByTestId(renderer.root, 'primary-action-button')).toBeNull();
    expect(
      renderer.root.findAll(
        node =>
          node.props?.testID === 'completed-badge' &&
          typeof node.type === 'string',
      ),
    ).toHaveLength(1);
    expect(getTextContent(findByTestId(renderer.root, 'completed-badge'))).toBe(
      'روزنه‌ی امروزت روشن شد',
    );
    expect(testEnv.completeTimerCount()).toBe(1);
    expect(testEnv.stopTimerCount()).toBe(0);
    const persisted = loadPersistedState(storage);
    expect(persisted.completedDays).toEqual(['2025-12-09', '2025-12-10']);
    expect(persisted.activeDay).toBeNull();

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
