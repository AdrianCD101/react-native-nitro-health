# Development Workflow

This document lists the verification commands maintainers run for each kind of change. Run the relevant commands locally; no single test layer can validate the TypeScript facade, generated Nitro bindings, native semantic mappings, permission UI, and background delivery by itself.

## One-Time Setup

```sh
bun install
bun run codegen
cd example
bun install
bun run pod # iOS only
```

Run `bun install` again only after dependency or workspace-link changes. After codegen or native changes, run `bun install` in `example/` before rebuilding. Otherwise the example can build against a stale workspace copy and report a new native method as undefined even when generation succeeded.

## Verification Commands

All commands below already exist in the root or example package scripts.

| Purpose                                                             | Command from repository root                     |
| ------------------------------------------------------------------- | ------------------------------------------------ |
| Generate Nitro bindings, apply the Android package patch, and build | `bun run codegen`                                |
| Build package output and verify generated Android output            | `bun run build`                                  |
| Run Jest API and example tests                                      | `bun run test`                                   |
| Typecheck the package                                               | `bun run typecheck`                              |
| Typecheck the example                                               | `bun run typecheck:example`                      |
| Run both TypeScript checks                                          | `bun run typecheck && bun run typecheck:example` |
| Run Android native semantic tests                                   | `bun run test:android:native`                    |
| Run iOS native semantic tests                                       | `bun run test:ios:native`                        |
| Run lint                                                            | `bun run lint`                                   |
| Apply lint fixes                                                    | `bun run lint:fix`                               |
| Check formatting                                                    | `bun run format:check`                           |
| Apply formatting                                                    | `bun run format`                                 |
| Build and install the iOS example                                   | `cd example && bun run ios`                      |
| Install iOS pods                                                    | `cd example && bun run pod`                      |
| Build and install the Android example                               | `cd example && bun run android`                  |
| Start Metro for an installed example                                | `cd example && bun run start`                    |
| Run iOS Harness tests                                               | `bun run harness:ios`                            |
| Run Android Harness tests                                           | `bun run harness:android`                        |

Before submitting a change, the minimum repository checks are:

```sh
bun run test
bun run typecheck
bun run typecheck:example
bun run lint
bun run format:check
```

Add the platform-native, Harness, build, and device checks that match the changed behavior.

## Change Matrix

| Change                                                         | Required workflow                                                                             |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Dependencies or a new clone                                    | `bun install`                                                                                 |
| `src/specs/*.nitro.ts` or a native transport type              | Codegen workflow, native rebuilds, relevant native/Harness tests                              |
| Public facade or public TypeScript types                       | `bun run build`, Jest, both typechecks                                                        |
| Swift implementation or helper                                 | iOS native tests when pure, example relink, iOS rebuild, relevant Harness/device test         |
| Kotlin implementation or helper                                | Android native tests when pure, example relink, Android rebuild, relevant Harness/device test |
| iOS pods or native dependencies                                | `cd example && bun run pod`, then iOS rebuild                                                 |
| Example JavaScript only                                        | Jest/typecheck as relevant, then Metro Fast Refresh                                           |
| Permission, availability, observer, history, or store behavior | Native semantic tests plus Harness or manual physical-device coverage                         |
| Usage docs in `website/`                                       | Review examples against the source, then `bun run types:check` and `bun run build` in it      |
| Other documentation                                            | Review examples against `src/NitroHealth.ts`, public types, and current native outcomes       |

## Codegen Workflow

Nitrogen output under `nitrogen/generated/` is generated code. Do not edit it manually.

After changing a Nitro spec or any type used by the spec:

```sh
bun run codegen
bun run test
bun run typecheck
bun run typecheck:example
cd example
bun install
bun run pod # iOS only when generated pod inputs changed
bun run ios # or: bun run android
```

Use `bun run codegen`, not `bunx nitrogen` directly. The repository script performs this sequence:

1. Runs Nitrogen with debug logging.
2. Runs `post-script.js`, which patches the generated Android `NitroHealthOnLoad.cpp` package path.
3. Runs `bun run build`.
4. `bun run build` executes `verify-codegen.js`, package typechecking, and Bob builds.

The build guard intentionally fails when generated Android output still contains Nitrogen's default `com.margelo.nitro` package path. Re-running the repository codegen script is the fix.

Review generated diffs together with the source spec. A generated signature change must be implemented on both native platforms before the public API is considered complete.

### Native-Only Changes

No codegen is needed when the generated signature is unchanged:

