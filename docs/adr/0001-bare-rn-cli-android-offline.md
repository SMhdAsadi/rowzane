# Bare React Native CLI for an Offline Android-Only App

We scaffolded Rowzaneh with Bare React Native CLI (TypeScript) targeting Android (`minSdk 24`, `targetSdk 37`, `arm64-v8a` + `armeabi-v7a` splits) with no `INTERNET` permission in release builds. Local Persian app stores (Cafe Bazaar, Myket) reward small APKs and transparent minimal permissions, and Bare CLI avoids Expo runtime overhead and config-plugin indirection when tuning Gradle splits and shrinking.

## Considered Options

- **Expo (Prebuild / CNG)**: Faster asset and splash ergonomics, rejected because of baseline APK size overhead and indirection around Android-only Gradle customization.
- **Native Kotlin/Compose**: Smallest possible binary, rejected because React Native ships v1 much faster using existing team experience.
