import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import {
  createTestEnv,
  findByTestId,
  pressTestId,
} from './helpers/createTestEnv';

describe('Slice 03: Focus Mode Dimming and Glowing Amber Slit', () => {
  test('dims top and bottom zones in Focus Mode and updates amber slit progress', async () => {
    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    const getSlitNow = () =>
      findByTestId(renderer.root, 'amber-slit').props.accessibilityValue.now;
    const isDimmed = (testID: string) =>
      findByTestId(renderer.root, testID).props.accessibilityState.disabled;

    // Idle: 0% slit, not dimmed
    expect(getSlitNow()).toBe(0);
    expect(isDimmed('focus-dim-top')).toBe(false);
    expect(isDimmed('focus-dim-bottom')).toBe(false);

    // Start Sitting -> Focus Mode active
    await pressTestId(renderer.root, 'primary-action-button');
    expect(isDimmed('focus-dim-top')).toBe(true);
    expect(isDimmed('focus-dim-bottom')).toBe(true);

    // Advance 30 minutes -> 50% slit
    await ReactTestRenderer.act(async () => {
      testEnv.advanceMs(30 * 60 * 1000);
    });
    expect(getSlitNow()).toBe(50);

    // Pause -> Focus Mode lifts immediately, slit stays at 50%
    await pressTestId(renderer.root, 'primary-action-button');
    expect(isDimmed('focus-dim-top')).toBe(false);
    expect(isDimmed('focus-dim-bottom')).toBe(false);
    expect(getSlitNow()).toBe(50);

    // Resume -> Focus Mode re-engages
    await pressTestId(renderer.root, 'primary-action-button');
    expect(isDimmed('focus-dim-top')).toBe(true);
    expect(isDimmed('focus-dim-bottom')).toBe(true);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
