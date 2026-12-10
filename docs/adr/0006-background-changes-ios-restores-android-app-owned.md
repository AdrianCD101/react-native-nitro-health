# iOS observers restore themselves at launch; Android scheduling belongs to the app

Background changes use one portable workflow (**Changes tokens** plus `getChanges`), with delivery reported as a capability. **iOS** uses HealthKit observer queries with background delivery. The library persists the observer configuration and re-registers it at launch from an Objective-C `+load` class, so delivery after the OS terminated the app works with no consumer setup beyond the entitlement. **Android** has no Health Connect change observer, so the library reports `{ mode: 'polling', scheduling: 'app-owned' }` and installs no WorkManager jobs. The app already has its own scheduler (WorkManager, an Expo background task) and its own network and retry policy. A job installed by the library would race the app's drain on the same token and couldn't know what to do with the changes.

## Considered Options

- **Manual bootstrap, `NitroHealthRegisterPersistedObservers()` called from the AppDelegate** (#59, "no hidden startup hooks"): dropped in #110. The consumer-facing header failed to build under `use_frameworks!`, and the goal became zero consumer setup.
- **C `__attribute__((constructor))`** (#110): dropped in #118. `-ObjC` doesn't pull a C constructor out of the static archive, so restoration in 0.3.0 silently never ran. Only an ObjC class with `+load` is reliably linked. Don't convert it to a Swift static initializer or a C constructor.
- **A library-scheduled Android poll for parity with iOS:** rejected for the reason above.
