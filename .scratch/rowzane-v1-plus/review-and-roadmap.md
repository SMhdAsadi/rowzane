# Rowzaneh (`روزنه`) — v1+ Product Review & Roadmap

**Status:** Research & planning (v1.0.0 is submitted and in review on Cafe Bazaar and Myket; all items below target `v1.1+`)

---

## 1. Core Thesis & Strengths to Protect

Rowzaneh’s edge in the Persian Android market is **restraint with a clear point of view**: one quiet dark room, one glowing amber slit, one honest 60-minute Daily Hour (`یک ساعت خودت`), and zero internet permissions.

Protect these pillars across every `v1+` release:

1. **04:00 Logical Day (`روز روزنه`) & Anchored Sitting (`نشست`)** (`src/domain/logicalDay.ts`, `src/domain/timer.ts`): Late-night work counts toward that evening, and an in-progress Sitting stays anchored across 04:00.
2. **Morning-drop-free metrics & 7-day Calibration Period (`سنجش روند`)** (`src/domain/metrics.ts`): No noisy Day-1 yearly projections, and Streak (`پیوستگی`) / Annualized Pace (`روند سالانه`) never dip every morning before today’s Sitting.
3. **Zero-network privacy** (`android/app/src/main/AndroidManifest.xml`): No `INTERNET`, no `ACCESS_NETWORK_STATE`, no accounts, no ads.
4. **Pure-Persian cohesive voice** (`src/copy/fa.ts`, ADR-0006): Calm standard-written Persian addressing the user as `تو` (`آغاز`, `درنگ`, `ادامه`, `از نو`, `بماند`, `روز روشن`, `روزنگار`).

---

## 2. Concrete v1 Cracks & Subtle UX Bugs (Fix in v1.1)

1. **Foreground completion race silently cancels the completion alert**
   - `src/components/RowzaneScreen.tsx` (`syncWithClock`) detects `elapsed >= 3600` on its 500ms tick and calls `env.nativeTimer.stopTimer()`.
   - `android/app/src/main/java/ir/rowzane/app/TimerForegroundService.kt` (`stopTimerInternal`) cancels the completion runnable and backup alarm *without* posting the completion notification.
   - Result: if the app is open on the desk at `۰۰:۰۰`, completion can occur silently with no sound, vibration, or haptic.
2. **Invisible tap targets hide important rules**
   - `src/components/QuietHeader.tsx` (`روزنه`) and `src/components/MetricCards.tsx` (`پیوستگی`, `روند سالانه`) open `CalmDialog` explanations, but have zero visual affordance that they are interactive.
   - Night owls checking the app after midnight (`00:00`–`03:59`) may assume yesterday’s Shamsi date is a bug because the 04:00 rule is hidden behind an unmarked card.
3. **Accidental "forgot to pause" permanently falsifies a Completed Day (`روز روشن`)**
   - Honor-system auto-complete (`src/domain/timer.ts`) plus a permanent completion lock (`src/components/FocusCore.tsx`) means forgetting to tap `درنگ` during an interruption awards an unfixable fake Completed Day—undermining the "honest proof" core promise.
   - _Note: Reopens the strict lock consequence in ADR-0003 (`docs/adr/0003-logical-day-and-metrics-semantics.md`) for same-day accidental completion recovery._
4. **Notification pre-prompt decline is a dead end**
   - Once `notificationPrePromptShown` is `true` (`src/components/RowzaneScreen.tsx`), users who initially tapped `بماند` have no in-app way to re-enable notification permission later.
5. **Notification small icon & Doze/reboot edge cases**
   - `android/app/src/main/java/ir/rowzane/app/TimerNotifications.kt` passes `R.mipmap.ic_launcher` as `setSmallIcon(...)` instead of an alpha-only monochrome drawable, producing a solid square in the Android status bar.
   - `setAndAllowWhileIdle` in `TimerForegroundService.kt` can drift under deep Doze on aggressive OEM ROMs (Xiaomi/MIUI, Samsung), and there is no `BOOT_COMPLETED` receiver if the phone reboots mid-Sitting.

---

## 3. Feature Triage for v1+

### Must-Have (High Practical Pain, High Retention Impact)

- [ ] **Offline local backup & restore (file export/import)**
  - `android:allowBackup="false"` currently guarantees permanent loss of months of `روزنگار` history on phone switch, reset, or reinstall.
  - Implement 100% offline JSON export/import via Android Storage Access Framework (`ACTION_CREATE_DOCUMENT` / `ACTION_OPEN_DOCUMENT`) with zero new permissions.
- [ ] **Readable Heatmap (`روزنگار`) + Lifetime Total Hours**
  - Add subtle Shamsi month headers, subtle `ش`/`ج` orientation cue, and quiet read-only tap-to-peek date status (e.g., `۱۴ آبان · روشن`) without editing or heavy popups.
  - Surface lifetime total completed hours (e.g., `مجموع: ۴۲ ساعت`) so breaking a Streak (`۰ روز`) does not visually erase months of real effort.
