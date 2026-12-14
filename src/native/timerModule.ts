import { NativeEventEmitter, NativeModules } from 'react-native';

export type HapticKind = 'start' | 'pause' | 'resume';

export const NATIVE_PAUSE_EVENT = 'RowzaneNativePause';

export interface NativeTimerAdapter {
  startTimer(endTimestampMs: number): void;
  stopTimer(): void;
  completeTimer(): void;
  triggerSubtleHaptic(kind: HapticKind): void;
  consumePendingNativePause(): Promise<number | null>;
  subscribeNativePause(callback: (pausedAtMs: number) => void): () => void;
}

interface RowzaneTimerNativeModule {
  startTimer?: (endTimestampMs: number) => void;
  stopTimer?: () => void;
  completeTimer?: () => void;
  triggerSubtleHaptic?: (kind: string) => void;
  consumePendingNativePause?: () => Promise<number | null>;
  addListener?: (eventName: string) => void;
  removeListeners?: (count: number) => void;
}

export function createNativeTimerAdapter(): NativeTimerAdapter {
  const getModule = (): RowzaneTimerNativeModule | undefined =>
    NativeModules.RowzaneTimerModule as RowzaneTimerNativeModule | undefined;

  return {
    startTimer: endTimestampMs => {
      getModule()?.startTimer?.(endTimestampMs);
    },
    stopTimer: () => {
      getModule()?.stopTimer?.();
    },
    completeTimer: () => {
      getModule()?.completeTimer?.();
    },
    triggerSubtleHaptic: kind => {
      getModule()?.triggerSubtleHaptic?.(kind);
    },
    consumePendingNativePause: async () => {
      const module = getModule();
      if (!module?.consumePendingNativePause) {
        return null;
      }
      const result = await module.consumePendingNativePause();
      return typeof result === 'number' && Number.isFinite(result)
        ? result
        : null;
    },
    subscribeNativePause: callback => {
      const module = getModule();
      if (!module) {
        return () => {};
      }
      const emitter = new NativeEventEmitter(
        module as unknown as ConstructorParameters<typeof NativeEventEmitter>[0],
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
