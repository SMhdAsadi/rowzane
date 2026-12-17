# Rowzaneh (`روزنه`) — Product Roadmap

> **Living document.** Drop raw ideas into **Inbox / Backlog**, promote only a tight, cohesive slice into the **Active Release**, and delete or move finished items to **Shipped**.

---

## Active Release: `v1.2` — Glow, Honest Sittings & Daily Presence

**Theme:** Fix everyday mid-Sitting interruption friction, replace guilt-driven raw streaks with **Glow (`فروغ`)**, and add passive daily presence via a minimal Android Home Screen Widget.

**Why these 3 belong together (and nothing else):**
- **Low blast radius:** No animation/shader rewrite or new heavy rendering dependencies.
- **Clean dependency order:** Replacing raw streaks with **Glow (`فروغ`)** *before* shipping the Widget means we build the Widget once on top of the real progressive metric.
- **High retention impact:** Directly tackles mid-Sitting honesty (`+۵/-۵`), streak-break demotivation (`فروغ`), and forgetting to open the app (Widget).

### In Scope for `v1.2`
- [ ] **Mid-Sitting Time Correction (`+۵` / `-۵`)**
  - Adjust remaining time during an active or paused Sitting after a brief interruption without changing the fixed 60-minute Daily Hour goal.
  - `+۵` adds 5 minutes back to remaining (capped at `۶۰:۰۰`); `-۵` subtracts 5 minutes (floored at `۰۱:۰۰`, never auto-completing on tap). Honor-system with zero schema changes.
  - Dimmed flanking controls during `running`, subtle normal contrast while `paused`, hidden in `idle` and `completed`; reschedules the Android foreground timer & backup alarm in sync.
- [ ] **Glow (`فروغ`) Replacing Raw Streak & Best Streak**
  - Retire raw `پیوستگی` and `بهترین` completely across Home, `روزنگار`, and spoken hints.
  - Derive **Glow (`فروغ`, `۰–۱۰۰٪`)** via a pure **8-day half-life EMA** (`α = 1 − 0.5^(1/8)`), morning-drop-free, paired with a scaling **amber warmth orb** and 5 pure-Persian tiers (`خاموش`, `سوسو`, `گرم`, `فروزان`, `تابان`) alongside never-shrinking **Lifetime Total (`مجموعِ تو`)**.
  - Replace streak-dependent `idle` spoken hints with a deterministic 3-line pool of unconditionally positive, guilt-free Persian lines.
- [ ] **Minimal Android Home Screen Widget**
  - One calm dark **2×1** widget (horizontally resizable up to `4×1`) showing a mini amber slit (unlit / half-lit / lit), `[Orb] فروغ XX٪` (plus Lifetime Total `مجموعِ تو` when resized wider), and natural Persian state labels (`یک ساعت برای خودت` / `روزنه روشن است · تا HH:MM` / `در انتظار ادامه` / `روزنهٔ امروزت روشن شد`).
  - Tapping always opens Home calmly; zero notification spam, zero extra permissions.

### Explicitly Out of Scope for `v1.2`
- Visual/motion overhaul (rolling digits, fantasy amber slit, custom chime, haptics) → deferred to **`v1.3`**.
- Spec & vertical-slice tickets: `.scratch/rowzane-v1.2.0/`

---

## Next Release: `v1.3` — Sensory Craft & Atmosphere

**Theme:** Elevate Rowzaneh from a clean dark timer into a tactile, nocturnal physical object (*Not Boring Timer* craft inside a quiet Persian sanctuary). Prototype in standalone HTML first before implementing in React Native.

- [ ] **Tactile Rolling Persian Digits**
  - Big, sculptural Persian numerals (`۰–۹`) with tabular alignment and smooth vertical rolling/spring digit transitions.
- [ ] **Living Fantasy Amber Slit**
  - Multi-layer ambient light bleed onto the dark background, slow breathing pulse (~5s cycle), subtle rising dust motes/ember sparks, and a warm color-temperature arc over the hour (deep ember → honey amber → golden dawn).
  - Expressive ignite/dim transitions on `آغاز`, `درنگ`, and completion.
- [ ] **Threshold Ritual, Haptics & Custom Calm Chime**
  - First 3 seconds: gentle fade-down of secondary UI + room settle + soft haptic thump on `آغاز`.
  - Last 3 seconds: golden completion bloom + one bundled warm acoustic chime (`raw/` resource replacing default system sound).
  - Restrained Android haptic choreography on `+۵/-۵`, `آغاز`, `درنگ`, and completion.

---

## Inbox / Backlog (Unscheduled Ideas)

Add new ideas here anytime; pull into a release only when real feedback or priority justifies it.

- [ ] **Offline shareable milestone card** — Export a clean dark-mode progress image (e.g., 30 days / 100 hours + mini `روزنگار`) via Android Share sheet for organic word-of-mouth.
- [ ] **Single-line silent north star** — One optional muted line naming what the user’s Daily Hour is for (strictly one string, never project lists or tags).
- [ ] **Intentional manual offline-hour log** — Heavily gated way to log today’s hour if done without the phone.
- [ ] **Deep-Doze backup alarm tuning** — Revisit `setAndAllowWhileIdle` in `TimerForegroundService.kt` only if aggressive OEM ROMs report noticeable completion drift.
- [ ] **Desk-Mode Web/PWA companion** — Lightweight standalone web shell reusing `src/domain/` for Iranian iOS/desktop users (only if demand warrants it; note iOS Safari PWA background-timer/haptic limitations).

---

## Guardrails (Explicit Non-Goals)

Protect Rowzaneh’s edge across every release:
- **No customizable timer goals or Pomodoro intervals (25/5, 45/15):** Keep the fixed 60-minute Daily Hour (`یک ساعت خودت`) intact.
- **No streak freezes, rest-day tokens, or partial-hour credit:** Solve guilt via Humane Momentum + Lifetime Totals, never artificial gimmicks.
- **No multiple projects, habits, tags, or task lists:** Stay a single quiet room.
- **No ambient soundscapes (rain, cafe, lo-fi):** Avoid APK bloat and audio-focus conflicts with the user’s own audio.
- **No cloud sync, accounts, ads, or `INTERNET` permission:** Keep zero-network privacy verifiable.
- **No light mode or multi-theme bloat:** Protect the dark-room + warm amber slit identity.

---

## Shipped

- **`v1.1.0`** — 3-surface calm architecture (Welcome manifesto, Home with spoken hints & dynamic 7-day→1-month proof card, dedicated `روزنگار` with split-month Shamsi heatmap & tap-to-peek, `تنظیمات`), offline JSON backup & union-merge restore, keep-screen-awake toggle, foreground completion alert fix, monochrome notification icon, direct notification `درنگ` action, `BOOT_COMPLETED` restoration, same-day undo, and notification permission recovery.
- **`v1.0.0`** — Core 60-minute Daily Hour timer, 04:00 Logical Day (`روز روزنه`) & Anchored Sitting, 7-day Calibration Period (`سنجش روند`), offline Android foreground timer, Cafe Bazaar & Myket launch.