```sh
bun run test:ios:native # for pure Swift semantics, when relevant
bun run test:android:native # for pure Kotlin semantics, when relevant
cd example
bun install
bun run ios # or: bun run android
```

The example relink remains necessary because its workspace dependency can otherwise point at stale library files.

### TypeScript-Only Changes

```sh
bun run build
bun run test
bun run typecheck:example
```

Use the example and Harness when a TypeScript facade change alters native calls, listener lifetime, or result mapping.

## Test Layers

### Jest

Jest is the fast public-API layer:

```sh
bun run test
```

It covers validation, pagination contracts, statistics mapping, durable change results, background observer/polling facade outcomes, per-entry permission results, writes, sleep/workout mapping, typed deletion outcomes, and the packaged mock profiles. Jest does not prove HealthKit or Health Connect behavior.

### Android Native Semantic Tests

```sh
bun run test:android:native
```

The JVM suite covers pure Kotlin semantics that do not require a live provider or permission UI:

- Health Connect availability and additional-access status mapping.
- Background/history manifest and grant-state helpers.
- Change-token and pagination-cursor validation.
- Record identity, origin metadata, delete-ID validation, and typed delete outcomes.
- Daily and general statistics bucket shaping.
- Distance/sample input conversion and platform unit rules.
- Sleep session input and flat session-envelope/stage mapping, including record-child identity.
- Workout input, elapsed/metric availability, activity portability, and mapping fidelity.
- Time-zone behavior.

Provider IPC, real permission sheets, ownership enforcement, token expiry, and process scheduling belong in Harness or manual device tests.

### iOS Native Semantic Tests

```sh
bun run test:ios:native
```

The SwiftPM/XCTest target includes pure helpers only. It covers:

- Durable change-token encoding and validation.
- Pagination cursors and daily/statistics bucket shaping.
- Stable origin and record identity metadata mapping.
- Exact deletion-count mapping and UUID parsing.
- Sleep session-envelope/stage classification with no synthetic stage.
- Workout activity portability and exact/broadened mapping.
- Sync metadata normalization and time-zone behavior.
- The days an activity summary query covers, and leaving out goals the user doesn't have.
- Which nutrients a nutrition write lacks access to.
- Menstrual flow levels, including the ones an app can't write through the library.

`Package.swift` is test-only. Consumer iOS builds still use the pod. `HKHealthStore`, authorization UI, observer server delivery, and protected-data behavior require Harness or manual device testing.

### React Native Harness

Harness executes tests inside a real React Native runtime with the Nitro module loaded:

```sh
cd example
bun run ios # or: bun run android
cd ..
bun run harness:android
bun run harness:ios
```

Harness does not build the app. Build and install it before local runs; CI supplies the built app through the Harness action. Rebuild after native or generated changes before rerunning it.

The Harness config and workflows mirror `react-native-nitro-file-manager`; keep the two repositories in sync. This repository differs only in its app names, `permissions: true` with the HealthKit authorization setup, the 30-second test timeout, a 10-minute `platformReadyTimeout`, the `patches/**` workflow trigger, and an iOS Harness build that keeps code signing on so the simulator app has its HealthKit entitlement. The CI and release workflows mirror file-manager too, except for the `Check Package` job name, which the `Protect main` ruleset requires, and file-manager's published-types and package-contents steps, which have no scripts here yet. Android uses `Pixel_10` (API 37, `pixel_10` profile), and iOS uses `iPhone 18 Pro` on iOS 27.2. Android is the default runner. Both platforms have a five-minute bridge timeout and a ten-minute platform-ready timeout, which covers the simulator or emulator boot; a fresh iOS 27 simulator in CI took over four minutes to boot. Android snapshots are enabled in CI only.

Override local device names when needed:

```sh
DEVICE_MODEL='iPhone 18 Pro Max' IOS_VERSION='27.2' bun run harness:ios
AVD_NAME='Pixel_7_API_36' DEVICE_API_LEVEL='36' DEVICE_PROFILE='pixel_7' bun run harness:android
```

On Android, Harness grants every supported dangerous permission declared by the example manifest before app startup. Its prerequisite test fails unless all positive-test permissions are granted. Positive integration tests must throw when prerequisites are unmet and must never return early as a passing result.

The iOS Harness run enables a patched XCTest permission watchdog. Before each test file, the suite requests every supported HealthKit permission; the watchdog selects every requested type and confirms the sheet, and setup fails unless every requested write permission is granted. The example app's `Request all health access` action remains available for debugging or runtimes whose HealthKit accessibility labels differ. Empty post-write reads fail as an authorization prerequisite instead of being treated as successful coverage.

