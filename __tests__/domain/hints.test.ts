import { selectSpokenHint } from '../../src/domain/hints';

describe('selectSpokenHint', () => {
  test('Day 0 keeps the first invitation on every Logical Day', () => {
    for (const day of ['2025-12-10', '2025-12-11', '2025-12-12']) {
      expect(selectSpokenHint('idle', 0, day)).toBe(
        'یه ساعت برای خودت؛ هر وقت آماده بودی شروع کن.',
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
        'با خیال راحت برو سراغ کار دلخواهت.',
        'وقتشه که از همین الان شروع کنی.',
        'یه ساعت برای خودت؛ هر وقت آماده بودی شروع کن.',
        'با خیال راحت برو سراغ کار دلخواهت.',
      ]);
    }
  });

  test('returns running hint during Focus Mode regardless of history', () => {
    expect(selectSpokenHint('running', 0, '2025-12-10')).toBe(
      'حالا وقت توئه؛ آروم روی کارت پیش برو.',
    );
    expect(selectSpokenHint('running', 10, '2025-12-10')).toBe(
      'حالا وقت توئه؛ آروم روی کارت پیش برو.',
    );
  });

  test('returns paused hint during وقفه regardless of history', () => {
    expect(selectSpokenHint('paused', 0, '2025-12-10')).toBe(
      'هر وقت آماده بودی، ادامه بده.',
    );
    expect(selectSpokenHint('paused', 7, '2025-12-10')).toBe(
      'هر وقت آماده بودی، ادامه بده.',
    );
  });

  test('returns completed hint on روز روشن regardless of history', () => {
    expect(selectSpokenHint('completed', 1, '2025-12-10')).toBe(
      'کارت برای امروز تموم شد؛ با خیال راحت استراحت کن.',
    );
    expect(selectSpokenHint('completed', 45, '2025-12-10')).toBe(
      'کارت برای امروز تموم شد؛ با خیال راحت استراحت کن.',
    );
  });
});
