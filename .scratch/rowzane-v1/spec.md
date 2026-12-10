# Rowzaneh v1 (`روزنه`)

**Status:** ready-for-agent

## Problem Statement

People stuck in repetitive day jobs want to carve out one dedicated personal hour after work every day for their own side project, without getting dragged back into productivity-app complexity. Existing habit trackers and Pomodoro timers demand accounts, setup flows, customizable durations, notification tinkering, streaks with paid freeze tokens, or constant cloud sync — adding friction at the exact moment a tired person just needs to sit down, switch on one quiet light, and do their hour.

## Solution

Rowzaneh (`روزنه` — «یک ساعت برای خودت») is a 100% offline, single-screen, Persian-only RTL Android app with zero login, zero settings, and zero customization. Stepping into the app feels like leaving a noisy workday for a quiet dark room where a single warm amber light turns on: you tap `آغاز`, everything outside the countdown fades quietly back, and a glowing amber slit fills across the hour. Pause and resume across multiple Sittings whenever life interrupts, finish your Daily Hour (`یک ساعت خودت`) to light up today as a Completed Day (`روز روشن`), and watch honest, quiet proof accumulate in your Streak (`پیوستگی`), Annualized Pace (`روند سالانه`), and Shamsi Heatmap (`روزنگار`).

## User Stories

