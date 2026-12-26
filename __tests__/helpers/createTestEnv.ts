import ReactTestRenderer, { ReactTestInstance } from 'react-test-renderer';
import { HapticKind } from '../../src/native/timerModule';
import {
  NotificationPermissionResult,
  PlatformEnv,
} from '../../src/native/env';
import { KeyValueStorage, savePersistedState } from '../../src/storage/mmkv';
import {
  PERSISTED_STATE_KEY,
  createEmptyPersistedState,
} from '../../src/storage/schema';
import type { ShareCardPayload } from '../../src/domain/shareCard';
import type { WidgetSnapshot } from '../../src/native/widget';

export interface InMemoryStorage extends KeyValueStorage {
  snapshot(): Record<string, string>;
}

export function createInMemoryStorage(
  initial: Record<string, string> = {},
): InMemoryStorage {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getString: key => map.get(key),
    setString: (key, value) => {
      map.set(key, value);
    },
    remove: key => {
      map.delete(key);
    },
    snapshot: () => Object.fromEntries(map.entries()),
  };
}

export interface TestEnvControls {
  env: PlatformEnv;
  widgetSnapshots: WidgetSnapshot[];
  tapWidget: () => void;
  tapWidgetRooznegar: () => void;
  storage: InMemoryStorage;
  setNowMs: (ms: number) => void;
  advanceMs: (deltaMs: number) => void;
  triggerForeground: () => void;
  triggerNativePause: (pausedAtMs: number) => void;
  setPendingNativePauseMs: (pausedAtMs: number | null) => void;
  peekPendingNativePauseMs: () => number | null;
  startTimerCalls: number[];
  stopTimerCount: () => number;
  completeTimerCount: () => number;
  hapticCalls: HapticKind[];
  sharePreviewCalls: ShareCardPayload[];
  shareCardCalls: Array<{ payload: ShareCardPayload; chooserTitle: string }>;
  requestPermissionCalls: () => number;
  openNotificationSettingsCalls: () => number;
  setPermissionGranted: (granted: boolean) => void;
  setPermissionRequestResult: (
    result: boolean | NotificationPermissionResult,
  ) => void;
  setAndroidApiLevel: (apiLevel: number) => void;
}

export interface CreateTestEnvOptions {
  initialNowMs?: number;
  storage?: InMemoryStorage;
  androidApiLevel?: number;
  notificationPermissionGranted?: boolean;
  permissionRequestResult?: boolean;
  pendingNativePauseMs?: number | null;
  welcomeShown?: boolean;
}

