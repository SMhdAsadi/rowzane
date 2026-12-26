import { AppState, PermissionsAndroid, Platform } from 'react-native';
import { version } from '../../package.json';
import { KeyValueStorage, createMmkvStorage } from '../storage/mmkv';
import { BackupAdapter, nativeBackup } from './backupModule';
import { ShareCardAdapter, nativeShareCard } from './shareCardModule';
import {
  NativeTimerAdapter,
  createNativeTimerAdapter,
  getRowzaneNativeModule,
} from './timerModule';
import {
  subscribeOpenHome,
  subscribeOpenRooznegar,
  WidgetAdapter,
} from './widget';

export interface ClockAdapter {
  nowMs(): number;
  subscribeTick(callback: () => void, intervalMs: number): () => void;
  subscribeForeground(callback: () => void): () => void;
}

export type NotificationPermissionResult =
  | 'granted'
  | 'denied'
  | 'never_ask_again'
  | 'unconfirmed';

export interface PermissionsAdapter {
  getAndroidApiLevel(): number;
  hasNotificationPermission(): Promise<boolean>;
  requestNotificationPermission(): Promise<NotificationPermissionResult>;
  areNotificationsEnabled(): Promise<boolean>;
  isCompletionChannelEnabled(): Promise<boolean>;
  openNotificationSettings(): Promise<void>;
}

export interface PlatformEnv {
  appVersion: string;
  clock: ClockAdapter;
  storage: KeyValueStorage;
  nativeTimer: NativeTimerAdapter;
  widget: WidgetAdapter;
  permissions: PermissionsAdapter;
  backup: BackupAdapter;
  shareCard: ShareCardAdapter;
}

export function createProductionPlatformEnv(): PlatformEnv {
  const getNotificationModule = () => {
    const module = getRowzaneNativeModule();
    if (!module) {
      throw new Error('Android notification module is unavailable');
    }
    return module;
  };
  return {
    appVersion: getRowzaneNativeModule()?.appVersion ?? version,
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
    widget: {
      subscribeOpenHome,
      subscribeOpenRooznegar,
      syncSnapshot: snapshot =>
        getRowzaneNativeModule()?.syncWidgetSnapshot?.(JSON.stringify(snapshot)),
    },
    backup: nativeBackup,
    shareCard: nativeShareCard,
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
        const wasAskable =
          await getNotificationModule().shouldShowNotificationPermissionRationale();
        const result = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );
        // Android can leave an untouched permission unchanged when a prompt is
        // dismissed. React Native reports the same result for permanent denial.
        return result === 'never_ask_again' && !wasAskable
          ? 'unconfirmed'
          : result;
      },
      areNotificationsEnabled: async () => {
        if (Platform.OS !== 'android') {
          return false;
        }
        return getNotificationModule().areNotificationsEnabled();
      },
      isCompletionChannelEnabled: async () =>
        Platform.OS === 'android' &&
        getNotificationModule().isCompletionChannelEnabled(),
      openNotificationSettings: async () => {
        await getNotificationModule().openNotificationSettings();
      },
    },
  };
}
