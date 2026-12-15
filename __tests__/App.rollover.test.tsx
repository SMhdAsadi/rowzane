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
} from './helpers/createTestEnv';

describe('Slice 06: 04:00 Logical Day Rollover and Sitting Anchoring', () => {
  test('Sitting started at 03:30 stays anchored past 04:00 and credits yesterday on completion at 04:30', async () => {
    const storage = createInMemoryStorage();
    const t0330 = new Date(2025, 11, 10, 3, 30, 0).getTime(); // 18 Azar (2025-12-09)
    const testEnv = createTestEnv({ initialNowMs: t0330, storage });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    expect(
      getTextContent(findByTestId(renderer.root, 'header-shamsi-date')),
    ).toBe('۱۸ آذر');

    await pressTestId(renderer.root, 'primary-action-button');

    // Cross 04:00 to 04:15 -> still anchored to 18 Azar
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(45 * 60 * 1000);
    });
    expect(
      getTextContent(findByTestId(renderer.root, 'header-shamsi-date')),
    ).toBe('۱۸ آذر');
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۱۵:۰۰',
    );

    // Reach 04:30 (60m total) -> 18 Azar completed, transitions immediately to 19 Azar idle
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(15 * 60 * 1000);
    });
    expect(loadPersistedState(storage).completedDays).toEqual(['2025-12-09']);
    expect(
      getTextContent(findByTestId(renderer.root, 'header-shamsi-date')),
    ).toBe('۱۹ آذر');
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۶۰:۰۰',
    );
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('آغاز');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('Sitting started at 03:30 and paused at 04:10 discards yesterday partial and opens today idle', async () => {
    const storage = createInMemoryStorage();
    const t0330 = new Date(2025, 11, 10, 3, 30, 0).getTime();
    const testEnv = createTestEnv({ initialNowMs: t0330, storage });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    await pressTestId(renderer.root, 'primary-action-button');

    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(40 * 60 * 1000); // 04:10
    });

    await pressTestId(renderer.root, 'primary-action-button'); // درنگ
    expect(loadPersistedState(storage).completedDays).toEqual([]);
    expect(loadPersistedState(storage).activeDay).toBeNull();
    expect(
      getTextContent(findByTestId(renderer.root, 'header-shamsi-date')),
    ).toBe('۱۹ آذر');
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۶۰:۰۰',
    );
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('آغاز');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('leaving app open across 04:00 in completed state unlocks new Logical Day and updates Shamsi header', async () => {
    const storage = createInMemoryStorage();
    savePersistedState(storage, {
      ...createEmptyPersistedState(),
      completedDays: ['2025-12-09'],
      activeDay: null,
      notificationPrePromptShown: true,
      welcomeShown: true,
    });

    const t0359 = new Date(2025, 11, 10, 3, 59, 50).getTime();
    const testEnv = createTestEnv({ initialNowMs: t0359, storage });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    expect(
      getTextContent(findByTestId(renderer.root, 'header-shamsi-date')),
    ).toBe('۱۸ آذر');
    expect(getTextContent(findByTestId(renderer.root, 'completed-badge'))).toBe(
      'روزنهٔ امروزت روشن شد',
    );

    // Cross 04:00 -> automatic refresh without restart
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(15 * 1000); // 04:00:05
    });

    expect(
      getTextContent(findByTestId(renderer.root, 'header-shamsi-date')),
    ).toBe('۱۹ آذر');
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۶۰:۰۰',
    );
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('آغاز');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
