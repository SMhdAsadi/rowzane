# 06: Milestone Share Card headers & quiet Home completion cue

**What to build:** Add deterministic milestone detection (`7, 30, 50, 100, 200, 365`, and every `+100` after `365`), apply Share Card (`قابِ روزنه`) header precedence (exact Completed Day milestone → `تابان` `90%+` highlight → calm default header + Shamsi date), and surface a quiet, non-modal `اشتراک‌گذاری` link on Home’s Completed Day view *only* on exact Completed Day milestone completions.

**Blocked by:** 05 (Offline Share Card native Canvas generator & WYSIWYG preview)

**Status:** done

- [x] Pure domain helper identifies Completed Day milestones (`7`, `30`, `50`, `100`, `200`, `365`, and `465, 565, ...` every `+100` after `365`) and resolves Share Card header copy in strict precedence: (1) exact Completed Day milestone headline (e.g., `۷ روز روشن · پایان سنجش روند`, `۳۰ روز روشن`, `۱۰۰ ساعت برای خودت`), (2) `تابان` (`90%+`) highlight when not on a day milestone, (3) calm default header (`یک ساعت برای خودت` + Shamsi date).
- [x] On Home’s Completed Day view (`FocusCore` / `RowzaneScreen`), show a quiet, secondary, non-modal `اشتراک‌گذاری` link *only* when `totalHours` matches an exact Completed Day milestone—never as a popup, never interrupting the Santur bloom, and never shown on routine or `تابان`-only days.
- [x] Tapping Home’s milestone `اشتراک‌گذاری` link opens the exact same WYSIWYG Share Card preview pre-populated with the milestone header.
- [x] Automated unit tests cover every milestone boundary (`6, 7, 8, 29, 30, 50, 100, 200, 365, 465`), header precedence with and without `تابان`, and Home’s milestone-only cue visibility (including suppression after same-day undo).

## Comments

- Implemented `isCompletedDayMilestone` and `resolveShareCardHeader` in `src/domain/shareCard.ts` and wired Home’s quiet milestone-only share cue in `FocusCore.tsx` + `RowzaneScreen.tsx`.
- Added `__tests__/domain/shareCard.test.ts` and `__tests__/App.shareCard.test.tsx`; verified all checks green (`32/32` Jest suites, `205/205` tests, `ADR-0006` vocabulary assertions included).
