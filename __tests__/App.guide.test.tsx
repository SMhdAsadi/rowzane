import React from 'react';
import { AccessibilityInfo, Animated } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { FA } from '../src/copy/fa';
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

// ADR-0006 & GLOSSARY.md banned/retired terms in Persian user copy.
const BANNED_PERSIAN_TERMS =
  /—|چانه|درنگ|بماند|نشست|نخست|آگاهت|بپرداز|سپری‌شده|سنجش روند|روز روزنه|روزِ روزنه|تداوم|ثبت|انصراف|لغو|رکورد|فعال|تقویم|پیوستگی|بهترین|کارت/;

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.flatMap(collectStrings);
  }
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(collectStrings);
  }
  return [];
}

describe('Ticket 02: Guide / FAQ screen and ADR-0006 vocabulary', () => {
  test('defaults interactive Glow ladder to the user’s live tier, switches tiers, and toggles FAQs', async () => {
    const storage = createInMemoryStorage();
    // 5 consecutive days -> Glow ~35% (warm / گرم)
    savePersistedState(storage, {
      ...createEmptyPersistedState(),
      completedDays: [
        '2025-12-05',
        '2025-12-06',
        '2025-12-07',
        '2025-12-08',
        '2025-12-09',
      ],
      activeDay: null,
      notificationPrePromptShown: true,
      welcomeShown: true,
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
      await pressTestId(renderer.root, 'header-settings-button');
      await pressTestId(renderer.root, 'settings-rules-button');

      const root = renderer.root;
      expect(findByTestId(root, 'guide-screen')).toBeDefined();
      expect(
        getTextContent(findByTestId(root, 'guide-glow-detail-title')),
      ).toBe('گرم');
      expect(
        getTextContent(findByTestId(root, 'guide-glow-current-badge')),
      ).toBe('سطح الان تو');
      expect(
        findByTestId(root, 'guide-glow-tier-warm').props.accessibilityState
          .selected,
      ).toBe(true);

      // Tap radiant tier -> detail panel updates and current badge hides
      await pressTestId(root, 'guide-glow-tier-radiant');
      expect(
        getTextContent(findByTestId(root, 'guide-glow-detail-title')),
      ).toBe('تابان');
      expect(
        getTextContent(findByTestId(root, 'guide-glow-detail-range')),
      ).toBe('۹۰–۱۰۰٪');
      expect(queryByTestId(root, 'guide-glow-current-badge')).toBeNull();

      // Collapsible FAQ expands and collapses cleanly
      expect(queryByTestId(root, 'guide-faq-answer-glow-decay')).toBeNull();
      await pressTestId(root, 'guide-faq-trigger-glow-decay');
      expect(
        findByTestId(root, 'guide-faq-trigger-glow-decay').props
          .accessibilityState.expanded,
      ).toBe(true);
      expect(
        getTextContent(findByTestId(root, 'guide-faq-answer-glow-decay')),
      ).toContain('۸ روز');

      await pressTestId(root, 'guide-faq-trigger-glow-decay');
      expect(queryByTestId(root, 'guide-faq-answer-glow-decay')).toBeNull();
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    }
  });

  test('skips Animated.timing when switching Glow ladder tiers under reduced motion', async () => {
    const isReduceMotionSpy = jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockResolvedValue(true);
    const listenerSpy = jest
      .spyOn(AccessibilityInfo, 'addEventListener')
      .mockReturnValue({ remove: jest.fn() });
    const timingSpy = jest.spyOn(Animated, 'timing');

    const { env } = createTestEnv();
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={env} />);
    });

    try {
      await pressTestId(renderer.root, 'header-settings-button');
      await pressTestId(renderer.root, 'settings-rules-button');
      await ReactTestRenderer.act(async () => {
        await Promise.resolve();
      });

      timingSpy.mockClear();
      await pressTestId(renderer.root, 'guide-glow-tier-radiant');
      expect(timingSpy).not.toHaveBeenCalled();
      expect(
        getTextContent(findByTestId(renderer.root, 'guide-glow-detail-title')),
      ).toBe('تابان');
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
      isReduceMotionSpy.mockRestore();
      listenerSpy.mockRestore();
      timingSpy.mockRestore();
    }
  });

  test('Guide, Welcome, Rooznegar, and Share Card copy strictly follow ADR-0006 and GLOSSARY.md vocabulary', () => {
    const allStrings = [
      ...collectStrings(FA.welcome),
      ...collectStrings(FA.guide),
      ...collectStrings(FA.rooznegar),
      ...collectStrings(FA.shareCard),
      FA.rooznegar.paceAnnualizedNote(30),
      FA.shareCard.milestoneDaysBadge(30),
      FA.shareCard.milestoneHoursBadge(100),
      FA.shareCard.glowSummary('تابان'),
    ];
    for (const copy of allStrings) {
      expect(copy).not.toMatch(BANNED_PERSIAN_TERMS);
    }
  });
});
