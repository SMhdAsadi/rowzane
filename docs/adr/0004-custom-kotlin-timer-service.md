# Custom Kotlin Timer Foreground Service and OS-Native Haptics

We implement the active timer Foreground Service, OS chronometer notification, completion alert, and subtle tap haptics (`HapticFeedbackConstants`) in a small custom Kotlin native module instead of pulling in `@notifee/react-native` and a haptics library. This eliminates Room/WorkManager AAR overhead, guarantees completion chimes fire even if Android kills the JS process, avoids hidden manifest permissions, and respects system touch-feedback settings.

## Considered Options

- **`@notifee/react-native` + `react-native-haptic-feedback`**: Mature JS API, rejected due to ~1–2 MB transitive native bloat and requiring a JS headless task to manage the foreground service.
