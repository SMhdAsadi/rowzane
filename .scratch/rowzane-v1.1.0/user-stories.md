# Rowzaneh (`روزنه`) `1.1.0` — Settled Decisions & User Stories

---

## Settled Product Decisions

### Information Architecture & Navigation

- Rowzaneh evolves from a single-screen app into **three focused surfaces plus a one-time Welcome screen**, with **no bottom tab bar**:
  1. **Welcome Screen**: Shown once on first launch, and re-readable anytime from Settings.
  2. **Home Screen (Focus Room)**: Stays calm and uncluttered; top header holds only the brand, today's Shamsi date, and a single quiet Settings button (no redundant Heatmap button).
  3. **`روزنگار` Screen (Proof & Horizon)**: Dedicated full screen for long-term progress, metrics, and the complete Shamsi Heatmap.
  4. **`تنظیمات` Screen (Quiet Utility Room)**: Strictly operational housekeeping and rules—never a customization or feature-bloat menu.

### Home Screen Direction

- **Spoken One-Line Hint**: A calm, single-line message sits quietly above the amber slit, speaking to the user in Rowzaneh's warm `تو` voice according to the current state.
- **Dynamic Bottom Proof Anchor** (tappable to open `روزنگار`):
  - Starts as the **7-day current-week strip** (`ش ی د س چ پ ج`) during the 7-day Calibration Period (`سنجش روند`) so first-time users immediately recognize the daily habit ritual.
  - Automatically graduates to a **cohesive 1-month mini-`روزنگار` view** once Annualized Pace (`روند سالانه`) unlocks, matching the full `روزنگار` screen's Saturday-first weekday labels and month gaps, paired beside Streak and Annualized Pace.
- **Same-Day Undo on Home**: Undoing an accidental Completed Day (`روز روشن`) lives quietly on the Home screen directly beneath the completion badge—not buried inside Settings.

### `روزنگار` & `تنظیمات` Direction

