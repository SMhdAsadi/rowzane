# Rowzaneh `1.1.0` (`روزنه`)

**Status:** ready-for-agent

## Problem Statement

Rowzaneh `1.0.0` shipped the core quiet 60-minute Daily Hour (`یک ساعت خودت`) ritual on a single screen, but real-world review and user testing revealed practical gaps that erode Day-1 comprehension and Month-2 trust:

- First-time users opening directly onto a countdown above 112 dark empty squares immediately ask *"why should I use Rowzaneh over a regular timer?"* — the 60-minute contract, 04:00 Logical Day (`روز روزنه`), and offline proof promise are hidden behind unmarked tap targets that most people never discover.
- Squeezing the countdown, two metric cards, and a full multi-month Heatmap (`روزنگار`) onto one non-scrolling screen leaves no room for readable Shamsi month gaps, weekday labels, date inspection, or Lifetime Total (`مجموعِ تو`) hours—and makes breaking a Streak (`پیوستگی`) feel like starting from zero.
- Long-term users have no offline way to back up or restore their `روزنگار` when switching phones or reinstalling, and no way to undo an accidental same-day auto-completion if they forgot to tap `درنگ` during an interruption.
- Practical daily friction remains around notifications: declining notifications on Day 1 is a permanent dead end, pausing from the lock screen requires unlocking and opening the app, finishing a Sitting (`نشست`) while the app is open in the foreground can silently cancel the completion alert, the status-bar notification icon renders as a solid block instead of a monochrome mark, and desk-stand users cannot keep the screen awake to watch the glowing amber slit fill.

## Solution

Rowzaneh `1.1.0` evolves cleanly from one cramped screen into **three calm surfaces plus a one-time Welcome screen** (with no bottom tab bar), making the Focus Room *more* minimal while making every rule and metric self-evident:

- **Welcome Screen (first launch only, re-readable from Settings):** A single calm manifesto page answering *"why Rowzaneh instead of a regular timer?"* in five seconds before entering the Focus Room, skipped automatically for upgrading `1.0.0` users.
- **Redesigned Home Screen (Focus Room):** A cleaner header with only a single quiet Settings icon, a warm one-line spoken hint above the glowing amber slit, a dynamic bottom proof card that starts as a clear **7-day current-week strip** (`ش ی د س چ پ ج`) during the Calibration Period (`سنجش روند`) and graduates automatically to a **cohesive 1-month mini-`روزنگار`** once Annualized Pace (`روند سالانه`) unlocks, plus a quiet `شمارش از نو` undo action directly beneath `روزنهٔ امروزت روشن شد` for accidental same-day completions.
- **Dedicated `روزنگار` Screen (Proof & Horizon):** Full breathing room for Streak (`پیوستگی`), Best Streak (`بهترین`), Lifetime Total (`مجموعِ تو`), Annualized Pace (`روند سالانه`) with plain-language explanation, a separated-month Shamsi Heatmap with clear visual gaps between months (`مهر`, `آبان`, `آذر`), weekday labels (`ش`, `د`, `چ`, `ج`), a read-only tap-to-peek date bar, and a visible 04:00 Logical Day note.
- **Quiet `تنظیمات` Screen (Utility Room):** Strictly operational housekeeping—notification status (`روشن` / `خاموش`) and permission recovery, an optional keep-screen-awake toggle during Focus Mode (`هنگام نشست`), 100% offline JSON backup and confirmed union-merge restore, and access to Rowzaneh's rules & philosophy—paired with native reliability fixes (foreground completion chime, direct `درنگ` notification action, monochrome status-bar icon, and reboot restoration).

## User Stories

### First-Launch Welcome & Upgrade Path

1. As a brand-new user opening Rowzaneh for the first time, I want to see a single calm welcome page—not a multi-slide feature tour—explaining Rowzaneh's three core commitments (one complete 60-minute Daily Hour, 04:00 Logical Day for late-night work, and 100% offline ownership), so that I immediately understand why Rowzaneh is not a regular timer.
2. As a brand-new user on the welcome page, I want a single clear `وارد روزنه شو` button that takes me straight into the Focus Room with zero account setup or configuration, so that starting my first Daily Hour remains frictionless.
3. As a returning user who has already entered Rowzaneh, I want the app to open directly onto the Home screen and never show the welcome page automatically again, so that my daily ritual stays instant.
4. As an existing `1.0.0` user updating to `1.1.0` with prior persisted state, I want the update to recognize me as already onboarded and open directly onto the Home screen without interrupting me with the welcome page, while keeping all my Completed Days (`روز روشن`) intact.
5. As any user wanting to revisit how Rowzaneh works, I want to re-open the calm rules & philosophy page anytime from `تنظیمات` (`قوانین و فلسفهٔ روزنه`) and navigate back cleanly, so that the rules are always reachable without cluttering the Home screen.

