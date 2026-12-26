import { addDaysToLogicalDayKey } from '../../src/domain/logicalDay';
import {
  buildShareCardPayload,
  isCompletedDayMilestone,
  resolveShareCardHeader,
} from '../../src/domain/shareCard';

describe('Share Card milestones and payload builder', () => {
  test('identifies exact Completed Day milestones including +100 intervals past 365', () => {
    for (const n of [7, 30, 50, 100, 200, 365, 465, 565]) {
      expect(isCompletedDayMilestone(n)).toBe(true);
    }
    for (const n of [0, 1, 6, 8, 29, 31, 49, 99, 101, 364, 366, 400, 500]) {
      expect(isCompletedDayMilestone(n)).toBe(false);
    }
  });

  test('resolves header precedence: milestone > radiant > default', () => {
    const today = '2025-12-10'; // 19 Azar 1404

    // 7-day Calibration completion milestone
    expect(
      resolveShareCardHeader(7, { percentage: 45, tier: 'warm' }, today),
    ).toEqual({
      kind: 'milestone',
      badge: '۷ روز روشن',
      subtitle: 'پایان سنجش روند',
    });

    // 30-day milestone takes precedence even when Glow is radiant
    expect(
      resolveShareCardHeader(30, { percentage: 93, tier: 'radiant' }, today),
    ).toEqual({
      kind: 'milestone',
      badge: '۳۰ روز روشن',
      subtitle: '۱۹ آذر ۱۴۰۴',
    });

    // 100+ milestones celebrate hours
    expect(
      resolveShareCardHeader(100, { percentage: 99, tier: 'radiant' }, today),
    ).toEqual({
      kind: 'milestone',
      badge: '۱۰۰ ساعت برای خودت',
      subtitle: '۱۹ آذر ۱۴۰۴',
    });

    // Non-milestone radiant day highlights radiant tier
    expect(
      resolveShareCardHeader(31, { percentage: 93, tier: 'radiant' }, today),
    ).toEqual({
      kind: 'radiant',
      badge: 'فروغِ تابان',
      subtitle: '۱۹ آذر ۱۴۰۴',
    });

    // Routine non-radiant day uses calm default header
    expect(
      resolveShareCardHeader(3, { percentage: 22, tier: 'spark' }, today),
    ).toEqual({
      kind: 'default',
      badge: 'یک ساعت برای خودت',
      subtitle: '۱۹ آذر ۱۴۰۴',
    });
  });

  test('switches Heatmap window from 7-day strip during Calibration to 12 trailing weeks afterward', () => {
    const today = '2025-12-10';

    const calibrationPayload = buildShareCardPayload(
      ['2025-12-08', '2025-12-09', '2025-12-10'],
      today,
      '4:5',
    );
    expect(calibrationPayload.heatmapMode).toBe('week');
    expect(calibrationPayload.weekTiles).toHaveLength(7);
    expect(calibrationPayload.weeksGrid).toHaveLength(0);
    expect(calibrationPayload.headerKind).toBe('default');

    // 30 consecutive days ending today -> past Calibration + 30-day milestone
    const thirtyDays = Array.from({ length: 30 }, (_, i) =>
      addDaysToLogicalDayKey(today, -(29 - i)),
    );
    const milestonePayload = buildShareCardPayload(thirtyDays, today, '9:16');
    expect(milestonePayload.aspect).toBe('9:16');
    expect(milestonePayload.heatmapMode).toBe('weeks');
    expect(milestonePayload.weeksGrid).toHaveLength(12);
    expect(milestonePayload.weeksGrid[0]).toHaveLength(7);
    expect(milestonePayload.headerKind).toBe('milestone');
    expect(milestonePayload.headerBadge).toBe('۳۰ روز روشن');
    expect(milestonePayload.footerText).toBe('روزنه · یک ساعت برای خودت');
  });
});
