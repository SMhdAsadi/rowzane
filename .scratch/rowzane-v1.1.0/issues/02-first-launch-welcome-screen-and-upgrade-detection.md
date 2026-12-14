# 02: First-Launch Welcome Screen and 1.0.0 Upgrade Detection

**What to build:** Add the single-page pure-Persian Welcome manifesto (`هر روز یک ساعت، فقط برای خودت.`) shown once on fresh installs so new users immediately understand why Rowzaneh is not a regular timer before seeing the countdown, while existing `1.0.0` users upgrading to `1.1.0` skip it automatically with zero data loss. Tapping `وارد روزنه شو` persists onboarding completion and resets the navigation stack to Home; opening the same manifesto in read-only mode later (from Settings) displays a back header instead of resetting the stack.

**Blocked by:** 01: Native Stack Navigation Shell and Shared App State

**Status:** ready-for-agent

- [ ] Persisted state backward-compatibly supports `welcomeShown`; when loading a `1.0.0` state without `welcomeShown`, any existing user footprint (`completedDays` non-empty, `activeDay` present, or `notificationPrePromptShown` true) automatically normalizes `welcomeShown` to `true` without losing any history.
- [ ] Fresh installs launch onto the Welcome screen displaying the glowing amber slit emblem, `روزنه`, headline `هر روز یک ساعت، فقط برای خودت.`, calm subtitle, the three core contract principles (60-minute complete Daily Hour, `04:00` Logical Day for late-night work, 100% offline ownership), and primary button `وارد روزنه شو`—all audited against ADR-0006 banned loanwords.
- [ ] Tapping `وارد روزنه شو` persists `welcomeShown: true` and resets navigation to Home so pressing Android Back exits the app instead of returning to Welcome.
- [ ] Subsequent launches and upgraded `1.0.0` installs open directly onto Home without flashing Welcome.
- [ ] The manifesto component also supports a reusable read-only `Rules` presentation with an RTL back button for Settings navigation.
- [ ] Pure persistence tests and root-seam Jest tests verify fresh launch, completion reset, returning launch, and `1.0.0` upgrade skip; `bun run check` passes cleanly.
