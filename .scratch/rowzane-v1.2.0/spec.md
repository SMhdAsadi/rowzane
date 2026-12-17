# Rowzaneh `1.2.0` (`روزنه`)

**Status:** ready-for-agent

## Problem Statement

Rowzaneh `1.1.0` established a calm three-surface architecture and rock-solid offline reliability, but real daily use exposes three remaining friction points that hurt honesty, emotional sustainability, and week-two retention:

- **Raw Streaks punish honest consistency:** Seeing `۰ روز` after missing a single Logical Day following 60 straight Completed Days (`روز روشن`) feels accusatory and emotionally dishonest—erasing 98% consistency and contradicting Rowzaneh's calm, adult voice. Even `idle` spoken hints currently anchor on raw consecutive days or implicitly reference yesterday's break.
- **Brief mid-Sitting interruptions lack a gentle correction:** When a user forgets to tap `درنگ` during a brief interruption, or starts working a few minutes before tapping `آغاز`, their only choices are letting the timer credit unfocused minutes or wiping the entire Sitting with `از نو`.
- **Silent drop-off when the app stays closed:** Because Rowzaneh intentionally avoids naggy daily push notifications, a tired user can simply forget to open the app on busy evenings without any quiet ambient presence on their Android home screen.

## Solution

Rowzaneh `1.2.0` introduces three cohesive, low-risk improvements while preserving the fixed 60-minute Daily Hour (`یک ساعت خودت`), the `04:00` Logical Day (`روز روزنه`), pure-Persian voice (ADR-0006), and verifiable zero-network privacy:

- **Glow (`فروغ`) Replacing Raw Streak & Best Streak:** Completely retire raw consecutive Streak and Best Streak across Home, `روزنگار`, and spoken hints. Replace them with **Glow (`فروغ`)**, a purely derived `۰–۱۰۰٪` progressive consistency score using an 8-day half-life exponential moving average (ADR-0009), paired with a scaling **amber warmth orb** and five uplifting pure-Persian warmth tiers (`خاموش`, `سوسو`, `گرم`, `فروزان`, `تابان`) alongside the never-shrinking Lifetime Total (`مجموعِ تو`). Simplify `idle` spoken hints to an unconditionally positive, guilt-free 3-line daily pool with no metric or yesterday references.
- **Mid-Sitting Time Correction (`+۵` / `-۵`):** Place quiet `-۵` and `+۵` controls flanking the countdown during `running` (dimmed/low-contrast) and `paused` (subtle normal contrast) Sittings—hidden in `idle` and `completed`. Users can add 5 minutes back to remaining time (capped at `۶۰:۰۰`) after a brief interruption, or subtract 5 minutes (floored at `۰۱:۰۰`, never auto-completing on tap) on the honor system, while keeping the Android foreground timer and completion alarm strictly synchronized.
- **Minimal Android Home Screen Widget:** Ship one calm dark `2×1` widget (horizontally resizable up to `4×1`) showing a mini amber slit (unlit / half-lit / lit), the user's Glow (`فروغ`) orb and percentage (appending Lifetime Total when resized wider), and natural Persian state labels across `idle`, `running`, `paused`, and `completed`—opening the Focus Room calmly on tap without auto-starting a Sitting.

## User Stories

### Glow (`فروغ`) & Guilt-Free Hints

