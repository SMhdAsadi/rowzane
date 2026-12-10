import { AppState, PermissionsAndroid, Platform } from 'react-native';
import { KeyValueStorage, createMmkvStorage } from '../storage/mmkv';
import { NativeTimerAdapter, createNativeTimerAdapter } from './timerModule';

export interface ClockAdapter {
  nowMs(): number;
  subscribeTick(callback: () => void, intervalMs: number): () => void;
  subscribeForeground(callback: () => void): () => void;
}

export interface PermissionsAdapter {
  getAndroidApiLevel(): number;
  hasNotificationPermission(): Promise<boolean>;
  requestNotificationPermission(): Promise<boolean>;
}

export interface PlatformEnv {
  clock: ClockAdapter;
  storage: KeyValueStorage;
  nativeTimer: NativeTimerAdapter;
  permissions: PermissionsAdapter;
}

export function createProductionPlatformEnv(): PlatformEnv {
  return {
    clock: {
      nowMs: () => Date.now(),
      subscribeTick: (callback, intervalMs) => {
        const id = setInterval(callback, intervalMs);
        return () => clearInterval(id);
      },
      subscribeForeground: callback => {
        let prevState = AppState.currentState;
        const sub = AppState.addEventListener('change', nextState => {
          if (prevState !== 'active' && nextState === 'active') {
            callback();
          }
          prevState = nextState;
        });
        return () => sub.remove();
      },
    },
    storage: createMmkvStorage(),
    nativeTimer: createNativeTimerAdapter(),
    permissions: {
      getAndroidApiLevel: () =>
        Platform.OS === 'android' ? Number(Platform.Version) : 0,
      hasNotificationPermission: async () => {
        if (Platform.OS !== 'android' || Number(Platform.Version) < 33) {
          return true;
        }
        return PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );
      },
      requestNotificationPermission: async () => {
        if (Platform.OS !== 'android' || Number(Platform.Version) < 33) {
          return true;
        }
        const result = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );
        return result === PermissionsAndroid.RESULTS.GRANTED;
      },
    },
  };
}
