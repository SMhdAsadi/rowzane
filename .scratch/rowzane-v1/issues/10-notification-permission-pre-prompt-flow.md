# 10: Notification Permission Pre-Prompt Flow

**What to build:** Build trust on Android 13+ (API 33+) by never ambushing the user with Android's raw system notification dialog. On the user's first tap of `آغاز` when `POST_NOTIFICATIONS` is not yet granted and the pre-prompt has not been shown before, display a warm, pure-Persian explanation modal (`پایان یک ساعت را یادآوری کنیم؟`) first; only invoke the system permission request if the user chooses `یادآوری کن`, and start the Sitting smoothly either way without ever nagging again.

**Blocked by:** 02: Sitting Start, Pause, Resume, and Timestamp Persistence

**Status:** ready-for-agent

- [ ] On Android 13+ when `POST_NOTIFICATIONS` is not granted and `notificationPrePromptShown` is `false` in MMKV, tapping `آغاز` opens a calm dark-themed modal with title `پایان یک ساعت را یادآوری کنیم؟`, body `هنگامی که گوشی را کنار می‌گذاری، روزنه در پس‌زمینه می‌شمارد و پایان یک ساعت با زنگی آرام آگاهت می‌کند.`, primary button `یادآوری کن`, and muted button `بماند`.
- [ ] Tapping `یادآوری کن` sets `notificationPrePromptShown = true` in MMKV, requests Android's native `POST_NOTIFICATIONS` permission via the `PlatformEnv` permissions seam, and starts the Sitting immediately afterward regardless of whether the user allows or denies the system dialog.
- [ ] Tapping `بماند` sets `notificationPrePromptShown = true` in MMKV, dismisses the modal without invoking the system permission prompt, and starts the Sitting immediately.
- [ ] On subsequent taps of `آغاز`, on Android `< 13`, or when `POST_NOTIFICATIONS` is already granted, the pre-prompt is skipped completely and the Sitting starts directly.
- [ ] Root-seam Jest tests cover first-tap accept flow, first-tap `بماند` flow, system-deny non-nagging on second start, and skip behavior when already granted or below Android 13.
- [ ] `bunx tsc --noEmit` and `bun run test` pass cleanly.
