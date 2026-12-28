# Core API models cross-platform intent; platform-only features live in named platform namespaces

The `NitroHealth` API is designed from what the user is trying to do on both platforms, not from HealthKit or Health Connect method names. When both platforms mean the same thing, it is one normalized method. When they get there differently or report different things, it is one method with typed capabilities or discriminated outcomes (for example `completed | user-action-required`). The core API never silently coerces, no-ops, returns fake success, or makes the caller check `Platform.OS` to understand a result. A feature with no meaningful counterpart on the other platform goes in an explicit platform namespace, `NitroHealthIOS` or `NitroHealthAndroid`, exported from the package root (`NitroHealthAndroid` doesn't exist yet; the first Android-only feature creates it). Calling it on the wrong platform rejects; it never does nothing. It moves into `NitroHealth` once the other platform gains a credible counterpart. Values that don't port on otherwise shared samples stay as `metadata.ios` / `metadata.android` fields.

## Consequences

- **Platform-scoped write fields:** `metadata.ios` and `metadata.android` are validated in JS on both platforms and applied only on their own. The scope name makes the drop explicit, so it isn't a silent no-op, and one payload can serve both platforms without `Platform.OS`.
- **One-platform permissions:** `NitroHealthIOS.requestAuthorization` accepts iOS-only permissions and every portable one, because HealthKit shows a sheet per request and an app that needs both should show only one. `NitroHealth.requestAuthorization` rejects iOS-only permissions.
- **Workout names:** a workout's `displayName` is one field on writes and reads, although Health Connect stores a title and HealthKit a brand name. Apps show it as the workout's name either way, and separate fields would make every app check both. The docs say that on iOS it can be a brand for workouts saved by other apps.

## Considered Options

- **Shared methods with per-platform meaning** (the 0.x API, replaced in #64; audit in #62): `getRequestStatusForAuthorization()` meant "all granted?" on Android but "would a prompt appear?" on iOS, some Android calls threw, and acknowledgement calls silently did nothing. Rejected because callers could not trust a shared result without knowing the platform.
- **`/ios` and `/android` package subpaths** (the earlier plan in #36): rejected in favour of root-exported namespaces. They are easier to discover and need no extra `exports` entries with dual ESM/CommonJS type wiring.
