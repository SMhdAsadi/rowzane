import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import {
  createInMemoryStorage,
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
} from './helpers/createTestEnv';

describe('Slice 02: Sitting Start, Pause, Resume, and Timestamp Persistence', () => {
  test('starts, pauses, resumes across split Sittings, and survives cold restart', async () => {
    const storage = createInMemoryStorage();
    const t0 = new Date(2025, 11, 10, 19, 0, 0).getTime();
    const env1 = createTestEnv({ initialNowMs: t0, storage });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={env1.env} />);
    });

    const dailyHourProgress = () => {
      const { accessibilityLabel, accessibilityRole, accessibilityValue } =
        findByTestId(renderer.root, 'amber-slit').props;
      expect(accessibilityLabel).toBe('پیشرفت یک ساعت امروز');
      expect(accessibilityRole).toBe('progressbar');
      return accessibilityValue.now;
    };

    // Idle -> Start
    expect(dailyHourProgress()).toBe(0);
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۶۰:۰۰',
    );
    await pressTestId(renderer.root, 'primary-action-button');
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('درنگ');

    // Advance 1 second -> 59:59
    await ReactTestRenderer.act(async () => {
      env1.advanceMs(1000);
    });
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۵۹:۵۹',
    );

    // Advance another 14 minutes 59 seconds (total 15:00 elapsed -> 45:00 remaining)
    await ReactTestRenderer.act(async () => {
      env1.advanceMs((14 * 60 + 59) * 1000);
    });
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۴۵:۰۰',
    );

    expect(dailyHourProgress()).toBe(25);

    // Pause -> button becomes ادامه
    await pressTestId(renderer.root, 'primary-action-button');
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('ادامه');

    // Time passes while paused (10 minutes) - remaining stays 45:00
    await ReactTestRenderer.act(async () => {
      env1.advanceMs(10 * 60 * 1000);
    });
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۴۵:۰۰',
    );

    expect(dailyHourProgress()).toBe(25);

    // Resume second Sitting -> button becomes درنگ
    await pressTestId(renderer.root, 'primary-action-button');
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('درنگ');

    // Reach half of the Daily Hour across two Sittings, then pause again.
    await ReactTestRenderer.act(async () => {
      env1.advanceMs(15 * 60 * 1000);
    });
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۳۰:۰۰',
    );
    expect(dailyHourProgress()).toBe(50);
    await pressTestId(renderer.root, 'primary-action-button');
    expect(dailyHourProgress()).toBe(50);
    await pressTestId(renderer.root, 'primary-action-button');

    // Unmount (simulate process kill) and advance 5 minutes while killed
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });

    const tColdLaunch = env1.env.clock.nowMs() + 5 * 60 * 1000;
    const env2 = createTestEnv({ initialNowMs: tColdLaunch, storage });

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={env2.env} />);
    });

    // Cold launch restores 25:00 remaining and running state
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۲۵:۰۰',
    );
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('درنگ');

    // Simulate background time jump + foreground event (10 more minutes -> 15:00 remaining)
    await ReactTestRenderer.act(async () => {
      env2.setNowMs(tColdLaunch + 10 * 60 * 1000);
      env2.triggerForeground();
    });
    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۱۵:۰۰',
    );
    expect(dailyHourProgress()).toBe(75);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('cold launch while paused restores exact remaining time and ادامه button', async () => {
    const storage = createInMemoryStorage();
    const t0 = new Date(2025, 11, 10, 20, 0, 0).getTime();
    const env1 = createTestEnv({ initialNowMs: t0, storage });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={env1.env} />);
    });

    await pressTestId(renderer.root, 'primary-action-button');
    await ReactTestRenderer.act(async () => {
      env1.advanceMs(120 * 1000); // 2 minutes
    });
    await pressTestId(renderer.root, 'primary-action-button'); // pause at 58:00
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });

    const env2 = createTestEnv({
      initialNowMs: t0 + 3600 * 1000, // 1 hour later, still same Logical Day
      storage,
    });
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={env2.env} />);
    });

    expect(getTextContent(findByTestId(renderer.root, 'countdown-display'))).toBe(
      '۵۸:۰۰',
    );
    expect(
      getTextContent(findByTestId(renderer.root, 'primary-action-button')),
    ).toBe('ادامه');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
