# 11: Offline JSON Backup Export and Confirmed Union-Merge Restore

**What to build:** Give users 100% offline protection against losing months of `روزنگار` proof on phone switches, resets, or reinstalls—without adding a single storage or network permission. Implement pure JSON backup export, strict validation, and union-merge restore; bridge Android's Storage Access Framework (`ACTION_CREATE_DOCUMENT` and `ACTION_OPEN_DOCUMENT`) through `PlatformEnv.backup`; and wire `پشتیبان‌گیری آفلاین` and `بازیابی از پشتیبان` inside `تنظیمات` with calm pure-Persian confirmation and error dialogs (`بازیابی` / `بستن`).

**Blocked by:** 09: Settings Screen, Notification Status, and Permission Recovery

**Status:** ready-for-agent

- [ ] Pure backup serializer exports permanent history only (`{ app: "rowzane", backupVersion: 1, exportedAt, completedDays }`, sorted and deduplicated, never transient `activeDay`) with default filename `rowzane-backup-YYYY-MM-DD.json`.
- [ ] Pure backup parser/validator validates JSON shape, `app === "rowzane"`, `backupVersion === 1`, and strict `YYYY-MM-DD` dates (rejecting malformed entries or dates strictly after tomorrow's Logical Day), and computes deduplicated union-merge plus exact `addedCount`.
- [ ] Custom Kotlin module implements SAF export (`ACTION_CREATE_DOCUMENT`, `application/json`) and import (`ACTION_OPEN_DOCUMENT`, `application/json`) exposed via `PlatformEnv.backup` (`exportJsonFile`, `pickAndReadJsonFile`) with zero new Android manifest permissions.
- [ ] Tapping `پشتیبان‌گیری آفلاین` exports the JSON file via the system picker and confirms calmly on completion (`فایل پشتیبان ذخیره شد.`), doing nothing silently if the user cancels the picker.
- [ ] Tapping `بازیابی از پشتیبان` handles every outcome cleanly in ADR-0006 voice:
  - Cancelled picker → no dialog, no state change.
  - Invalid/corrupted/non-Rowzaneh file → calm dialog `این فایل پشتیبانِ روزنه نیست.` (`فهمیدم`), local data untouched.
  - Valid file with `0` new days → calm dialog `همهٔ روزهای این پشتیبان همین حالا در روزنگارت هست.` (`فهمیدم`).
  - Valid file with `> 0` new days → confirmation dialog `${total} روز روشن در این فایل است؛ ${added} روز تازه به روزنگارت افزوده می‌شود.` with `بازیابی` / `بستن`.
- [ ] Confirming `بازیابی` merges imported dates into `completedDays` (never deleting existing local days), updates all metrics and `روزنگار` immediately, and clears any active/paused `activeDay` for today (stopping the native timer) if today is completed in the merged set.
- [ ] Pure domain tests cover serialization, validation, leap dates, future-date rejection, and union-merge; root-seam Jest tests verify all export/import/cancel/invalid/no-op/merge UI flows via in-memory `PlatformEnv.backup`; `bun run check` passes cleanly.
