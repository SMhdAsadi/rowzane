import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { savePersistedState } from '../src/storage/mmkv';
import {
  createInMemoryStorage,
  createTestEnv,
  findByTestId,
  pressTestId,
} from './helpers/createTestEnv';

describe('Slice 09: Shamsi Heatmap Weekly History Grid', () => {
  test('renders tile states (completed, today-incomplete, missed, future) and updates live on completion', async () => {
    const storage = createInMemoryStorage();
    savePersistedState(storage, {
      schemaVersion: 1,
      completedDays: ['2025-12-08'], // Monday completed
      activeDay: null,
      notificationPrePromptShown: true,
      welcomeShown: true,
    });

    // 2025-12-10 is Wednesday
    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
      storage,
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    const getTileState = (key: string) =>
      findByTestId(renderer.root, `heatmap-cell-${key}`).props.accessibilityHint;

    expect(getTileState('2025-12-08')).toBe('completed');
    expect(getTileState('2025-12-09')).toBe('missed');
    expect(getTileState('2025-12-10')).toBe('today-incomplete');
    expect(getTileState('2025-12-11')).toBe('future');

    // Complete today's Daily Hour -> today's tile turns completed immediately
    await pressTestId(renderer.root, 'primary-action-button');
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(3600 * 1000);
    });

    expect(getTileState('2025-12-10')).toBe('completed');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