1. As a user with a long run of Completed Days (`روز روشن`) who misses one Logical Day, I want my primary consistency metric (`فروغ`) to soften gently (for example, from `۹۹٪` to `۹۱٪`) rather than resetting to zero, so that one missed day never erases months of real effort.
2. As a brand-new user completing my first Logical Day, I want my Glow (`فروغ`) to rise immediately from `۰٪` (`خاموش`) to `۸٪` (`سوسو`) and continue climbing smoothly over weeks (`~۴۵٪` at 7 days, `~۵۰٪` at 8 days, `~۹۳٪` at 30 days, `~۹۹٪` at 60 days, `۱۰۰٪` at 62 days), so that my consistency feels tangible and progressive from Day 1.
3. As a user who stops showing up for a full week or longer, I want my Glow (`فروغ`) to cool down honestly over consecutive missed days rather than freezing artificially, so that the metric remains truthful without being cruel.
4. As a user opening Rowzaneh after `04:00` on a new Logical Day before doing today's Sitting, I want my Glow (`فروغ`) to stay morning-drop-free—never dipping at `04:00` while today is still open—and to lift immediately the moment today's Daily Hour completes.
5. As a user viewing my Glow (`فروغ`) anywhere in the app, I want a visual amber warmth orb whose brightness and soft outer halo scale across five distinct pure-Persian tiers (`خاموش` at `۰٪`, `سوسو` at `۱–۲۹٪`, `گرم` at `۳۰–۶۴٪`, `فروزان` at `۶۵–۸۹٪`, `تابان` at `۹۰–۱۰۰٪`), so that I can feel my momentum at a glance without reading charts.
6. As a user in my 7-day Calibration Period (`سنجش روند`) viewing the Home proof card, I want the header summary to show `[Orb] فروغ XX٪ · سنجش روند (X از ۷)` instead of a day-count streak, so that Glow is introduced consistently from Day 1.
7. As a user past the Calibration Period viewing the Home 1-month proof card, I want the top metric block to display `فروغ`, `[Orb] XX٪`, and the muted warmth tier label beneath it (with no raw Streak or Best Streak), paired beside Annualized Pace (`روند سالانه`), so that Home reflects progressive momentum cleanly.
8. As a user viewing `روزنگار`, I want the primary summary row to pair my `فروغ` card (`[Orb] XX٪` + warmth tier label) side-by-side with my Lifetime Total (`مجموعِ تو`), with no raw Streak or `بهترین` record shown, so that my proof screen honors both recent warmth and cumulative lifetime hours.
9. As a user curious how `فروغ` works, I want a concise, calm one-sentence explanation inside `روزنگار` stating that `فروغ` rises with each `روز روشن` and softens gently on missed days rather than dropping to zero, so that the metric is self-explanatory.
10. As a user restoring an offline backup or undoing today's accidental completion (`شمارش از نو`), I want my Glow (`فروغ`) percentage and warmth tier to recompute immediately and deterministically from `completedDays`, so that derived metrics never drift out of sync.
11. As a user opening Home in `idle` state on any day—whether brand new, mid-run, or returning after a break—I want the spoken one-line hint above the amber slit to be unconditionally warm, positive, and free of any metric, streak, or yesterday references (always showing `یک ساعت برای خودت؛ آرام بنشین و آغاز کن.` on Day 0, and cycling deterministically by Logical Day across three calm Persian invitations on returning days), so that I never feel guilty when opening the app.

### Mid-Sitting Time Correction (`+۵` / `-۵`)

