import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import App from '../App';
import { addDaysToLogicalDayKey } from '../src/domain/logicalDay';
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

const TODAY_MS = new Date(2025, 11, 10, 19, 0, 0).getTime();
const TODAY_KEY = '2025-12-10';

describe('Tickets 05 & 06: Offline Share Card preview and Home milestone cue', () => {
  test('hides Share button on Rooznegar when user has zero Completed Days', async () => {
    const { env } = createTestEnv({ initialNowMs: TODAY_MS });
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(<App env={env} />);
    });

    try {
      await pressTestId(renderer.root, 'home-proof-card');
      expect(findByTestId(renderer.root, 'rooznegar-screen')).toBeDefined();
      expect(queryByTestId(renderer.root, 'rooznegar-share-button')).toBeNull();
    } finally {
      await act(async () => renderer.unmount());
    }
  });

  test('opens WYSIWYG Share Card preview from Rooznegar, toggles 4:5 and 9:16, and invokes native share', async () => {
    const storage = createInMemoryStorage();
    savePersistedState(storage, {
      ...createEmptyPersistedState(),
      completedDays: ['2025-12-08', '2025-12-09', '2025-12-10'],
      welcomeShown: true,
      notificationPrePromptShown: true,
    });

    const controls = createTestEnv({ initialNowMs: TODAY_MS, storage });
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(<App env={controls.env} />);
    });

    try {
      await pressTestId(renderer.root, 'home-proof-card');
      await pressTestId(renderer.root, 'rooznegar-share-button');
      await act(async () => {
        await Promise.resolve();
      });

      expect(
        findByTestId(renderer.root, 'share-card-preview-modal'),
      ).toBeDefined();
      expect(controls.sharePreviewCalls).toHaveLength(1);
      expect(controls.sharePreviewCalls[0].aspect).toBe('4:5');
      expect(
        findByTestId(renderer.root, 'share-preview-image').props.source.uri,
      ).toContain('4:5');

      // Switch to 9:16 story format -> re-renders native preview
      await pressTestId(renderer.root, 'share-aspect-9-16');
      await act(async () => {
        await Promise.resolve();
      });
      expect(controls.sharePreviewCalls).toHaveLength(2);
      expect(controls.sharePreviewCalls[1].aspect).toBe('9:16');
      expect(
        findByTestId(renderer.root, 'share-preview-image').props.source.uri,
      ).toContain('9:16');

      // Submit share -> forwards exact 9:16 payload to native FileProvider share
      await pressTestId(renderer.root, 'share-preview-submit-button');
      expect(controls.shareCardCalls).toHaveLength(1);
      expect(controls.shareCardCalls[0].payload.aspect).toBe('9:16');
      expect(controls.shareCardCalls[0].chooserTitle).toBe(
        'اشتراک‌گذاری قابِ روزنه',
      );

      // Close modal
      await pressTestId(renderer.root, 'share-preview-close-button');
      expect(
        queryByTestId(renderer.root, 'share-card-preview-modal'),
      ).toBeNull();
    } finally {
      await act(async () => renderer.unmount());
    }
  });

  test('shows Home milestone share cue only on exact Completed Day milestones, not on routine or radiant-only days, and hides after undo', async () => {
    // 1. Radiant-only non-milestone day (31 consecutive days -> Glow 93% radiant, NOT a milestone)
    const radiantStorage = createInMemoryStorage();
    const thirtyOneDays = Array.from({ length: 31 }, (_, i) =>
      addDaysToLogicalDayKey(TODAY_KEY, -(30 - i)),
    );
    savePersistedState(radiantStorage, {
      ...createEmptyPersistedState(),
      completedDays: thirtyOneDays,
      welcomeShown: true,
      notificationPrePromptShown: true,
    });
    const radiantEnv = createTestEnv({
      initialNowMs: TODAY_MS,
      storage: radiantStorage,
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(<App env={radiantEnv.env} />);
    });
    try {
      expect(findByTestId(renderer.root, 'completed-badge')).toBeDefined();
      expect(queryByTestId(renderer.root, 'milestone-share-button')).toBeNull();
      expect(findByTestId(renderer.root, 'undo-today-button')).toBeDefined();
    } finally {
      await act(async () => renderer.unmount());
    }

    // 2. Exact 7-day milestone completion -> shows quiet share cue alongside undo, opens milestone preview, clears on undo
    const milestoneStorage = createInMemoryStorage();
    const sevenDays = Array.from({ length: 7 }, (_, i) =>
      addDaysToLogicalDayKey(TODAY_KEY, -(6 - i)),
    );
    savePersistedState(milestoneStorage, {
      ...createEmptyPersistedState(),
      completedDays: sevenDays,
      welcomeShown: true,
      notificationPrePromptShown: true,
    });
    const milestoneEnv = createTestEnv({
      initialNowMs: TODAY_MS,
      storage: milestoneStorage,
    });

    await act(async () => {
      renderer = ReactTestRenderer.create(<App env={milestoneEnv.env} />);
    });
    try {
      expect(findByTestId(renderer.root, 'completed-badge')).toBeDefined();
      expect(
        getTextContent(findByTestId(renderer.root, 'milestone-share-button')),
      ).toBe('اشتراک‌گذاری');
      expect(findByTestId(renderer.root, 'undo-today-button')).toBeDefined();

      // Open milestone preview from Home
      await pressTestId(renderer.root, 'milestone-share-button');
      await act(async () => {
        await Promise.resolve();
      });
      expect(
        findByTestId(renderer.root, 'share-card-preview-modal'),
      ).toBeDefined();
      expect(milestoneEnv.sharePreviewCalls[0].headerKind).toBe('milestone');
      expect(milestoneEnv.sharePreviewCalls[0].headerBadge).toBe('۷ روز روشن');

      await pressTestId(renderer.root, 'share-preview-close-button');

      // Same-day undo drops total to 6 -> cue disappears cleanly
      await pressTestId(renderer.root, 'undo-today-button');
      await pressTestId(renderer.root, 'dialog-confirm-button');
      expect(queryByTestId(renderer.root, 'milestone-share-button')).toBeNull();
    } finally {
      await act(async () => renderer.unmount());
    }
  });
});
