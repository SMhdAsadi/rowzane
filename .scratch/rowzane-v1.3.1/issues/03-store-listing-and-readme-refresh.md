# 03: Align store listing copy and README with `v1.3.1`

**What to build:** Bring the Persian store listing and GitHub README fully up to date with `v1.3.1`, retiring legacy streak language in favor of Glow (`فروغ`), adding Cafe Bazaar and Myket links to the README, pointing the README hero image directly at the shared store assets directory (removing the duplicate hero image), and writing store release notes for users upgrading directly from `v1.0.0` to `v1.3.1`.

**Blocked by:** 02 (Bump to `v1.3.1` (`versionCode 13`) and unify store assets directory)

**Status:** done

- [x] Store listing removes retired streak terminology (`پیوستگی`, `بهترین پیوستگی`) and follows `GLOSSARY.md` and `ADR-0006` vocabulary throughout.
- [x] Store listing describes the `v1.3.1` experience accurately (Glow, `±۵` Sitting adjustments, same-day undo, full `روزنگار` with tap-to-peek, Home screen widget, Canvas Lens & Santur chime, offline backup/restore).
- [x] Store "What's New" notes summarize `v1.0.0` → `v1.3.1` in 5–6 tight pure-Persian bullets, with earlier version notes archived below for reference.
- [x] Screenshot captions in the store listing match the five-screenshot lineup (including Focus Mode halo and Home screen widget).
- [x] README includes Cafe Bazaar and Myket download links, reflects `v1.3` features accurately, and references the shared store screenshot path with the duplicate root screenshot removed.

## Comments

- Implemented on branch `feat/v1.3.1-welcome-manifesto`.
- Automated banned-word audit found 0 hits across both `docs/store/listing-fa.md` and `README.md`.
- Short description is 122 characters (within Cafe Bazaar's 126-character limit).
- Removed duplicate `docs/screenshot.png` and pointed README directly to `docs/store/assets/screenshot-02.png`.
