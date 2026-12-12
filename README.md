# Rowzane (روزنه)

**«یک ساعت برای خودت»** — A 100% offline, single-screen, Persian-only RTL Android app that helps you dedicate one honest personal hour every day to your own side project.

No accounts, no cloud sync, no settings, no customizable timers, and zero network permissions.

## Features

- **Daily Hour (`یک ساعت خودت`)**: A fixed 60-minute daily focus goal, strictly binary (completed or incomplete).
- **Focus Mode (`هنگام نشست`)**: Dimmed dark-room UI with a warm glowing amber slit (`روزنه`) that fills right-to-left as your hour progresses.
- **Pause & Resume Across Sittings (`نشست`)**: Pause (`درنگ`) and resume (`ادامه`) throughout the day, or reset (`از نو`) if you tapped by mistake.
- **04:00 AM Logical Day (`روز روزنه`)**: Each logical day runs from `04:00` to `03:59` local time, and an active sitting stays anchored to the day it started even past `04:00`.
- **Reliable Background Timer**: Native Kotlin Foreground Service (`TimerForegroundService`) with an ongoing countdown notification and completion alert when your hour finishes.
- **Honest Metrics & Shamsi Heatmap (`روزنگار`)**:
  - **Streak (`پیوستگی`)** & **Best Streak (`بهترین`)**
  - **7-day Calibration Period (`سنجش روند`)** transitioning into **Annualized Pace (`روند سالانه`)**
  - **Shamsi Heatmap (`روزنگار`)**: Right-to-left, Saturday-first Shamsi calendar grid
- **Offline & Private**: Local persistence via `react-native-mmkv` and zero network permissions (`INTERNET` and `ACCESS_NETWORK_STATE` are absent from the release APK).

## Tech Stack

- **React Native** (`0.89.0`, TypeScript, Hermes, New Architecture)
- **Local Storage**: `react-native-mmkv`
- **Vector Graphics**: `react-native-svg`
- **Native Android**: Kotlin Foreground Service & subtle OS-native tap haptics (`RowzaneTimerModule`)
- **Typography**: Bundled `Vazirmatn-FD-NL`

## Getting Started

### Prerequisites

- Node.js `>= 22.11.0` (or Bun)
- Android Studio / Android SDK (`minSdk 24`, `targetSdk 37`)

### Install & Run

```sh
bun install
bun run android
```

### Run Tests & Checks

```sh
bun run test
bun run typecheck
```

### Build Release APKs

To sign release builds with your own keystore, copy `android/keystore.properties.example` to `android/keystore.properties` and configure your signing credentials:

```sh
cp android/keystore.properties.example android/keystore.properties
bun run android:apk
```

Per-ABI release APKs (`arm64-v8a` and `armeabi-v7a`) will be generated under `android/app/build/outputs/apk/release/`.

## License

This project is licensed under the [MIT License](LICENSE).
