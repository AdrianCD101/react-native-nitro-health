# Every failure is a HealthError with a stable code

Every `NitroHealth` method fails with a `HealthError`, and apps branch on its `code`, never on its `message`. A code means the same on both platforms. Adding a code is a minor change; renaming or removing one is breaking.

Nitro passes only text across the native boundary, and each platform wraps that text differently: an `NSError` description on iOS, a printed stack trace on Android, and a method-name prefix for errors thrown before the promise exists. Swift and Kotlin errors therefore put the code in their message as a `[NitroHealth:<code>]` tag, and the TypeScript facade (ADR-0005) reads the tag in one place. A native error without a tag becomes `platform-error`, with the original error as its `cause`.

Native code gives four platform errors a code of their own, because an app can act on them: missing HealthKit authorization and a Health Connect `SecurityException` are `permission-required`, and missing or locked HealthKit data is `unavailable`.

Outcomes an app expects in normal use, such as a declined permission or an expired **Changes token**, stay typed results rather than errors.

## Considered Options

- **Parse the platforms' own messages:** rejected because their wording changes with the OS version and language.
- **Return a result union from every method:** rejected because it makes every caller handle failures that only a bug or a locked device can cause.
