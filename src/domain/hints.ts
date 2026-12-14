import { FA } from '../copy/fa';
import { TimerPhase } from './timer';

export function selectSpokenHint(
  phase: TimerPhase,
  currentStreak: number,
  totalCompletedDays: number,
): string {
  switch (phase) {
    case 'running':
      return FA.hints.running;
    case 'paused':
      return FA.hints.paused;
    case 'completed':
      return FA.hints.completed;
    case 'idle':
      if (currentStreak > 0) {
        return FA.hints.idleActiveStreak(currentStreak);
      }
      if (totalCompletedDays > 0) {
        return FA.hints.idleReturning;
      }
      return FA.hints.idleFresh;
  }
}
