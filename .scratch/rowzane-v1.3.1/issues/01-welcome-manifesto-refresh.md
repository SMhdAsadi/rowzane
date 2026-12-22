# 01: Refresh Welcome manifesto for `v1.3.1`

**What to build:** Update the Welcome / Rules manifesto (`روزنه در یک نگاه`) so both first-time users and returning users opening it from Settings see four calm, pure Persian cards that accurately introduce Rowzaneh `v1.3`: the flexible Daily Hour (`±۵` adjustments and same-day undo), Glow (`فروغ`) instead of brittle streaks, the 04:00 Logical Day, and 100% offline ownership with local backup.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Welcome / Rules manifesto displays four short, calm cards covering Daily Hour flexibility, Glow (`فروغ`), Logical Day (04:00–04:00), and offline privacy/backup.
- [x] All copy follows `GLOSSARY.md` and `ADR-0006` vocabulary rules (no banned words such as `شروع`, `تداوم`, `زمان`, `تقویم`, `پیوستگی`, `بهترین`).
- [x] Existing manifesto layout remains readable and uncrowded on mobile with RTL alignment and the `وارد روزنه شو` CTA visible *(visually verified on `emulator-5554` via Settings → `روزنه در یک نگاه` during Ticket 04; all 4 cards legible and RTL-aligned, card 4 scrolls cleanly into view).*
- [x] Automated tests and typecheck pass (updating any assertions that expected the old 3-card count or wording).

## Comments

- Implemented on branch `feat/v1.3.1-welcome-manifesto` (commit `cc91c1f`).
- `tsc --noEmit` and Jest (`29/29` suites, `194/194` tests) pass.
- Parallel Standards & Spec review passed with zero hard violations; polished Card 0 wording (`خواستی` / `همان روز را از نو بشماری`), deduplicated `getTextContent` assertions, added exact 4-card & `از نو` checks, and extracted `GLOSSARY_RETIRED_GLOW_TERMS`.
