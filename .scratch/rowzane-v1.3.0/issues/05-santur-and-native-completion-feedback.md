# 05: Santur and native completion feedback

**What to build:** Deliver one recognizable native completion notification when Android permits, whether Home is visible, backgrounded or the phone is locked.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Bundle only the 122,924-byte Santur chime within the 500 KiB budget. Verify that both shrunk release APKs retain the reference audio and that Android can resolve the sound URI.
- [x] Default new completion channels to Santur and a gentle double pulse. Preserve existing channel choices, including silence, vibration and blocking. Use notification-level sound and vibration on Android 7.0 and 7.1.
- [x] Keep ongoing notifications silent and vibration-free. Honor notification permissions and system settings. Remove the extra foreground completion pulse and prevent duplicate playback.
- [x] Exercise competing service, alarm and App completion requests and verify a single alert for one deadline. Check that stopping a Sitting before its deadline prevents a stale alert.
- [x] On the M2007J20CG record the actual channel settings and observed foreground, background and locked-screen delivery, sound and vibration. Distinguish configured defaults from feedback actually heard or felt.
