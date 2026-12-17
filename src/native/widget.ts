import { Linking } from 'react-native';
import type { LogicalDayKey } from '../domain/logicalDay';
import type { GlowTier } from '../domain/metrics';
import type { TimerPhase } from '../domain/timer';

export interface WidgetSnapshot {
  todayKey: LogicalDayKey;
  todayCompleted: boolean;
  phase: TimerPhase;
  endTimestampMs: number | null;
  glowPercentage: number;
  glowTier: GlowTier;
  totalHours: number;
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
