import type { ReactTestInstance } from 'react-test-renderer';
import { findByTestId, getTextContent } from './createTestEnv';

export function expectRooznegarGlow(
  root: ReactTestInstance,
  percentage: string,
  tier: string,
) {
  expect(getTextContent(findByTestId(root, 'rooznegar-glow-value'))).toBe(
    percentage,
  );
  expect(getTextContent(findByTestId(root, 'rooznegar-glow-tier'))).toBe(tier);
}
