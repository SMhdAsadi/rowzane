import { NativeModules } from 'react-native';

export type HapticKind = 'start' | 'pause' | 'resume';

export interface NativeTimerAdapter {
  startTimer(endTimestampMs: number): void;
  stopTimer(): void;
  triggerSubtleHaptic(kind: HapticKind): void;
}

interface RowzaneTimerNativeModule {
  startTimer?: (endTimestampMs: number) => void;
  stopTimer?: () => void;
  triggerSubtleHaptic?: (kind: string) => void;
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
    triggerSubtleHaptic: kind => {
      getModule()?.triggerSubtleHaptic?.(kind);
    },
  };
}
