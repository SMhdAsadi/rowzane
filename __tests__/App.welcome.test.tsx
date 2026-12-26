import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { RulesManifesto } from '../src/components/RulesManifesto';
import { loadPersistedState } from '../src/storage/mmkv';
import { PERSISTED_STATE_KEY } from '../src/storage/schema';
import {
  createInMemoryStorage,
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
  queryByTestId,
} from './helpers/createTestEnv';

describe('Ticket 02: First-Launch Welcome Screen and 1.0.0 Upgrade Detection', () => {
  test('fresh install launches onto Welcome screen with emblem, copy, four principles, and enter button', async () => {
    const { env } = createTestEnv({ welcomeShown: false });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={env} />);
    });

    try {
      const root = renderer.root;
      expect(findByTestId(root, 'welcome-screen')).toBeDefined();
      expect(findByTestId(root, 'welcome-amber-slit')).toBeDefined();
      expect(getTextContent(findByTestId(root, 'welcome-brand'))).toBe('روزنه');
      expect(getTextContent(findByTestId(root, 'welcome-headline'))).toBe(
        'یه روزنه‌ی امید برای خودت',
      );
      expect(getTextContent(findByTestId(root, 'welcome-subtitle'))).toContain(
        'آرزوهات',
      );
      expect(getTextContent(findByTestId(root, 'welcome-subtitle'))).toContain(
        'روزهای سخت',
      );
      const rule0 = getTextContent(findByTestId(root, 'welcome-rule-0'));
      expect(rule0).toContain('۶۰ دقیقه');
      expect(rule0).toContain('±۵');
      expect(rule0).toContain('از نو');
      expect(getTextContent(findByTestId(root, 'welcome-rule-1'))).toContain(
        'فروغ',
      );
      expect(findByTestId(root, 'welcome-glow-emblem')).toBeDefined();
      expect(getTextContent(findByTestId(root, 'welcome-rule-2'))).toContain(
        '۴ صبح',
      );
      expect(getTextContent(findByTestId(root, 'welcome-rule-2'))).toContain(
        'بعد از ۱۲ شب',
      );
      const rule3 = getTextContent(findByTestId(root, 'welcome-rule-3'));
      expect(rule3).toContain('رایگان');
      expect(rule3).toContain('بدون تبلیغ');
      expect(rule3).toContain('پشتیبان');
      expect(queryByTestId(root, 'welcome-rule-4')).toBeNull();
      expect(
        getTextContent(findByTestId(root, 'welcome-enter-button')),
      ).toBe('وارد روزنه شو');
      expect(queryByTestId(root, 'rowzane-screen')).toBeNull();
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    }
  });

  test('tapping وارد روزنه شو persists welcomeShown: true and resets stack to Home', async () => {
    const storage = createInMemoryStorage();
    const { env } = createTestEnv({ storage, welcomeShown: false });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={env} />);
    });

    try {
      expect(findByTestId(renderer.root, 'welcome-screen')).toBeDefined();
      await pressTestId(renderer.root, 'welcome-enter-button');

      expect(loadPersistedState(storage).welcomeShown).toBe(true);
      expect(findByTestId(renderer.root, 'rowzane-screen')).toBeDefined();
      expect(queryByTestId(renderer.root, 'welcome-screen')).toBeNull();
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    }

    // Subsequent launch opens directly onto Home without showing Welcome
    let secondRenderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      secondRenderer = ReactTestRenderer.create(<App env={env} />);
    });

    try {
      expect(findByTestId(secondRenderer.root, 'rowzane-screen')).toBeDefined();
      expect(queryByTestId(secondRenderer.root, 'welcome-screen')).toBeNull();
    } finally {
      await ReactTestRenderer.act(async () => {
        secondRenderer.unmount();
      });
    }
  });

  test('upgraded 1.0.0 install skips Welcome automatically and preserves all Completed Days', async () => {
    const storage = createInMemoryStorage({
      [PERSISTED_STATE_KEY]: JSON.stringify({
        schemaVersion: 1,
        completedDays: ['2025-12-08', '2025-12-09'],
        activeDay: null,
        notificationPrePromptShown: true,
      }),
    });
    const { env } = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
      storage,
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={env} />);
    });

    try {
      expect(findByTestId(renderer.root, 'rowzane-screen')).toBeDefined();
      expect(queryByTestId(renderer.root, 'welcome-screen')).toBeNull();
      expect(getTextContent(findByTestId(renderer.root, 'glow-value'))).toBe(
        'فروغ ۱۶٪',
      );
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    }
  });

  test('RulesManifesto renders read-only rules mode with RTL back button and no enter button', async () => {
    const onBack = jest.fn();

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <RulesManifesto mode="rules" onBack={onBack} />,
      );
    });

    try {
      const root = renderer.root;
      expect(findByTestId(root, 'rules-screen')).toBeDefined();
      expect(getTextContent(findByTestId(root, 'rules-title'))).toBe(
        'روزنه در یه نگاه',
      );
      expect(findByTestId(root, 'screen-back-button')).toBeDefined();
      expect(queryByTestId(root, 'welcome-enter-button')).toBeNull();
      expect(queryByTestId(root, 'welcome-settings-hint')).toBeNull();

      await pressTestId(root, 'screen-back-button');
      expect(onBack).toHaveBeenCalledTimes(1);
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    }
  });
});
