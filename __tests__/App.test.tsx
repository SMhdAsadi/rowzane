import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import {
  createTestEnv,
  findByTestId,
  getTextContent,
  queryByTestId,
} from './helpers/createTestEnv';

describe('Slice 01: Quiet Shell, Shamsi Header, and Idle Daily Hour', () => {
  test('renders dark-room idle screen with Quiet Header, 60:00 countdown, and آغاز button', async () => {
    // 2025-12-10 19:30 local -> 19 Azar 1404
    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 30, 0).getTime(),
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    const root = renderer.root;
    expect(getTextContent(findByTestId(root, 'header-brand'))).toBe('روزنه');
    expect(getTextContent(findByTestId(root, 'header-shamsi-date'))).toBe(
      '۱۹ آذر',
    );
    expect(getTextContent(findByTestId(root, 'countdown-display'))).toBe(
      '۶۰:۰۰',
    );
    expect(getTextContent(findByTestId(root, 'primary-action-button'))).toBe(
      'آغاز',
    );
    expect(queryByTestId(root, 'reset-action-button')).toBeNull();

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('uses 04:00 Logical Day boundary for header Shamsi date', async () => {
    // 2025-12-10 03:59 local -> belongs to 2025-12-09 (18 Azar)
    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 3, 59, 0).getTime(),
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    expect(
      getTextContent(findByTestId(renderer.root, 'header-shamsi-date')),
    ).toBe('۱۸ آذر');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