- **Separated Shamsi Months**: Consecutive Shamsi months in `روزنگار` (and in Home's 1-month view) are separated by a slight visual gap so users can scan months (`مهر`, `آبان`, `آذر`) at a glance.
- **Plain-Sight Rules**: Metric explanations and the 04:00 Logical Day (`روز روزنه`) rule appear directly in readable text on `روزنگار` instead of hiding behind unmarked tap targets.
- **Lean Settings**: Settings covers only notification status/recovery, optional keep-screen-awake during a Sitting, offline backup and restore, and Rowzaneh's rules & about.

### Preserved Guardrails (Intentionally Out of Scope)

- Fixed 60-minute Daily Hour (`یک ساعت خودت`)—no custom durations or Pomodoro intervals.
- Honest binary daily completion—no streak freezes, rest-day exemptions, or partial-hour credit.
- Single personal commitment—no multiple projects, habits, tags, or task lists.
- Strictly offline and private—no accounts, cloud sync, analytics, ads, or internet access.
- Dark-room identity—no light theme, color pickers, or ambient soundscapes.

---

## User Stories

### 1. First-Launch Welcome & Contract

1. As a new user opening Rowzaneh for the first time, I want to see a single calm welcome page (not a multi-slide tutorial) that immediately explains why Rowzaneh is different from a regular timer—one complete 60-minute Daily Hour, a 04:00 Logical Day for late-night work, and 100% offline ownership—so I understand the purpose before seeing the countdown.
2. As a new user finishing that welcome page, I want one clear button (`وارد روزنه شو`) to enter the Focus Room with zero account setup or configuration steps.
3. As a returning user, I do not want the welcome page to appear automatically again, while still being able to re-read Rowzaneh's rules and philosophy anytime from Settings.

### 2. Home Screen (Focus Room)

4. As a user on the Home screen, I want a quiet header showing `روزنه` and today's Shamsi date at the start, and only a single quiet Settings button at the end, so the room feels spacious and uncluttered.
5. As a user about to sit down, actively focusing, or finished for the day, I want a quiet one-line hint directly above the amber slit that speaks calmly to my current moment, so the app feels warm and human without being loud or preachy.
6. As a user in my first 7 days (Calibration Period / `سنجش روند`), I want the bottom proof card to show this week's 7 days (`ش ی د س چ پ ج`) with today clearly highlighted alongside my Streak and calibration progress, so the daily ritual is unmistakable from Day 1.
7. As a user past the 7-day Calibration Period (`سنجش روند`), I want the bottom proof card to graduate automatically to a cohesive 1-month mini-`روزنگار` using the same Saturday-first weekday labels and month gaps as the full `روزنگار` screen, paired with my Streak and Annualized Pace (`روند سالانه`), so my recent momentum stays visible right on Home.
8. As a user viewing the bottom proof card on Home, I want a clear cue (`روزنگار ‹`) that tapping the card opens my full `روزنگار` screen.
9. As a user who forgot to pause during an interruption and accidentally auto-completed today's Daily Hour, I want a quiet undo option (`لغو امروز و شمارش از نو`) directly beneath `روزنهٔ امروزت روشن شد` on the Home screen—protected by a calm confirmation—so I can discard a false Completed Day and keep my record honest.
10. As a user looking at past Completed Days, I want the undo option to apply only to today's Logical Day so historical proof remains trustworthy and uneditable.

### 3. `روزنگار` Screen (Proof & Horizon)

11. As a user opening `روزنگار`, I want to see my current Streak (`پیوستگی`) and Best Streak (`بهترین`) beside my lifetime total completed hours (`مجموعِ تو`, with the date I started), so breaking a Streak never feels like erasing months of honest effort.
12. As a user checking my Annualized Pace (`روند سالانه`) or Calibration Period (`سنجش روند`), I want a clear plain-language explanation right beneath the number so I understand how it works without having to guess or discover hidden dialogs.
13. As a user scanning my Shamsi Heatmap (`روزنگار`), I want a slight visual gap between consecutive Shamsi months (such as `مهر`, `آبان`, and `آذر`) along with clear month titles and subtle weekday labels (`ش`, `د`, `چ`, `ج`), so I can tell months and days apart at a glance.
14. As a user revisiting my history in `روزنگار`, I want to tap any past day tile to see its exact Shamsi date, weekday, and status (`روز روشن` or empty) in a quiet bar above the grid—read-only, with no heavy popups or editing.
15. As a user who sometimes works after midnight, I want a quiet note on `روزنگار` clearly stating the 04:00 Logical Day rule so yesterday's Shamsi date after midnight never looks like a bug.

### 4. `تنظیمات` Screen (Quiet Utility Room)

16. As a user who declined notification permission on Day 1 (or disabled it later), I want Settings to clearly show whether end-of-hour notifications are active and let me enable them anytime so I am never stuck in a dead end.
17. As a user who props my phone on a desk stand while working, I want a simple toggle in Settings (off by default) to keep the screen awake during Focus Mode (`هنگام نشست`) so I can watch the glowing amber slit fill without changing the battery-friendly default.
18. As a user who has built weeks or months of `روزنگار` history, I want to export an offline backup file and restore it later from Settings so switching phones, resetting my device, or reinstalling never wipes out my proof—without sacrificing Rowzaneh's zero-internet privacy.
19. As a user wanting to revisit how Rowzaneh works, I want a clear entry in Settings (`قوانین و فلسفهٔ روزنه`) that re-opens the calm rules & philosophy page, alongside the app version and offline guarantee.

### 5. Reliable Sitting & Notification Experience

20. As a user whose Sitting reaches `۰۰:۰۰` while the app is open in front of me, I want the end-of-hour alert (gentle sound, vibration, or tactile feedback respecting silent/DND mode) to fire reliably instead of finishing silently.
21. As a user interrupted while my phone is locked or I am in another app, I want a direct `درنگ` (Pause) action on the ongoing notification so I can pause my Sitting in one tap without unlocking and opening Rowzaneh.
22. As a user glancing at my phone's status bar during a Sitting, I want Rowzaneh's notification icon to look clean and legible as a proper monochrome mark rather than a blank square, and I want my ongoing timer alert to stay reliable through background power saving and unexpected restarts.

### 6. Passive Home-Screen Presence

23. As a busy user who can easily forget to open a quiet offline app during a hectic week, I want an optional minimal home-screen widget showing today's amber slit (unlit vs. glowing) and my current Streak as a calm, non-nagging daily cue and one-tap launcher.
