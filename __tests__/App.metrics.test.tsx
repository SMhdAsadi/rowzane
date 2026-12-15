import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { savePersistedState } from '../src/storage/mmkv';
import { createEmptyPersistedState } from '../src/storage/schema';
import {
  createInMemoryStorage,
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
  queryByTestId,
} from './helpers/createTestEnv';

describe('Slice 07: Streak and Best Streak Metric Card', () => {
  test('shows ۰ روز and hides بهترین on fresh install', async () => {
    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    expect(getTextContent(findByTestId(renderer.root, 'streak-value'))).toBe(
      '۰ روز پیوستگی',
    );
    expect(queryByTestId(renderer.root, 'best-streak-value')).toBeNull();
    expect(getTextContent(findByTestId(renderer.root, 'pace-value'))).toBe(
      'سنجش روند (۰ از ۷)',
    );

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('preserves streak while today is open and increments live on completion', async () => {
    const storage = createInMemoryStorage();
    savePersistedState(storage, {
      ...createEmptyPersistedState(),
      completedDays: ['2025-12-08', '2025-12-09'],
      activeDay: null,
      notificationPrePromptShown: true,
      welcomeShown: true,
    });

    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
      storage,
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    expect(getTextContent(findByTestId(renderer.root, 'streak-value'))).toBe(
      '۲ روز پیوستگی',
    );
    expect(queryByTestId(renderer.root, 'best-streak-value')).toBeNull();

    // Complete today's hour -> increments immediately to ۳ روز پیوستگی
    await pressTestId(renderer.root, 'primary-action-button');
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(3600 * 1000);
    });

    expect(getTextContent(findByTestId(renderer.root, 'streak-value'))).toBe(
      '۳ روز پیوستگی',
    );

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('shows muted بهترین: X روز only when bestStreak > currentStreak', async () => {
    const storage = createInMemoryStorage();
    savePersistedState(storage, {
      ...createEmptyPersistedState(),
      completedDays: ['2025-12-01', '2025-12-02', '2025-12-03', '2025-12-10'],
      activeDay: null,
      notificationPrePromptShown: true,
      welcomeShown: true,
    });

    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
      storage,
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    expect(getTextContent(findByTestId(renderer.root, 'streak-value'))).toBe(
      '۱ روز',
    );
    expect(
      getTextContent(findByTestId(renderer.root, 'best-streak-value')),
    ).toBe('بهترین: ۳ روز');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('updates pace card live on first completion (۰ از ۷ -> ۱ از ۷) and shows annualized pace after day 7', async () => {
    const storage = createInMemoryStorage();
    const testEnv1 = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
      storage,
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv1.env} />);
    });

    expect(getTextContent(findByTestId(renderer.root, 'pace-value'))).toBe(
      'سنجش روند (۰ از ۷)',
    );

    await pressTestId(renderer.root, 'primary-action-button');
    await ReactTestRenderer.act(async () => {
      testEnv1.advanceMs(3600 * 1000);
    });

    expect(getTextContent(findByTestId(renderer.root, 'pace-value'))).toBe(
      'سنجش روند (۱ از ۷)',
    );

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });

    // Day 8 with 4 completions in first 7 days -> round((4/7)*365) = 209 ساعت در سال
    savePersistedState(storage, {
      ...createEmptyPersistedState(),
      completedDays: ['2025-12-01', '2025-12-02', '2025-12-04', '2025-12-06'],
      activeDay: null,
      notificationPrePromptShown: true,
      welcomeShown: true,
    });
    const testEnv2 = createTestEnv({
      initialNowMs: new Date(2025, 11, 8, 10, 0, 0).getTime(),
      storage,
    });
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv2.env} />);
    });

    expect(getTextContent(findByTestId(renderer.root, 'pace-value'))).toBe(
      '۲۰۹ ساعت در سال',
    );

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
