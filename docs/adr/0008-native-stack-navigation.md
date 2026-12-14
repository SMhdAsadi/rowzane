# React Navigation Native Stack for Multi-Surface Navigation

Rowzaneh `1.1.0` uses `@react-navigation/native` + `@react-navigation/native-stack` backed by `react-native-screens` v4 (without `react-native-gesture-handler` or `react-native-reanimated`) for its 4-screen flow (Welcome, Home, `روزنگار`, and `تنظیمات`). Delegating stack management to Android native Fragments provides hardware-accelerated RTL slide transitions, Android `targetSdk 37` Predictive Back edge-swipe gestures, accessibility focus isolation, and underlying screen state preservation without hand-rolling navigation lifecycle edge cases.

## Considered Options

- **Zero-dependency custom React state stack + `BackHandler`**: Zero extra native footprint and no Jest screen mock, rejected because hand-rolling Predictive Back, RTL transition isolation, touch blocking, and scroll/state preservation re-invents a fragile subset of `native-stack`.

## Consequences

- Release AAB declares zero additional Android permissions (`react-native-screens` requires none) and adds a modest minified footprint (~300–500 KB).
- Jest root integration tests mock `react-native-screens` cleanly so `PlatformEnv`-injected full-app tests remain fast and deterministic.
