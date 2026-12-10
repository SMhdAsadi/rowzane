import {
  PERSISTED_STATE_KEY,
  PersistedState,
  createEmptyPersistedState,
  normalizePersistedState,
} from './schema';

export interface KeyValueStorage {
  getString(key: string): string | undefined;
  setString(key: string, value: string): void;
  remove(key: string): void;
}

export function loadPersistedState(storage: KeyValueStorage): PersistedState {
  const raw = storage.getString(PERSISTED_STATE_KEY);
  if (!raw) {
    return createEmptyPersistedState();
  }
  try {
    return normalizePersistedState(JSON.parse(raw));
  } catch {
    return createEmptyPersistedState();
  }
}

export function savePersistedState(
  storage: KeyValueStorage,
  state: PersistedState,
): void {
  storage.setString(PERSISTED_STATE_KEY, JSON.stringify(state));
}

export function createMmkvStorage(): KeyValueStorage {
  // Lazy require so Jest tests injecting an in-memory PlatformEnv never load native Nitro MMKV.
  const { createMMKV } =
    require('react-native-mmkv') as typeof import('react-native-mmkv');
  const mmkv = createMMKV({ id: 'rowzane' });
  return {
    getString: key => mmkv.getString(key),
    setString: (key, value) => {
      mmkv.set(key, value);
    },
    remove: key => {
      mmkv.remove(key);
    },
  };
}
