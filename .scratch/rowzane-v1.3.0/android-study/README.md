# Orange Lens on the M2007J20CG

This is an isolated renderer experiment for the [v1.3 spec](../spec.md). The fixture uses a different application ID, storage and notification channels. The production app can continue a Sitting independently. Keep the fixture entry point out of production. It deliberately replaces the experiment's history on each seeded launch.

## Reproduce

From the repository root, run the following in a new shell with the Android SDK and JDK configured. The script exports the v1.2 source at 9b092c2 to a new temporary directory. Use baseline in place of lens for the original UI. Install the baseline and candidate separately when comparing fresh notification defaults because they share a lab ID.

```sh
study=.scratch/rowzane-v1.3.0/android-study
lab=$(bash "$study/prepare.sh" lens) && cd "$lab" || exit 1
bun install --frozen-lockfile
cd android
./gradlew :app:assembleRelease -PsplitApks=true
apk=app/build/outputs/apk/release/app-arm64-v8a-release.apk
"$ANDROID_HOME/build-tools/37.0.0/aapt" dump badging "$apk" | head -1 | grep -F "name='ir.rowzane.app.lens'" && adb -s 3c169de6 install -r "$apk"
adb -s 3c169de6 shell am start -S -W -a android.intent.action.VIEW -d lens://pause/900 -n ir.rowzane.app.lens/ir.rowzane.app.MainActivity
```

The fixture URL takes remaining seconds. Use pause/3600 for idle, pause/2700, pause/1800 and pause/900 for quarters, and run/10 for completion. A normal launcher start retains the lab's current state. Remove only the study with `adb -s 3c169de6 uninstall ir.rowzane.app.lens`.

## Approach

One hardware-accelerated Android View draws the slit, overlapping gradients and Persian glyphs. React Native retains the controls, accessibility, layout, completion message and Focus Mode. The native view reads the current deadline to interpolate light. Only the existing App and service can change the Sitting. The view requests frames during motion and slower updates for breathing. No new rendering dependency or Android 13 shader API is involved.

## Matched device frames

| Elapsed | v1.2 fixture | Canvas |
| --- | --- | --- |
| Idle | [Before](frames/rz-baseIdle-s.png) | [After](frames/rz-idle-s.png) |
| 15 min | [Before](frames/rz-base15-s.png) | [After](frames/rz-quarter-s.png) |
| 30 min | [Before](frames/rz-base30-s.png) | [After](frames/rz-half-s.png) |
| 45 min paused | [Before](frames/rz-base45-s.png) | [After](frames/rz-final45-s.png) |
| 45 min running | [Before](frames/rz-baseRun-s.png) | [After](frames/rz-lensRun-s.png) |

The installed production Home was also observed before the study. Matched frames use the isolated package with its own empty history. The [browser reference](../prototypes/compare.html) has a more diffuse leading reflection and closer adjustment controls. Canvas reproduces the light direction, progressive fill and reflected digit color. The final spread is more concentrated on the phone.

The [silent device clip](finish.mp4) shows the final countdown and decay, cropped to Home's center and exported at 30 FPS. Use it to judge composition. Capture itself made rendering markedly slower. The [live finish](frames/rz-bloom-s.png) and [settled frame](frames/rz-settled-s.png) keep the slit in place and replace the digits with one message. The notification appeared once in the observed foreground finish.

Three rapid adjustments from 30 minutes gave [35 minutes](frames/rz-corrected-s.png). Adding five minutes during the last seconds and pausing gave [05:02](frames/rz-interrupted-s.png) past the original deadline.

## Measurements and limitations

The isolated release builds used split APKs with shrinking enabled. ARM64 was 21.15 MiB and ARM32 was 16.10 MiB, compared with 21.03 and 15.98 MiB for v1.2. Both fit the 35 and 20 MiB budgets. Both omit INTERNET. The lab fixture and signing differ from a store release. TypeScript reported no errors and Jest passed 185 tests across 28 suites, including the revised completion assertion. Jest does not exercise native drawing. Candidate builds skipped release lint.

Resource shrinking removed the URI-only reference to Santur. A keep rule alone was insufficient in this build. Referencing the raw resource ID directly and resolving its entry name retained the 122,924-byte WAV in both APKs. The bytes match the reference. Android reported a silent ongoing channel and a fresh high-importance completion channel with the lab Santur URI and a 0/38/95/45 ms pattern. Sound and vibration quality still require human judgment.

Frame samples use Android gfxinfo after a 1.5-second warmup on the USB-connected Android 12 phone. Ordinary samples start with 40 seconds left and run for nine seconds. Android reports frames for the entire app. A static frame may persist for many refreshes. Frame counts and jank percentages cannot establish a constant animation rate. The v1.2 fixture drew just nine frames in that window, one per tick, with a 32 ms p95.

| Canvas sample | Frames | Android jank | Median | p95 |
| --- | ---: | ---: | ---: | ---: |
| Running | 545 | 8.26% | 11 ms | 21 ms |
| Running repeat | 548 | 9.31% | 12 ms | 21 ms |
| Four corrections in 2.5 s | 204 | 0% | 9 ms | 13 ms |
| Countdown through bloom in 11.8 s | 1,252 | 1.20% | 12 ms | 18 ms |

Skipping every other refresh on the 120 Hz display reduced the running sample to 308 frames with 26.95% jank and 23 ms p95. The study reverts that change. The clip came from an intermediate scheduling trial with the same drawing code. Screen recording coincided with 64% jank, so the table excludes that run.

## Recommendation

Use Android Canvas for the first production implementation. It reproduces the critical geometry and light on Android 12 with a small size increase. No observed visual gap warrants a heavier renderer yet. Profile the whole-second React Native updates and GPU draw commands next. The running p95 exceeds the 16.7 ms target, so consistent 60 FPS remains unproven.

No paired 60-minute battery runs were performed. Background and locked delivery, sleep and restoration, navigation, accessibility settings, all digit transitions, undo, and rollover still need device verification. The experiment samples animator scale and window visibility. Production needs reliable Home visibility and reduced-motion handling, including the React Native fade. The fixture opts into screen awake for repeatability. These results apply only to the M2007J20CG.
