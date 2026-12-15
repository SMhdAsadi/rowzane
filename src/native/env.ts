import {
  AppState,
  NativeModules,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import { version } from '../../package.json';
import { KeyValueStorage, createMmkvStorage } from '../storage/mmkv';
import { NativeTimerAdapter, createNativeTimerAdapter } from './timerModule';

export interface ClockAdapter {
  nowMs(): number;
  subscribeTick(callback: () => void, intervalMs: number): () => void;
  subscribeForeground(callback: () => void): () => void;
}

export type NotificationPermissionResult = Awaited<
  ReturnType<typeof PermissionsAndroid.request>
>;

export interface PermissionsAdapter {
  getAndroidApiLevel(): number;
  hasNotificationPermission(): Promise<boolean>;
  requestNotificationPermission(): Promise<NotificationPermissionResult>;
  areNotificationsEnabled(): Promise<boolean>;
  openNotificationSettings(): Promise<void>;
}

export interface PlatformEnv {
  appVersion: string;
  clock: ClockAdapter;
  storage: KeyValueStorage;
  nativeTimer: NativeTimerAdapter;
  permissions: PermissionsAdapter;
}

interface RowzaneNotificationModule {
  appVersion: string;
  areNotificationsEnabled(): Promise<boolean>;
  openNotificationSettings(): Promise<void>;
}

export function createProductionPlatformEnv(): PlatformEnv {
  const notificationModule = NativeModules.RowzaneTimerModule as
    | RowzaneNotificationModule
    | undefined;
  return {
    appVersion: notificationModule?.appVersion ?? version,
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
          return PermissionsAndroid.RESULTS.GRANTED;
        }
        return PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );
      },
      areNotificationsEnabled: async () => {
        if (Platform.OS !== 'android') {
          return false;
        }
        if (!notificationModule) {
          throw new Error('Android notification module is unavailable');
        }
        return notificationModule.areNotificationsEnabled();
      },
      openNotificationSettings: async () => {
        if (!notificationModule) {
          throw new Error('Android notification module is unavailable');
        }
        await notificationModule.openNotificationSettings();
      },
    },
  };
}
