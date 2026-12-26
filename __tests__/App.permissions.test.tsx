import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { loadPersistedState } from '../src/storage/mmkv';
import {
  createInMemoryStorage,
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
  queryByTestId,
} from './helpers/createTestEnv';

describe('Slice 10: Notification Permission Pre-Prompt Flow', () => {
  test('Android 13+ first start shows pre-prompt, یادآوری کن requests permission and starts Sitting even if denied, never nags again', async () => {
    const storage = createInMemoryStorage();
    const testEnv = createTestEnv({
      androidApiLevel: 34,
      notificationPermissionGranted: false,
      permissionRequestResult: false, // user denies system dialog
      storage,
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    await pressTestId(renderer.root, 'primary-action-button');
    expect(
      queryByTestId(renderer.root, 'notification-preprompt-dialog'),
    ).not.toBeNull();
    expect(getTextContent(findByTestId(renderer.root, 'dialog-title'))).toBe(
      'پایان یه ساعت رو یادت بیاریم؟',
    );
    expect(getTextContent(findByTestId(renderer.root, 'dialog-body'))).toBe(
      'وقتی گوشی رو می‌ذاری کنار، روزنه توی پس‌زمینه می‌شماره و پایان یه ساعت با یه زنگ آروم یادت میاره.',
    );
    expect(
      getTextContent(findByTestId(renderer.root, 'dialog-cancel-button')),
    ).toBe('فعلاً نه');

    // Accept pre-prompt -> requests system permission, starts Sitting anyway
    await pressTestId(renderer.root, 'dialog-confirm-button');
    expect(
      queryByTestId(renderer.root, 'notification-preprompt-dialog'),
    ).toBeNull();
    expect(testEnv.requestPermissionCalls()).toBe(1);
    expect(loadPersistedState(storage).notificationPrePromptShown).toBe(true);
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('وقفه');

    // Pause and resume -> never nags again
    await pressTestId(renderer.root, 'primary-action-button');
    await pressTestId(renderer.root, 'primary-action-button');
    expect(
      queryByTestId(renderer.root, 'notification-preprompt-dialog'),
    ).toBeNull();
    expect(testEnv.requestPermissionCalls()).toBe(1);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('tapping بماند skips system dialog, sets flag, and starts Sitting immediately', async () => {
    const storage = createInMemoryStorage();
    const testEnv = createTestEnv({
      androidApiLevel: 33,
      notificationPermissionGranted: false,
      storage,
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    await pressTestId(renderer.root, 'primary-action-button');
    expect(
      queryByTestId(renderer.root, 'notification-preprompt-dialog'),
    ).not.toBeNull();

    await pressTestId(renderer.root, 'dialog-cancel-button');
    expect(
      queryByTestId(renderer.root, 'notification-preprompt-dialog'),
    ).toBeNull();
    expect(testEnv.requestPermissionCalls()).toBe(0);
    expect(loadPersistedState(storage).notificationPrePromptShown).toBe(true);
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('وقفه');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('skips pre-prompt when already granted or below Android 13', async () => {
    const envGranted = createTestEnv({
      androidApiLevel: 34,
      notificationPermissionGranted: true,
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={envGranted.env} />);
    });
    await pressTestId(renderer.root, 'primary-action-button');
    expect(
      queryByTestId(renderer.root, 'notification-preprompt-dialog'),
    ).toBeNull();
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('وقفه');
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });

    const envApi31 = createTestEnv({
      androidApiLevel: 31,
      notificationPermissionGranted: false,
    });
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={envApi31.env} />);
    });
    await pressTestId(renderer.root, 'primary-action-button');
    expect(
      queryByTestId(renderer.root, 'notification-preprompt-dialog'),
    ).toBeNull();
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('وقفه');
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