#### iOS HealthKit Authorization Automation

HealthKit authorization is not a normal simulator privacy service. `xcrun simctl privacy` cannot grant or reset it, and turning access off in the Health app leaves authorization determined. A later call to `requestAuthorization()` therefore does not necessarily present the initial Health access sheet. The upstream Harness permission watchdog also searches SpringBoard for ordinary permission alerts, while the HealthKit sheet and its controls can appear in the target application's accessibility tree.

This repository patches `@react-native-harness/platform-apple@1.7.0` through Bun's `patchedDependencies`. The patch is stored at `patches/@react-native-harness%2Fplatform-apple@1.7.0.patch` and does the following:

1. Calls `resetAuthorizationStatus(for: .health)` for the target application when the XCTest agent starts. This makes HealthKit authorization undetermined again, including after permissions were disabled in the Health app.
2. Searches both the target application and SpringBoard accessibility trees.
3. Selects every requested type and confirms the sheet. On iOS 26 and earlier it selects `Turn On All` (or `Allow All`) and then taps `Allow`. On iOS 27 it selects `Select All N Topics`, scrolls to `Continue`, chooses `All Recorded Data and Future Data`, and then taps `Allow` (see "iOS 27 Authorization Sheet" below). It handles the sheet before the upstream watchdog's foreground and SpringBoard-alert checks, because the sheet sits in the target app's tree.
4. Enables Reduce Motion after simulator preparation and restores its previous value during cleanup, before shutting down a simulator started by Harness.

Harness 1.7.0 treats exit code 3 from `xcrun simctl appinfo` as "not installed", which Xcode 27 returns for a missing app, so the patch no longer carries that fix. Harness 1.5 and later include the upstream graceful XCTest shutdown and timer cleanup fixes, plus owned-process cleanup for cancelled runs. Keep the Harness packages and GitHub Actions refs on the same release.

Harness 1.7.0 ships a prebuilt XCTest agent and uses it only when the agent sources match the shipped hash. The patch changes those sources, so Harness builds the patched agent locally on the first iOS run.

The JavaScript setup is `example/__tests__/support/harnessAuthorizationSetup.ts`; its shared permission list is `example/healthPermissions.ts`. `permissions: true` in `example/rn-harness.config.mjs` starts the patched XCTest agent. The patch applies during `bun install`; do not edit `node_modules` without regenerating the Bun patch.

After changing the patch or reinstalling the dependency, rebuild the simulator XCTest agent when needed:

```sh
bunx react-native-harness xctest build --destination simulator
```

Then rebuild/install the example if application native code changed and run:

```sh
bun run harness:ios
```

Harness doesn't replace an app that is already on the simulator, even when `HARNESS_APP_PATH` points to a newer build. It then runs the new JavaScript against the old native code. After a native change, boot the simulator and install the new build first:

```sh
xcrun simctl install booted path/to/NitroHealthExample.app
```

The automation currently depends on the English accessibility labels listed in the patch. If authorization setup times out after an iOS update, inspect the XCTest agent log and the target-app/SpringBoard accessibility trees before adding labels. Do not work around the failure with conditional passing returns, `--forceExit`, or manual pre-grant instructions.

##### iOS 27 Authorization Sheet

iOS 27 splits the Health access sheet into two pages, so the iOS 26 labels no longer match. Observed on the iOS 27.0 simulator (24A434) with Xcode 27.0 (27A266a):

| Step                             | iOS 26 and earlier             | iOS 27                                                                                                                                                                  |
| -------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Select every requested type      | `Turn On All` (or `Allow All`) | `Select All N Topics`, where N counts the requested types. Its identifier is `UIA.Health.AuthSheet.AllCategoryButton`.                                                  |
| Leave the type list              | `Allow`                        | `Continue`, at the end of the scrolling list beside `Don't Allow`. It is off screen until the list scrolls.                                                             |
| Choose how much history to share | No such step                   | A second page asks "How much data would you like to share with "NitroHealthExample"?" and offers `Past 30 Days and Future Data` or `All Recorded Data and Future Data`. |
| Confirm                          | No separate step               | `Allow` on the second page. It stays disabled until a history option is chosen.                                                                                         |

After the select-all tap, the same element reads `Deselect N Topics` and keeps its identifier. Match the `Select All` label rather than the identifier, or the next watchdog pass clears the selection.

iOS ignores a tap on `Continue` that lands while the list is still scrolling, so the patch taps it again until the history page opens.

