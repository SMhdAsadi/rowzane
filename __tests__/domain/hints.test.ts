import { selectSpokenHint } from '../../src/domain/hints';

describe('selectSpokenHint', () => {
  test('Day 0 keeps the first invitation on every Logical Day', () => {
    for (const day of ['2025-12-10', '2025-12-11', '2025-12-12']) {
      expect(selectSpokenHint('idle', 0, day)).toBe(
        'یک ساعت برای خودت؛ آرام بنشین و آغاز کن.',
      );
    }
  });

  test('returning days rotate through three invitations regardless of history', () => {
    for (const count of [1, 105]) {
      expect(
        ['2025-12-10', '2025-12-11', '2025-12-12', '2025-12-13'].map(day =>
          selectSpokenHint('idle', count, day),
        ),
      ).toEqual([
        'با خیال آسوده به کار دلخواهت بپرداز.',
        'هر وقت آماده بودی، آرام آغاز کن.',
        'یک ساعت برای خودت؛ آرام بنشین و آغاز کن.',
        'با خیال آسوده به کار دلخواهت بپرداز.',
      ]);
    }
  });

  test('returns running hint during Focus Mode regardless of history', () => {
    expect(selectSpokenHint('running', 0, '2025-12-10')).toBe(
      'در آرامش روی کار خودت بمان.',
    );
    expect(selectSpokenHint('running', 10, '2025-12-10')).toBe(
      'در آرامش روی کار خودت بمان.',
    );
  });

  test('returns paused hint during درنگ regardless of history', () => {
    expect(selectSpokenHint('paused', 0, '2025-12-10')).toBe(
      'هر وقت آماده بودی، ادامه بده.',
    );
    expect(selectSpokenHint('paused', 7, '2025-12-10')).toBe(
      'هر وقت آماده بودی، ادامه بده.',
    );
  });

  test('returns completed hint on روز روشن regardless of history', () => {
    expect(selectSpokenHint('completed', 1, '2025-12-10')).toBe(
      'کارت برای امروز تمام شد؛ با خیال آسوده استراحت کن.',
    );
    expect(selectSpokenHint('completed', 45, '2025-12-10')).toBe(
      'کارت برای امروز تمام شد؛ با خیال آسوده استراحت کن.',
    );
  });
});