export function createTestEnv(
  options: CreateTestEnvOptions = {},
): TestEnvControls {
  let currentNowMs =
    options.initialNowMs ?? new Date(2025, 11, 10, 19, 30, 0).getTime(); // 19 Azar 1404
  const storage = options.storage ?? createInMemoryStorage();
  if (
    options.welcomeShown !== false &&
    storage.getString(PERSISTED_STATE_KEY) === undefined
  ) {
    savePersistedState(storage, {
      ...createEmptyPersistedState(),
      welcomeShown: true,
    });
  }
  let apiLevel = options.androidApiLevel ?? 34;
  let permissionGranted = options.notificationPermissionGranted ?? true;
  let permissionRequestResult: NotificationPermissionResult =
    options.permissionRequestResult === false ? 'denied' : 'granted';
  let pendingNativePauseMs: number | null =
    options.pendingNativePauseMs ?? null;

  const tickListeners = new Set<() => void>();
  const foregroundListeners = new Set<() => void>();
  const nativePauseListeners = new Set<(pausedAtMs: number) => void>();

  const startTimerCalls: number[] = [];
  let stopTimerCalls = 0;
  let completeTimerCalls = 0;
  const hapticCalls: HapticKind[] = [];
  const sharePreviewCalls: ShareCardPayload[] = [];
  const shareCardCalls: Array<{
    payload: ShareCardPayload;
    chooserTitle: string;
  }> = [];
  let permissionRequests = 0;
  let notificationSettingsOpens = 0;

  const notifyTicks = () => {
    for (const cb of Array.from(tickListeners)) {
      cb();
    }
  };

  const widgetSnapshots: WidgetSnapshot[] = [];
  const widgetListeners = new Set<() => void>();
  const widgetRooznegarListeners = new Set<() => void>();
  const env: PlatformEnv = {
    widget: {
      syncSnapshot: snapshot => widgetSnapshots.push(snapshot),
      subscribeOpenHome: cb => {
        widgetListeners.add(cb);
        return () => widgetListeners.delete(cb);
      },
      subscribeOpenRooznegar: cb => {
        widgetRooznegarListeners.add(cb);
        return () => widgetRooznegarListeners.delete(cb);
      },
    },
    appVersion: '1.3.1',
    clock: {
      nowMs: () => currentNowMs,
      subscribeTick: cb => {
        tickListeners.add(cb);
        return () => {
          tickListeners.delete(cb);
        };
      },
      subscribeForeground: cb => {
        foregroundListeners.add(cb);
        return () => {
          foregroundListeners.delete(cb);
        };
      },
    },
    storage,
    backup: {
      exportJsonFile: async () => false,
      pickAndReadJsonFile: async () => null,
    },
    shareCard: {
      renderPreview: async payload => {
        sharePreviewCalls.push(payload);
        return `file:///cache/share/preview-${payload.aspect}-${sharePreviewCalls.length}.png`;
      },
      shareCard: async (payload, chooserTitle) => {
        shareCardCalls.push({ payload, chooserTitle });
      },
    },
    nativeTimer: {
      startTimer: endTimestampMs => {
        startTimerCalls.push(endTimestampMs);
      },
      stopTimer: () => {
        stopTimerCalls += 1;
      },
      completeTimer: () => {
        completeTimerCalls += 1;
      },
      setKeepScreenAwake: () => {},
      triggerSubtleHaptic: kind => {
        hapticCalls.push(kind);
      },
      consumePendingNativePause: async () => {
        const value = pendingNativePauseMs;
        pendingNativePauseMs = null;
        return value;
      },
      subscribeNativePause: cb => {
        nativePauseListeners.add(cb);
        return () => {
          nativePauseListeners.delete(cb);
        };
      },
    },
    permissions: {
      getAndroidApiLevel: () => apiLevel,
      hasNotificationPermission: async () => permissionGranted,
      areNotificationsEnabled: async () => permissionGranted,
      isCompletionChannelEnabled: async () => true,
      requestNotificationPermission: async () => {
        permissionRequests += 1;
        permissionGranted = permissionRequestResult === 'granted';
        return permissionRequestResult;
      },
      openNotificationSettings: async () => {
        notificationSettingsOpens += 1;
      },
    },
  };

  return {
    env,
    widgetSnapshots,
    tapWidget: () => widgetListeners.forEach(cb => cb()),
    tapWidgetRooznegar: () => widgetRooznegarListeners.forEach(cb => cb()),
    storage,
    setNowMs: ms => {
      currentNowMs = ms;
      notifyTicks();
    },
    advanceMs: deltaMs => {
      currentNowMs += deltaMs;
      notifyTicks();
    },
    triggerForeground: () => {
      for (const cb of Array.from(foregroundListeners)) {
        cb();
      }
    },
    triggerNativePause: pausedAtMs => {
      pendingNativePauseMs = pausedAtMs;
      for (const cb of Array.from(nativePauseListeners)) {
        cb(pausedAtMs);
      }
    },
    setPendingNativePauseMs: pausedAtMs => {
      pendingNativePauseMs = pausedAtMs;
    },
    peekPendingNativePauseMs: () => pendingNativePauseMs,
    startTimerCalls,
    stopTimerCount: () => stopTimerCalls,
    completeTimerCount: () => completeTimerCalls,
    hapticCalls,
    sharePreviewCalls,
    shareCardCalls,
    requestPermissionCalls: () => permissionRequests,
    openNotificationSettingsCalls: () => notificationSettingsOpens,
    setPermissionGranted: granted => {
      permissionGranted = granted;
    },
    setPermissionRequestResult: result => {
      permissionRequestResult =
        typeof result === 'boolean' ? (result ? 'granted' : 'denied') : result;
    },
    setAndroidApiLevel: level => {
      apiLevel = level;
    },
  };
}

export function getTextContent(instance: ReactTestInstance): string {
  return instance.children
    .map(child => (typeof child === 'string' ? child : getTextContent(child)))
    .join('');
}

export function findByTestId(
  root: ReactTestInstance,
  testID: string,
): ReactTestInstance {
  return root.find(
    node => node.props?.testID === testID && typeof node.type === 'string',
  );
}

export function queryByTestId(
  root: ReactTestInstance,
  testID: string,
): ReactTestInstance | null {
  const matches = root.findAll(
    node => node.props?.testID === testID && typeof node.type === 'string',
  );
  return matches.length > 0 ? matches[0] : null;
}

export async function pressTestId(
  root: ReactTestInstance,
  testID: string,
): Promise<void> {
  const target = root.findAll(node => node.props?.testID === testID)[0];
  if (!target) {
    throw new Error(`Could not find node with testID="${testID}"`);
  }
  await ReactTestRenderer.act(async () => {
    target.props.onPress?.();
    await Promise.resolve();
  });
}
