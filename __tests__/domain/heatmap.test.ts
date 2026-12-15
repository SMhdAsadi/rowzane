import {
  buildCurrentShamsiWeek,
  buildHeatmapWeeks,
  buildShamsiHeatmapMonth,
  buildShamsiHeatmapMonths,
  buildTrailing30DayHeatmapMonths,
  getShamsiHeatmapMonthRanges,
  ShamsiHeatmapMonth,
} from '../../src/domain/heatmap';

describe('buildHeatmapWeeks', () => {
  test('generates Saturday-first columns with newest week first and 16 default weeks', () => {
    // 2025-12-10 is Wednesday (weekday 4). Saturday of that week is 2025-12-06.
    const weeks = buildHeatmapWeeks([], '2025-12-10');
    expect(weeks).toHaveLength(16);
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

describe('buildCurrentShamsiWeek', () => {
  test('shows the Saturday-first current week across a Shamsi month boundary', () => {
    // 1 Dey starts Monday, 2025-12-22, inside this Saturday-first week.
    const cells = buildCurrentShamsiWeek(
      ['2025-12-20', '2025-12-23', '2025-12-26'],
      '2025-12-24',
    );

    expect(
      cells.map(({ logicalDayKey, weekday, state }) => [
        logicalDayKey,
        weekday,
        state,
      ]),
    ).toEqual([
      ['2025-12-20', 0, 'completed'],
      ['2025-12-21', 1, 'missed'],
      ['2025-12-22', 2, 'missed'],
      ['2025-12-23', 3, 'completed'],
      ['2025-12-24', 4, 'today-incomplete'],
      ['2025-12-25', 5, 'future'],
      ['2025-12-26', 6, 'future'],
    ]);
  });
});

function getMonthCells(month: ShamsiHeatmapMonth) {
  return month.weeks.flatMap(week => week.cells);
}

test('retains an imported day from a three-digit Gregorian year in its Shamsi month', () => {
  const day = '0099-12-31';
  const today = '2025-12-10';
  const ranges = getShamsiHeatmapMonthRanges([day], today);
  const oldestMonth = buildShamsiHeatmapMonth(
    ranges[ranges.length - 1],
    today,
    new Set([day]),
  );
  expect(getMonthCells(oldestMonth)).toContainEqual({
    logicalDayKey: day,
    state: 'completed',
    weekday: 5,
  });
});

describe('buildShamsiHeatmapMonths', () => {
  test('defaults to four Shamsi months and splits a boundary week with empty cells on each side', () => {
    const months = buildShamsiHeatmapMonths(
      ['2025-12-21', '2025-12-22', '2025-12-24'],
      '2025-12-23',
    );

    expect(
      months.map(({ year, month, label }) => [year, month, label]),
    ).toEqual([
      [1404, 10, 'دی'],
      [1404, 9, 'آذر'],
      [1404, 8, 'آبان'],
      [1404, 7, 'مهر'],
    ]);

    const [dey, azar] = months;
    const [firstDeyWeek] = dey.weeks;
    const [lastAzarWeek] = azar.weeks;

    expect(firstDeyWeek.weekStartKey).toBe('2025-12-20');
    expect(lastAzarWeek.weekStartKey).toBe('2025-12-20');
    expect(firstDeyWeek.cells.map(({ state }) => state)).toEqual([
      'empty',
      'empty',
      'completed',
      'today-incomplete',
      'empty',
      'empty',
      'empty',
    ]);
    expect(lastAzarWeek.cells.map(({ state }) => state)).toEqual([
      'missed',
      'completed',
      'empty',
      'empty',
      'empty',
      'empty',
      'empty',
    ]);
  });

  test('extends through the entire oldest 31-day month even when its first completion was midmonth', () => {
    const months = buildShamsiHeatmapMonths(
      ['2026-01-22', '2025-09-10'],
      '2026-01-22',
    );
    expect(months.map(month => month.month)).toEqual([11, 10, 9, 8, 7, 6]);

    const oldestMonth = months[5];
    const cells = getMonthCells(oldestMonth);
    const visibleCells = cells.filter(cell => cell.state !== 'empty');
    expect(visibleCells).toHaveLength(31);
    expect(
      visibleCells.find(cell => cell.logicalDayKey === '2025-08-23')?.state,
    ).toBe('missed');
    expect(
      visibleCells.find(cell => cell.logicalDayKey === '2025-09-10')?.state,
    ).toBe('completed');
    expect(
      visibleCells.find(cell => cell.logicalDayKey === '2025-09-22')?.state,
    ).toBe('missed');
    expect(cells.find(cell => cell.logicalDayKey === '2025-09-23')?.state).toBe(
      'empty',
    );
  });

  test.each([
    { year: 1399, days: 30, lastDay: '2021-03-20', today: '2021-03-21' },
    { year: 1403, days: 30, lastDay: '2025-03-20', today: '2025-03-21' },
    { year: 1404, days: 29, lastDay: '2026-03-20', today: '2026-03-21' },
  ])(
    'keeps all $days Esfand days in $year when crossing Nowruz',
    ({ year, days, lastDay, today }) => {
      const [farvardin, esfand] = buildShamsiHeatmapMonths([lastDay], today);
      expect(farvardin).toMatchObject({
        year: year + 1,
        month: 1,
        label: 'فروردین',
      });
      expect(esfand).toMatchObject({ year, month: 12, label: 'اسفند' });

      const esfandCells = getMonthCells(esfand).filter(
        cell => cell.state !== 'empty',
      );
      expect(esfandCells).toHaveLength(days);
      expect(
        esfandCells.find(cell => cell.logicalDayKey === lastDay)?.state,
      ).toBe('completed');
      expect(
        getMonthCells(farvardin).filter(cell => cell.state !== 'empty'),
      ).toMatchObject([{ logicalDayKey: today, state: 'today-incomplete' }]);

      for (const { cells } of [...farvardin.weeks, ...esfand.weeks]) {
        expect(cells.map(cell => cell.weekday)).toEqual([0, 1, 2, 3, 4, 5, 6]);
      }
    },
  );
});

describe('buildTrailing30DayHeatmapMonths', () => {
  test('keeps exactly 30 days across a Shamsi month boundary', () => {
    const months = buildTrailing30DayHeatmapMonths(
      ['2025-12-24', '2025-11-24', '2025-11-25', '2025-08-23'],
      '2025-12-24',
    );

    expect(months.map(({ label }) => label)).toEqual(['دی', 'آذر']);
    const slots = months.flatMap(getMonthCells);
    const visibleSlots = slots.filter(cell => cell.state !== 'empty');
    expect(visibleSlots).toHaveLength(30);
    expect(new Set(visibleSlots.map(slot => slot.logicalDayKey)).size).toBe(30);
    expect(slots.find(slot => slot.logicalDayKey === '2025-11-24')?.state).toBe(
      'empty',
    );
    expect(
      visibleSlots.find(slot => slot.logicalDayKey === '2025-11-25')?.state,
    ).toBe('completed');
    expect(
      visibleSlots.find(slot => slot.logicalDayKey === '2025-12-24')?.state,
    ).toBe('completed');
    expect(slots.find(slot => slot.logicalDayKey === '2025-12-25')?.state).toBe(
      'empty',
    );
  });

  test('keeps 30 days in one Shamsi month when today is day 31', () => {
    const months = buildTrailing30DayHeatmapMonths([], '2025-09-22');
    expect(months.map(month => month.label)).toEqual(['شهریور']);
    const cells = getMonthCells(months[0]);
    const visibleCells = cells.filter(cell => cell.state !== 'empty');
    expect(visibleCells).toHaveLength(30);
    expect(cells.find(cell => cell.logicalDayKey === '2025-08-23')?.state).toBe(
      'empty',
    );
    expect(
      visibleCells.find(cell => cell.logicalDayKey === '2025-08-24')?.state,
    ).toBe('missed');
    expect(
      visibleCells.find(cell => cell.logicalDayKey === '2025-09-22')?.state,
    ).toBe('today-incomplete');
  });
});
