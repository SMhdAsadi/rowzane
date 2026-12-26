# 07: `v1.4.0` QA, version bump, and dual-store release verification

**What to build:** Bump Rowzaneh to `1.4.0` (`versionCode 14`), verify all five `v1.4.0` capabilities and an in-place `v1.3.1` → `v1.4.0` upgrade on Android, refresh store copy/screenshots if warranted, and produce upload-ready Cafe Bazaar (`.aab` + `.bin`) and Myket artifacts with zero network permissions.

**Blocked by:** 02, 03, 04, 06

**Status:** ready-for-agent

- [ ] Bump `package.json` and `android/app/build.gradle` to `versionName "1.4.0"` and `versionCode 14`.
- [ ] Full automated checks pass: `bun run typecheck`, `bun run lint`, `bun run test`, and `./gradlew testDebugUnitTest`.
- [ ] Emulator / physical device QA passes and is recorded under `## Comments`:
  - Direct in-place `v1.3.1` → `v1.4.0` upgrade preserves Completed Days, active/paused Sitting, `keepScreenAwake`, and Welcome suppression.
  - Shamseh Glow renders crisply on Home, `RooznegarScreen` (with subtle tier warmth), Guide/FAQ, Widget, and Share Card.
  - `RooznegarScreen` `?` dialogs and Settings → `راهنما و پرسش‌ها` (including interactive 5-tier ladder & reduced motion) work cleanly with TalkBack.
  - Ongoing notification progress bar updates across running minutes and `±۵`, stays silent, and clears on pause/completion.
  - Android widget resizes cleanly across `2×1`, `3×1`, `4×1`, `2×2`, and `4×2` (Calibration 7-day strip and `4×7` grid) and deep-links to `Home` and `Rooznegar`.
  - Share Card (`قابِ روزنه`) previews and shares crisp `۴:۵` and `۹:۱۶` PNGs via Android Share sheet (hidden at `0` Completed Days; milestone cue appears on Home only on milestone completions).
- [ ] Signed release AAB (`app-release.aab`) and Cafe Bazaar offline `.bin` build cleanly, `bundletool dump manifest` confirms `versionCode="14"`, `versionName="1.4.0"`, and **zero network permissions** (`INTERNET` and `ACCESS_NETWORK_STATE` absent).
- [ ] `docs/store/listing-fa.md`, `README.md`, and `docs/ROADMAP.md` reflect `v1.4.0` accurately.

## Comments