Harness chooses `All Recorded Data and Future Data` so that tests reading older samples see them. According to the sheet's text, `Past 30 Days and Future Data` shares only the last 30 days. Reads of older samples would then return no data, indistinguishable from an empty store.

After the flow completes, every write permission reports `granted` and every read permission reports `unverifiable`, as on earlier iOS versions.

The iOS Harness run intentionally does not test denied HealthKit reads or writes. HealthKit conceals read denial, making it observable only as empty data, and denied writes require a separate mutually exclusive authorization state. Denied/unavailable and callback-error branches belong in focused native tests or a future dedicated denied run rather than the positive integration suite. The shared authorization setup checks `Platform.OS` and requests HealthKit access only on iOS; there is no separate profile environment variable.

Harness filters platform-specific files by the `*.ios.harness.ts` and `*.android.harness.ts` suffixes. Since Harness 1.5, filtered files are left out of the run rather than reported as skipped. Android leaves out the iOS observer and activity-summary files; iOS leaves out the two Android-only permission/prerequisite files.

CI runs in separate `.github/workflows/harness-android.yml` and `.github/workflows/harness-ios.yml` workflows. Android pins API 36 with the Pixel 7 profile and builds the x86_64 APK. iOS runs on GitHub's `xcode-27` image with the config's default device. Android runs for relevant pull requests and `main` pushes. The iOS Harness runs only on demand through workflow dispatch; for pull requests and `main` pushes, `.github/workflows/ios-build.yml` compiles the iOS app on Xcode 26 instead.

## Manual Device Cases

Simulator/emulator checks are not sufficient for observer delivery, real permission revocation, provider history limits, or app lifecycle scheduling.

### Signed iOS Device

Use a signed physical iPhone with the HealthKit capability and background-delivery entitlement. Validate:

- `getAvailability()` and per-entry authorization results, including permanently `unverifiable` read entries.
- `getCapabilities()` returning observer mode with included background/history access.
- A build without the background-delivery entitlement still reporting observer capability, with `configureBackgroundChanges()` rejecting with `permission-required`, because iOS cannot inspect the signed entitlement directly.
- `requestAdditionalAccess('history-read')` and `'background-read'` returning `included` without a separate prompt.
- `managePermissions()` and `revokeAllPermissions()` returning the manual Health-app action; revoke access in the Health app, resume, and re-read statuses/data.
- `configureBackgroundChanges()` persistence and bootstrap restoration after an OS-terminated launch, not a user force-quit.
- A change written by another source while the app is backgrounded.
- Pending/coalesced notification retention before JavaScript subscribes, followed by a durable token drain.
- Protected-data behavior while locked (reads reject with `unavailable`), later retry, duplicate hints, and foreground catch-up.
- Per-type disable, disable-all, re-enable, listener removal, and launch with no listener yet attached.
- Nutrition with one nutrient turned off. Save a meal with sugar, then turn the app off in the Health app under Dietary Sugar > Data Sources & Access > Edit > Data Sources. `getPermissionStatuses()` reports the `nutrition` write as `not-granted`, with only `sugarGrams` `not-granted` in `nutrients`. Saving and deleting a meal without sugar still works. Saving a meal with sugar, deleting the stored one, or saving a higher version of it without sugar rejects with `permission-required`, names `sugarGrams`, and removes nothing. Harness grants every nutrient, so it can't cover this. A simulator can.
- Updating the library after it adds a nutrient. Install the example from the previous release, grant everything, then install the new build over it without asking again. `readNutrition()`, `createChangesToken("nutrition")` and `getChanges()` still work, the `nutrition` write is `not-determined`, and only entries with a new nutrient reject. `requestAuthorization()` then shows only the new nutrients. Harness resets and grants every permission, so it can't cover this. A simulator can.
- Cycling cadence on iOS 16, which can't store it. `getPermissionStatuses()` reports `unsupported`, `requestAuthorization()` asks for the other permissions only, and completes without a sheet if there are none. `saveCyclingCadence()` and `readCyclingCadence()` reject with `unsupported`. Harness runs on iOS 27, so it can't cover this.
- Workouts with distance turned off. In the Health app, turn the app off under Walking + Running Distance. Saving a run with `totalDistanceMeters` rejects with `permission-required`, names `distance` and saves nothing. Saving one without it still works. Deleting a run that has a distance rejects and removes nothing. Harness grants every write, so it can't cover this. A simulator can.
- Menstrual flow logged in the Health app. Under Cycle Tracking, log a period of several days, then a day with no flow. `readMenstrualFlow()` returns the logged days, `none` for the day without flow, and `isCycleStart` only on the first day. The library can't write `none` or a range, so Harness can't cover this. A simulator can.
- `NitroHealthIOS.readActivitySummaries()` (`Read activity rings` in the example) matching the Move, Exercise and Stand values and goals in the Fitness app, for today and for a day before a goal was changed. Repeat it on a device whose Move ring measures time instead of active energy, if you have one. Apps can't write summaries, so Harness only covers a range without any. After read access is turned off in the Health app, it returns an empty list.

