# 02: `روزنگار` Glow (`فروغ`) Migration and Raw Streak Retirement

**What to build:** Migrate the dedicated `روزنگار` screen from raw Streak (`پیوستگی`) and Best Streak (`بهترین`) to **Glow (`فروغ`)**, pairing the `[Orb] XX٪` + warmth tier summary card beside Lifetime Total (`مجموعِ تو`) with a concise, calm one-sentence Persian explanation of how `فروغ` rises with each `روز روشن` and softens gently on missed days. Once `روزنگار` is migrated, remove all remaining legacy Streak and Best Streak domain functions, UI props, Persian copy entries, and obsolete tests so no raw streak concepts remain anywhere in the codebase.

**Blocked by:** 01 (Glow Engine, Warmth Orb, and Home Surface Migration)

**Status:** ready-for-agent

- [ ] The `روزنگار` summary row displays the `فروغ` card (`[Orb] XX٪` + pure-Persian warmth tier label) side-by-side with Lifetime Total (`مجموعِ تو`), with zero raw Streak or `بهترین` text rendered.
- [ ] A calm one-sentence Persian note inside `روزنگار` explains that `فروغ` grows with each `روز روشن` and softens gently on missed days rather than resetting to zero, adhering strictly to ADR-0006's pure-Persian voice.
- [ ] Completing today's Sitting, undoing today (`شمارش از نو`), or restoring an offline backup updates the `روزنگار` Glow card immediately and accurately.
- [ ] All legacy `Streak` and `Best Streak` domain exports, copy strings, and unused helpers are removed cleanly with no dead code remaining.
- [ ] Root-seam `<App env={env} />` integration tests cover the updated `روزنگار` Glow card (Day 0 `خاموش`, active warmth tiers, and explanation note) and assert no legacy streak labels appear, with `bun run check` passing cleanly.
