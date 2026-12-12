# 03: Production Launcher and Store Icon

**What to build:** Replace the placeholder adaptive icon (`ic_launcher_foreground.xml`) with production-grade Rowzaneh artwork refining the existing dark-room (`#0E1014`) + warm amber horizontal light-slit (`#F2A93B`, `روزنه`) concept, and export the matching `512×512` Cafe Bazaar store icon.

**Blocked by:** None (can start immediately)

**Status:** open

- [x] Refine the dark-room amber light-slit (`روزنه`) mark with proper Android Adaptive Icon safe-zone geometry (keyline within the center 66dp of the 108dp canvas), balanced depth/glow, and crisp rendering at small launcher sizes.
- [x] Update `ic_launcher_foreground.xml`, `ic_launcher_background.xml`, adaptive icon XMLs (`mipmap-anydpi-v26`), monochrome themed icon layer (Android 13+), and legacy `mipmap-mdpi` through `mipmap-xxxhdpi` PNGs (`ic_launcher.png` and `ic_launcher_round.png`).
- [x] Export a matching full-bleed `512×512` 32-bit PNG store icon (strictly square with **no** baked-in rounded corners, borders, or drop shadows, per Cafe Bazaar's Pishkhan rules) and save it in a clean, reusable store-assets folder (e.g. `docs/store/cafe-bazaar/`).
- [ ] Visually verify the launcher icon on Android (circle, squircle, and rounded-square masks) to confirm no clipping or awkward framing.
