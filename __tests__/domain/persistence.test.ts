import { FA } from '../../src/copy/fa';
import { computeGlow } from '../../src/domain/metrics';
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

const GLOSSARY_RETIRED_GLOW_TERMS = ['پیوستگی', 'بهترین', 'نمره'];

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

  test('Welcome copy contains zero ADR-0006 banned loanwords or retired Glow terms', () => {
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
    for (const retired of GLOSSARY_RETIRED_GLOW_TERMS) {
      expect(allWelcomeCopy).not.toContain(retired);
    }
  });
});

describe('1.1.0 -> 1.2.0 Upgrade Compatibility', () => {
  test('loads 1.1.0 persisted state cleanly with zero data loss and accurate glow', () => {
    const v110Payload = {
      schemaVersion: 1,
      completedDays: ['2026-12-17', '2026-12-15', '2026-12-16', '2026-12-14'],
      activeDay: {
        logicalDayKey: '2026-12-17',
        accumulatedSeconds: 1800,
        activeSittingStartMs: 1797500000000,
      },
      notificationPrePromptShown: true,
      welcomeShown: true,
      keepScreenAwake: true,
    };
    const storage = createInMemoryStorage({
      [PERSISTED_STATE_KEY]: JSON.stringify(v110Payload),
    });

    const loaded = loadPersistedState(storage);
    expect(loaded).toEqual({
      schemaVersion: 1,
      completedDays: ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17'],
      activeDay: {
        logicalDayKey: '2026-12-17',
        accumulatedSeconds: 1800,
        activeSittingStartMs: 1797500000000,
      },
      notificationPrePromptShown: true,
      welcomeShown: true,
      keepScreenAwake: true,
    });

    // 4 consecutive days up to today with 8-day half-life: 1 - 0.5^(4/8) ≈ 29.29%
    expect(computeGlow(loaded.completedDays, '2026-12-17')).toEqual({
      percentage: 29,
      tier: 'spark',
    });
  });
});
