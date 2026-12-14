# 01: Native Stack Navigation Shell and Shared App State

**What to build:** Introduce native stack navigation (React Navigation v7 native stack backed by `react-native-screens` v4, per ADR-0008) and lift shared persisted state, clock ticking, and timer orchestration so multiple screens observe the same live `PlatformEnv` state without duplicate subscriptions. Update the Home Quiet Header to display `روزنه` and today's Shamsi date at the RTL start and a single quiet Settings icon button at the RTL end (with no redundant Heatmap icon), dimmed to `30%` opacity and disabled during Focus Mode (`هنگام نشست`). Keep all existing `1.0.0` Home behaviors and root-seam tests green with native RTL transitions and hardware Back support.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] App mounts a typed native-stack navigator (no bottom tab bar) with native RTL transitions, Android `targetSdk 37` Predictive Back support, and dark-room background matching `#0E1014`.
- [ ] Shared persisted state, clock reconciliation, and timer actions are accessible across stack screens from a single root-level state provider wired to `PlatformEnv`.
- [ ] Home Quiet Header displays `روزنه` and today's Shamsi date at the RTL start and a single quiet Settings button at the RTL end; tapping Settings is disabled while a Sitting (`نشست`) is running (`Focus Mode`) and enabled when idle, paused, or completed.
- [ ] Standard Jest setup mocks `react-native-screens` cleanly so existing root-seam `<App env={env} />` integration tests pass without internal module mocks.
- [ ] `bun run check` (`tsc --noEmit`, `eslint`, and `jest`) passes cleanly.
