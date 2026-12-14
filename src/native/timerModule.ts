import { NativeModules } from 'react-native';

export type HapticKind = 'start' | 'pause' | 'resume';

export interface NativeTimerAdapter {
  startTimer(endTimestampMs: number): void;
  stopTimer(): void;
  completeTimer(): void;
  triggerSubtleHaptic(kind: HapticKind): void;
}

interface RowzaneTimerNativeModule {
  startTimer?: (endTimestampMs: number) => void;
  stopTimer?: () => void;
  completeTimer?: () => void;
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
    completeTimer: () => {
      getModule()?.completeTimer?.();
    },
    triggerSubtleHaptic: kind => {
      getModule()?.triggerSubtleHaptic?.(kind);
    },
  };
}