A user force-quit can suppress HealthKit relaunch and is not equivalent to OS termination. True HealthKit server delivery is unavailable on Simulator.

### Android Device With Health Connect

Use a device/profile with the intended Health Connect provider and feature level. Validate:

- Available, provider-install/update recovery, service-unavailable, and unsupported availability states where devices are available.
- `not-declared`, `not-granted`, `granted`, and `unsupported` background/history capability states.
- `requestAdditionalAccess('background-read')` and `requestAdditionalAccess('history-read')` with the matching consumer manifest declarations.
- Calling `requestAuthorization()` (or `requestAdditionalAccess()` from `not-granted`) while the app is backgrounded on Android 10+ rejects promptly with `not-in-foreground` instead of hanging, and returning to the foreground and calling it again opens the Health Connect permission sheet.
- Mindfulness on a device that can't store it. An emulator with `system-images;android-34;default;arm64-v8a` is one: its SDK extension is 7, and mindfulness needs 15. `getPermissionStatuses()` reports `unsupported`, `requestAuthorization()` asks for the other permissions only, and `saveMindfulness()` and `readMindfulness()` reject with `unsupported`. The Harness emulators can store it, so they can't cover this.
- Historical reads inside and outside the default window before grant, after grant, and after revocation.
- `revokeAllPermissions()` returning `completed` on Android 9 to 13, followed by per-entry `not-granted` statuses and protected operations that reject with `permission-required`. Harness grants every permission the example declares, so it can't cover this. On Android 14+ it returns `scheduled`: statuses stay `granted` until every process of the app has ended (swipe the app away from recents with no foreground service running), then report `not-granted`.
- `managePermissions()` opening Health Connect settings.
- Workouts with distance turned off. `readWorkouts()` returns the run with `permission-required` for its distance, and saving one with `totalDistanceMeters` rejects with `permission-required` and saves nothing. Harness grants every permission the example declares, so it can't cover this.
- A run saved by another app, such as Samsung Health or Strava, showing the same distance in `readWorkouts()` as in that app, also after removing that app from Health Connect's data sources.
- App-owned scheduler behavior across backgrounding, process death, reboot, Doze, and force-stop as appropriate for the consumer scheduler.
- Record ownership and best-effort delete-by-ID outcomes using missing, foreign, parent, and record-child-derived identities.
- Durable token drain, token expiry/full resync, and concurrent foreground/background drain serialization.

Scheduling behavior belongs to the consuming application. The library reports `mode: 'polling'` and `scheduling: 'app-owned'`; it does not install WorkManager jobs.

## Consumer App Fixtures

The example app is the reference consumer configuration.

### iOS

Verify the example target includes:

- HealthKit capability.
- `NSHealthShareUsageDescription` and `NSHealthUpdateUsageDescription`.
- Background-delivery entitlement when testing observers. Observer restoration
  at launch is automatic (an Objective-C `+load` class in the pod); no AppDelegate
  call is needed.

For a physical device, open `example/ios/NitroHealthExample.xcworkspace` in Xcode, select a local signing team, and use a unique bundle identifier if needed. Do not commit local signing changes.

### Android

Verify the example manifest includes only the Health Connect permissions used by its tests, including background/history declarations when those cases are enabled. It must also include the provider package query and permission-rationale activity/alias required by Health Connect.

The library manifest contains no health data permissions. This is intentional: each consumer must declare and justify only the data types and additional access it uses.

## Before Commit

`bun install` installs the Lefthook hooks in `lefthook.yml`: pre-commit runs `oxlint` and `oxfmt` on the staged files and restages the formatting, commit-msg runs commitlint against the Conventional Commits that semantic-release reads, and pre-push runs `typecheck` and `typecheck:example`.

Review the diff for generated files, local signing changes, and unrelated formatting, then let the relevant verification commands above validate the change. Use `bun run lint:fix` for accepted lint fixes and `bun run format` only when the resulting formatting diff is intended.
