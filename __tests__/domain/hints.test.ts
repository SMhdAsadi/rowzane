import { selectSpokenHint } from '../../src/domain/hints';

describe('selectSpokenHint', () => {
  test('returns fresh idle hint when 0 completed days', () => {
    expect(selectSpokenHint('idle', 0, 0)).toBe(
      'یک ساعت برای خودت؛ آرام بنشین و آغاز کن.',
    );
  });

  test('returns active streak idle hint with Persian numerals', () => {
    expect(selectSpokenHint('idle', 1, 1)).toBe(
      '۱ روز پیوستگی داری؛ امروز هم نوبت توست.',
    );
    expect(selectSpokenHint('idle', 14, 20)).toBe(
      '۱۴ روز پیوستگی داری؛ امروز هم نوبت توست.',
    );
    expect(selectSpokenHint('idle', 105, 105)).toBe(
      '۱۰۵ روز پیوستگی داری؛ امروز هم نوبت توست.',
    );
  });

  test('returns returning idle hint when streak is broken but prior completed days exist', () => {
    expect(selectSpokenHint('idle', 0, 1)).toBe(
      'مهم نیست دیروز چه شد؛ امروز دوباره آغاز کن.',
    );
    expect(selectSpokenHint('idle', 0, 12)).toBe(
      'مهم نیست دیروز چه شد؛ امروز دوباره آغاز کن.',
    );
  });

  test('returns running hint during Focus Mode regardless of streak or history', () => {
    expect(selectSpokenHint('running', 0, 0)).toBe(
      'در آرامش روی کار خودت بمان.',
    );
    expect(selectSpokenHint('running', 5, 10)).toBe(
      'در آرامش روی کار خودت بمان.',
    );
  });

  test('returns paused hint during درنگ regardless of streak or history', () => {
    expect(selectSpokenHint('paused', 0, 0)).toBe(
      'هر وقت آماده بودی، ادامه بده.',
    );
    expect(selectSpokenHint('paused', 3, 7)).toBe(
      'هر وقت آماده بودی، ادامه بده.',
    );
  });

  test('returns completed hint on روز روشن regardless of streak or history', () => {
    expect(selectSpokenHint('completed', 1, 1)).toBe(
      'کارت برای امروز تمام شد؛ با خیال آسوده استراحت کن.',
    );
    expect(selectSpokenHint('completed', 30, 45)).toBe(
      'کارت برای امروز تمام شد؛ با خیال آسوده استراحت کن.',
    );
  });
});
