# Rowzaneh `v1.3.1` — Cafe Bazaar & Myket Store Update

**Status:** ready-for-agent

## Problem Statement

Rowzaneh `v1.0.0` is now live on both Cafe Bazaar (`versionCode 1`) and Myket (`versionCode 12`). Since that initial launch, three substantial releases (`v1.1.0`, `v1.2.0`, and `v1.3.0`) have landed in the repository, introducing the Welcome manifesto, dedicated `روزنگار` screen, offline backup and restore, same-day undo, Glow (`فروغ`), mid-Sitting `±۵` minute corrections, the resizable Android Home screen widget, the Canvas Lens Amber Slit with halo breathing, and the Santur completion chime.

However, preparing to ship this update to both stores exposes several gaps:

- The Welcome / Rules manifesto still reflects an earlier version of Rowzaneh and does not introduce Glow (`فروغ`) or flexible, honest Sitting adjustments.
- The store listing copy is still written for `v1.1.0`, uses retired streak vocabulary (`پیوستگی` / `بهترین پیوستگی`) that conflicts with `GLOSSARY.md` and `ADR-0006`, and has no release notes written for users jumping directly from `v1.0.0`.
- Store screenshots date back to `v1.1.0`, lack a Home screen widget shot, and do not clearly show the Amber Slit halo progress effect in Focus Mode (`هنگام نشست`).
- Shared store assets (screenshots, icon, feature graphic) live inside a Cafe Bazaar-specific directory even though they are also used by Myket and the GitHub README, with a duplicated hero screenshot.
- The current `versionCode` (`4`) is lower than Myket's published `v1.0.0` split APK (`12`), which would cause Myket to reject the upload.
- Only `v1.2.0` → `v1.3.0` upgrades have been verified; a direct `v1.0.0` → `v1.3.1` upgrade path has not been tested on an emulator.

## Solution

Prepare and verify a unified `v1.3.1` (`versionCode 13`) store update for both Cafe Bazaar and Myket:

1. Refresh the Welcome manifesto (`روزنه در یک نگاه`) to four calm, pure Persian cards that accurately introduce the Daily Hour, Glow (`فروغ`), the 04:00 Logical Day, and offline ownership.
2. Bump the release version to `1.3.1` (`versionCode 13`) so it strictly exceeds both Cafe Bazaar (`1`) and Myket (`12`), and document why the `versionCode` jumped past `12`.
3. Move shared store assets out of the Cafe Bazaar-specific directory into a single shared store assets directory used by Cafe Bazaar, Myket, and the GitHub README (removing duplicate image files).
4. Rewrite the store listing and README in pure Persian aligned with `GLOSSARY.md` and `ADR-0006`, adding Cafe Bazaar and Myket links and writing store release notes from a `v1.0.0` → `v1.3.1` user's perspective.
5. Verify a direct in-place `v1.0.0` → `v1.3.1` upgrade on an Android emulator with realistic seeded data.
6. Capture five fresh store screenshots from the verified `v1.3.1` build, including Focus Mode (`هنگام نشست`) at roughly 43% progress so the Amber Slit halo clearly illuminates the countdown.
7. Build and verify the final release artifacts for both stores (signed AAB + Cafe Bazaar offline `.bin` signature, zero network permissions, monotonic `versionCode 13`).

## User Stories

1. As a new user installing Rowzaneh for the first time, I want the Welcome manifesto to clearly explain the Daily Hour, Glow (`فروغ`), the 04:00 Logical Day, and offline privacy in calm Persian, so that I immediately understand how Rowzaneh differs from generic timers and habit trackers.
2. As an existing user revisiting `روزنه در یک نگاه` from Settings, I want the manifesto to reflect `±۵` minute Sitting adjustments, same-day undo, Glow (`فروغ`), and offline backup, so that the in-app guide matches the app I actually use.
3. As an existing `v1.0.0` user upgrading directly from Cafe Bazaar or Myket, I want all my Completed Days, active or paused Sitting state, and notification pre-prompt history preserved intact, so that I never lose my hard-earned hours.
4. As an existing `v1.0.0` user upgrading directly to `v1.3.1`, I want the Welcome screen to stay suppressed if I already have prior app activity, so that I am dropped directly into my Home screen rather than onboarded again.
5. As an existing `v1.0.0` user upgrading directly to `v1.3.1`, I want my Glow (`فروغ`) percentage and Android Home screen widget snapshot derived cleanly from my existing Completed Days, so that every new surface shows accurate data immediately after upgrade.
6. As a prospective user browsing Cafe Bazaar or Myket, I want the store description to describe Rowzaneh's actual `v1.3` experience without retired streak language (`پیوستگی` / `بهترین`), so that the store promise matches the calm tone of the app.
7. As a `v1.0.0` user reading the store "What's New" notes, I want a concise summary of everything added between `v1.0.0` and `v1.3.1`, so that I immediately see what's new without wading through unpublished intermediate versions.
8. As a prospective user scanning store screenshots, I want to see the Focus Mode (`هنگام نشست`) Amber Slit at roughly 43% progress with its halo clearly visible, so that I can appreciate Rowzaneh's visual calm before installing.
9. As a prospective user scanning store screenshots, I want to see the Android Home screen widget and the updated `روزنگار کامل` with Glow (`فروغ`), so that I understand all surfaces Rowzaneh offers.
10. As a developer visiting the GitHub repository, I want the README to show the latest screenshot, describe all `v1.3` capabilities accurately, and link directly to both Cafe Bazaar and Myket, so that I can inspect or install the live app effortlessly.
11. As the maintainer managing store releases, I want one shared store assets directory with no duplicated screenshot files, so that updating screenshots for a future release only happens in one place.
12. As the maintainer uploading `v1.3.1` to Myket and Cafe Bazaar, I want the release `versionCode` to be strictly higher than both live stores (`12` and `1`), with the reason recorded alongside the build configuration and release docs, so that uploads are accepted without guesswork.

