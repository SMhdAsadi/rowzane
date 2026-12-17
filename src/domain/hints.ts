import { FA } from '../copy/fa';
import { diffLogicalDays, LogicalDayKey } from './logicalDay';
import { TimerPhase } from './timer';

export function selectSpokenHint(
  phase: TimerPhase,
  totalCompletedDays: number,
  todayKey: LogicalDayKey,
): string {
  switch (phase) {
    case 'running':
      return FA.hints.running;
    case 'paused':
      return FA.hints.paused;
    case 'completed':
      return FA.hints.completed;
    case 'idle': {
      const invitations = FA.hints.idle;
      const index =
        totalCompletedDays === 0
          ? 0
          : diffLogicalDays('0001-01-01', todayKey) % invitations.length;
      return invitations[index];
    }
  }
}
