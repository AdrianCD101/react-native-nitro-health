# Testing

The test layers and when to run each are in `DEVELOPMENT.md` › Test Layers.

**Native unit tests** (the JVM suite under `android/src/test`, and XCTest through the test-only `Package.swift`) cover deterministic edge cases that a real health store can't reproduce: data shapes only other apps can write (for example a malformed blood-pressure correlation), DST and time-zone boundaries, and corrupt or foreign cursors and tokens. **Harness** covers behaviour that needs the real store, permissions, or the React Native runtime. A pure helper that Harness can exercise gets a Harness test.