## Implementation Decisions

- **Patch release versioning**: Cut this store update as `v1.3.1` with `versionCode 13` so the existing `v1.3.0` (`versionCode 4`) tag remains untouched and `13` strictly exceeds both Myket (`12`) and Cafe Bazaar (`1`). Record the jump reason directly beside the version config, in the release checklist, and in ADR-0007.
- **Welcome manifesto scope**: Keep the Welcome / Rules screen calm and manifesto-sized by expanding gently from three cards to four crisp cards:
  1. **یک ساعتِ واقعی و منعطف** — Daily Hour with pause/resume, `±۵` honest adjustments during a Sitting, and same-day undo (`شمارش از نو`).
  2. **فروغ، نه زنجیرهٔ شکننده** — Glow rises with Completed Days and softens gently on missed days instead of resetting to zero.
  3. **هماهنگ با کارهای آخر شب** — Logical Day runs from 04:00 to 04:00.
  4. **کاملاً آفلاین و از آنِ خودت** — no account, no ads, no internet permission, local offline backup and restore.
  Follow ADR-0006 vocabulary rules strictly (avoid banned words such as `شروع`, `تداوم`, `زمان`, `تقویم`, `پیوستگی`).
- **Shared store assets directory**: Relocate the store icon, feature graphic, and screenshots out of the Cafe Bazaar-specific subdirectory into a shared store assets directory. Point the README hero image directly to the shared screenshot asset and remove the duplicate root screenshot image.
- **Store copy and README alignment**: Rewrite the store listing copy and README against `GLOSSARY.md` and `ADR-0006`, retiring `پیوستگی` and `بهترین پیوستگی` in favor of `فروغ`. Frame the store release notes for users jumping directly from `v1.0.0` to `v1.3.1` (5–6 tight bullets), keeping older release notes archived below for reference. Add both Cafe Bazaar and Myket links to the README.
- **Five-screenshot lineup**: Retake all screenshots from the verified `v1.3.1` build with realistic seeded data:
  1. **Home (Idle)** — warm Glow (`فروغ`), Lifetime Total (`مجموعِ تو`), 1-month proof card.
  2. **Focus Mode (`هنگام نشست`)** — roughly 43% progress (~34 minutes remaining) so the Amber Slit halo clearly illuminates the rolling digits and `±۵` buttons are visible.
  3. **`روزنگار کامل`** — split-month Shamsi grid with realistic completed and missed days plus Glow (`فروغ`).
  4. **Live notification** — ongoing countdown notification showing the `درنگ` action and offline positioning.
  5. **Android Home screen widget** — showing Glow and today's Daily Hour state on the launcher.
- **Emulator upgrade verification**: Test the direct binary upgrade from `v1.0.0` to `v1.3.1` on an Android emulator, seeding a realistic legacy state (Completed Days, an active/paused Sitting, and the notification pre-prompt flag) before installing `v1.3.1` in place.
- **Dual-store release artifacts**: Build the final release AAB with Cafe Bazaar's offline `.bin` signature and verify the artifact required for Myket, confirming zero network permissions (`INTERNET`, `ACCESS_NETWORK_STATE`) and `versionCode 13`.

## Testing Decisions

- **Good tests verify external behavior**: Automated tests should assert rendered manifesto copy/structure and legacy state normalization behavior rather than implementation internals.
- **Automated suite**: Keep unit tests, TypeScript checks, and native widget/day tests green after the Welcome copy and version changes.
- **In-place upgrade test (Android emulator)**: Verify the real `v1.0.0` → `v1.3.1` upgrade end-to-end on an emulator, checking:
  - Completed Days and active/paused Sitting survive intact.
  - Welcome screen is suppressed for existing `v1.0.0` users with prior activity (`hasLegacyFootprint`).
  - `keepScreenAwake` defaults to `false`.
  - Glow (`فروغ`) and Lifetime Total (`مجموعِ تو`) reflect the seeded history accurately.
  - Widget snapshot syncs and foreground notification / completion behavior remain healthy.
- **Artifact inspection**: Verify `versionName` (`1.3.1`), `versionCode` (`13`), zero network permissions, and offline `.bin` generation for Cafe Bazaar.
- **Visual inspection**: Review all five captured screenshots visually to confirm RTL framing, clean Persian typography, and a clearly visible Amber Slit halo at ~43% progress.

## Out of Scope

- New product features or visual redesigns beyond the Welcome manifesto copy refresh.
- Changing the `v1.3.0` git tag or rewriting git history.
- Changing storage schema version (`schemaVersion` remains `1`).
- Automated upload/submission to the Cafe Bazaar Pishkhan or Myket developer consoles (performed manually by the maintainer).
- Updating `docs/privacy/index.html` unless an accuracy issue is found during copy review.

## Further Notes

- Live store URLs:
  - Cafe Bazaar: `https://cafebazaar.ir/app/ir.rowzane.app` (`v1.0.0`, `versionCode 1`)
  - Myket: `https://myket.ir/app/ir.rowzane.app` (`v1.0.0`, `versionCode 12`)
- Respect `GLOSSARY.md` and `docs/adr/0006-pure-persian-cohesive-voice.md` across every user-facing Persian string.
