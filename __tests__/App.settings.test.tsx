import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { PERSISTED_STATE_KEY } from '../src/storage/schema';
import {
  createInMemoryStorage,
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
  queryByTestId,
} from './helpers/createTestEnv';

test.each([false, true])(
  'defaults screen awake to off and persists changes across restarts (upgrade=%s)',
  async upgrade => {
    const storage = createInMemoryStorage(
      upgrade
        ? {
            [PERSISTED_STATE_KEY]: JSON.stringify({
              schemaVersion: 1,
              completedDays: ['2025-12-09'],
              activeDay: null,
              notificationPrePromptShown: false,
            }),
          }
        : {},
    );
    const options = { storage, welcomeShown: false };
    const status = (root: ReactTestRenderer.ReactTestInstance) =>
      getTextContent(findByTestId(root, 'settings-keep-screen-awake-status'));
    const buttonTestID = 'settings-keep-screen-awake-button';

    await withSettings(options, async root => {
      expect(status(root)).toBe('خاموش');
      expect(findByTestId(root, buttonTestID).props.accessibilityLabel).toBe(
        'روشن موندن صفحه',
      );
      await pressTestId(root, buttonTestID);
      expect(status(root)).toBe('روشن');
    });
    await withSettings(options, async root => {
      expect(status(root)).toBe('روشن');
      await pressTestId(root, buttonTestID);
      expect(status(root)).toBe('خاموش');
    });
    await withSettings(options, async root => {
      expect(status(root)).toBe('خاموش');
    });
  },
);

async function withSettings(
  options: Parameters<typeof createTestEnv>[0],
  run: (
    root: ReactTestRenderer.ReactTestInstance,
    controls: ReturnType<typeof createTestEnv>,
  ) => Promise<void>,
) {
  const controls = createTestEnv(options);
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App env={controls.env} />);
  });

  try {
    if (queryByTestId(renderer.root, 'welcome-enter-button')) {
      await pressTestId(renderer.root, 'welcome-enter-button');
    }
    await pressTestId(renderer.root, 'header-settings-button');
    await run(renderer.root, controls);
  } finally {
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  }
}

function notificationStatus(root: ReactTestRenderer.ReactTestInstance) {
  return getTextContent(findByTestId(root, 'settings-notification-status'));
}

test('updates the notification status when returning from Android', async () => {
  await withSettings({ androidApiLevel: 32 }, async (root, controls) => {
    const { setPermissionGranted, triggerForeground } = controls;
    expect(notificationStatus(root)).toBe('روشن');
    await ReactTestRenderer.act(async () => {
      setPermissionGranted(false);
      triggerForeground();
    });
    expect(notificationStatus(root)).toBe('خاموش');

    await pressTestId(root, 'screen-back-button');
    expect(queryByTestId(root, 'settings-title')).toBeNull();
  });
});

test('lets an Android 13+ user decline once and later grant from Settings', async () => {
  await withSettings(
    { notificationPermissionGranted: false, permissionRequestResult: false },
    async (root, controls) => {
      await pressTestId(root, 'settings-notification-button');
      expect(controls.requestPermissionCalls()).toBe(1);
      expect(controls.openNotificationSettingsCalls()).toBe(0);
      expect(notificationStatus(root)).toBe('خاموش');

      controls.setPermissionRequestResult(true);
      await pressTestId(root, 'settings-notification-button');
      expect(controls.requestPermissionCalls()).toBe(2);
      expect(controls.openNotificationSettingsCalls()).toBe(0);
      expect(notificationStatus(root)).toBe('روشن');
    },
  );
});

test('offers Android Settings without redirecting after an ambiguous permission result', async () => {
  await withSettings(
    { notificationPermissionGranted: false },
    async (root, controls) => {
      controls.setPermissionRequestResult('unconfirmed');
      await pressTestId(root, 'settings-notification-button');
      expect(controls.openNotificationSettingsCalls()).toBe(0);
      expect(notificationStatus(root)).toBe('خاموش');

      await pressTestId(root, 'settings-notification-system-button');
      expect(controls.openNotificationSettingsCalls()).toBe(1);
    },
  );
});

test('recovers a disabled completion channel without requesting app permission', async () => {
  await withSettings({}, async (root, controls) => {
    await ReactTestRenderer.act(async () => {
      controls.env.permissions.isCompletionChannelEnabled = async () => false;
      controls.triggerForeground();
    });
    expect(notificationStatus(root)).toBe('خاموش');
    await pressTestId(root, 'settings-notification-button');
    expect(controls.requestPermissionCalls()).toBe(0);
    expect(controls.openNotificationSettingsCalls()).toBe(1);
  });
});

test.each([
  { api: 33, enabled: true, blocked: false, requests: 0 },
  { api: 33, enabled: false, blocked: true, requests: 1 },
  { api: 32, enabled: false, blocked: false, requests: 0 },
])(
  'opens Android notification settings on API $api with enabled=$enabled and blocked=$blocked',
  async ({ api, enabled, blocked, requests }) => {
    await withSettings(
      { androidApiLevel: api, notificationPermissionGranted: enabled },
      async (root, controls) => {
        if (blocked) {
          controls.setPermissionRequestResult('never_ask_again');
        }
        await pressTestId(root, 'settings-notification-button');
        expect(controls.requestPermissionCalls()).toBe(requests);
        expect(controls.openNotificationSettingsCalls()).toBe(1);

        await ReactTestRenderer.act(async () => {
          controls.setPermissionGranted(!enabled);
          controls.triggerForeground();
        });
        expect(notificationStatus(root)).toBe(enabled ? 'خاموش' : 'روشن');
      },
    );
  },
);

test('shows the build version and opens the Guide & FAQ screen with a back header', async () => {
  await withSettings({}, async root => {
    const footer = getTextContent(findByTestId(root, 'settings-footer'));
    expect(footer).toContain('نسخه‌ی ۱.۴.۱');
    expect(footer).toContain('۱۰۰٪ آفلاین');

    await pressTestId(root, 'settings-rules-button');
    expect(getTextContent(findByTestId(root, 'guide-title'))).toBe(
      'راهنما و پرسش‌ها',
    );
    expect(findByTestId(root, 'guide-rule-0')).toBeDefined();
    expect(findByTestId(root, 'guide-glow-ladder')).toBeDefined();
    expect(queryByTestId(root, 'welcome-enter-button')).toBeNull();
    await pressTestId(root, 'screen-back-button');
    expect(queryByTestId(root, 'guide-title')).toBeNull();
    expect(findByTestId(root, 'settings-title')).toBeDefined();
  });
});