### Home Screen (Focus Room)

6. As a user on the Home screen, I want a quiet header displaying `روزنه` and today's Shamsi date at the RTL start and only a single quiet Settings button at the RTL end (with no redundant Heatmap icon), so that the Focus Room stays serene and uncluttered.
7. As a user on the Home screen, I want a calm, deterministic one-line Persian hint directly above the amber slit that reflects my current state (fresh user, active Streak, returning after a broken streak, running Sitting, paused Sitting, or Completed Day), so that the app speaks gently to me without noisy random quotes.
8. As a user actively working in Focus Mode (`هنگام نشست`), I want the header, the spoken hint above the amber slit, and the bottom proof card to dim smoothly to 30% opacity and disable navigation taps until I pause or finish, so that nothing competes with the glowing amber slit and countdown.
9. As a user in my first 7 days (Calibration Period / `سنجش روند`), I want the bottom proof card on Home to display the current Shamsi week's 7 days (`ش ی د س چ پ ج`) with completed days lit amber, today outlined amber, and future days softly marked—alongside my Streak and calibration progress—so that the daily habit loop is unmistakable from Day 1.
10. As a user past the 7-day Calibration Period (`سنجش روند`), I want the bottom proof card on Home to graduate automatically to a cohesive 1-month mini-`روزنگار` showing the trailing 30 Logical Days in the same Saturday-first weekday-labeled column layout (`ش`, `د`, `چ`, `ج`) with a clear gap between Shamsi months, paired beside my Streak and Annualized Pace (`روند سالانه`), so that my recent momentum stays visible right on Home without resetting visually on Saturday mornings.
11. As a user looking at the bottom proof card on Home (in either 7-day or 1-month mode), I want an unmistakable cue (`روزنگار ‹` / `روزنگار کامل ‹`) that tapping the card navigates to the full `روزنگار` screen, so that long-term proof is one tap away without guessing.
12. As a user who forgot to tap `درنگ` during an interruption and accidentally auto-completed today's Daily Hour, I want a quiet `شمارش از نو` action directly beneath `روزنهٔ امروزت روشن شد` on the Home screen, so that discovering how to fix an accidental completion is obvious.
13. As a user tapping `شمارش از نو` on a Completed Day, I want a calm confirmation dialog (`امروز را از نو بشماریم؟` — «روز روشنِ امروز پاک می‌شود و دوباره می‌توانی یک ساعتت را از ۶۰ دقیقه آغاز کنی.» with `از نو بشمار` and `بماند`) before clearing today, so that I cannot erase a genuine Completed Day by stray tap.
14. As a user confirming `از نو بشمار`, I want only today's Logical Day removed from `completedDays`, my Streak, Lifetime Total, Annualized Pace, and Heatmap updated immediately, and Home returned cleanly to `۶۰:۰۰` idle, so that I can genuinely do my hour and keep my record honest.
15. As a user looking at past Completed Days—including an anchored late-night Sitting started at `03:30` that completed at `04:30` and credited yesterday—I want same-day undo to apply strictly to the current Logical Day before `04:00` so historical proof remains permanent and trustworthy.

### `روزنگار` Screen (Proof & Horizon)

