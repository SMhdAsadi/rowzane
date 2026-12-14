import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import {
  createTestEnv,
  findByTestId,
  getTextContent,
  pressTestId,
  queryByTestId,
} from './helpers/createTestEnv';

describe('Opt-in Info Dialogs (فهمیدم)', () => {
  test('opens and dismisses about info dialog with single فهمیدم button and disables it in Focus Mode', async () => {
    const testEnv = createTestEnv({
      initialNowMs: new Date(2025, 11, 10, 19, 0, 0).getTime(),
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App env={testEnv.env} />);
    });

    // Header brand -> about dialog
    await pressTestId(renderer.root, 'header-brand-button');
    expect(queryByTestId(renderer.root, 'info-dialog')).not.toBeNull();
    expect(getTextContent(findByTestId(renderer.root, 'dialog-title'))).toBe(
      'روزنه',
    );
    expect(getTextContent(findByTestId(renderer.root, 'dialog-body'))).toContain(
      'بی‌نیاز از اینترنت',
    );
    expect(
      getTextContent(findByTestId(renderer.root, 'dialog-confirm-button')),
    ).toBe('فهمیدم');
    expect(queryByTestId(renderer.root, 'dialog-cancel-button')).toBeNull();

    await pressTestId(renderer.root, 'dialog-confirm-button');
    expect(queryByTestId(renderer.root, 'info-dialog')).toBeNull();

    // Start Sitting -> Focus Mode disables brand info trigger
    await pressTestId(renderer.root, 'primary-action-button');
    await pressTestId(renderer.root, 'header-brand-button');
    expect(queryByTestId(renderer.root, 'info-dialog')).toBeNull();

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
