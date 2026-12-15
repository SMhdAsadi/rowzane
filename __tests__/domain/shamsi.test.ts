import {
  addDaysToLogicalDayKey,
  diffLogicalDays,
  getLogicalDayKey,
} from '../../src/domain/logicalDay';
import { formatCountdown, toPersianDigits } from '../../src/domain/persian';
import {
  formatPersianWeekdayName,
  formatShamsiShortDate,
  getSaturdayFirstWeekday,
  gregorianToJalaali,
  isJalaaliLeapYear,
  jalaaliToGregorian,
} from '../../src/domain/shamsi';

describe('persian formatting', () => {
  test('converts ASCII digits to Persian digits', () => {
    expect(toPersianDigits('0123456789')).toBe('۰۱۲۳۴۵۶۷۸۹');
    expect(toPersianDigits(1404)).toBe('۱۴۰۴');
  });

  test('formats countdown in Persian MM:SS', () => {
    expect(formatCountdown(3600)).toBe('۶۰:۰۰');
    expect(formatCountdown(3599)).toBe('۵۹:۵۹');
    expect(formatCountdown(65)).toBe('۰۱:۰۵');
    expect(formatCountdown(0)).toBe('۰۰:۰۰');
    expect(formatCountdown(-5)).toBe('۰۰:۰۰');
  });
});

describe('logicalDay 04:00 boundary', () => {
  test('03:59 belongs to previous calendar date, 04:00 belongs to current date', () => {
    const at0359 = new Date(2025, 11, 10, 3, 59, 59).getTime();
    const at0400 = new Date(2025, 11, 10, 4, 0, 0).getTime();

    expect(getLogicalDayKey(at0359)).toBe('2025-12-09');
    expect(getLogicalDayKey(at0400)).toBe('2025-12-10');
  });

  test('addDaysToLogicalDayKey and diffLogicalDays handle month and year boundaries', () => {
    expect(addDaysToLogicalDayKey('2025-12-31', 1)).toBe('2026-01-01');
    expect(addDaysToLogicalDayKey('2024-02-28', 1)).toBe('2024-02-29'); // Gregorian leap
    expect(diffLogicalDays('2025-12-01', '2025-12-10')).toBe(9);
  });
});

describe('shamsi calendar converter', () => {
  test('handles Jalaali leap years 1399, 1403, 1404 correctly', () => {
    expect(isJalaaliLeapYear(1399)).toBe(true);
    expect(isJalaaliLeapYear(1400)).toBe(false);
    expect(isJalaaliLeapYear(1403)).toBe(true);
    expect(isJalaaliLeapYear(1404)).toBe(false);

    // 1399/12/30 = 2021-03-20 (leap Esfand 30)
    expect(gregorianToJalaali(2021, 3, 20)).toEqual({ jy: 1399, jm: 12, jd: 30 });
    expect(gregorianToJalaali(2021, 3, 21)).toEqual({ jy: 1400, jm: 1, jd: 1 });

    // 1403/12/30 = 2025-03-20 (leap Esfand 30)
    expect(gregorianToJalaali(2025, 3, 20)).toEqual({ jy: 1403, jm: 12, jd: 30 });
    expect(gregorianToJalaali(2025, 3, 21)).toEqual({ jy: 1404, jm: 1, jd: 1 });

    // 1404 is non-leap: Esfand 29 = 2026-03-20, 1405/01/01 = 2026-03-21
    expect(gregorianToJalaali(2026, 3, 20)).toEqual({ jy: 1404, jm: 12, jd: 29 });
    expect(gregorianToJalaali(2026, 3, 21)).toEqual({ jy: 1405, jm: 1, jd: 1 });

    // Roundtrip check
    expect(jalaaliToGregorian(1403, 12, 30)).toEqual({ gy: 2025, gm: 3, gd: 20 });
  });

  test('formats short Shamsi date in Persian', () => {
    // 2025-12-10 is 19 Azar 1404
    expect(formatShamsiShortDate('2025-12-10')).toBe('۱۹ آذر');
    // 2025-03-21 is 1 Farvardin 1404
    expect(formatShamsiShortDate('2025-03-21')).toBe('۱ فروردین');
  });

  test('maps weekdays with Saturday as 0 and Friday as 6', () => {
    // 2025-12-06 is Saturday
    expect(getSaturdayFirstWeekday('2025-12-06')).toBe(0);
    // 2025-12-07 is Sunday
    expect(getSaturdayFirstWeekday('2025-12-07')).toBe(1);
    // 2025-12-10 is Wednesday
    expect(getSaturdayFirstWeekday('2025-12-10')).toBe(4);
    // 2025-12-12 is Friday
    expect(getSaturdayFirstWeekday('2025-12-12')).toBe(6);
  });
});

describe('formatPersianWeekdayName', () => {
  test.each([
    ['2025-12-06', 'شنبه'],
    ['2025-12-07', 'یکشنبه'],
    ['2025-12-08', 'دوشنبه'],
    ['2025-12-09', 'سه‌شنبه'],
    ['2025-12-10', 'چهارشنبه'],
    ['2025-12-11', 'پنجشنبه'],
    ['2025-12-12', 'جمعه'],
  ])('formats the weekday of %s as %s', (key, name) => {
    expect(formatPersianWeekdayName(key)).toBe(name);
  });
});
