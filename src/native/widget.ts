import { Linking } from 'react-native';
import type { LogicalDayKey } from '../domain/logicalDay';
import type { TimerPhase } from '../domain/timer';

export interface WidgetSnapshot {
  completedDays: readonly LogicalDayKey[];
  anchoredLogicalDayKey: LogicalDayKey | null;
  phase: TimerPhase;
  endTimestampMs: number | null;
}

export interface WidgetAdapter {
  syncSnapshot(snapshot: WidgetSnapshot): void;
  subscribeOpenHome(callback: () => void): () => void;
}

export function subscribeOpenHome(callback: () => void) {
  let active = true;
  const handleUrl = (url?: string | null) => {
    if (active && url === 'rowzane://home') callback();
  };
  const subscription = Linking.addEventListener('url', ({ url }) =>
    handleUrl(url),
  );
  Linking.getInitialURL()
    .then(handleUrl)
    .catch(() => {});
  return () => {
    active = false;
    subscription.remove();
  };
}
