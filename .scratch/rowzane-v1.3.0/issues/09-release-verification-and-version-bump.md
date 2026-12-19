# 09: Release verification and version bump

**What to build:** Prepare the integrated v1.3.0 Android release with verified Home behavior, native feedback, offline operation and recorded release measurements.

**Blocked by:** 05: Santur and native completion feedback, 06: Interruptions, restoration and Logical Day rollover, 07: Accessibility and reduced motion, 08: Performance and battery optimization

**Status:** ready-for-agent

- [ ] Bump Android release metadata to 1.3.0 with an incremented version code. Build both ARM release APKs with shrinking enabled and verify installable production identity, Android 7.0 support and exclusion of study-only fixtures.
- [ ] Run the project’s automated checks and regression suite. Verify timer credit, persistence, backup, Glow, widget synchronization, screen-awake behavior and Logical Day rollover.
- [ ] Use only the physical M2007J20CG running Android 12 for Android acceptance. Record build and settings, matched Home frames, live finish, interruptions, restoration, accessibility and notification results. Preserve existing user data and active Sittings.
- [ ] Compare ARM64 and ARM32 sizes against 21.03 and 15.98 MiB respectively. Target about 35 MiB ARM64 and at most 20 MiB ARM32. Review above 35 MiB ARM64 or 23 MiB ARM32. Verify packaged Santur and absence of INTERNET in both release manifests.
- [ ] Review final frame pacing and battery evidence against the spec. Record failures, unverified behavior and missing measurements explicitly before reporting release readiness.
