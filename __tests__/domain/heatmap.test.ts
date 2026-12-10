import { buildHeatmapWeeks } from '../../src/domain/heatmap';

describe('buildHeatmapWeeks', () => {
  test('generates Saturday-first columns with newest week first and 15 default weeks', () => {
    // 2025-12-10 is Wednesday (weekday 4). Saturday of that week is 2025-12-06.
    const weeks = buildHeatmapWeeks([], '2025-12-10');
    expect(weeks).toHaveLength(15);
    expect(weeks[0].weekStartKey).toBe('2025-12-06');
    expect(weeks[0].cells).toHaveLength(7);

    // Saturday..Tuesday are missed, Wednesday (today) is today-incomplete, Thursday..Friday are future
    expect(weeks[0].cells.map(c => c.state)).toEqual([
      'missed', // Sat 2025-12-06
      'missed', // Sun 2025-12-07
      'missed', // Mon 2025-12-08
      'missed', // Tue 2025-12-09
      'today-incomplete', // Wed 2025-12-10
      'future', // Thu 2025-12-11
      'future', // Fri 2025-12-12
    ]);
  });

  test('extends older weeks dynamically when completedDays precedes default 15-week window', () => {
    // 2025-03-21 is 1 Farvardin 1404 (~38 weeks before 2025-12-10)
    const weeks = buildHeatmapWeeks(['2025-03-21', '2025-12-10'], '2025-12-10');
    expect(weeks.length).toBeGreaterThan(35);

    const todayCell = weeks[0].cells.find(
      c => c.logicalDayKey === '2025-12-10',
    );
    expect(todayCell?.state).toBe('completed');

    const oldestWeek = weeks[weeks.length - 1];
    const farvardinCell = oldestWeek.cells.find(
      c => c.logicalDayKey === '2025-03-21',
    );
    expect(farvardinCell?.state).toBe('completed');
  });
});
