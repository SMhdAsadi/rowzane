# 01: Glow (`فروغ`) Persian Shamseh emblem & tier card warmth

**What to build:** Replace the bare circular `GlowOrb` across every surface with the selected silhouette-progressing Persian Shamseh (`شمسه`) vector from `.scratch/rowzane-v1.4.0/prototypes/shamseh.html`, add subtle tier-responsive Glow card warmth + larger Shamseh on `RooznegarScreen` (keeping Home calm), update Welcome’s Glow visual anchor, update Android widget drawables, and sync `docs/index.html` SVGs (also fixing its two `ADR-0006` vocabulary slips).

**Blocked by:** Visual selection of the Shamseh design in `.scratch/rowzane-v1.4.0/prototypes/shamseh.html`

**Status:** done

- [x] Winning Shamseh variation across all five tiers (`خاموش`, `سوسو`, `گرم`, `فروزان`, `تابان`) is locked and recorded under `## Comments`.
- [x] `src/components/GlowOrb.tsx` renders the five static Shamseh silhouettes cleanly at both compact (`18–20px` on Home) and hero (`32–48px` on `RooznegarScreen` / Guide) sizes via a `size` prop, with zero continuous animation.
- [x] `RooznegarScreen` displays a larger (`~32–36px`) Shamseh emblem and subtle tier-responsive warm card background/border accent for `گرم`, `فروزان`, and `تابان`, while `HomeProofCard` remains restrained for Focus Mode calm.
- [x] Welcome manifesto’s Glow card (`فروغ، نه زنجیرهٔ شکننده`) includes a subtle Shamseh visual anchor without crowding the 4-card layout.
- [x] Android widget vector drawables (`android/app/src/main/res/drawable/widget_orb_{unlit,spark,warm,glowing,radiant}.xml`) match the chosen Shamseh silhouettes cleanly at `16–24dp`.
- [x] `docs/index.html` Glow preview, tier chips, and interactive slider use the matching Shamseh SVGs, and the two `ADR-0006` slips (`شروع`, `زمان`) in its FAQ copy are replaced with pure Persian equivalents.
- [x] Automated checks (`bun run typecheck`, `bun run lint`, `bun run test`) pass.

## Comments

- **Locked design:** Study C (`مسیر ج · شمسهٔ گُلبرگی` — Illuminated Petaled Shamseh) selected from `.scratch/rowzane-v1.4.0/prototypes/shamseh.html`: muted circle + 4 cardinal dots (`خاموش`) → 4-petal spark (`سوسو`) → layered 4+4 petals (`گرم`) → layered 8+8 petals (`فروزان`) → 12+12 petal gilded Shamseh medallion with 12 outer beads (`تابان`).
- **Verification:** `tsc --noEmit`, `eslint .`, Jest (`29/29` suites, `194/194` tests), and Gradle `:app:testDebugUnitTest` (compiling all 5 updated `VectorDrawable` XMLs) all passed.
