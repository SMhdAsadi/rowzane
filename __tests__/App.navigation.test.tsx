import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import {
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
  queryByTestId,
} from './helpers/createTestEnv';

test('opens Settings while the shared clock continues to update Home', async () => {
  const { env, advanceMs } = createTestEnv({
    initialNowMs: new Date(2025, 11, 10, 3, 59).getTime(),
  });
  const subscribeTick = jest.spyOn(env.clock, 'subscribeTick');
  const subscribeForeground = jest.spyOn(env.clock, 'subscribeForeground');
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App env={env} />);
  });

  try {
    expect(
      getTextContent(findByTestId(renderer.root, 'header-shamsi-date')),
    ).toBe('۱۸ آذر');
    await pressTestId(renderer.root, 'header-settings-button');
    expect(getTextContent(findByTestId(renderer.root, 'settings-title'))).toBe(
      'تنظیمات',
    );

    await ReactTestRenderer.act(async () => {
      advanceMs(2 * 60 * 1000);
    });
    await pressTestId(renderer.root, 'screen-back-button');
    expect(queryByTestId(renderer.root, 'settings-title')).toBeNull();
    expect(
      getTextContent(findByTestId(renderer.root, 'header-shamsi-date')),
    ).toBe('۱۹ آذر');
    expect(subscribeTick).toHaveBeenCalledTimes(1);
    expect(subscribeForeground).toHaveBeenCalledTimes(1);
  } finally {
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  }
});

test('locks the Settings control during Focus Mode and re-enables it when paused or completed', async () => {
  const { env, advanceMs } = createTestEnv();
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App env={env} />);
  });

  try {
    const settingsDisabled = () =>
      findByTestId(renderer.root, 'header-settings-button').props
        .accessibilityState.disabled;

    expect(settingsDisabled()).toBe(false);
    await pressTestId(renderer.root, 'primary-action-button');
    expect(settingsDisabled()).toBe(true);
    await pressTestId(renderer.root, 'header-settings-button');
    expect(queryByTestId(renderer.root, 'settings-title')).toBeNull();

    await ReactTestRenderer.act(async () => {
      advanceMs(60 * 1000);
    });
    await pressTestId(renderer.root, 'primary-action-button');
    expect(settingsDisabled()).toBe(false);

    await pressTestId(renderer.root, 'primary-action-button');
    await ReactTestRenderer.act(async () => {
      advanceMs(59 * 60 * 1000);
    });
    expect(settingsDisabled()).toBe(false);
    await pressTestId(renderer.root, 'header-settings-button');
    expect(findByTestId(renderer.root, 'settings-title')).toBeDefined();
  } finally {
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  }
});

test.each([true, false])(
  'leaves Home idle when the permission check returns %s after opening Settings',
  async granted => {
    const { env, startTimerCalls } = createTestEnv();
    let resolvePermission!: (granted: boolean) => void;
    const permissionCheck = new Promise<boolean>(resolve => {
      resolvePermission = resolve;
    });
    env.permissions.hasNotificationPermission = () => permissionCheck;

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={env} />);
    });

    try {
      await pressTestId(renderer.root, 'primary-action-button');
      await pressTestId(renderer.root, 'header-settings-button');
      await ReactTestRenderer.act(async () => {
        resolvePermission(granted);
      });

      expect(findByTestId(renderer.root, 'settings-title')).toBeDefined();
      expect(startTimerCalls).toEqual([]);
      expect(
        queryByTestId(renderer.root, 'notification-preprompt-dialog'),
      ).toBeNull();

      await pressTestId(renderer.root, 'screen-back-button');
      expect(
        getTextContent(findByTestId(renderer.root, 'primary-action-button')),
      ).toBe('آغاز');
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    }
  },
);
