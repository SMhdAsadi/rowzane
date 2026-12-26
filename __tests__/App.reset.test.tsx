import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import {
  createInMemoryStorage,
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
  queryByTestId,
} from './helpers/createTestEnv';

describe('Slice 04: Accidental-Start Reset and Confirmation Dialog', () => {
  test('reset button is visible only when paused with elapsed > 0 and resets immediately under 60s', async () => {
    const storage = createInMemoryStorage();
    const t0 = new Date(2025, 11, 10, 19, 0, 0).getTime();
    const testEnv = createTestEnv({ initialNowMs: t0, storage });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    // Idle: no reset
    expect(queryByTestId(renderer.root, 'reset-action-button')).toBeNull();

    // Start -> running: no reset
    await pressTestId(renderer.root, 'primary-action-button');
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(30 * 1000); // 30s elapsed
    });
    expect(queryByTestId(renderer.root, 'reset-action-button')).toBeNull();

    // Pause at 30s -> reset visible
    await pressTestId(renderer.root, 'primary-action-button');
    expect(
      getTextContent(findByTestId(renderer.root, 'reset-action-button')),
    ).toBe('از نو');

    // Tap reset (< 60s) -> immediate reset, no dialog
    await pressTestId(renderer.root, 'reset-action-button');
    expect(queryByTestId(renderer.root, 'reset-confirm-dialog')).toBeNull();
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۶۰:۰۰',
    );
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('شروع');
    expect(queryByTestId(renderer.root, 'reset-action-button')).toBeNull();

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('shows confirmation dialog at >= 60s elapsed, supports cancel (بماند) and confirm (از نو) across cold restart', async () => {
    const storage = createInMemoryStorage();
    const t0 = new Date(2025, 11, 10, 19, 0, 0).getTime();
    const env1 = createTestEnv({ initialNowMs: t0, storage });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={env1.env} />);
    });

    await pressTestId(renderer.root, 'primary-action-button');
    await ReactTestRenderer.act(async () => {
      env1.advanceMs(60 * 1000); // exactly 60s elapsed -> 59:00 remaining
    });
    await pressTestId(renderer.root, 'primary-action-button'); // pause

    // Tap reset -> opens dialog
    await pressTestId(renderer.root, 'reset-action-button');
    expect(queryByTestId(renderer.root, 'reset-confirm-dialog')).not.toBeNull();
    expect(getTextContent(findByTestId(renderer.root, 'dialog-title'))).toBe(
      'از نو شروع کنیم؟',
    );
    expect(getTextContent(findByTestId(renderer.root, 'dialog-body'))).toBe(
      'دقیقه‌هایی که تا اینجا رفتی پاک میشه و دوباره از ۶۰ دقیقه شروع می‌کنیم.',
    );

    // Cancel with بماند -> paused state preserved
    await pressTestId(renderer.root, 'dialog-cancel-button');
    expect(queryByTestId(renderer.root, 'reset-confirm-dialog')).toBeNull();
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۵۹:۰۰',
    );

    // Open again and confirm with از نو -> clears activeDay silently
    const hapticsBeforeReset = env1.hapticCalls.length;
    await pressTestId(renderer.root, 'reset-action-button');
    await pressTestId(renderer.root, 'dialog-confirm-button');
    expect(env1.hapticCalls.slice(hapticsBeforeReset)).toEqual([]);
    expect(queryByTestId(renderer.root, 'reset-confirm-dialog')).toBeNull();
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۶۰:۰۰',
    );
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('شروع');

    // A new start interrupts the retreat immediately
    await pressTestId(renderer.root, 'primary-action-button');
    expect(env1.hapticCalls.slice(hapticsBeforeReset)).toEqual(['start']);
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('وقفه');
    await ReactTestRenderer.act(async () => {
      env1.advanceMs(1000);
    });
    await pressTestId(renderer.root, 'primary-action-button'); // pause
    await pressTestId(renderer.root, 'reset-action-button'); // reset immediately back to idle

    // Cold restart verifies reset persisted
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
    const env2 = createTestEnv({ initialNowMs: t0 + 120 * 1000, storage });
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={env2.env} />);
    });
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۶۰:۰۰',
    );
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('شروع');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
