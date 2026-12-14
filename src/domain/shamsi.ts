import { FA } from '../copy/fa';
import { LogicalDayKey, parseLogicalDayKey } from './logicalDay';
import { toPersianDigits } from './persian';

export const PERSIAN_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
] as const;

export interface JalaaliDate {
  jy: number;
  jm: number; // 1..12
  jd: number; // 1..31
}

// Borkowski / jalaali-js algorithm breaks for Jalaali year calculation
const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097,
  2192, 2262, 2324, 2394, 2456, 3178,
] as const;

function div(a: number, b: number): number {
  return ~~(a / b);
}

function mod(a: number, b: number): number {
  return a - ~~(a / b) * b;
}

function g2d(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function jalCal(jy: number): { leap: number; gy: number; march: number } {
  const bl = BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp: number = BREAKS[0];
  let jm: number = 0;
  let jump = 0;

  for (let i = 1; i < bl; i += 1) {
    jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) {
      break;
    }
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) {
    leapJ += 1;
  }

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33;
  }
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) {
    leap = 4;
  }

  return { leap, gy, march };
}

function j2d(jy: number, jm: number, jd: number): number {
  const r = jalCal(jy);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

function d2g(jdn: number): { gy: number; gm: number; gd: number } {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

function d2j(jdn: number): JalaaliDate {
  const gy = d2g(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(gy, 3, r.march);
  let k = jdn - jdn1f;

  if (k >= 0) {
    if (k <= 185) {
      const jm = 1 + div(k, 31);
      const jd = mod(k, 31) + 1;
      return { jy, jm, jd };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) {
      k += 1;
    }
  }

  const jm = 7 + div(k, 30);
  const jd = mod(k, 30) + 1;
  return { jy, jm, jd };
}

export function isJalaaliLeapYear(jy: number): boolean {
  return jalCal(jy).leap === 0;
}

export function gregorianToJalaali(
  gy: number,
  gm: number,
  gd: number,
): JalaaliDate {
  return d2j(g2d(gy, gm, gd));
}

export function jalaaliToGregorian(
  jy: number,
  jm: number,
  jd: number,
): { gy: number; gm: number; gd: number } {
  return d2g(j2d(jy, jm, jd));
}

export function getShamsiDate(logicalDayKey: LogicalDayKey): JalaaliDate {
  const { year, month, day } = parseLogicalDayKey(logicalDayKey);
  return gregorianToJalaali(year, month, day);
}

function formatShamsiDayAndMonth({ jm, jd }: JalaaliDate): string {
  return `${toPersianDigits(jd)} ${PERSIAN_MONTHS[jm - 1]}`;
}

export function formatShamsiShortDate(logicalDayKey: LogicalDayKey): string {
  return formatShamsiDayAndMonth(getShamsiDate(logicalDayKey));
}

export function formatShamsiDateWithYear(logicalDayKey: LogicalDayKey): string {
  const date = getShamsiDate(logicalDayKey);
  return `${formatShamsiDayAndMonth(date)} ${toPersianDigits(date.jy)}`;
}

/**
 * Returns Saturday-first weekday index: 0 = شنبه (Saturday) .. 6 = جمعه (Friday).
 */
export function getSaturdayFirstWeekday(logicalDayKey: LogicalDayKey): number {
  const { year, month, day } = parseLogicalDayKey(logicalDayKey);
  const jsDay = new Date(Date.UTC(year, month - 1, day)).getUTCDay(); // 0 = Sun .. 6 = Sat
  return (jsDay + 1) % 7;
}

export function formatPersianWeekdayName(logicalDayKey: LogicalDayKey): string {
  return FA.weekdayNames[getSaturdayFirstWeekday(logicalDayKey)];
}
