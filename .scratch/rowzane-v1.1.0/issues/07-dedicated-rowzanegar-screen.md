# 07: Dedicated Rowzanegar Screen (Metrics, Plain-Sight Rules, Separated-Month Heatmap)

**What to build:** Build the dedicated `روزنگار` (Proof & Horizon) screen navigated from Home's bottom card so long-term proof has generous breathing room and every rule is explained in plain sight with zero hidden tap-to-explain dialogs. Display `پیوستگی` (with muted `بهترین`) beside Lifetime Total (`مجموعِ تو`), the full-width `روند سالانه` / `سنجش روند` card with a plain-language caption underneath, the horizontally scrollable separated-month Shamsi Heatmap with visual gaps between months (`مهر`, `آبان`, `آذر`), weekday anchors (`ش`, `د`, `چ`, `ج`), and legend, plus the visible `04:00` Logical Day note.

**Blocked by:** 01: Native Stack Navigation Shell and Shared App State, 05: Split-Month Shamsi Heatmap Engine and Lifetime Total, 06: Home Dynamic Bottom Anchor (7-Day Strip to Cohesive 1-Month Card)

**Status:** ready-for-agent

- [ ] Tapping Home's bottom proof card opens `روزنگار` with an RTL back button and `روزنگار` header; tapping Back or using Android system Back returns smoothly to Home.
- [ ] Top summary row displays two equal cards: `پیوستگی` (with muted `بهترین: X روز` when strictly higher) and `مجموعِ تو` (`X ساعت` in warm amber, with subtitle `از <Shamsi start date>` when `X > 0` or `نخستین روزنه‌ات را امروز روشن کن` when `X === 0`).
- [ ] Full-width `روند سالانه` card shows either `سنجش روند (X از ۷ روز)` or `X ساعت در سال` (plus `C از W روز گذشته` pill) with a calm plain-language Persian explanation directly underneath—removing legacy hidden tap-to-open metric/about info dialogs.
- [ ] Full Shamsi Heatmap renders horizontally scrollable separated Shamsi month blocks (newest month anchored on the RTL right edge) with a clear visual gap between months, Shamsi month headers above each block, fixed `ش / د / چ / ج` weekday anchors on the right edge, and a concise legend (`روشن`, `امروز`, `خالی`).
- [ ] A quiet visible note below the Heatmap states the `04:00` Logical Day (`روز روزنه`) boundary in pure Persian (zero banned ADR-0006 loanwords such as `ثبت`).
- [ ] Root-seam Jest tests verify navigation from Home to `روزنگار` and back, Day-0 empty states, populated metrics (`پیوستگی`, `بهترین`, `مجموعِ تو`, `روند سالانه`), and separated Shamsi month rendering; `bun run check` passes cleanly.
