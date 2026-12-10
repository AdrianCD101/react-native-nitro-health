# Testing

The test layers and when to run each are in `DEVELOPMENT.md` › Test Layers.

Where this repo departs from the `build-nitro-modules` skill: it keeps **native unit tests** (the JVM suite under `android/src/test`, and XCTest through the test-only `Package.swift`) alongside Harness. Their job is deterministic edge cases that a real health store can't reproduce: data shapes only other apps can write (for example a malformed blood-pressure correlation), DST and time-zone boundaries, and corrupt or foreign cursors and tokens. Put pure helper logic there. Use Harness for behaviour that needs the real store, permissions, or the React Native runtime.