12. As a user who stepped away briefly during an active Sitting (`نشست`) without tapping `درنگ`, I want to tap `+۵` next to the countdown to add 5 minutes back to my remaining time (capped at `۶۰:۰۰`), so that I still complete a full honest 60-minute Daily Hour without having to reset the whole Sitting.
13. As a user who started focusing a few minutes before tapping `آغاز`, or who accidentally tapped `+۵` once too many times, I want to tap `-۵` next to the countdown to subtract 5 minutes from remaining time, so that the timer reflects my actual focus time.
14. As a user tapping `-۵` when 5 minutes or less remain, I want remaining time to floor safely at `۰۱:۰۰` rather than jumping straight to `۰۰:۰۰` auto-completion, and I want `-۵` disabled and visually dimmed once remaining time is at or below `۰۱:۰۰`, so that completing a Daily Hour can never happen accidentally from a stray tap.
15. As a user tapping `+۵` when remaining time is already `۶۰:۰۰`, I want `+۵` disabled and visually dimmed so I have clear boundary feedback.
16. As a user tapping `+۵` while a Sitting is `running` with fewer than 5 minutes elapsed (for example, `۵۸:۰۰` remaining), I want remaining time to clamp to `۶۰:۰۰` and keep the Sitting actively running from `۶۰:۰۰` while rescheduling the background countdown and completion alarm, so that my Sitting continues seamlessly.
17. As a user tapping `+۵` while a Sitting is `paused` with fewer than 5 minutes elapsed, I want remaining time to clamp to `۶۰:۰۰` (`0` elapsed) and transition cleanly back to `idle` (`آغاز`), hiding `-۵`, `+۵`, and `از نو`, so that an untouched `۶۰:۰۰` state never looks artificially paused.
18. As a user in Focus Mode (`هنگام نشست`), I want `-۵` and `+۵` to sit quietly flanking the countdown at heavily dimmed low contrast while `running`, brighten to subtle normal contrast when `paused`, and disappear completely in `idle` and `completed`, so that the Focus Room stays serene.
19. As a user working past `04:00` in an anchored late-night Sitting that began before `04:00`, I want tapping `+۵` or `-۵` to adjust remaining time while keeping the Sitting anchored to the Logical Day it started in, preserving `04:00` Logical Day semantics.
20. As a user who adjusted a running Sitting via `+۵` or `-۵` and then locks the phone or switches apps, I want the Android foreground notification countdown and backup completion alarm to immediately reflect the adjusted end time (and trigger subtle tactile haptic feedback on each active tap), so that the completion alert fires at the exact right moment.

### Minimal Android Home Screen Widget

21. As a busy user who sometimes forgets to open Rowzaneh in the evening, I want to add a minimal dark `2×1` Rowzaneh widget (horizontally resizable up to `4×1`) to my Android home screen, so that Rowzaneh provides quiet ambient presence with zero notification spam.
22. As a user glancing at the widget before starting today's Daily Hour, I want to see a dim unlit mini amber slit, the calm Persian label `یک ساعت برای خودت`, and my current `[Orb] فروغ XX٪` (plus `· YY ساعت` Lifetime Total when resized wider to `3×1` or `4×1`), so that I know today is open and feel my current warmth at a glance.
23. As a user glancing at the widget while a Sitting is actively running, I want to see a half-lit amber slit and `روزنه روشن است · تا HH:MM` in Persian digits (falling back to `روشن تا HH:MM` on narrow widths) reflecting the exact completion clock time—updated whenever I start, pause, adjust `+۵`/`-۵`, or finish—without ugly Latin-digit system chronometers or battery-draining per-second redraws.
24. As a user glancing at the widget while today's Sitting is paused, I want to see a half-lit amber slit and `در انتظار ادامه` alongside my Glow (`فروغ`), so that I remember my unfinished Sitting is waiting for me.
25. As a user glancing at the widget after completing today's Daily Hour, I want to see a warm glowing full mini amber slit and `روزنهٔ امروزت روشن شد` alongside my updated Glow (`فروغ`), giving me quiet visual closure on my home screen.
26. As a user tapping anywhere on the widget, I want it to open Rowzaneh's Home screen calmly without auto-starting a Sitting, so that pocket taps or launcher swipes never start a timer accidentally.
27. As a user whose Sitting completes in the background, is paused from the notification `درنگ` action, or crosses the `04:00` Logical Day rollover while the app is closed, I want the home screen widget to refresh automatically to reflect the new day or completion state without requiring me to open the app first.

### Release Hygiene & Privacy

28. As a privacy-conscious user updating to `1.2.0`, I want zero new Android permissions added to the release manifest (strictly zero `INTERNET`, zero `ACCESS_NETWORK_STATE`, zero `SCHEDULE_EXACT_ALARM`) and all existing `1.1.0` Completed Days, active Sittings, and settings preserved seamlessly on upgrade.

## Implementation Decisions

### Glow (`فروغ`) Domain Engine & Warmth Tiers (GLOSSARY, ADR-0003, ADR-0005, ADR-0009)

