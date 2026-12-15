import { FA } from '../../src/copy/fa';
import { loadPersistedState } from '../../src/storage/mmkv';
import {
  PERSISTED_STATE_KEY,
  createEmptyPersistedState,
  normalizePersistedState,
} from '../../src/storage/schema';
import { createInMemoryStorage } from '../helpers/createTestEnv';

const ADR_0006_BANNED_WORDS = [
  'شروع',
  'توقف موقت',
  'شروع مجدد',
  'تداوم',
  'ثبت',
  'انصراف',
  'لغو',
  'رکورد',
  'فعال',
  'زمان',
  'تقویم',
  'معتبر',
];

describe('Ticket 02: PersistedState 1.0.0 -> 1.1.0 Normalization and Copy Audit', () => {
  test('empty storage initializes with welcomeShown: false', () => {
    const storage = createInMemoryStorage();
    expect(loadPersistedState(storage)).toEqual({
      schemaVersion: 1,
      completedDays: [],
      activeDay: null,
      notificationPrePromptShown: false,
      welcomeShown: false,
      keepScreenAwake: false,
    });
  });

  test('normalizes 1.0.0 state without welcomeShown to true when completedDays is non-empty', () => {
    const storage = createInMemoryStorage({
      [PERSISTED_STATE_KEY]: JSON.stringify({
        schemaVersion: 1,
        completedDays: ['2025-12-09', '2025-12-08'],
        activeDay: null,
        notificationPrePromptShown: false,
      }),
    });

    const loaded = loadPersistedState(storage);
    expect(loaded.welcomeShown).toBe(true);
    expect(loaded.completedDays).toEqual(['2025-12-08', '2025-12-09']);
  });

  test('normalizes 1.0.0 state without welcomeShown to true when activeDay is present', () => {
    const state = normalizePersistedState({
      schemaVersion: 1,
      completedDays: [],
      activeDay: {
        logicalDayKey: '2025-12-10',
        accumulatedSeconds: 1200,
        activeSittingStartMs: null,
      },
      notificationPrePromptShown: false,
    });

    expect(state.welcomeShown).toBe(true);
    expect(state.activeDay).toEqual({
      logicalDayKey: '2025-12-10',
      accumulatedSeconds: 1200,
      activeSittingStartMs: null,
    });
  });

  test('normalizes 1.0.0 state without welcomeShown to true when notificationPrePromptShown is true', () => {
    const state = normalizePersistedState({
      schemaVersion: 1,
      completedDays: [],
      activeDay: null,
      notificationPrePromptShown: true,
    });

    expect(state.welcomeShown).toBe(true);
    expect(state.notificationPrePromptShown).toBe(true);
  });

  test('keeps welcomeShown: false for 1.0.0 state with zero user footprint', () => {
    const state = normalizePersistedState({
      schemaVersion: 1,
      completedDays: [],
      activeDay: null,
      notificationPrePromptShown: false,
    });

    expect(state.welcomeShown).toBe(false);
    expect(state).toEqual(createEmptyPersistedState());
  });

  test('preserves explicit welcomeShown boolean values', () => {
    expect(
      normalizePersistedState({
        schemaVersion: 1,
        completedDays: [],
        activeDay: null,
        notificationPrePromptShown: false,
        welcomeShown: true,
      }).welcomeShown,
    ).toBe(true);

    expect(
      normalizePersistedState({
        schemaVersion: 1,
        completedDays: ['2025-12-10'],
        activeDay: null,
        notificationPrePromptShown: true,
        welcomeShown: false,
      }).welcomeShown,
    ).toBe(false);
  });

  test('Welcome copy contains zero ADR-0006 banned loanwords', () => {
    const allWelcomeCopy = [
      FA.welcome.headline,
      FA.welcome.subtitle,
      FA.welcome.enterButton,
      FA.welcome.settingsHint,
      FA.welcome.rulesTitle,
      ...FA.welcome.rules.flatMap(rule => [rule.title, rule.body]),
    ].join(' ');

    for (const banned of ADR_0006_BANNED_WORDS) {
      expect(allWelcomeCopy).not.toContain(banned);
    }
  });
});
