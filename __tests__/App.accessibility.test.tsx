import React from 'react';
import { AccessibilityInfo, Animated } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { FA } from '../src/copy/fa';
import {
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
  queryByTestId,
} from './helpers/createTestEnv';

const NOON_MS = new Date(2026, 11, 18, 12, 0, 0).getTime();

describe('Accessibility and reduced motion on Home', () => {
  test('exposes one quiet countdown, independent Amber Slit progress, and replaces countdown on completion', async () => {
    const testEnv = createTestEnv({ initialNowMs: NOON_MS });
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    try {
      const countdown = findByTestId(renderer.root, 'countdown-display');
      expect(countdown.props.accessible).toBe(true);
      expect(countdown.props.accessibilityLiveRegion).toBe('none');
      expect(getTextContent(countdown)).toBe('۶۰:۰۰');

      const slit = findByTestId(renderer.root, 'amber-slit');
      expect(slit.props.accessible).toBe(true);
      expect(slit.props.accessibilityRole).toBe('progressbar');
      expect(slit.props.accessibilityLabel).toBe(FA.timer.progressLabel);
      expect(slit.props.accessibilityValue).toEqual({
        min: 0,
        max: 100,
        now: 0,
      });

      // Idle hides adjustments, reset and undo completely
      expect(queryByTestId(renderer.root, 'add-five-minutes')).toBeNull();
      expect(queryByTestId(renderer.root, 'subtract-five-minutes')).toBeNull();
      expect(queryByTestId(renderer.root, 'reset-action-button')).toBeNull();
      expect(queryByTestId(renderer.root, 'undo-today-button')).toBeNull();
      expect(getTextContent(findByTestId(renderer.root, 'primary-action-button'))).toBe(
        FA.actions.start,
      );

      // Start Sitting: +5 disabled at 60:00 ceiling, -5 enabled
      await pressTestId(renderer.root, 'primary-action-button');
      expect(
        getTextContent(findByTestId(renderer.root, 'primary-action-button')),
      ).toBe(FA.actions.pause);
      const addButton = findByTestId(renderer.root, 'add-five-minutes');
      const subtractButton = findByTestId(renderer.root, 'subtract-five-minutes');
      expect(addButton.props.accessibilityRole).toBe('button');
      expect(addButton.props.accessibilityLabel).toBe(FA.actions.addFive);
      expect(addButton.props.accessibilityState).toEqual({ disabled: true });
      expect(subtractButton.props.accessibilityRole).toBe('button');
      expect(subtractButton.props.accessibilityLabel).toBe(
        FA.actions.subtractFive,
      );
      expect(subtractButton.props.accessibilityState).toEqual({
        disabled: false,
      });

      // Advance 15 minutes -> slit reports 25%, countdown stays quiet
      await ReactTestRenderer.act(async () => {
        testEnv.advanceMs(15 * 60 * 1000);
      });
      expect(
        findByTestId(renderer.root, 'countdown-display').props
          .accessibilityLiveRegion,
      ).toBe('none');
      expect(
        findByTestId(renderer.root, 'amber-slit').props.accessibilityValue,
      ).toEqual({ min: 0, max: 100, now: 25 });

      // Pause -> reset becomes reachable, primary cue changes to resume
      await pressTestId(renderer.root, 'primary-action-button');
      expect(
        getTextContent(findByTestId(renderer.root, 'primary-action-button')),
      ).toBe(FA.actions.resume);
      expect(
        findByTestId(renderer.root, 'reset-action-button').props
          .accessibilityRole,
      ).toBe('button');
      expect(
        getTextContent(findByTestId(renderer.root, 'reset-action-button')),
      ).toBe(FA.actions.reset);

      // Resume and advance to completion
      await pressTestId(renderer.root, 'primary-action-button');
      await ReactTestRenderer.act(async () => {
        testEnv.advanceMs(45 * 60 * 1000);
      });

      // Completion replaces countdown, announces politely, removes hidden actions, exposes undo
      expect(queryByTestId(renderer.root, 'countdown-display')).toBeNull();
      expect(queryByTestId(renderer.root, 'primary-action-button')).toBeNull();
      expect(queryByTestId(renderer.root, 'reset-action-button')).toBeNull();
      expect(queryByTestId(renderer.root, 'add-five-minutes')).toBeNull();
      expect(queryByTestId(renderer.root, 'subtract-five-minutes')).toBeNull();

      const completion = findByTestId(renderer.root, 'completed-badge');
      expect(completion.props.accessible).toBe(true);
      expect(completion.props.accessibilityRole).toBe('text');
      expect(completion.props.accessibilityLiveRegion).toBe('polite');
      expect(getTextContent(completion)).toBe(FA.completion.badge);

      expect(
        findByTestId(renderer.root, 'amber-slit').props.accessibilityValue,
      ).toEqual({ min: 0, max: 100, now: 100 });

      const undoButton = findByTestId(renderer.root, 'undo-today-button');
      expect(undoButton.props.accessibilityRole).toBe('button');
      expect(getTextContent(undoButton)).toBe(FA.actions.undoToday);
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    }
  });

  test('disables subtract at the 01:00 floor while keeping add reachable', async () => {
    const testEnv = createTestEnv({ initialNowMs: NOON_MS });
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    try {
      await pressTestId(renderer.root, 'primary-action-button');
      await ReactTestRenderer.act(async () => {
        testEnv.advanceMs(59 * 60 * 1000);
      });

      expect(
        getTextContent(findByTestId(renderer.root, 'countdown-display')),
      ).toBe('۰۱:۰۰');
      expect(
        findByTestId(renderer.root, 'subtract-five-minutes').props
          .accessibilityState,
      ).toEqual({ disabled: true });
      expect(
        findByTestId(renderer.root, 'add-five-minutes').props
          .accessibilityState,
      ).toEqual({ disabled: false });
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
    }
  });

  test('updates Focus Mode opacity immediately without Animated.timing when reduced motion is enabled', async () => {
    const isReduceMotionSpy = jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockResolvedValue(true);
    let motionListener: ((enabled: boolean) => void) | null = null;
    const listenerSpy = jest
      .spyOn(AccessibilityInfo, 'addEventListener')
      .mockImplementation((eventName, handler) => {
        if (eventName === 'reduceMotionChanged') {
          motionListener = handler as (enabled: boolean) => void;
        }
        return { remove: jest.fn() };
      });
    const timingSpy = jest.spyOn(Animated, 'timing');

    const testEnv = createTestEnv({ initialNowMs: NOON_MS });
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
      await Promise.resolve();
    });

    try {
      timingSpy.mockClear();

      // Start Sitting with reduced motion enabled: no Animated.timing fade
      await pressTestId(renderer.root, 'primary-action-button');
      expect(timingSpy).not.toHaveBeenCalled();

      // Pause with reduced motion enabled: still immediate
      await pressTestId(renderer.root, 'primary-action-button');
      expect(timingSpy).not.toHaveBeenCalled();

      // Turn reduced motion off dynamically: timing resumes on next transition
      await ReactTestRenderer.act(async () => {
        motionListener?.(false);
      });
      timingSpy.mockClear();
      await pressTestId(renderer.root, 'primary-action-button');
      expect(timingSpy).toHaveBeenCalled();
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer.unmount();
      });
      isReduceMotionSpy.mockRestore();
      listenerSpy.mockRestore();
      timingSpy.mockRestore();
    }
  });
});
