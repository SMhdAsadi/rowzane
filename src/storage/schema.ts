import { LogicalDayKey, sortAndDedupeDays } from '../domain/logicalDay';

export const PERSISTED_STATE_KEY = 'rowzane_state_v1';
export const CURRENT_SCHEMA_VERSION = 1;

export interface ActiveDayState {
  logicalDayKey: LogicalDayKey;
  accumulatedSeconds: number;
  activeSittingStartMs: number | null;
}

export interface PersistedState {
  schemaVersion: 1;
  completedDays: LogicalDayKey[];
  activeDay: ActiveDayState | null;
  notificationPrePromptShown: boolean;
  welcomeShown: boolean;
  keepScreenAwake: boolean;
}

export function createEmptyPersistedState(): PersistedState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    completedDays: [],
    activeDay: null,
    notificationPrePromptShown: false,
    welcomeShown: false,
    keepScreenAwake: false,
  };
}

export function normalizePersistedState(raw: unknown): PersistedState {
  if (!raw || typeof raw !== 'object') {
    return createEmptyPersistedState();
  }

  const obj = raw as Record<string, unknown>;
  if (obj.schemaVersion !== CURRENT_SCHEMA_VERSION) {
    return createEmptyPersistedState();
  }

  const completedDays = Array.isArray(obj.completedDays)
    ? sortAndDedupeDays(
        obj.completedDays.filter((item): item is string => typeof item === 'string'),
      )
    : [];

  let activeDay: ActiveDayState | null = null;
  if (obj.activeDay && typeof obj.activeDay === 'object') {
    const ad = obj.activeDay as Record<string, unknown>;
    if (
      typeof ad.logicalDayKey === 'string' &&
      typeof ad.accumulatedSeconds === 'number' &&
      Number.isFinite(ad.accumulatedSeconds) &&
      (ad.activeSittingStartMs === null ||
        (typeof ad.activeSittingStartMs === 'number' &&
          Number.isFinite(ad.activeSittingStartMs)))
    ) {
      activeDay = {
        logicalDayKey: ad.logicalDayKey,
        accumulatedSeconds: Math.max(0, Math.floor(ad.accumulatedSeconds)),
        activeSittingStartMs: ad.activeSittingStartMs,
      };
    }
  }

  const notificationPrePromptShown = obj.notificationPrePromptShown === true;
  const hasLegacyFootprint =
    completedDays.length > 0 ||
    activeDay !== null ||
    notificationPrePromptShown;
  const welcomeShown =
    typeof obj.welcomeShown === 'boolean'
      ? obj.welcomeShown
      : hasLegacyFootprint;

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    completedDays,
    activeDay,
    notificationPrePromptShown,
    welcomeShown,
    keepScreenAwake: obj.keepScreenAwake === true,
  };
}
