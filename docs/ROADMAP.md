# Rowzaneh (`روزنه`) — Product Roadmap

> **Living document.** Drop raw ideas into **Inbox / Backlog**, promote only a tight, cohesive slice into the **Active Release**, and delete or move finished items to **Shipped**.

---

## Active Release: `v1.4.0` — Clarity, Presence & Sharing

**Status:** Verified & release-ready on `feat/v1.4.0` (Tickets 01–07 done; physical-device QA passed on `M2007J20CG`; Cafe Bazaar AAB+`.bin` and Myket split APKs built). [Spec](../.scratch/rowzane-v1.4.0/spec.md) · [Release verification](../.scratch/rowzane-v1.4.0/issues/07-v1-4-0-qa-release-artifacts-and-store-update.md)

- [x] **Glow (`فروغ`) visual redesign** — Evolve the bare `GlowOrb` into a silhouette-progressing geometric light / Persian Shamseh (`شمسه`) across all five tiers (`خاموش`, `سوسو`, `گرم`, `فروزان`, `تابان`), keeping ADR-0009 math unchanged, adding subtle tier-responsive card warmth on `روزنگار` and the Share Card (`قابِ روزنه`), and syncing across RN, Android Widget drawables, Guide/FAQ, Share Card, and `docs/index.html`.
- [x] **Guide / FAQ screen & contextual `روزنگار` cues** — Keep first-run Welcome concise (4-card manifesto with Shamseh), replace Settings’ `روزنه در یک نگاه` with `راهنما و پرسش‌ها` (overview, interactive 5-tier Shamseh ladder, collapsible `ADR-0006` Q&As), trim `RooznegarScreen` prose, and add `?` info triggers on Glow and Pace cards.
- [x] **Android Home Screen Widget improvements** — Keep one responsive widget (`2×1` default, `resizeMode="horizontal|vertical"`): clean 1-row layouts (`2×1`–`4×1`) with the new Shamseh, plus a `4×2`+ dashboard showing Amber Slit + status, Glow, Lifetime Total, Pace, and mini `روزنگار` (7-day Shamsi strip during Calibration Period → trailing `4×7` grid from day 8) with dual deep-link tap zones (`Home` vs `Rooznegar`).
- [x] **Ongoing notification progress bar** — Show a `0..59` of `60` elapsed-minute progress bar with `#F2A93B` tint alongside the native `Chronometer` and `درنگ` action in `TimerForegroundService`, updated silently every 60s and immediately on start, resume, and `±۵`.
- [x] **Offline Share Card (`قابِ روزنه`)** — Always-available `اشتراک‌گذاری` from `RooznegarScreen` (hidden at `0` Completed Days) with a WYSIWYG in-app preview (`۴:۵` and `۹:۱۶` formats), rendered natively on Android `Canvas` + `FileProvider` with zero new deps or network permissions, plus commemorative headers and a quiet non-modal Home completion cue on milestone counts (`7, 30, 50, 100, 200, 365`, +100s).

---

## Inbox / Backlog (Unscheduled Ideas)

Add new ideas here anytime; pull into a release only when real feedback or priority justifies it.

- [ ] **Single-line silent north star** — One optional muted line naming what the user’s Daily Hour is for (strictly one string, never project lists or tags). Needs further investigation before scheduling.
- [ ] **Deep-Doze backup alarm tuning** — Revisit `setAndAllowWhileIdle` in `TimerForegroundService.kt` only if aggressive OEM ROMs report noticeable completion drift.
- [ ] **Desk-Mode Web/PWA companion** — Lightweight standalone web shell reusing `src/domain/` for Iranian iOS/desktop users (only if demand warrants it; note iOS Safari PWA background-timer/haptic limitations).

---

## Guardrails (Explicit Non-Goals)

Protect Rowzaneh’s edge across every release:
- **No customizable timer goals or Pomodoro intervals (25/5, 45/15):** Keep the fixed 60-minute Daily Hour (`یک ساعت خودت`) intact.
- **No streak freezes, rest-day tokens, partial-hour credit, or manual offline-hour logs:** Keep completion anchored to the timer (users can already adjust an active/paused Sitting in `±۵` minute steps when needed).
- **No multiple projects, habits, tags, or task lists:** Stay a single quiet room.
- **No ambient soundscapes (rain, cafe, lo-fi):** Avoid APK bloat and audio-focus conflicts with the user’s own audio.
- **No cloud sync, accounts, ads, OTA updates, or `INTERNET` permission:** Keep zero-network privacy verifiable.
- **No light mode or multi-theme bloat:** Protect the dark-room + warm amber slit identity.

---

## Shipped

- **`v1.3.1`** (`versionCode 13`) — Unified Cafe Bazaar & Myket store release: refreshed 4-card pure Persian Welcome manifesto, unified shared store assets (`docs/store/assets/`), updated store listing & README aligned with `GLOSSARY.md` and `ADR-0006`, verified direct `v1.0.0` → `v1.3.1` upgrade on emulator, 5 fresh store screenshots, and signed release AAB + Cafe Bazaar `.bin`. Also added the Persian GitHub Pages landing site (`docs/index.html`) with interactive Glow explainer and FAQ. [Spec](../.scratch/rowzane-v1.3.1/spec.md) · [Release verification](../.scratch/rowzane-v1.3.1/issues/06-release-artifacts-and-store-submission-check.md)
- **`v1.3.0`** — Sensory craft & atmosphere on Home: native Android Canvas `HomeLensView` with straight beveled Amber Slit, right-to-left proportional halo illumination, rolling tabular Persian numerals, slow Focus Mode breathing, anticipation & bloom completion sequence, bundled offline Santur chime (`santur.wav`) with native tactile feedback, full TalkBack & reduced-motion support, and GPU/IPC/battery optimization. [Spec](../.scratch/rowzane-v1.3.0/spec.md)
- **`v1.2.0`** — Glow (`فروغ`) replaced raw streaks on Home and `روزنگار`. Users can correct the remaining time by five minutes during an active or paused Sitting. The resizable Android Home Screen Widget shows the timer state and Glow, with Lifetime Total on wider layouts. It refreshes on timer events, reboot, and Logical Day rollover. [Spec](../.scratch/rowzane-v1.2.0/spec.md) · [Release verification](../.scratch/rowzane-v1.2.0/issues/06-release-version-bump-and-verification.md)
- **`v1.1.0`** — 3-surface calm architecture (Welcome manifesto, Home with spoken hints & dynamic 7-day→1-month proof card, dedicated `روزنگار` with split-month Shamsi heatmap & tap-to-peek, `تنظیمات`), offline JSON backup & union-merge restore, keep-screen-awake toggle, foreground completion alert fix, monochrome notification icon, direct notification `درنگ` action, `BOOT_COMPLETED` restoration, same-day undo, and notification permission recovery.
- **`v1.0.0`** — Core 60-minute Daily Hour timer, 04:00 Logical Day (`روز روزنه`) & Anchored Sitting, 7-day Calibration Period (`سنجش روند`), offline Android foreground timer, Cafe Bazaar & Myket launch.
