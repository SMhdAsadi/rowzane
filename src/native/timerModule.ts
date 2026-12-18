import { NativeEventEmitter, NativeModules } from 'react-native';

export type HapticKind = 'start' | 'pause' | 'resume' | 'adjust';

export const NATIVE_PAUSE_EVENT = 'RowzaneNativePause';

export interface NativeTimerAdapter {
  startTimer(endTimestampMs: number): void;
  stopTimer(): void;
  completeTimer(): void;
  setKeepScreenAwake(enabled: boolean): void;
  triggerSubtleHaptic(kind: HapticKind): void;
  consumePendingNativePause(): Promise<number | null>;
  subscribeNativePause(callback: (pausedAtMs: number) => void): () => void;
}

interface RowzaneTimerNativeModule {
  appVersion: string;
  syncWidgetSnapshot?: (snapshot: string) => void;
  areNotificationsEnabled(): Promise<boolean>;
  isCompletionChannelEnabled(): Promise<boolean>;
  shouldShowNotificationPermissionRationale(): Promise<boolean>;
  openNotificationSettings(): Promise<void>;
  startTimer?: (endTimestampMs: number) => void;
  stopTimer?: () => void;
  completeTimer?: () => void;
  setKeepScreenAwake?: (enabled: boolean) => void;
  triggerSubtleHaptic?: (kind: string) => void;
  consumePendingNativePause?: () => Promise<number | null>;
  addListener?: (eventName: string) => void;
  removeListeners?: (count: number) => void;
}

export function getRowzaneNativeModule(): RowzaneTimerNativeModule | undefined {
  return NativeModules.RowzaneTimerModule as
    | RowzaneTimerNativeModule
    | undefined;
}

export function createNativeTimerAdapter(): NativeTimerAdapter {
  return {
    startTimer: endTimestampMs => {
      getRowzaneNativeModule()?.startTimer?.(endTimestampMs);
    },
    stopTimer: () => {
      getRowzaneNativeModule()?.stopTimer?.();
    },
    completeTimer: () => {
      getRowzaneNativeModule()?.completeTimer?.();
    },
    setKeepScreenAwake: enabled => {
      getRowzaneNativeModule()?.setKeepScreenAwake?.(enabled);
    },
    triggerSubtleHaptic: kind => {
      getRowzaneNativeModule()?.triggerSubtleHaptic?.(kind);
    },
    consumePendingNativePause: async () => {
      const module = getRowzaneNativeModule();
      if (!module?.consumePendingNativePause) {
        return null;
      }
      const result = await module.consumePendingNativePause();
      return typeof result === 'number' && Number.isFinite(result)
        ? result
        : null;
    },
    subscribeNativePause: callback => {
      const module = getRowzaneNativeModule();
      if (!module) {
        return () => {};
      }
      const emitter = new NativeEventEmitter(
        module as unknown as ConstructorParameters<
          typeof NativeEventEmitter
        >[0],
      );
      const sub = emitter.addListener(NATIVE_PAUSE_EVENT, payload => {
        if (typeof payload === 'number' && Number.isFinite(payload)) {
          callback(payload);
        }
      });
      return () => sub.remove();
    },
  };
}
