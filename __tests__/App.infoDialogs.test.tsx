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
  queryByTestId,
} from './helpers/createTestEnv';

describe('Opt-in Info Dialogs (فهمیدم)', () => {
  test('opens and dismisses about, streak, and calibration info dialogs with single فهمیدم button', async () => {
    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    // 1. Header brand -> about dialog
    await pressTestId(renderer.root, 'header-brand-button');
    expect(queryByTestId(renderer.root, 'info-dialog')).not.toBeNull();
    expect(getTextContent(findByTestId(renderer.root, 'dialog-title'))).toBe(
      'روزنه',
    );
    expect(getTextContent(findByTestId(renderer.root, 'dialog-body'))).toContain(
      'بی‌نیاز از اینترنت',
    );
    expect(
      getTextContent(findByTestId(renderer.root, 'dialog-confirm-button')),
    ).toBe('فهمیدم');
    expect(queryByTestId(renderer.root, 'dialog-cancel-button')).toBeNull();

    await pressTestId(renderer.root, 'dialog-confirm-button');
    expect(queryByTestId(renderer.root, 'info-dialog')).toBeNull();

    // 2. Streak card -> streak dialog (explains 04:00 Logical Day)
    await pressTestId(renderer.root, 'streak-card');
    expect(queryByTestId(renderer.root, 'info-dialog')).not.toBeNull();
    expect(getTextContent(findByTestId(renderer.root, 'dialog-title'))).toBe(
      'پیوستگی',
    );
    expect(getTextContent(findByTestId(renderer.root, 'dialog-body'))).toContain(
      '۴ بامداد',
    );
    await pressTestId(renderer.root, 'dialog-confirm-button');
    expect(queryByTestId(renderer.root, 'info-dialog')).toBeNull();

    // 3. Pace card during calibration -> calibration dialog
    await pressTestId(renderer.root, 'pace-card');
    expect(queryByTestId(renderer.root, 'info-dialog')).not.toBeNull();
    expect(getTextContent(findByTestId(renderer.root, 'dialog-title'))).toBe(
      'سنجش روند',
    );
    await pressTestId(renderer.root, 'dialog-confirm-button');
    expect(queryByTestId(renderer.root, 'info-dialog')).toBeNull();

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('shows annualized pace explanation after day 7 and disables info triggers in Focus Mode', async () => {
    const storage = createInMemoryStorage();
    savePersistedState(storage, {
      schemaVersion: 1,
      completedDays: ['2025-12-01', '2025-12-03', '2025-12-05'],
      activeDay: null,
      notificationPrePromptShown: true,
      welcomeShown: true,
    });

    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 8, 19, 0, 0).getTime(), // Day 8
      storage,
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    await pressTestId(renderer.root, 'pace-card');
    expect(getTextContent(findByTestId(renderer.root, 'dialog-title'))).toBe(
      'روند سالانه',
    );
    expect(getTextContent(findByTestId(renderer.root, 'dialog-body'))).toContain(
      '۳۰ روزِ گذشته',
    );
    await pressTestId(renderer.root, 'dialog-confirm-button');

    // Start Sitting -> Focus Mode disables brand and metric card triggers
    await pressTestId(renderer.root, 'primary-action-button');
    await pressTestId(renderer.root, 'header-brand-button');
    expect(queryByTestId(renderer.root, 'info-dialog')).toBeNull();
    await pressTestId(renderer.root, 'streak-card');
    expect(queryByTestId(renderer.root, 'info-dialog')).toBeNull();
    await pressTestId(renderer.root, 'pace-card');
    expect(queryByTestId(renderer.root, 'info-dialog')).toBeNull();

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