16. As a user tapping the bottom proof card on Home, I want to navigate smoothly via native RTL transition to a dedicated `روزنگار` screen (and return via the header back button or Android system back gesture), so that my history has proper breathing room.
17. As a user viewing `روزنگار`, I want to see my `پیوستگی` (with muted `بهترین` when higher) side-by-side with my Lifetime Total (`مجموعِ تو`, showing total completed hours and the Shamsi date I started—or a calm Day-0 prompt before my first completion), so that missing a single day never makes months of real effort look like zero.
18. As a user viewing `روزنگار`, I want the `روند سالانه` card to display either my Calibration Period progress or my projected yearly hours alongside a plain-language one-sentence explanation directly beneath the number, so that I understand the math without hunting for hidden tap dialogs.
19. As a user scanning the full Shamsi Heatmap on `روزنگار`, I want consecutive Shamsi months (such as `مهر`, `آبان`, `آذر`) rendered as separated month blocks with a clear horizontal gap between them, readable month headers above each block, subtle weekday labels (`ش`, `د`, `چ`, `ج`) on the right edge, and a concise legend (`روشن`, `امروز`, `خاموش`), so that I can visually read my months and weeks at a glance.
20. As a user exploring my history on `روزنگار`, I want a quiet peek bar above the Heatmap that defaults to today's Shamsi date and status (`امروز هنوز روشن نشده` or `روز روشن`) and updates whenever I tap any past tile to show that tile's Shamsi date, weekday name, and status (highlighting the selected tile and returning to today if tapped again), read-only with no editing or heavy popups.
21. As a night owl opening `روزنگار`, I want a quiet, visible note stating that each Logical Day (`روز روزنه`) runs from `04:00` to `04:00` the next morning, so that seeing yesterday's Shamsi date after midnight never looks like a bug.

### `تنظیمات` Screen (Quiet Utility Room)