- Replace the legacy Streak/Best Streak computation in the pure metrics domain module with a purely derived **Glow** calculator taking `(completedDays, todayKey)`:
  - Constants: `GLOW_HALF_LIFE_DAYS = 8`, `α = 1 − 0.5^(1 / 8)`.
  - Evaluation window: starting from the earliest Completed Day through `windowEnd` (where `windowEnd` is `todayKey` if today is completed, otherwise `yesterdayKey`, matching ADR-0003's morning-drop-free invariant). For each Logical Day in sequence, apply `score = score * (1 - α) + (completed ? α : 0)`.
  - Return rounded integer `percentage` (`0..100`) and canonical `tier` (`'unlit' | 'spark' | 'warm' | 'glowing' | 'radiant'`), mapped to the five pure-Persian labels (`خاموش` at `0`, `سوسو` at `1..29`, `گرم` at `30..64`, `فروزان` at `65..89`, `تابان` at `90..100`).
  - When `completedDays` is empty, return `{ percentage: 0, tier: 'unlit' }`.
- Remove legacy Streak/Best Streak exports, UI props, and `بهترین` display surfaces once all consumers migrate to Glow.
- Introduce a small reusable **Glow Orb** UI component replacing the binary status dot on Home and `روزنگار`, rendering a dark ring when `unlit` and scaling amber core brightness plus soft concentric halo intensity/radius across the four lit tiers (`spark` → `radiant`).
- Simplify the pure spoken-hint selector to accept `(phase, totalCompletedDays, todayKey)`:
  - `idle`: if `totalCompletedDays === 0`, return the first canonical line (`یک ساعت برای خودت؛ آرام بنشین و آغاز کن.`); otherwise deterministically select from the 3-line guilt-free Persian pool by hashing/indexing `todayKey` modulo 3.
  - `running`, `paused`, `completed`: preserve existing curated hints.

### Mid-Sitting Time Correction (`+۵` / `-۵`) Semantics (GLOSSARY, ADR-0003)

- Add a pure domain reducer `adjustSittingRemaining(state, deltaSeconds, nowMs)` in the timer domain module:
  - No-op unless `state.activeDay` exists (covering both `running` and `paused`; never mutates `idle` or `completed`).
  - Reconciles at `nowMs` first so an already-finished Sitting completes cleanly rather than being resurrected.
  - Computes current `elapsed` (`0..3600`) and applies `targetRemaining = clamp(3600 - elapsed + deltaSeconds, 60, 3600)` (where `60` is the `۰۱:۰۰` floor when subtracting and `3600` is the `۶۰:۰۰` ceiling when adding; `targetElapsed = 3600 - targetRemaining`).
  - If `running`: persist `activeDay = { logicalDayKey: activeDay.logicalDayKey, accumulatedSeconds: targetElapsed, activeSittingStartMs: nowMs }`, preserving any `04:00` Logical Day anchor and keeping the Sitting running even when clamped to `۶۰:۰۰`.
  - If `paused`: if `targetElapsed === 0`, clear `activeDay = null` (transitioning cleanly back to `idle`); otherwise persist `accumulatedSeconds: targetElapsed, activeSittingStartMs: null`.
  - Requires zero persistence schema changes (`schemaVersion` stays `1`).
- Wire `adjustSitting(deltaSeconds)` through the shared app state provider:
  - Commits updated state to MMKV, triggers subtle tactile haptic feedback (`CLOCK_TICK`), reschedules the Android foreground timer via `startTimer(newEndTimestampMs)` whenever still `running` (or stops if cleared), and pushes a fresh widget snapshot.
- UI placement inside Focus Core:
  - Render `-۵` and `+۵` controls flanking the countdown row in `running` and `paused` phases (invisible/omitted in `idle` and `completed`, preserving vertical countdown stability).
  - Visually dim both controls heavily while `running` (consistent with Focus Mode) and render at subtle normal contrast while `paused`.
  - Disable and further dim `-۵` when `remainingSeconds <= 60` and `+۵` when `remainingSeconds >= 3600`.
  - Respect RTL visual layout with clear accessible Persian labels (e.g., `افزودن ۵ دقیقه`, `کاهش ۵ دقیقه`).

### Minimal Android Home Screen Widget & Native Sync

- Keep the single root-injected `PlatformEnv` seam by adding one lightweight `widget` adapter (`syncSnapshot(snapshot)`) invoked whenever persisted state or Logical Day changes (app launch/foreground, Sitting start/pause/resume/adjust/reset/complete/undo, backup restore, and 04:00 rollover).
- Store the widget's compact state snapshot in Android private `SharedPreferences` alongside the existing timer service state:
  - Snapshot carries `completedDays` (or derived `glowPercentage`, `glowTier`, `totalHours`, `todayKey`, `todayCompleted`) plus live Sitting state (`phase`: `idle | running | paused | completed`, `endTimestampMs`).
  - Better yet, persist `completedDays` (compact CSV/JSON string of logical day keys) + `activeDay` summary (`phase`, `endTimestampMs`, `anchoredLogicalDayKey`) in private `SharedPreferences` so the Kotlin `AppWidgetProvider` can recompute `Glow` (`فروغ`), `totalHours`, and `todayCompleted` directly on **`04:00` Logical Day rollover**, **background completion**, **notification `درنگ` pause**, and **device reboot (`BOOT_COMPLETED`)** even when the JS engine is not running.
- Schedule a single lightweight daily `04:00` rollover refresh alarm (`setAndAllowWhileIdle` with zero new permissions) whenever at least one Rowzaneh widget instance is placed on the user's home screen (cancelled automatically when the last widget is removed).
- Implement one Android `AppWidgetProvider` (`2×1` default `minWidth`/`minHeight`, `resizeMode="horizontal"`, dark rounded surface matching `#0E1014`/`#161920`, RTL layout):
  - Mini vertical amber slit indicator rendered via crisp vector/shape drawables (dim unlit outline for `idle`, half-lit amber for `running`/`paused`, full glowing amber for `completed`).
  - Mini amber Glow orb drawable mapped to the 5 warmth tiers (`unlit`, `spark`, `warm`, `glowing`, `radiant`) paired with `فروغ XX٪` in Persian digits; when horizontal width exceeds the compact `2×1` threshold (on `3×1`/`4×1` resize via `onAppWidgetOptionsChanged`), also reveal `· YY ساعت`.
  - Four curated Persian status labels: `یک ساعت برای خودت` (`idle`), `روزنه روشن است · تا HH:MM` with narrow-width fallback `روشن تا HH:MM` (`running`, local 24-hour clock formatted in Persian digits), `در انتظار ادامه` (`paused`), and `روزنهٔ امروزت روشن شد` (`completed`).
  - Entire widget surface attaches a `PendingIntent` launching `MainActivity` cleanly (`FLAG_ACTIVITY_SINGLE_TOP | FLAG_ACTIVITY_CLEAR_TOP`) without auto-starting a Sitting.

### Curated Pure-Persian Copy & Release Metadata (ADR-0006, ADR-0007)

- Audit all new `1.2.0` strings in the centralized Persian copy module against ADR-0006 (avoiding banned loanwords and keeping warm standard-written Persian addressing `تو`; never using casual/colloquial interruption examples in copy or release notes).
- Bump Android release metadata (`versionName "1.2.0"`, monotonic `versionCode` increment per ADR-0007) and update release manifest audit in the final release verification slice.

## Testing Decisions

- **What Makes a Good Test**: Tests assert observable user-facing outcomes, domain invariants, and outer-boundary commands (rendered Persian text, warmth tier indicators, button disabled/enabled states, timer countdown after `±5m` adjustments, native timer reschedule calls, and widget snapshot pushes)—never internal component state, private helper internals, or styling pixel values.
- **Primary Testing Seam (Single Root `PlatformEnv`)**: Continue rendering the real root application with React Navigation and an in-memory `PlatformEnv` (extending the existing test helper with a spy `widget.syncSnapshot` adapter—zero internal module mocks):
  - Glow (`فروغ`) rendering across Home 7-day calibration card, Home 1-month card, and `روزنگار` summary card (including Day 0 `۰٪ / خاموش`, progression tiers, morning-drop-free rollover, same-day undo, and backup restore updates), verifying zero raw Streak or `بهترین` labels remain.
  - Guilt-free `idle` spoken hints across Day 0 and returning days (confirming deterministic Logical Day selection and zero streak/metric references).
  - Mid-Sitting `+۵` / `-۵` flows: hidden in `idle`/`completed`, dimmed in `running`, normal in `paused`, adding/subtracting 5 minutes accurately, clamping at `۶۰:۰۰` (staying `running` vs. returning to `idle` when `paused`), flooring at `۰۱:۰۰` (never auto-completing), disabled boundary states, post-`04:00` anchored preservation, haptic triggers, native `startTimer(newEndMs)` rescheduling, and widget snapshot updates.
- **Pure Domain Exhaustive Unit Suite**: Extend existing domain unit tests for:
  - Pure 8-day half-life Glow (`فروغ`) math against exact milestone checkpoints (`0d`, `1d`, `7d`, `8d`, `14d`, `30d`, `60d`, `62d`, single missed day after 60d, 7 consecutive missed days, unsorted/duplicate input safety, morning-drop-free open-today behavior, and tier boundary thresholds `0`, `1`, `29`, `30`, `64`, `65`, `89`, `90`, `100`).
  - `adjustSittingRemaining` across `idle`, `running`, `paused`, `completed`, `±5m` clamping `[01:00, 60:00]`, already-elapsed completion reconciliation, and `04:00` anchored boundary preservation.
  - Deterministic 3-line guilt-free `idle` spoken hint selector.
- **Native Android & Kotlin Verification Seam**:
  - JVM unit tests (or Kotlin logic tests) verifying the Kotlin Glow 8-day EMA formula and `04:00` Logical Day helper produce identical percentages, tiers, and Persian-formatted completion times (`HH:MM`) to the TypeScript domain layer.
  - Clean debug/release Gradle builds (`assembleDebug` and `bundleRelease`), release manifest permission audit verifying zero network permissions and zero `SCHEDULE_EXACT_ALARM`, and real Android emulator QA covering widget placement, `2×1` → `4×1` resize, all 4 widget states, background completion/pause refresh, `04:00` rollover refresh, and tap-to-open Home.
- **Prior Art**: Existing root integration tests (`App.*.test.tsx`) and domain test suites under the standard `bun run check` (`tsc --noEmit`, `eslint`, `jest`) pipeline remain green on every vertical slice.

## Out of Scope

- Sensory Craft & Atmosphere overhaul: rolling Persian digits (*Not Boring Timer*-inspired), living fantasy amber slit shaders/particles, threshold fade ritual, and custom bundled completion chime audio (explicitly scheduled for **`v1.3`**).
- Interactive widget buttons (`آغاز` / `درنگ` directly inside the widget) or multiple separate widget sizes beyond the single horizontally resizable `2×1`–`4×1` widget.
- Offline shareable milestone card, single-line silent north star, manual offline-hour log, or Desk-Mode Web/PWA companion (remain in roadmap backlog).
- Customizable Daily Hour durations, Pomodoro intervals, streak freezes, rest-day tokens, partial-hour credit, multiple projects/tags, ambient soundscapes, light mode, cloud sync, or user accounts.
- iOS packaging or App Store release work.

## Further Notes

- Canonical domain terms live in `GLOSSARY.md` (updated with **Glow / `فروغ`** and 5-minute adjustment semantics on **Sitting / `نشست`**; retired `Streak` and `Best Streak`).
- Architectural decisions are documented in `docs/adr/0001` through `0009` (including new `ADR-0009` for 8-day half-life Glow and updated `ADR-0003`, `ADR-0005`, and `ADR-0006`).
- Living roadmap synced at `docs/ROADMAP.md`.
