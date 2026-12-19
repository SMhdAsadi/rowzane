import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { computeLifetimeTotal } from '../src/domain/metrics';
import { loadPersistedState, savePersistedState } from '../src/storage/mmkv';
import { createEmptyPersistedState } from '../src/storage/schema';
import {
  createInMemoryStorage,
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
  queryByTestId,
} from './helpers/createTestEnv';
import { expectRooznegarGlow } from './helpers/expectRooznegarGlow';

describe('Ticket 04: Same-Day Undo on Completed Home Screen', () => {
  test('renders شمارش از نو only in completed phase (never in idle, running, or paused)', async () => {
    const storage = createInMemoryStorage();
    const t0 = new Date(2025, 11, 10, 19, 0, 0).getTime();
    const testEnv = createTestEnv({ initialNowMs: t0, storage });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    // Idle: hidden
    expect(queryByTestId(renderer.root, 'undo-today-button')).toBeNull();

    // Running: hidden
    await pressTestId(renderer.root, 'primary-action-button');
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(30 * 1000);
    });
    expect(queryByTestId(renderer.root, 'undo-today-button')).toBeNull();

    // Paused: hidden
    await pressTestId(renderer.root, 'primary-action-button');
    expect(queryByTestId(renderer.root, 'undo-today-button')).toBeNull();

    // Resume and complete: visible directly beneath روزنهٔ امروزت روشن شد
    await pressTestId(renderer.root, 'primary-action-button');
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(3570 * 1000);
    });
    expect(queryByTestId(renderer.root, 'countdown-display')).toBeNull();
    expect(queryByTestId(renderer.root, 'primary-action-button')).toBeNull();
    expect(
      renderer.root.findAll(
        node =>
          node.props?.testID === 'completed-badge' &&
          typeof node.type === 'string',
      ),
    ).toHaveLength(1);
    expect(getTextContent(findByTestId(renderer.root, 'completed-badge'))).toBe(
      'روزنهٔ امروزت روشن شد',
    );
    expect(
      getTextContent(findByTestId(renderer.root, 'undo-today-button')),
    ).toBe('شمارش از نو');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('opens CalmDialog with pure-Persian copy, cancel (بماند) leaves state unchanged, confirm (از نو بشمار) resets today and updates metrics across cold restart', async () => {
    const storage = createInMemoryStorage();
    // 10-day window with a gap so Glow, Pace, Lifetime Total, and Heatmap all shift visibly
    savePersistedState(storage, {
      ...createEmptyPersistedState(),
      completedDays: [
        '2025-12-01',
        '2025-12-02',
        '2025-12-03',
        '2025-12-07',
        '2025-12-09',
        '2025-12-10',
      ],
      activeDay: null,
      notificationPrePromptShown: true,
      welcomeShown: true,
    });

    const t0 = new Date(2025, 11, 10, 20, 0, 0).getTime(); // 2025-12-10
    const env1 = createTestEnv({ initialNowMs: t0, storage });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={env1.env} />);
    });

    // Before undo: Glow 35%, Pace 6/10 -> 219, Heatmap today lit
    expect(getTextContent(findByTestId(renderer.root, 'glow-value'))).toBe(
      '۳۵٪',
    );
    expect(getTextContent(findByTestId(renderer.root, 'glow-tier'))).toBe(
      'گرم',
    );
    expect(getTextContent(findByTestId(renderer.root, 'pace-value'))).toBe(
      '۲۱۹ ساعت در سال',
    );
    expect(
      findByTestId(renderer.root, 'heatmap-cell-2025-12-10').props
        .accessibilityState.selected,
    ).toBe(true);

    // Tap شمارش از نو -> opens confirmation dialog
    await pressTestId(renderer.root, 'undo-today-button');
    expect(queryByTestId(renderer.root, 'undo-confirm-dialog')).not.toBeNull();
    expect(getTextContent(findByTestId(renderer.root, 'dialog-title'))).toBe(
      'امروز را از نو بشماریم؟',
    );
    expect(getTextContent(findByTestId(renderer.root, 'dialog-body'))).toBe(
      'روز روشنِ امروز پاک می‌شود و دوباره می‌توانی یک ساعتت را از ۶۰ دقیقه آغاز کنی.',
    );
    expect(
      getTextContent(findByTestId(renderer.root, 'dialog-confirm-button')),
    ).toBe('از نو بشمار');
    expect(
      getTextContent(findByTestId(renderer.root, 'dialog-cancel-button')),
    ).toBe('بماند');

    // Tap بماند -> closes dialog with zero state changes
    await pressTestId(renderer.root, 'dialog-cancel-button');
    expect(queryByTestId(renderer.root, 'undo-confirm-dialog')).toBeNull();
    expect(queryByTestId(renderer.root, 'countdown-display')).toBeNull();
    expect(queryByTestId(renderer.root, 'primary-action-button')).toBeNull();
    expect(getTextContent(findByTestId(renderer.root, 'completed-badge'))).toBe(
      'روزنهٔ امروزت روشن شد',
    );
    expect(loadPersistedState(storage).completedDays).toContain('2025-12-10');

    // Open again and tap از نو بشمار -> resets today, updates metrics & heatmap, transitions to ۶۰:۰۰ idle
    await pressTestId(renderer.root, 'undo-today-button');
    await pressTestId(renderer.root, 'dialog-confirm-button');

    expect(queryByTestId(renderer.root, 'undo-confirm-dialog')).toBeNull();
    expect(queryByTestId(renderer.root, 'undo-today-button')).toBeNull();
    expect(queryByTestId(renderer.root, 'completed-badge')).toBeNull();
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۶۰:۰۰',
    );
    expect(
      findByTestId(renderer.root, 'amber-slit').props.accessibilityValue.now,
    ).toBe(0);
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('آغاز');

    // Metrics updated immediately
    expect(getTextContent(findByTestId(renderer.root, 'glow-value'))).toBe(
      '۲۹٪',
    );
    expect(getTextContent(findByTestId(renderer.root, 'glow-tier'))).toBe(
      'سوسو',
    );
    expect(getTextContent(findByTestId(renderer.root, 'pace-value'))).toBe(
      '۲۰۳ ساعت در سال',
    );
    expect(
      findByTestId(renderer.root, 'heatmap-cell-2025-12-10').props
        .accessibilityState.selected,
    ).toBe(false);

    await pressTestId(renderer.root, 'home-proof-card');
    expectRooznegarGlow(renderer.root, '۲۹٪', 'سوسو');

    const persistedAfterUndo = loadPersistedState(storage);
    expect(persistedAfterUndo.completedDays).toEqual([
      '2025-12-01',
      '2025-12-02',
      '2025-12-03',
      '2025-12-07',
      '2025-12-09',
    ]);
    expect(computeLifetimeTotal(persistedAfterUndo.completedDays).totalHours).toBe(
      5,
    );

    // Cold restart verifies undo persisted and user can start again
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
    const env2 = createTestEnv({ initialNowMs: t0 + 60 * 1000, storage });
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={env2.env} />);
    });
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۶۰:۰۰',
    );
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('آغاز');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('does not allow undoing yesterday anchored 03:30->04:30 completion after 04:00 rollover', async () => {
    const storage = createInMemoryStorage();
    const t0330 = new Date(2025, 11, 10, 3, 30, 0).getTime(); // Logical Day: 2025-12-09
    const testEnv = createTestEnv({ initialNowMs: t0330, storage });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    await pressTestId(renderer.root, 'primary-action-button');
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(3600 * 1000); // 04:30 -> credits 2025-12-09, Home opens 2025-12-10 idle
    });

    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۶۰:۰۰',
    );
    expect(queryByTestId(renderer.root, 'undo-today-button')).toBeNull();
    expect(loadPersistedState(storage).completedDays).toEqual(['2025-12-09']);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
