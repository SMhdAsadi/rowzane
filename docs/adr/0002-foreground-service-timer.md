# Foreground Service for Active Timer Reliability

While a Sitting is running, Rowzaneh runs an Android Foreground Service with a low-priority ongoing notification and fires a completion alert with sound and vibration at 60 minutes. A pure one-shot `AlarmManager` notification is frequently delayed or dropped by aggressive battery savers on Xiaomi/MIUI, Samsung, and Huawei devices common in Iran, and requires Android 12+ `SCHEDULE_EXACT_ALARM` user-settings friction.

## Considered Options

- **One-shot scheduled local notification (`AlarmManager`)**: Cleaner notification shade while running, rejected due to unreliable delivery under Doze/OEM killers and exact-alarm permission friction.
- **In-memory JS interval only**: Fails whenever the app is backgrounded or killed.
