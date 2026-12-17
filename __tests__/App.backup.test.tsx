import React from 'react';
import ReactTestRenderer, { ReactTestInstance } from 'react-test-renderer';
import App from '../App';
import { loadPersistedState, savePersistedState } from '../src/storage/mmkv';
import { createEmptyPersistedState } from '../src/storage/schema';
import {
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
  queryByTestId,
} from './helpers/createTestEnv';
import { expectRooznegarGlow } from './helpers/expectRooznegarGlow';

async function withBackupSettings(
  run: (
    root: ReactTestInstance,
    controls: ReturnType<typeof createTestEnv>,
  ) => Promise<void>,
) {
  const controls = createTestEnv();
  savePersistedState(controls.storage, {
    ...createEmptyPersistedState(),
    welcomeShown: true,
    completedDays: ['2025-12-09'],
    activeDay: {
      logicalDayKey: '2025-12-10',
      accumulatedSeconds: 120,
      activeSittingStartMs: null,
    },
  });
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App env={controls.env} />);
  });

  try {
    await pressTestId(renderer.root, 'header-settings-button');
    await run(renderer.root, controls);
  } finally {
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  }
}

const dialogBody = (root: ReactTestInstance) =>
  getTextContent(findByTestId(root, 'dialog-body'));

test('exports the completed history through the picker and confirms the save', async () => {
  await withBackupSettings(async (root, { env }) => {
    const exportFile = jest
      .fn<Promise<boolean>, [string, string]>()
      .mockResolvedValue(true);
    env.backup.exportJsonFile = exportFile;

    await pressTestId(root, 'settings-backup-export-button');
    expect(exportFile).toHaveBeenCalledWith(
      'rowzane-backup-2025-12-10.json',
      expect.any(String),
    );
    expect(JSON.parse(exportFile.mock.calls[0][1])).toEqual({
      app: 'rowzane',
      backupVersion: 1,
      exportedAt: new Date(env.clock.nowMs()).toISOString(),
      completedDays: ['2025-12-09'],
    });
    expect(dialogBody(root)).toBe('فایل پشتیبان ذخیره شد.');
  });
});

const exportButton = 'settings-backup-export-button';
const restoreButton = 'settings-backup-restore-button';

function backupJson(completedDays: string[]) {
  return JSON.stringify({
    app: 'rowzane',
    backupVersion: 1,
    exportedAt: '2025-12-10T12:00:00.000Z',
    completedDays,
  });
}

test('silently leaves history alone when either picker is cancelled', async () => {
  await withBackupSettings(async (root, { storage }) => {
    const before = storage.snapshot();
    await pressTestId(root, exportButton);
    expect(queryByTestId(root, 'dialog-body')).toBeNull();
    await pressTestId(root, restoreButton);
    expect(queryByTestId(root, 'dialog-body')).toBeNull();
    expect(storage.snapshot()).toEqual(before);
  });
});

test.each([
  ['{broken', 'این فایل پشتیبانِ روزنه نیست.'],
  [
    backupJson(['2025-12-09', '2025-12-09']),
    'همهٔ روزهای این پشتیبان همین حالا در روزنگارت هست.',
  ],
])(
  'explains why nothing changed after choosing %s',
  async (content, message) => {
    await withBackupSettings(async (root, { env, storage }) => {
      env.backup.pickAndReadJsonFile = async () => content;
      const before = storage.snapshot();
      await pressTestId(root, restoreButton);
      expect(dialogBody(root)).toBe(message);
      expect(getTextContent(findByTestId(root, 'dialog-confirm-button'))).toBe(
        'فهمیدم',
      );
      await pressTestId(root, 'dialog-confirm-button');
      expect(queryByTestId(root, 'dialog-body')).toBeNull();
      expect(storage.snapshot()).toEqual(before);
    });
  },
);

test('merges only on confirmation, clears today’s paused Sitting, and refreshes Rooznegar', async () => {
  await withBackupSettings(async (root, controls) => {
    const { env, storage, stopTimerCount, widgetSnapshots } = controls;
    env.backup.pickAndReadJsonFile = async () =>
      backupJson(['2025-12-08', '2025-12-10', '2025-12-10']);
    const before = storage.snapshot();

    await pressTestId(root, restoreButton);
    expect(dialogBody(root)).toBe(
      '۲ روز روشن در این فایل است؛ ۲ روز تازه به روزنگارت افزوده می‌شود.',
    );
    expect(getTextContent(findByTestId(root, 'dialog-confirm-button'))).toBe(
      'بازیابی',
    );
    expect(getTextContent(findByTestId(root, 'dialog-cancel-button'))).toBe(
      'بستن',
    );
    expect(storage.snapshot()).toEqual(before);
    await pressTestId(root, 'dialog-cancel-button');
    expect(storage.snapshot()).toEqual(before);
    expect(stopTimerCount()).toBe(0);

    await pressTestId(root, restoreButton);
    await pressTestId(root, 'dialog-confirm-button');
    expect(loadPersistedState(storage)).toMatchObject({
      completedDays: ['2025-12-08', '2025-12-09', '2025-12-10'],
      activeDay: null,
    });
    expect(stopTimerCount()).toBe(1);
    expect(widgetSnapshots.at(-1)).toMatchObject({
      phase: 'completed',
      glowPercentage: 23,
      glowTier: 'spark',
      totalHours: 3,
    });

    await pressTestId(root, 'screen-back-button');
    expect(findByTestId(root, 'completed-badge')).toBeDefined();
    expect(getTextContent(findByTestId(root, 'glow-value'))).toBe('فروغ ۲۳٪');
    await pressTestId(root, 'home-proof-card');
    expect(getTextContent(findByTestId(root, 'rooznegar-lifetime-value'))).toBe(
      '۳ ساعت',
    );
    await ReactTestRenderer.act(async () => {
      await new Promise<void>(resolve =>
        requestAnimationFrame(() => resolve()),
      );
    });
    await pressTestId(root, 'rooznegar-heatmap-cell-2025-12-08');
    expect(getTextContent(findByTestId(root, 'heatmap-peek-status'))).toBe(
      'روز روشن',
    );
  });
});

