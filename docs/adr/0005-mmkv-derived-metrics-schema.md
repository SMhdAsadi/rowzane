# MMKV Persistence with Gregorian Logical-Day Keys and Purely Derived Metrics

We persist state synchronously via `react-native-mmkv` using a minimal versioned schema (`completedDays: string[]` of local ISO Gregorian `"YYYY-MM-DD"` Logical Day keys plus `activeDay`) and derive Glow, Lifetime Total, Calibration Progress, Annualized Pace, and the Heatmap purely from `completedDays`. Storing Gregorian keys avoids Jalaali leap-year arithmetic bugs in date-diff logic while Shamsi conversion stays strictly a display concern, and deriving all metrics eliminates denormalized counter drift.

## Considered Options

- **`AsyncStorage` with cached streak/pace counters**: Simpler initial code, rejected due to async hydration flicker on cold start and risk of counter drift across day boundaries.
- **Storing Shamsi date keys directly**: Matches UI display, rejected because Gregorian ISO dates make day-difference arithmetic trivial and immune to calendar edge cases.
