# 01: Quiet Shell, Shamsi Header, and Idle Daily Hour

**What to build:** Launch Rowzaneh into its single-screen, dark-room Persian RTL experience (`#0E1014`, `Vazirmatn-FD-NL`) displaying the Quiet Header (`روزنه` at the RTL start and today's Shamsi date such as `۱۹ آذر` at the RTL end), the idle `۶۰:۰۰` Daily Hour countdown in tabular Persian numerals, and the warm amber `آغاز` primary button. Establish the single root `PlatformEnv` seam (clock, synchronous MMKV storage adapter, native timer/permission hooks), the curated pure-Persian copy module, and the zero-dependency Jalaali calendar utility so every subsequent ticket builds vertically on top of it.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] App renders a single non-scrolling dark-room screen (`#0E1014` background, `#F3F4F6` primary text, `#8A909E` muted text, `#F2A93B` accent) using bundled `Vazirmatn-FD-NL` font weights with zero app bar, menu, or settings icon.
- [ ] Quiet Header displays `روزنه` at the RTL start and today's Shamsi date formatted in Persian digits and month name (e.g. `۱۹ آذر`) computed from the `04:00` Logical Day (`روز روزنه`) boundary.
- [ ] Focus Core displays `۶۰:۰۰` in Persian digits with `tabular-nums` enabled and a single primary `آغاز` button (amber fill, dark text), with no reset action visible in idle state.
- [ ] Zero-dependency Gregorian↔Jalaali converter accurately formats Shamsi dates across standard and leap years (`1399`, `1403`, `1404`) and maps weekdays with Saturday (`شنبه`) as day `0`.
- [ ] Root `PlatformEnv` boundary wraps clock, MMKV storage, native timer/haptics, and permission hooks with production defaults; root-seam Jest tests verify the idle screen and Shamsi date rendering using an in-memory `PlatformEnv`.
- [ ] `bunx tsc --noEmit` and `bun run test` pass cleanly.