test('restoring a longer history replaces calibration with the updated Glow tier', async () => {
  await withBackupSettings(async (root, { env }) => {
    env.backup.pickAndReadJsonFile = async () =>
      backupJson([
        '2025-12-01',
        '2025-12-02',
        '2025-12-03',
        '2025-12-08',
        '2025-12-10',
      ]);
    await pressTestId(root, restoreButton);
    await pressTestId(root, 'dialog-confirm-button');
    await pressTestId(root, 'screen-back-button');
    expect(getTextContent(findByTestId(root, 'glow-value'))).toBe('۳۵٪');
    expect(getTextContent(findByTestId(root, 'glow-tier'))).toBe('گرم');
    await pressTestId(root, 'home-proof-card');
    expectRooznegarGlow(root, '۳۵٪', 'گرم');
  });
});

test('keeps today’s paused Sitting when restoring only older days', async () => {
  await withBackupSettings(async (root, { env, storage, stopTimerCount }) => {
    env.backup.pickAndReadJsonFile = async () =>
      backupJson(['2025-12-08', '2025-12-09']);
    const { activeDay } = loadPersistedState(storage);
    await pressTestId(root, restoreButton);
    expect(dialogBody(root)).toBe(
      '۲ روز روشن در این فایل است؛ ۱ روز تازه به روزنگارت افزوده می‌شود.',
    );
    await pressTestId(root, 'dialog-confirm-button');
    expect(loadPersistedState(storage).activeDay).toEqual(activeDay);
    expect(stopTimerCount()).toBe(0);
  });
});

test('shows file errors and lets the user retry', async () => {
  await withBackupSettings(async (root, { env, storage }) => {
    const before = storage.snapshot();
    const fileError = async () => {
      throw new Error('Document unavailable');
    };
    env.backup.exportJsonFile = fileError;
    env.backup.pickAndReadJsonFile = fileError;

    await pressTestId(root, exportButton);
    expect(dialogBody(root)).toBe('نتوانستیم فایل پشتیبان را ذخیره کنیم.');
    await pressTestId(root, 'dialog-confirm-button');
    await pressTestId(root, restoreButton);
    expect(dialogBody(root)).toBe('نتوانستیم فایل پشتیبان را بخوانیم.');
    await pressTestId(root, 'dialog-confirm-button');

    env.backup.pickAndReadJsonFile = async () => {
      throw Object.assign(new Error('Backup is too large'), {
        code: 'backup_too_large',
      });
    };
    await pressTestId(root, restoreButton);
    expect(dialogBody(root)).toBe('این فایل پشتیبانِ روزنه نیست.');
    await pressTestId(root, 'dialog-confirm-button');

    env.backup.exportJsonFile = async () => true;
    await pressTestId(root, exportButton);
    expect(dialogBody(root)).toBe('فایل پشتیبان ذخیره شد.');
    expect(storage.snapshot()).toEqual(before);
  });
});

test('restores early Gregorian days without losing the current Heatmap or inflating Glow', async () => {
  await withBackupSettings(async (root, { env }) => {
    env.backup.pickAndReadJsonFile = async () =>
      backupJson(['0099-12-31', '0100-01-01']);
    await pressTestId(root, restoreButton);
    await pressTestId(root, 'dialog-confirm-button');
    await pressTestId(root, 'screen-back-button');
    await pressTestId(root, 'home-proof-card');
    await ReactTestRenderer.act(async () => {
      await new Promise<void>(resolve =>
        requestAnimationFrame(() => resolve()),
      );
    });
    expect(getTextContent(findByTestId(root, 'rooznegar-lifetime-value'))).toBe(
      '۳ ساعت',
    );
    expectRooznegarGlow(root, '۸٪', 'سوسو');
    await pressTestId(root, 'rooznegar-heatmap-cell-2025-12-09');
    expect(getTextContent(findByTestId(root, 'heatmap-peek-status'))).toBe(
      'روز روشن',
    );
  });
});