- [ ] **Notification `درنگ` (Pause) action + Undo accidental same-day completion**
  - Add a direct `درنگ` action button on the ongoing foreground notification so interruptions can be handled from the lock screen / shade.
  - Add a deliberate, low-visibility way to undo today’s accidental auto-completion (same Logical Day only, with confirmation).
- [ ] **Minimal Android Home Screen Widget (and/or single quiet daily nudge)**
  - Solves week-2 silent drop-off when tired users simply forget to open the app.
  - A calm dark widget showing today’s slit (unlit vs glowing) + Streak provides passive daily presence with zero notification spam.
- [ ] **Discoverable rules & notification permission recovery**
  - Make help/info and notification status/re-enablement genuinely discoverable without cluttering Focus Mode (`هنگام نشست`).

### Nice-to-Have (Wait for Real Store Reviews / v1.2+)

- [ ] **Keep-Screen-Awake ("Desk Lamp") toggle during Focus Mode (`هنگام نشست`)**
  - Lets desk-stand users watch the amber slit fill without the screen locking after 30s, while preserving OLED-friendly sleep by default.
- [ ] **Offline shareable milestone card**
  - Export a clean dark-mode progress image (e.g., 30 days / 100 hours + mini Heatmap) via Android’s system Share sheet—zero internet permissions, organic Telegram/Instagram/X word-of-mouth.
- [ ] **Custom calm completion chime**
  - Replace generic `NotificationCompat.DEFAULT_ALL` sound with one short, warm bundled acoustic chime (`raw/` resource).
- [ ] **Single-line silent north star**
  - One optional muted line naming what the user’s Daily Hour is for (strictly one string—never multi-project lists or tags).
- [ ] **Intentional manual "I did my hour offline without my phone" log for today**
  - Only if heavily gated behind deliberate friction so it never cheapens the timer ritual.

### Better Hold Off (Shiny Traps That Would Dilute Rowzaneh)

- **Customizable timer durations & Pomodoro intervals (25/5, 45/15, 90 min)**: Expect store reviews requesting this—resist it. Breaking the fixed 60-minute Daily Hour breaks `یک ساعت برای خودت`, `۳۶۵ ساعت در سال`, and Rowzaneh’s positioning.
- **Streak freezes, rest-day exemptions, or partial-hour credit**: Destroys the "honest proof" differentiator. Mitigate streak-break demoralization via lifetime total hours + Annualized Pace + readable Heatmap instead.
- **Multiple projects, habits, tags, or task lists**: Reintroduces the productivity-app complexity the niche is fleeing.
- **Ambient soundscapes (rain, cafe, lo-fi)**: Adds APK bloat, battery drain, and audio-focus conflicts with the user’s own music/podcasts.
- **Cloud sync, accounts, or social leaderboards**: Sacrifices verifiable zero-`INTERNET` privacy.
- **Light mode / multi-theme customization**: Breaks the dark-room + warm amber slit brand metaphor.

---

## 4. Suggested Release Sequencing

1. **`v1.1` — Trust, Polish & Month-2 Retention**
   - Fix foreground completion chime race, monochrome notification small icon, and notification permission recovery.
   - Add offline backup/restore, readable `روزنگار` + lifetime total hours, notification `درنگ` action, and accidental same-day completion undo.
   - Introduce minimal home-screen widget (and decide whether secondary utility/settings surface houses backup, notification status, rules, and undo cleanly).
2. **`v1.2` — Feedback-Driven Delight (After Reading Cafe Bazaar & Myket Reviews)**
   - Evaluate keep-screen-awake desk mode, custom calm chime, offline milestone share card, and single-line intention based on real user feedback.

---

## 5. Architecture Decisions (Locked for `1.1.0`)

Rowzaneh `1.1.0` moves from a strictly single-screen layout to a **calm 3-surface architecture + one-time Welcome page** (no bottom tab bar). All settled `1.1.0` user stories and locked mockups live under `.scratch/rowzane-v1.1.0/`:

- Settled decisions & user stories: `.scratch/rowzane-v1.1.0/user-stories.md`
- Locked mockups: `.scratch/rowzane-v1.1.0/mockups/`

Summary of locked direction:
1. **Welcome Screen** (first launch only, re-readable from Settings): One calm contract page answering *"why Rowzaneh over a regular timer?"*.
2. **Home Screen (Focus Room)**: Single quiet Settings icon in header; calm one-line spoken hint above the amber slit; dynamic bottom proof anchor graduating from the **7-day strip** during `سنجش روند` to a **cohesive 1-month mini-`روزنگار`** (matching weekday labels and month gaps); quiet same-day undo directly beneath `روزنهٔ امروزت روشن شد`.
3. **`روزنگار` Screen (Proof & Horizon)**: `پیوستگی` + `بهترین`, lifetime `مجموعِ تو`, `روند سالانه` with plain-language caption, separated-month Shamsi Heatmap with weekday anchors and tap-to-peek bar, and 04:00 rule note.
4. **`تنظیمات` Screen (Quiet Utility Room)**: Strictly operational—notification status/recovery, optional keep-screen-awake toggle, offline backup & restore, and rules/about.
