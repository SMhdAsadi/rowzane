# 05: Capture five fresh `v1.3.1` store screenshots

**What to build:** Replace the outdated `v1.1.0` screenshots with five crisp, realistic screenshots captured from the verified `v1.3.1` build on the Android emulator and stored in the shared store assets directory for Cafe Bazaar, Myket, and the GitHub README.

**Blocked by:** 01 (Refresh Welcome manifesto for `v1.3.1`), 02 (Bump to `v1.3.1` (`versionCode 13`) and unify store assets directory), 04 (Verify direct `v1.0.0` → `v1.3.1` upgrade on Android emulator)

**Status:** done

- [x] Screenshot 1 (Home / Idle): shows realistic warm Glow (`فروغ`), Lifetime Total (`مجموعِ تو`), and the 1-month proof card in RTL.
- [x] Screenshot 2 (Focus Mode / `هنگام نشست`): captured at roughly 43% progress (~34 minutes remaining) so the Amber Slit halo clearly illuminates the rolling digits and `±۵` buttons are visible.
- [x] Screenshot 3 (`روزنگار کامل`): shows the split-month Shamsi grid with realistic completed and missed days plus Glow (`فروغ`).
- [x] Screenshot 4 (Live notification): shows the ongoing countdown notification with the `درنگ` action clearly visible.
- [x] Screenshot 5 (Home screen widget): shows the Android Home screen widget with Glow and today's Daily Hour state on the launcher.
- [x] All five screenshots are visually inspected for clean framing, legible typography, and consistent status bar styling, and saved under the shared store assets directory (replacing old files).

## Comments

- Captured all 5 raw screenshots on `emulator-5554` (`Slim_Pixel`, API 34, Android Demo Mode `9:00` / `100%`) from release `v1.3.1` (`versionCode=13`) seeded via offline backup restore (`38` Completed Days, `فروغ ۸۲٪`, `۳۸ ساعت`, `۲۹۲ ساعت در سال`).
- `screenshot-02.png` captured at **`۳۴:۱۷`** (~42.9% progress) with Amber Slit halo clearly illuminating the rolling digits.
- `screenshot-04.png` captured in dark mode with Airplane mode ON showing the offline Internet tile and expanded `درنگ` notification action.
- `screenshot-05.png` captured in dark mode on a clean empty launcher page with zero unrelated/debug icons.
- Composed all 5 as 1080×1920 posters in `docs/store/assets/` using bundled `Vazirmatn-FD-NL` fonts via headless Chrome (matching the existing store style).