22. As a user tapping the Settings icon on Home, I want to navigate via native RTL transition to a concise, single-page `تنظیمات` screen covering only operational needs—notifications, screen-awake behavior, offline data backup/restore, and rules/about—so that Settings stays calm and never drifts into customization bloat.
23. As a user who declined notifications on Day 1 (or disabled them in Android settings), I want `اعلان پایان یک ساعت` in Settings to show my real notification state (`روشن` or `خاموش`) and let me re-enable notifications in one tap (requesting runtime permission if still askable on Android 13+, or opening Android's App Notification Settings directly), so that declining once is never a permanent dead end.
24. As a user who props my phone on a desk stand next to my laptop during a Sitting, I want an optional `روشن ماندن صفحه` toggle in Settings (off by default) that keeps the screen awake strictly while a Sitting is actively running (`Focus Mode`) and lets it sleep normally whenever idle, paused, or completed, so that I can watch the glowing amber slit fill without hurting default OLED battery life.
25. As a user who has accumulated weeks or months of `روزنگار` history, I want to tap `پشتیبان‌گیری آفلاین` in Settings to export a plain local JSON backup file (`rowzane-backup-YYYY-MM-DD.json`) to any folder I choose via Android's system file picker with zero network or storage permissions, so that my proof survives phone switches and resets.
26. As a user restoring my history on a new or reset phone, I want to tap `بازیابی از پشتیبان`, pick a saved JSON file, and see a calm confirmation telling me how many Completed Days are in the file and how many new days will be added (`بازیابی` / `بستن`), merging them into my local history without erasing any days I already completed on this device.
27. As a user picking a malformed or unrelated file during restore, I want a calm message (`این فایل پشتیبانِ روزنه نیست.`) that leaves my existing data completely untouched, and if every day in a valid backup is already present locally, I want a calm note (`همهٔ روزهای این پشتیبان همین حالا در روزنگارت هست.`).
28. As a user inspecting `دربارهٔ روزنه` in Settings, I want to open `قوانین و فلسفهٔ روزنه` (the calm welcome manifesto) and see the app version (`۱.۱.۰`) alongside the `۱۰۰٪ آفلاین` reassurance.

### Reliable Sitting & Notification Experience

29. As a user whose Sitting reaches `۰۰:۰۰` while Rowzaneh is open in the foreground (especially on a desk stand with the screen awake), I want Rowzaneh to reliably fire the calm completion alert (sound/vibration respecting silent/DND plus subtle completion haptic) and dismiss the ongoing timer notification, rather than silently cancelling the alert.
30. As a user interrupted while my phone is locked or I am using another app, I want a `درنگ` action button directly on the ongoing timer notification that immediately pauses the Sitting, persists elapsed progress cleanly even if the app UI process is dead, and dismisses the ongoing notification—so that when I later open Rowzaneh, my exact remaining time is paused and ready for `ادامه`.
31. As a user glancing at my Android status bar during a Sitting, I want Rowzaneh's notification small icon to render cleanly as a monochrome Rowzaneh symbol rather than a solid filled square.
32. As a user whose phone reboots unexpectedly during an active Sitting, I want Rowzaneh to restore its active foreground timer notification and completion schedule automatically on boot (or deliver the completion alert if the hour finished while powered off) without asking for any runtime or exact-alarm permissions.

## Implementation Decisions

### Navigation & Multi-Surface Shell (ADR-0008)

- Adopt React Navigation v7 (`native-stack` backed by `react-native-screens` v4, without `react-native-gesture-handler` or `react-native-reanimated`) for a flat, typed 4-route stack: `Welcome`, `Home`, `Rooznegar`, and `Settings` (with `Rules` reusing the Welcome manifesto presentation with a back/close header when opened from Settings).
- Initial route is resolved synchronously on launch from persisted state: `Welcome` if fresh install (`welcomeShown` is false and no legacy `1.0.0` state exists), otherwise `Home`. Tapping `وارد روزنه شو` persists `welcomeShown: true` and resets the stack to `Home` so hardware Back exits the app rather than returning to Welcome.
- All navigation transitions use native RTL slide/fade animations and Android `targetSdk 37` Predictive Back support; custom calm headers matching Rowzaneh's dark palette replace default Material action bars.
- During `Focus Mode` (`هنگام نشست`), Settings and `روزنگار` entry controls on `Home` are visually dimmed (30% opacity) and disabled.

### Domain Model & Persistence Semantics (GLOSSARY, ADR-0003, ADR-0005)

- Extend the single-source-of-truth MMKV persisted state cleanly and backward-compatibly from `1.0.0` (`completedDays`, `activeDay`, `notificationPrePromptShown`) with `welcomeShown: boolean` and `keepScreenAwake: boolean`.
- Upgrade normalization rule: if persisted state lacks `welcomeShown` (a `1.0.0` install) and has any existing user footprint (`completedDays.length > 0 || activeDay !== null || notificationPrePromptShown === true`), normalize `welcomeShown` to `true` automatically so upgrading users skip Welcome and preserve all history.
- **Same-day undo (`undoCompletedToday`)**: Pure domain operation that removes `currentLogicalDayKey` from `completedDays` only when `currentLogicalDayKey` is present and no active Sitting is running, returning the day to `idle` (`۶۰:۰۰`). Prior Logical Days are never mutated. Updates `GLOSSARY.md` (`Completed Day`) and amends `ADR-0003`.
- **Lifetime Total (`مجموعِ تو`)**: Pure derived metric from `completedDays` returning `totalHours = completedDays.length` and `firstCompletedDayKey = sorted[0] ?? null` (added to `GLOSSARY.md`).
- **Deterministic Spoken Hints**: Pure selector taking `(phase, currentStreak, totalCompletedDays)` and returning the exact curated Persian copy for the 6 states (fresh idle, active-streak idle, broken-streak returning idle, running, paused, completed).
- **Split-Month Shamsi Heatmap Engine**:
  - Replace the continuous cross-month week stream with a pure Shamsi month-block builder producing ordered month blocks (newest month first on the RTL right edge). Within each month block, calendar weeks are Saturday-first (`شنبه = 0` .. `جمعه = 6`); cells outside that Shamsi month or after today are typed as `empty` (transparent) so boundary weeks split cleanly across a visible gap between consecutive months.
  - Full `روزنگار` defaults to the trailing 3–4 Shamsi months (extending backward automatically to include the earliest Completed Day's full Shamsi month) and supports read-only cell selection (defaulting to today's Logical Day; tapping a tile selects it, tapping the active selection returns to today).
  - Home's dynamic proof anchor selects the **current Shamsi week strip** (`شنبه`..`جمعه`, 7 tiles) while `pace.mode === 'calibration'`, and graduates automatically to a **cohesive 1-month mini-`روزنگار`** built from the trailing 30 Logical Days grouped by the same split-month block builder once `pace.mode === 'annualized'`.
- **Offline Backup & Union-Merge Restore**:
  - Pure serializer produces `{ app: "rowzane", backupVersion: 1, exportedAt: ISOString, completedDays: sortedLogicalDayKeys }` (excluding transient `activeDay`).
  - Pure parser & validator checks JSON structure, `app === "rowzane"`, `backupVersion === 1`, and strict `YYYY-MM-DD` validity (rejecting malformed keys or dates strictly after tomorrow's Logical Day to allow timezone travel without corrupting history).
  - Pure restore merge computes the deduplicated union of local and imported `completedDays` plus `addedCount`; if today becomes completed via restore while an `activeDay` for today exists, clear `activeDay` and stop any running native timer cleanly.

### Pure-Persian Curated Copy (ADR-0006)

- Centralize all new `1.1.0` strings in the single Persian copy module, strictly audited against ADR-0006's banned loanword list (`شروع`, `توقف موقت`, `شروع مجدد`, `تداوم`, `ثبت`, `انصراف`, `لغو`, `رکورد`, `فعال`, `زمان`, `تقویم`):
  - Welcome screen: `هر روز یک ساعت، فقط برای خودت.`, `وارد روزنه شو`, and the three concise contract rules (using `بماند` and `هر وقت` rather than `ثبت` or `زمان`).
  - Spoken hints (6 states): `یک ساعت برای خودت؛ آرام بنشین و آغاز کن.`, `${n} روز پیوستگی داری؛ امروز هم نوبت توست.`, `مهم نیست دیروز چه شد؛ امروز دوباره آغاز کن.`, `در آرامش روی کار خودت بمان.`, `هر وقت آماده بودی، ادامه بده.`, `کارت برای امروز تمام شد؛ با خیال آسوده استراحت کن.`.
  - Same-day undo: button `شمارش از نو`; dialog `امروز را از نو بشماریم؟` / `روز روشنِ امروز پاک می‌شود و دوباره می‌توانی یک ساعتت را از ۶۰ دقیقه آغاز کنی.` / actions `از نو بشمار` and `بماند`.
  - Settings notification badge: `روشن` / `خاموش` (never `فعال`).
  - Restore dialogs: confirmation `${total} روز روشن در این فایل است؛ ${added} روز تازه به روزنگارت افزوده می‌شود.` with actions `بازیابی` / `بستن`; no-new-days `همهٔ روزهای این پشتیبان همین حالا در روزنگارت هست.`; invalid file `این فایل پشتیبانِ روزنه نیست.`.

### Native Android Timer, Keep-Awake, SAF Backup & Manifest Hygiene (ADR-0002, ADR-0004)

- **Foreground Completion Alert**: Add an explicit `completeTimer()` native command called when JS detects `elapsed >= 3600` while in the foreground. On the Kotlin side, deduplicate completion via the persisted end-timestamp guard so whichever side reaches `۰۰:۰۰` first (JS foreground tick, service handler, or backup alarm) posts the completion notification once, triggers subtle completion haptic feedback, and stops the foreground service—never cancelling the alert silently.
- **Direct `درنگ` Notification Action**: Add a `درنگ` action button on the ongoing foreground notification wired to a broadcast/service pause action. When triggered natively, Kotlin computes and persists a pending native-pause record (`pausedAtMs` + `endTimestampMs`) in private `SharedPreferences`, cancels the completion runnable/alarm, dismisses the ongoing notification, stops the service, and notifies JS if active (or reconciles cleanly on next app foreground/cold launch via `consumePendingNativePause()`).
- **Monochrome Notification Icon**: Replace `R.mipmap.ic_launcher` on both ongoing and completion notifications with a dedicated alpha-only monochrome vector icon depicting Rowzaneh's glowing slit mark.
- **Boot Recovery**: Register a `BOOT_COMPLETED` broadcast receiver declaring only `RECEIVE_BOOT_COMPLETED` (zero runtime prompt, zero network access; still no `SCHEDULE_EXACT_ALARM`). If a saved active Sitting end timestamp exists after reboot, either restart the foreground countdown service (if still in the future) or post the completion alert immediately (if the hour elapsed while powered off).
- **Keep Screen Awake**: Expose `setKeepScreenAwake(enabled)` toggling `WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON` on the active window strictly while `timerView.phase === 'running' && persistedState.keepScreenAwake === true`, clearing the flag immediately on pause, completion, undo, or unmount.
- **Offline SAF Backup & Restore**: Implement Android Storage Access Framework (`ACTION_CREATE_DOCUMENT` and `ACTION_OPEN_DOCUMENT` with `application/json`) inside the custom Kotlin native module so zero storage or network permissions are added to the release manifest.
- **Notification Recovery**: Expose `areNotificationsEnabled()` (using `NotificationManagerCompat.areNotificationsEnabled()` across all Android API levels) and `openNotificationSettings()` (launching `ACTION_APP_NOTIFICATION_SETTINGS` for the app's package) in the native/permissions boundary.

### Extended Root Environment Seam (`PlatformEnv`)

- Preserve the single root-injected `PlatformEnv` architecture by extending its outer-edge adapters cleanly:
  - `nativeTimer`: `startTimer`, `stopTimer`, `completeTimer`, `triggerSubtleHaptic`, `setKeepScreenAwake`, `consumePendingNativePause`, `subscribeNativePause`.
  - `permissions`: `getAndroidApiLevel`, `hasNotificationPermission`, `requestNotificationPermission`, `openNotificationSettings`.
  - `backup`: `exportJsonFile(suggestedFilename, content)`, `pickAndReadJsonFile()`.

## Testing Decisions

- **What Makes a Good Test**: Tests assert observable user-facing outcomes and domain invariants—rendered Persian copy, screen navigation, button disabled states during Focus Mode, persisted state across simulated cold restarts and `1.0.0`→`1.1.0` upgrades, and commands crossing the outer native/backup/permission seam—never internal component state or styling implementation details.
- **Primary Testing Seam (Extended `PlatformEnv` at App Root)**: Almost all JS integration tests render the real root application with React Navigation and an in-memory `PlatformEnv` (controllable clock, in-memory storage, spy native timer/keep-awake/pause/haptics adapter, spy permissions adapter, and in-memory SAF backup adapter), plus a minimal standard Jest mock for `react-native-screens` in Jest setup. This tests the full multi-screen vertical stack end-to-end with zero internal module mocks:
  - Fresh install Welcome flow vs. automatic skip on `1.0.0` upgrade; re-opening Rules from Settings.
  - Home spoken hints across all 6 states, Focus Mode dimming & navigation lock, dynamic 7-day → 1-month card graduation, and same-day undo confirmation & recalculation.
  - Full `روزنگار` metrics (`پیوستگی`, `بهترین`, `مجموعِ تو`, `روند سالانه`), separated-month blocks, and tap-to-peek selection/deselection.
  - Settings notification recovery (`روشن`/`خاموش`), `روشن ماندن صفحه` toggling strictly during running Sittings, and full offline export/import/merge/invalid/no-op backup flows.
  - Foreground completion calling `completeTimer()` (never silently cancelling the alert) and background native `درنگ` reconciliation on resume/cold launch.
- **Pure Domain Exhaustive Unit Suite**: Extend existing domain tests to cover split-month Shamsi Heatmap blocks (month boundary weeks, leap years `1399`/`1403`/`1404`, trailing 30-day Home window), Lifetime Total, deterministic spoken hints, same-day undo invariants, backup JSON validation/union-merge edge cases, and `1.0.0`→`1.1.0` persistence migration.
- **Native Android Verification Seam**: Verify Kotlin compilation, clean debug/release Gradle builds (`assembleDebug` and `bundleRelease`), release manifest permission audit confirming zero network permissions and no `SCHEDULE_EXACT_ALARM` (only existing permissions plus `RECEIVE_BOOT_COMPLETED`), monochrome notification drawable resource presence, and real device/emulator QA for notification `درنگ`, SAF export/import, keep-screen-awake, foreground chime, and reboot restore.
- **Prior Art**: Existing root integration tests and domain suites using the in-memory `PlatformEnv` test helper, `bun run test`, `bun run typecheck`, and `bun run lint` (`bun run check`) remain green on every slice.

## Out of Scope

- Android home-screen widget (deferred to `1.2.0` per settled release scoping).
- Optional daily reminder schedule / local reminder notifications (evaluate in `1.2.0` after store feedback).
- Custom bundled completion chime audio asset, offline shareable milestone cards, or single-line project intention label (deferred to `1.2.0+`).
- Customizable timer durations, Pomodoro intervals, streak freezes, rest-day exemptions, partial-hour credit, multiple projects/tags/tasks, ambient soundscapes, light/multi-theme modes, cloud sync, or user accounts.
- iOS packaging or App Store release work.
- Retroactive editing or undoing of past Completed Days prior to the current Logical Day.

## Further Notes

- Canonical domain terms live in `GLOSSARY.md` (updated with `Lifetime Total` / `مجموعِ تو` and same-day undo semantics on `Completed Day`).
- Architectural decisions are documented in `docs/adr/0001` through `0008` (including amended `0003`, updated `0006`, and new `0008` for React Navigation `native-stack`).
- Locked visual mockups for all `1.1.0` surfaces live alongside this spec in `.scratch/rowzane-v1.1.0/mockups/`.
- Release version metadata (`versionName "1.1.0"`, monotonic `versionCode` increment per `ADR-0007`) and Cafe Bazaar / Myket store listing updates will be handled as the final release slice.
