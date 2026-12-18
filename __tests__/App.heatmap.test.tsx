import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { FA } from '../src/copy/fa';
import { savePersistedState } from '../src/storage/mmkv';
import { createEmptyPersistedState } from '../src/storage/schema';
import { COLORS } from '../src/theme/tokens';
import {
  createInMemoryStorage,
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
  queryByTestId,
} from './helpers/createTestEnv';

describe('Ticket 06: Home Dynamic Bottom Anchor (7-Day Strip to Cohesive 1-Month Card)', () => {
  test('renders Day-0 7-day calibration strip with RTL weekday labels, today amber outline, and live completion update', async () => {
    // 2025-12-10 is Wednesday (چهارشنبه, weekday index 4 in Saturday-first)
    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    try {
      expect(queryByTestId(renderer.root, 'home-proof-7day')).not.toBeNull();
      expect(queryByTestId(renderer.root, 'home-proof-1month')).toBeNull();

      expect(getTextContent(findByTestId(renderer.root, 'glow-value'))).toBe(
        'فروغ ۰٪',
      );
      expect(getTextContent(findByTestId(renderer.root, 'pace-value'))).toBe(
        'سنجش روند (۰ از ۷)',
      );
      expect(
        getTextContent(findByTestId(renderer.root, 'home-proof-link')),
      ).toBe('روزنگار');
      expect(
        queryByTestId(renderer.root, 'home-proof-link-chevron'),
      ).not.toBeNull();

      const expectedLetters = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
      expectedLetters.forEach((letter, idx) => {
        const labelNode = findByTestId(
          renderer.root,
          `week-strip-label-${idx}`,
        );
        expect(getTextContent(labelNode)).toBe(letter);
        const flatStyle = Object.assign(
          {},
          ...(Array.isArray(labelNode.props.style)
            ? labelNode.props.style
            : [labelNode.props.style]),
        );
        if (idx === 4) {
          expect(flatStyle.color).toBe(COLORS.accent);
        } else {
          expect(flatStyle.color).toBe(COLORS.textMuted);
        }
      });

      const getTileState = (key: string) =>
        findByTestId(renderer.root, `heatmap-cell-${key}`).props
          .accessibilityHint;

      expect(getTileState('2025-12-06')).toBe('missed'); // Saturday
      expect(getTileState('2025-12-09')).toBe('missed'); // Tuesday
      expect(getTileState('2025-12-10')).toBe('today-incomplete'); // Wednesday
      expect(getTileState('2025-12-11')).toBe('future'); // Thursday

      // Complete today's Daily Hour -> lights today's tile amber and updates metrics immediately
      await pressTestId(renderer.root, 'primary-action-button');
      await ReactTestRenderer.act(async () => {
        testEnv.advanceMs(3600 * 1000);
      });

      expect(getTileState('2025-12-10')).toBe('completed');
      expect(getTextContent(findByTestId(renderer.root, 'glow-value'))).toBe(
        'فروغ ۸٪',
      );
      expect(getTextContent(findByTestId(renderer.root, 'pace-value'))).toBe(
        'سنجش روند (۱ از ۷)',
      );
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    }
  });

  test('graduates automatically from 7-day strip to cohesive 1-month card on Day 8', async () => {
    const storage = createInMemoryStorage();
    // First completion on 2025-12-01 (10 Azar). On 2025-12-07 elapsedDays = 7 (calibration).
    savePersistedState(storage, {
      ...createEmptyPersistedState(),
      completedDays: ['2025-12-01', '2025-12-03', '2025-12-05', '2025-12-06'],
      activeDay: null,
      notificationPrePromptShown: true,
      welcomeShown: true,
    });

    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 8, 3, 59, 0).getTime(), // Still Logical Day 2025-12-07 (Day 7)
      storage,
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    try {
      expect(queryByTestId(renderer.root, 'home-proof-7day')).not.toBeNull();
      expect(queryByTestId(renderer.root, 'home-proof-1month')).toBeNull();

      const hint = () =>
        getTextContent(findByTestId(renderer.root, 'spoken-hint'));
      expect(hint()).toBe(FA.hints.idle[1]);

      // Rollover past 04:00 into 2025-12-08 (Day 8) -> automatic graduation!
      await ReactTestRenderer.act(async () => {
        testEnv.advanceMs(2 * 60 * 1000);
      });

      expect(hint()).toBe(FA.hints.idle[2]);
      expect(queryByTestId(renderer.root, 'home-proof-7day')).toBeNull();
      expect(queryByTestId(renderer.root, 'home-proof-1month')).not.toBeNull();
      expect(queryByTestId(renderer.root, 'home-mini-heatmap')).not.toBeNull();

      // Trailing 30 days from 2025-12-08 spans Azar (1404/9) and Aban (1404/8)
      expect(
        getTextContent(
          findByTestId(renderer.root, 'mini-heatmap-month-1404-9'),
        ),
      ).toContain('آذر');
      expect(
        getTextContent(
          findByTestId(renderer.root, 'mini-heatmap-month-1404-8'),
        ),
      ).toContain('آبان');

      expect(getTextContent(findByTestId(renderer.root, 'glow-value'))).toBe(
        '۲۵٪',
      );
      expect(getTextContent(findByTestId(renderer.root, 'glow-tier'))).toBe(
        'سوسو',
      );
      expect(getTextContent(findByTestId(renderer.root, 'pace-value'))).toBe(
        '۲۰۹ ساعت در سال',
      );
      expect(
        getTextContent(findByTestId(renderer.root, 'pace-window-value')),
      ).toBe('۴ از ۷ روز گذشته');
      expect(
        getTextContent(findByTestId(renderer.root, 'home-proof-link')),
      ).toBe('روزنگار کامل');
      expect(
        queryByTestId(renderer.root, 'home-proof-link-chevron'),
      ).not.toBeNull();

      // Completing today updates annualized pace & today's tile immediately
      await pressTestId(renderer.root, 'primary-action-button');
      await ReactTestRenderer.act(async () => {
        testEnv.advanceMs(3600 * 1000);
      });

      expect(
        findByTestId(renderer.root, 'heatmap-cell-2025-12-08').props
          .accessibilityHint,
      ).toBe('completed');
      expect(getTextContent(findByTestId(renderer.root, 'glow-value'))).toBe(
        '۳۲٪',
      );
      expect(
        getTextContent(findByTestId(renderer.root, 'pace-window-value')),
      ).toBe('۵ از ۸ روز گذشته');
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    }
  });

  test('navigates to Rooznegar when idle, paused, or completed, and dims/disables during Focus Mode', async () => {
    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    try {
      const cardDisabled = () =>
        findByTestId(renderer.root, 'home-proof-card').props.accessibilityState
          .disabled;
      const bottomDimDisabled = () =>
        findByTestId(renderer.root, 'focus-dim-bottom').props.accessibilityState
          .disabled;

      // Idle -> navigates to Rooznegar and back
      expect(cardDisabled()).toBe(false);
      expect(bottomDimDisabled()).toBe(false);
      await pressTestId(renderer.root, 'home-proof-card');
      expect(queryByTestId(renderer.root, 'screen-back-button')).not.toBeNull();
      await pressTestId(renderer.root, 'screen-back-button');
      expect(queryByTestId(renderer.root, 'home-proof-card')).not.toBeNull();

      // Running (Focus Mode) -> dimmed and ignores taps
      await pressTestId(renderer.root, 'primary-action-button');
      expect(cardDisabled()).toBe(true);
      expect(bottomDimDisabled()).toBe(true);
      await pressTestId(renderer.root, 'home-proof-card');
      expect(queryByTestId(renderer.root, 'screen-back-button')).toBeNull();

      // Paused -> re-enabled and navigates to Rooznegar
      await ReactTestRenderer.act(async () => {
        testEnv.advanceMs(60 * 1000);
      });
      await pressTestId(renderer.root, 'primary-action-button');
      expect(cardDisabled()).toBe(false);
      expect(bottomDimDisabled()).toBe(false);
      await pressTestId(renderer.root, 'home-proof-card');
      expect(queryByTestId(renderer.root, 'screen-back-button')).not.toBeNull();
      await pressTestId(renderer.root, 'screen-back-button');

      // Completed -> re-enabled and navigates to Rooznegar
      await pressTestId(renderer.root, 'primary-action-button');
      await ReactTestRenderer.act(async () => {
        testEnv.advanceMs(59 * 60 * 1000);
      });
      expect(cardDisabled()).toBe(false);
      expect(bottomDimDisabled()).toBe(false);
      await pressTestId(renderer.root, 'home-proof-card');
      expect(queryByTestId(renderer.root, 'screen-back-button')).not.toBeNull();
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    }
  });
});
