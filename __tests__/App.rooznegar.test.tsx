import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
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
import { expectRooznegarGlow } from './helpers/expectRooznegarGlow';

describe('Ticket 07: Dedicated Rooznegar Screen', () => {
  test('navigates from Home proof card to Rooznegar and back, with legacy hidden info dialogs removed', async () => {
    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    try {
      expect(queryByTestId(renderer.root, 'header-brand-button')).toBeNull();
      expect(queryByTestId(renderer.root, 'info-dialog')).toBeNull();

      await pressTestId(renderer.root, 'home-proof-card');
      await ReactTestRenderer.act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 25));
      });
      expect(queryByTestId(renderer.root, 'rooznegar-screen')).not.toBeNull();
      expect(
        getTextContent(findByTestId(renderer.root, 'rooznegar-title')),
      ).toBe('روزنگار');

      await pressTestId(renderer.root, 'screen-back-button');
      expect(queryByTestId(renderer.root, 'rooznegar-screen')).toBeNull();
      expect(queryByTestId(renderer.root, 'home-proof-card')).not.toBeNull();
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    }
  });

  test('renders Day-0 empty states, calibration explanation, and pure-Persian 04:00 Logical Day note', async () => {
    // 2025-12-10 = 19 Azar 1404 (چهارشنبه)
    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    try {
      await pressTestId(renderer.root, 'home-proof-card');
      await ReactTestRenderer.act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 25));
      });

      const screen = findByTestId(renderer.root, 'rooznegar-screen');
      expect(getTextContent(screen)).not.toMatch(/پیوستگی|بهترین/);
      const card = findByTestId(screen, 'rooznegar-glow-card');
      expect(getTextContent(card)).toContain('فروغ');
      expectRooznegarGlow(card, '۰٪', 'خاموش');
      expect(
        getTextContent(findByTestId(screen, 'rooznegar-glow-explanation')),
      ).toBe(
        'هر روز روشن به فروغت می‌افزاید و اگر روزی را جا بیندازی، فروغت کم‌سو می‌شود و یک‌باره خاموش نمی‌شود.',
      );

      const lifetimeValueNode = findByTestId(
        renderer.root,
        'rooznegar-lifetime-value',
      );
      expect(getTextContent(lifetimeValueNode)).toBe('۰ ساعت');
      expect(lifetimeValueNode.props.style.color).toBe(COLORS.accent);
      expect(
        getTextContent(
          findByTestId(renderer.root, 'rooznegar-lifetime-subtitle'),
        ),
      ).toBe('نخستین روزنه‌ات را امروز روشن کن');

      expect(
        getTextContent(findByTestId(renderer.root, 'rooznegar-pace-value')),
      ).toBe('سنجش روند (۰ از ۷ روز)');
      expect(queryByTestId(renderer.root, 'rooznegar-pace-pill')).toBeNull();
      expect(
        getTextContent(
          findByTestId(renderer.root, 'rooznegar-pace-explanation'),
        ),
      ).toContain('۷ روزِ نخست');

      expect(
        getTextContent(findByTestId(renderer.root, 'heatmap-peek-date')),
      ).toBe('۱۹ آذر');
      expect(
        getTextContent(findByTestId(renderer.root, 'heatmap-peek-status')),
      ).toBe('امروز هنوز روشن نشده');
      expect(
        getTextContent(findByTestId(renderer.root, 'heatmap-peek-weekday')),
      ).toBe('چهارشنبه');

      const logicalDayNote = getTextContent(
        findByTestId(renderer.root, 'rooznegar-logical-day-note'),
      );
      expect(logicalDayNote).toContain('۴ بامداد تا ۴ بامداد فرداست');
      expect(logicalDayNote).not.toContain('ثبت');
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    }
  });

  test('renders populated metrics, separated Shamsi month blocks, weekday anchors, legend, and tap-to-peek selection', async () => {
    const storage = createInMemoryStorage();
    // 2025-11-01 = 10 Aban 1404; 2025-12-10 = 19 Azar 1404
    savePersistedState(storage, {
      ...createEmptyPersistedState(),
      completedDays: [
        '2025-11-01',
        '2025-11-02',
        '2025-11-03',
        '2025-12-08',
        '2025-12-09',
      ],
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

    try {
      await pressTestId(renderer.root, 'home-proof-card');
      await ReactTestRenderer.act(async () => {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 25));
      });

      const screen = findByTestId(renderer.root, 'rooznegar-screen');
      expect(getTextContent(screen)).not.toMatch(/پیوستگی|بهترین/);
      expectRooznegarGlow(screen, '۱۷٪', 'سوسو');

      expect(
        getTextContent(findByTestId(renderer.root, 'rooznegar-lifetime-value')),
      ).toBe('۵ ساعت');
      expect(
        getTextContent(
          findByTestId(renderer.root, 'rooznegar-lifetime-subtitle'),
        ),
      ).toBe('از ۱۰ آبان ۱۴۰۴');

      expect(
        getTextContent(findByTestId(renderer.root, 'rooznegar-pace-value')),
      ).toBe('۲۴ ساعت در سال');
      expect(
        getTextContent(findByTestId(renderer.root, 'rooznegar-pace-pill')),
      ).toBe('۲ از ۳۰ روز گذشته');
      expect(
        getTextContent(
          findByTestId(renderer.root, 'rooznegar-pace-explanation'),
        ),
      ).toContain('بر پایهٔ ۳۰ روزِ گذشته');

      // Separated Shamsi month blocks (Azar, Aban, Mehr, Shahrivar)
      expect(
        getTextContent(
          findByTestId(renderer.root, 'rooznegar-month-header-1404-9'),
        ),
      ).toBe('آذر');
      expect(
        getTextContent(
          findByTestId(renderer.root, 'rooznegar-month-header-1404-8'),
        ),
      ).toBe('آبان');
      expect(
        getTextContent(
          findByTestId(renderer.root, 'rooznegar-month-header-1404-7'),
        ),
      ).toBe('مهر');

      const anchorsText = getTextContent(
        findByTestId(renderer.root, 'rooznegar-weekday-anchors'),
      );
      expect(anchorsText).toBe('شدچج');

      const legendText = getTextContent(
        findByTestId(renderer.root, 'rooznegar-heatmap-legend'),
      );
      expect(legendText).toContain('روشن');
      expect(legendText).toContain('امروز');
      expect(legendText).toContain('خاموش');

      // Tap a completed tile (2025-11-01 = 10 Aban, Saturday)
      await pressTestId(renderer.root, 'rooznegar-heatmap-cell-2025-11-01');
      expect(
        findByTestId(renderer.root, 'rooznegar-heatmap-cell-2025-11-01').props
          .accessibilityState.selected,
      ).toBe(true);
      expect(
        getTextContent(findByTestId(renderer.root, 'heatmap-peek-date')),
      ).toBe('۱۰ آبان');
      expect(
        getTextContent(findByTestId(renderer.root, 'heatmap-peek-status')),
      ).toBe('روز روشن');
      expect(
        getTextContent(findByTestId(renderer.root, 'heatmap-peek-weekday')),
      ).toBe('شنبه');

      // Tap a missed tile (2025-11-04 = 13 Aban, Tuesday)
      await pressTestId(renderer.root, 'rooznegar-heatmap-cell-2025-11-04');
      expect(
        getTextContent(findByTestId(renderer.root, 'heatmap-peek-date')),
      ).toBe('۱۳ آبان');
      expect(
        getTextContent(findByTestId(renderer.root, 'heatmap-peek-status')),
      ).toBe('روز خاموش');
      expect(
        getTextContent(findByTestId(renderer.root, 'heatmap-peek-weekday')),
      ).toBe('سه‌شنبه');

      // Tap selected tile again -> returns peek bar to today
      await pressTestId(renderer.root, 'rooznegar-heatmap-cell-2025-11-04');
      expect(
        findByTestId(renderer.root, 'rooznegar-heatmap-cell-2025-11-04').props
          .accessibilityState.selected,
      ).toBe(false);
      expect(
        getTextContent(findByTestId(renderer.root, 'heatmap-peek-date')),
      ).toBe('۱۹ آذر');
      expect(
        getTextContent(findByTestId(renderer.root, 'heatmap-peek-status')),
      ).toBe('امروز هنوز روشن نشده');
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    }
  });
});