1. As a working person launching Rowzaneh for the first time, I want the app to open directly onto a single dark-room Persian RTL screen with no onboarding, login, or settings, so that I can begin my Daily Hour with zero friction.
2. As a Persian Android user, I want the layout to render right-to-left from the very first frame on first install without needing an app restart, so that the experience feels native immediately.
3. As a user glancing at the top of the screen, I want a Quiet Header showing `روزنه` at the RTL start and today's Shamsi date (such as `۱۹ آذر`) at the RTL end, so that I feel grounded in today's Logical Day without visual clutter.
4. As a user about to work, I want to see the full `۶۰:۰۰` countdown rendered in crisp Persian tabular numerals (`Vazirmatn-FD-NL`) alongside an empty amber slit (`روزنه`) and a single primary `آغاز` button, so that my next action is unmistakable.
5. As a user tapping `آغاز`, I want the countdown to begin immediately without horizontal digit jitter, so that the timer feels calm and steady.
6. As a user actively working in a Sitting (`نشست`), I want the app to enter Focus Mode (`هنگام نشست`), smoothly dimming the header and bottom metrics/Heatmap zones to 30% opacity while the glowing warm amber slit fills right-to-left, so that nothing competes for my attention.
7. As a user working off-phone on my laptop or desk, I want my phone screen to be allowed to sleep and lock normally while a Sitting runs, so that OLED battery is conserved.
8. As a user whose evening gets interrupted, I want to tap `درنگ` to pause my active Sitting and later tap `ادامه` to pick up from the remaining time, so that I can complete one Daily Hour across multiple Sittings within the same Logical Day.
9. As a user pausing a Sitting, I want Focus Mode dimming to lift back to 100% opacity immediately, so that I can glance at my Streak and Heatmap while resting.
10. As a user who accidentally tapped `آغاز`, I want a quiet `از نو` reset action to appear only while paused with elapsed time greater than zero, so that I can undo a stray tap without cluttering the idle, running, or completed screens.
11. As a user who taps `از نو` within the first 60 seconds of elapsed time, I want the timer to reset immediately to `۶۰:۰۰` without an interruption dialog, so that fixing an accidental tap is effortless.
12. As a user who taps `از نو` after 60 seconds or more of elapsed time, I want a warm confirmation dialog (`از نو آغاز کنیم؟` — «بخشی که تا اینجا رفتی پاک می‌شود و دوباره از ۶۰ می‌شماریم.» with `از نو` and `بماند`) before clearing progress, so that I cannot accidentally erase real focus work.
13. As a user who closes, backgrounds, or force-kills the app mid-Sitting or while paused, I want Rowzaneh to restore exact elapsed and remaining time from persisted timestamps on cold launch with zero blank-frame flicker, so that my progress is never lost.
14. As a user who puts my phone aside during a Sitting, I want a calm ongoing Android Foreground Service notification (`روزنه روشن است` / `یک ساعت برای خودت` with an OS-rendered countdown chronometer) so that Xiaomi/MIUI, Samsung, and Huawei battery savers do not kill my timer.
15. As a user on Android 13+ starting my first Sitting, I want a one-time warm pre-prompt (`پایان یک ساعت را یادآوری کنیم؟` — «هنگامی که گوشی را کنار می‌گذاری، روزنه در پس‌زمینه می‌شمارد و پایان یک ساعت با زنگی آرام آگاهت می‌کند.» with `یادآوری کن` and `بماند`) before Android's native notification permission dialog appears, so that I understand why notifications matter and trust granting them.
16. As a user who declines notification permission (via `بماند` or Android's system dialog), I want Rowzaneh to start my Sitting smoothly and never nag me again, so that the timer remains fully usable offline regardless of permission state.
17. As a user reaching `00:00` while the app is open, backgrounded, or even killed by Android, I want a calm completion notification with sound and vibration (`یک ساعتت پر شد` / `روزنهٔ امروزت روشن شد.`) respecting my phone's silent/DND mode, so that I know my hour is finished without staring at the screen.
18. As a user who starts a Sitting and comes back after 60 minutes have elapsed unattended, I want Rowzaneh to auto-complete today's Daily Hour on the honor system without asking for confirmation, so that the flow stays frictionless.
19. As a user who finishes today's Daily Hour, I want the Logical Day recorded as a Completed Day (`روز روشن`), the primary action replaced by the calm badge `روزنهٔ امروزت روشن شد`, and further timer starts locked until `04:00` tomorrow, so that the habit stays strictly bounded to one honest hour a day.
20. As a night owl starting a Sitting at `03:30` and finishing at `04:30`, I want my active Sitting to remain anchored to the Logical Day it started in (`روز روزنه` of yesterday) so that my late-night hour credits that evening rather than vanishing at `04:00`.
21. As a user who completes or pauses an anchored Sitting after `04:00`, I want the screen to transition cleanly to the new Logical Day (updating the Shamsi header date and resetting to an idle `۶۰:۰۰` for today), so that yesterday's Sitting never blocks today's Daily Hour.
22. As a user who logged partial paused progress (for example, 30 minutes) and did not finish before `04:00`, I want that incomplete progress discarded cleanly at `04:00` with no carryover, so that every Logical Day demands one complete Daily Hour.
23. As a user who leaves the app open across `04:00` or returns to it after `04:00`, I want the Shamsi date in the Quiet Header and the Daily Hour state to refresh automatically, so that I never see stale state from yesterday.
24. As a user tracking consistency, I want a `پیوستگی` (Streak) card showing `۰ روز` initially and my count of consecutive Completed Days thereafter, resetting strictly to `۰ روز` whenever a Logical Day is missed, so that my Streak stays honest with zero gimmicks.
25. As a user opening Rowzaneh in the morning after completing yesterday, I want my `پیوستگی` to remain alive while today is still open (and increment as soon as today completes), so that I am not punished before I have had a chance to do today's hour.
26. As a user rebuilding a broken Streak, I want a muted `بهترین: X روز` (Best Streak) line under my current `پیوستگی` only when my historical best is strictly higher than my current Streak, so that I have quiet motivation without clutter when I am already at my peak.
27. As a brand-new user during my first week, I want the `روند سالانه` (Annualized Pace) card to display `سنجش روند (۰ از ۷ روز)` before my first Completed Day and `سنجش روند (X از ۷ روز)` across the first 7 elapsed Logical Days since my first Completed Day, so that the app does not show absurdly noisy early yearly projections.
28. As a user past the 7-day Calibration Period (`سنجش روند`), I want the `روند سالانه` card to display my projected yearly hours (`X ساعت در سال`) from a trailing rolling window of up to 30 closed Logical Days (excluding an incomplete today and including today once completed), so that my projected pace reflects real momentum without dipping every morning at `04:00`.
29. As a user looking for tangible visual proof of my effort, I want a read-only Shamsi Heatmap (`روزنگار`) anchored right-to-left with Saturday (`شنبه`) on the top row, displaying 14–16 recent weeks by default and scrolling horizontally into older history, so that I can see months of Completed Days glowing warm amber against the dark background.
30. As a user scanning the Heatmap (`روزنگار`), I want Completed Days filled with warm amber (`#F2A93B`), today (while incomplete) outlined with a thin `#F2A93B` border over `#181B22`, and missed past days rendered in muted `#181B22`, so that today's open slot and my completed history are readable at a glance.
31. As a user tapping `آغاز`, `درنگ`, or `ادامه`, I want subtle OS-native haptic feedback that respects my device's system touch-feedback setting, so that interactions feel tactile without harsh buzzing.
32. As a privacy-conscious user downloading Rowzaneh from Cafe Bazaar or Myket, I want the release APK to declare zero network permissions (`INTERNET` and `ACCESS_NETWORK_STATE` absent), so that the offline-only promise is verifiable by Android itself.

## Implementation Decisions

- **Architecture & Domain Fidelity**: Follow the repository's single-context domain model (`GLOSSARY.md`) and ADRs (`0001` through `0006`). Use bare React Native CLI (TypeScript, Hermes, New Architecture) targeting Android (`minSdk 24`, `targetSdk 37`, per-ABI splits for `arm64-v8a` and `armeabi-v7a`).
- **Visual Design Tokens & Typography**:
  - Palette: Background `#0E1014`, Surface `#181B22`, Border `#252A34` (`1dp`), Accent `#F2A93B`, Text Primary `#F3F4F6`, Text Muted `#8A909E`.
  - Font: Static `Vazirmatn-FD-NL` weights (`Regular 400`, `SemiBold 600`, `Bold 700`) bundled natively; apply tabular numerals (`tabular-nums`) to the countdown timer so digits never shift horizontally.
  - Layout proportions on a single non-scrolling vertical screen: Top Quiet Header (~10%), Middle Focus Core (~50%), Bottom Proof & Horizon (~40%: two equal side-by-side metric cards above the horizontally scrollable Shamsi Heatmap).
  - Focus Mode animation & glowing slit: Use React Native's built-in `Animated` API for 30%/100% opacity transitions and `react-native-svg` for the thin horizontal warm amber glowing slit (`روزنه`) filling right-to-left (avoiding Skia and Reanimated to keep APK size minimal).
- **Pure-Persian Cohesive Voice (ADR-0006)**:
  - Centralize all UI and notification strings in a single curated Persian copy module written in one cohesive register: calm, warm standard-written Persian addressing the user as `تو`, using genuine Persian words (`آغاز`, `درنگ`, `از نو`, `بماند`, `پیوستگی`, `بهترین`, `روند سالانه`, `سنجش روند`, `روزنگار`, `روزنهٔ امروزت روشن شد`) while keeping universal everyday words (`ساعت`, `ادامه`).
  - Curated modal and notification strings:
    - Reset dialog (paused ≥ 60s): Title `از نو آغاز کنیم؟`, Body `بخشی که تا اینجا رفتی پاک می‌شود و دوباره از ۶۰ می‌شماریم.`, Actions `از نو` / `بماند`.
    - Permission pre-prompt (one-time before Android 13+ system dialog): Title `پایان یک ساعت را یادآوری کنیم؟`, Body `هنگامی که گوشی را کنار می‌گذاری، روزنه در پس‌زمینه می‌شمارد و پایان یک ساعت با زنگی آرام آگاهت می‌کند.`, Actions `یادآوری کن` / `بماند`.
    - Ongoing notification: Title `روزنه روشن است`, Subtitle `یک ساعت برای خودت` + OS countdown chronometer.
    - Completion notification: Title `یک ساعتت پر شد`, Body `روزنهٔ امروزت روشن شد.`.
- **Single-Source-of-Truth Persistence Schema (ADR-0005)**:
  - Synchronous persistence via `react-native-mmkv` using a versioned schema (`schemaVersion: 1`):
    - `completedDays`: sorted, deduplicated list of local ISO Gregorian Logical Day keys (`YYYY-MM-DD`, computed from `timestamp - 4 hours`).
    - `activeDay`: either `null` or `{ logicalDayKey, accumulatedSeconds, activeSittingStartMs }`.
    - `notificationPrePromptShown`: boolean flag so the pre-prompt is shown at most once.
  - Never persist derived counters (`Streak`, `Best Streak`, `Calibration Period`, `Annualized Pace`, or `Heatmap` grids); compute all of them as pure functions of `completedDays` and the current Logical Day.
- **Logical Day & Timer State Machine (ADR-0003)**:
  - Logical Day key is derived from local wall-clock time shifted back by 4 hours.
  - Daily Hour duration is fixed at 3,600 seconds (60 minutes).
  - Elapsed time during an active Sitting is `accumulatedSeconds + max(0, floor((nowMs - activeSittingStartMs) / 1000))`, clamped at 3,600 seconds.
  - Anchoring rule: if `activeDay` has a non-null `activeSittingStartMs`, the active Sitting stays anchored to `activeDay.logicalDayKey` even past `04:00` until it completes (recording `activeDay.logicalDayKey` in `completedDays`) or is paused (after which, if `now`'s Logical Day has moved on, the paused partial is discarded and the screen opens today's fresh Logical Day).
  - If `activeDay` is paused (`activeSittingStartMs === null`) and `activeDay.logicalDayKey !== currentLogicalDayKey`, discard `activeDay` immediately.
  - Honor-system completion: whenever computed elapsed reaches `>= 3600` (on tick, foreground resume, or cold launch), record `activeDay.logicalDayKey` into `completedDays` and clear `activeDay`.
  - Binary lock: when `currentLogicalDayKey` is in `completedDays`, the timer state is `completed` and cannot be started or reset until the next Logical Day begins at `04:00`.
- **Pure Metrics Semantics (ADR-0003)**:
  - `Streak` (`پیوستگی`): count consecutive Completed Days walking backward from today if today is completed, otherwise from yesterday (returning `0` if neither today nor yesterday is completed).
  - `Best Streak` (`بهترین`): maximum consecutive run across all of `completedDays`; shown muted only when strictly greater than current `Streak`.
  - `Calibration Period` (`سنجش روند`): when `completedDays` is empty, display `سنجش روند (۰ از ۷ روز)`. Otherwise compute inclusive elapsed Logical Days from the earliest Completed Day to today; while `<= 7`, display `سنجش روند (X از ۷ روز)`.
  - `Annualized Pace` (`روند سالانه`): once elapsed Logical Days since first completion is `> 7`, let the window end at today if today is completed or yesterday if today is incomplete; let `windowDays = min(inclusiveDaysFromFirstToWindowEnd, 30)` and count `completedDaysInWindow` inside that trailing window; display `round((completedDaysInWindow / windowDays) * 365)` as `X ساعت در سال`.
- **Shamsi Calendar & Heatmap (`روزنگار`)**:
  - Implement a zero-dependency pure TypeScript Gregorian↔Jalaali converter (Borkowski algorithm), Persian month name table (`فروردین` through `اسفند`), Saturday-first weekday index (`شنبه = 0` .. `جمعه = 6`), and Persian numeral formatter (`۰`–`۹`).
  - Render the Heatmap as a read-only, horizontally scrollable RTL virtualized week-column list (7 tiles per column, Saturday at top, newest week anchored at the right edge, defaulting to 14–16 visible weeks and extending backward smoothly as history grows).
- **Custom Native Android Timer & Haptics Bridge (ADR-0002, ADR-0004)**:
  - Implement a custom Kotlin native module (`RowzaneTimerModule`) and `specialUse` Foreground Service (`TimerForegroundService`) exposing `startTimer(endTimestampMs)`, `stopTimer()`, and `triggerSubtleHaptic(kind)`.
  - While active, the service displays a low-priority ongoing notification using Android's native countdown chronometer (`setUsesChronometer(true)` + `setChronometerCountDown(true)` + `setWhen(endTimestampMs)`) and schedules an internal completion trigger so the completion alert fires with sound and vibration (respecting silent/DND) even if Android terminates the JS process.
  - Tap haptics use Android's native `HapticFeedbackConstants` (`CLOCK_TICK` / `CONTEXT_CLICK`) so feedback stays subtle and honors system touch-feedback preferences.
- **Root Environment Seam (`PlatformEnv`)**:
  - Define a single top-level environment contract injected at the app root encapsulating `clock` (current timestamp + foreground/tick subscription), `storage` (synchronous key-value persistence), `nativeTimer` (foreground service start/stop + subtle haptics), and `permissions` (Android 13+ notification permission check & request). Production defaults wire straight to `Date.now`, MMKV, `RowzaneTimerModule`, and `PermissionsAndroid`/`AppState`.

## Testing Decisions

- **What Makes a Good Test**: Tests verify observable user-facing behavior and domain invariants — never internal hook structure, private state setters, or styling internals. Assertions check what appears on screen (exact Persian copy, countdown digits, button visibility, modal presence, card values, Heatmap tile states), what persists across simulated cold restarts, and what commands cross the native timer/permission boundary.
- **Primary Testing Seam (`PlatformEnv` at App Root)**: Almost all JS tests render the real root application with an in-memory `PlatformEnv` (controllable clock, in-memory KV store, spy native timer/haptics/permission adapter). This single outer-edge seam tests the full vertical stack — UI, Focus Mode state, Persian copy, Shamsi formatting, timer state machine, MMKV schema round-trips, Streak, Annualized Pace, and Heatmap — with zero internal module mocks.
- **Pure Domain Exhaustive Edge-Case Suite**: Complement root integration tests with fast pure-function unit tests against the top-level domain facade covering Jalaali leap years (`1399`, `1403`, `1404`), Gregorian month/year rollovers, `03:59` vs `04:00` Logical Day cutoffs, active Sitting anchoring across `04:00`, Day 1 through Day 35 Calibration/Annualized Pace transitions, and Saturday-first Heatmap week alignment.
- **Native Android Verification Seam**: Verify Kotlin `TimerForegroundService` compilation, Android manifest merging, debug APK build (`./gradlew assembleDebug`), and release APK permission hygiene (`aapt2 dump permissions` confirming zero `INTERNET` / `ACCESS_NETWORK_STATE`).
- **Prior Art**: The repository already includes Jest configured with `@react-native/jest-preset` and `react-test-renderer` (`bun run test`), plus TypeScript checking (`bunx tsc --noEmit`). Every ticket extends this suite so `bun run test` and `bunx tsc --noEmit` remain green on every slice.

## Out of Scope

- iOS build, App Store packaging, or CocoaPods/SPM maintenance.
- User accounts, login, cloud sync, export/import, or analytics/crash SDKs.
- Customizable session durations, Pomodoro breaks, multiple habits, tags, notes, or any Settings screen.
- Streak freeze tokens, grace days, partial-hour credit, or overtime tracking beyond 60 minutes.
- Tappable Heatmap tooltips, popups, or historical editing of past days.
- Multi-language support or LTR layout mode.
- Final commercial store artwork and Cafe Bazaar / Myket store listing copy (tracked in the release checklist).

## Further Notes

- Canonical vocabulary lives in `GLOSSARY.md` at the repo root; all specs, tickets, test descriptions, and UI strings must match it.
- Architectural trade-offs are recorded in `docs/adr/0001` through `0006`.
- Local store release steps (keystore generation, per-ABI APK splits, and `aapt2` permission verification) are documented in `docs/RELEASE.md`.
