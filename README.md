# react-native-nitro-health

Cross-platform HealthKit and Health Connect access for React Native, built with Nitro Modules.

[![Version](https://img.shields.io/npm/v/react-native-nitro-health.svg)](https://www.npmjs.com/package/react-native-nitro-health)
[![Downloads](https://img.shields.io/npm/dm/react-native-nitro-health.svg)](https://www.npmjs.com/package/react-native-nitro-health)
[![License](https://img.shields.io/npm/l/react-native-nitro-health.svg)](https://github.com/AdrianCD101/react-native-nitro-health/blob/main/LICENSE)

## Requirements

- React Native 0.76 or newer
- `react-native-nitro-modules` 0.37.2 or newer
- Node.js 18 or newer
- iOS 16 or newer
- Android 9 (API 28) or newer with Health Connect available

## Installation

```sh
bun add react-native-nitro-health react-native-nitro-modules
```

Rebuild the native application after installation. Import the runtime and all public types from the package root:

```ts
import { NitroHealth, type HealthPermission, type StepSample } from "react-native-nitro-health";
```

### Public package surface

The package root exports `NitroHealth`, `NitroHealthIOS` for features that only iOS has, the `HealthError` class, and consumer-facing types only. Native transport types named `Native*`, the generated `NitroHealthSpec`, generated Nitro files, and internal mapping helpers are not public exports.

Package entry points are intentionally restricted to:

- `react-native-nitro-health`
- `react-native-nitro-health/jest/mock`
- `react-native-nitro-health/jest/setup`
- `react-native-nitro-health/package.json`

There are no iOS, Android, `src`, spec, or other platform subpath imports. Consumer workflows use capabilities and tagged results instead of importing a platform implementation. The exception is `NitroHealthIOS`, whose methods reject with `unsupported` on Android.

## Availability And Recovery

`getAvailability()` is synchronous and returns a discriminated value. A recovery action exists only when the current unavailable state can be addressed by installing or updating the Android Health Connect provider.

```ts
import { NitroHealth } from "react-native-nitro-health";

const availability = NitroHealth.getAvailability();

if (availability.status === "unavailable") {
  if (availability.reason === "provider-install-or-update-required") {
    const recovery = await NitroHealth.performAvailabilityRecovery(availability.recovery);

    if (recovery.status === "user-action-required") {
      // The provider store opened. The user still needs to install or update it.
    }
  } else {
    // reason is 'not-supported' or 'service-unavailable'.
  }
}
```

The availability shapes are:

```ts
type HealthAvailability =
  | { status: "available" }
  | {
      status: "unavailable";
      reason: "not-supported" | "service-unavailable";
    }
  | {
      status: "unavailable";
      reason: "provider-install-or-update-required";
      recovery: { kind: "install-or-update-provider" };
    };
```

`performAvailabilityRecovery()` returns either `{ status: 'user-action-required', destination: 'provider-store' }` or `{ status: 'unavailable', reason: 'no-recovery-action' | 'destination-unavailable' }`. Opening the store is not proof that the provider was installed; call `getAvailability()` again when the app resumes.

On iOS, unsupported devices return `not-supported` and there is no install recovery action.

## Capabilities

Use `getCapabilities()` for workflows whose implementation differs by platform. Do not branch on `Platform.OS`.

```ts
const capabilities = await NitroHealth.getCapabilities();

if (capabilities.status === "unavailable") {
  console.log(capabilities.availability.reason);
} else {
  console.log(capabilities.backgroundRead, capabilities.historyRead);

  if (capabilities.backgroundChanges.mode === "observer") {
    // The system can wake the app and emit change hints.
    console.log(capabilities.backgroundChanges.frequencies);
  } else {
    // The app schedules its own polling.
    console.log(capabilities.backgroundChanges.scheduling); // always 'app-owned'
  }
}
```

Background changes are one of:

- `observer`: system observer hints, frequencies `immediate`, `hourly`, `daily`, and `weekly`, with normal read authorization covering background reads. iOS reports this capability whenever HealthKit is available; configuration rejects if the host lacks the required background-delivery entitlement.
- `polling`: the consumer app owns scheduling and separately checks background-read access.

`backgroundRead` and `historyRead` are the access to reads in the background and to data older than the default history window. Both use these states:

- `included`: included in normal read authorization.
- `unsupported`: the health service cannot provide the access.
- `not-declared`: the Android manifest permission is missing.
- `not-granted`: the permission is declared but has not been granted.
- `granted`: the additional Android permission is granted.

Request optional access only when its capability is `not-granted`:

```ts
const capabilities = await NitroHealth.getCapabilities();

if (capabilities.status === "available" && capabilities.backgroundRead === "not-granted") {
  const result = await NitroHealth.requestAdditionalAccess("background-read");
  console.log(result.access, result.status);
}

if (capabilities.status === "available" && capabilities.historyRead === "not-granted") {
  const result = await NitroHealth.requestAdditionalAccess("history-read");
  console.log(result.access, result.status);
}
```

`requestAdditionalAccess()` returns `{ access, status }` after the request, or an `unavailable` result carrying health availability. Android opens permission UI only from `not-granted`, and rejects if no foreground Activity is available to host the prompt; `not-declared`, `unsupported`, and already granted states return without prompting. Both access types return `included` on iOS.

## Permissions

Supported data types are `steps`, `heart-rate`, `blood-pressure`, `blood-glucose`, `body-temperature`, `respiratory-rate`, `body-fat`, `lean-body-mass`, `basal-body-temperature`, `resting-heart-rate`, `heart-rate-variability`, `distance`, `active-energy-burned`, `hydration`, `floors-climbed`, `oxygen-saturation`, `height`, `vo2-max`, `sleep`, `body-mass`, `workout`, and `nutrition`. Read permissions additionally accept the statistics-only energy types `basal-energy-burned` and `total-energy-burned` (see [Basal and Total Energy](#basal-and-total-energy)); write permissions for them are rejected in JS. On iOS, `NitroHealthIOS.requestAuthorization()` also accepts `activity-summary` (see [Activity Summaries](#activity-summaries)).

### Authorization

Authorization results contain one status entry per requested permission, preserving input order. There is no aggregate granted, denied, partial, or prompt-status result.

```ts
import { NitroHealth, type HealthPermission } from "react-native-nitro-health";

const permissions: HealthPermission[] = [
  { accessType: "read", dataType: "steps" },
  { accessType: "read", dataType: "sleep" },
  { accessType: "write", dataType: "workout" },
];

const before = await NitroHealth.getPermissionStatuses(permissions);

if (before.status === "unavailable") {
  console.log(before.availability.reason);
} else {
  for (const entry of before.statuses) {
    console.log(entry.permission.accessType, entry.permission.dataType, entry.status);
  }
}

const authorization = await NitroHealth.requestAuthorization(permissions);

if (authorization.status === "completed") {
  for (const entry of authorization.statuses) {
    if (entry.status === "granted") {
      continue;
    }

    // Handle this specific permission's not-granted, not-determined, or
    // unverifiable state in app UI.
    console.log(entry.permission, entry.status);
  }
}
```

Per-entry statuses are `granted`, `not-granted`, `not-determined`, and `unverifiable`.

- Android reports `granted` or `not-granted` when Health Connect is available. Health Connect does not distinguish a denial from access that was never requested.
- HealthKit never discloses read authorization, so every iOS read entry is `unverifiable`, before and after authorization. iOS write entries can be `granted`, `not-granted`, or `not-determined`.
- When health data is unavailable, `getPermissionStatuses()` and `requestAuthorization()` return `status: 'unavailable'`, include the typed `availability`, and mark every requested entry `unverifiable`.
- On Android, `requestAuthorization()` rejects with `not-in-foreground` if missing permissions require the Health Connect prompt while the app has no foreground Activity; a later foreground call can present the prompt normally.

On Android, a missing read permission causes reads to reject with `permission-required` (see [Error Handling](#error-handling)). On iOS, reads reject the same way until authorization has been requested at least once; after the user responds, a denied HealthKit read resolves with empty results because denial is indistinguishable from no data. Missing write permission is detectable and rejects on both platforms.

### Manage And Revoke

Permission-management methods report whether the operation completed, is scheduled, or still requires the user. Their result shape provides the workflow; no platform check is needed.

```ts
const management = await NitroHealth.managePermissions();

if (management.status === "user-action-required") {
  if (management.action.kind === "opened") {
    // Android Health Connect settings opened.
  } else {
    // Explain how to open Health app > Sharing > Apps on iOS.
  }
}

const revocation = await NitroHealth.revokeAllPermissions();

if (revocation.status === "completed") {
  // Android 9 to 13 revoked the app's Health Connect permissions directly.
} else if (revocation.status === "scheduled") {
  // Android 14+ revokes the permissions once every process of the app has ended.
} else if (revocation.status === "user-action-required") {
  // iOS requires manual revocation in the Health app.
}
```

Every `user-action-required` result carries a typed action:

```ts
type HealthPermissionAction =
  | { kind: "opened"; destination: "health-connect-settings" }
  | { kind: "manual"; destination: "health-app-permissions" };
```

Both methods can return `{ status: 'unavailable', availability }`. `managePermissions()` opens Health Connect settings on Android and returns a stable manual Health-app destination on iOS. On Android 9 to 13, `revokeAllPermissions()` completes directly. On Android 14 and later it returns `{ status: 'scheduled' }`: Android revokes the permissions only once every process of the app has ended, so `getPermissionStatuses()` keeps reporting `granted` until then, and a running foreground service postpones the revocation. Use `managePermissions()` when the user needs the permissions revoked immediately. HealthKit does not provide direct all-permission revocation, so iOS returns the `manual` action — its `user-action-required` result never carries `kind: 'opened'`. Use the `destination` literal to select localized instructions rather than checking the platform.

Re-read permission statuses and perform a full data resync after a material permission change. Cached data and change tokens do not prove current authorization.

### Consumer Configuration

On iOS, enable the HealthKit capability and add usage descriptions to the consumer app's `Info.plist`:

```xml
<key>NSHealthShareUsageDescription</key>
<string>Explain the user-visible feature that reads health data.</string>
<key>NSHealthUpdateUsageDescription</key>
<string>Explain the user-visible feature that writes health data.</string>
```

On Android, the consumer app must declare every Health Connect data permission it requests. The library deliberately does not add health data permissions to its own manifest.

| Data type                | Read permission                                         | Write permission                                         |
| ------------------------ | ------------------------------------------------------- | -------------------------------------------------------- |
| `steps`                  | `android.permission.health.READ_STEPS`                  | `android.permission.health.WRITE_STEPS`                  |
| `distance`               | `android.permission.health.READ_DISTANCE`               | `android.permission.health.WRITE_DISTANCE`               |
| `active-energy-burned`   | `android.permission.health.READ_ACTIVE_CALORIES_BURNED` | `android.permission.health.WRITE_ACTIVE_CALORIES_BURNED` |
| `basal-energy-burned`    | `android.permission.health.READ_BASAL_METABOLIC_RATE`   | Not supported                                            |
| `total-energy-burned`    | `android.permission.health.READ_TOTAL_CALORIES_BURNED`  | Not supported                                            |
| `hydration`              | `android.permission.health.READ_HYDRATION`              | `android.permission.health.WRITE_HYDRATION`              |
| `floors-climbed`         | `android.permission.health.READ_FLOORS_CLIMBED`         | `android.permission.health.WRITE_FLOORS_CLIMBED`         |
| `heart-rate`             | `android.permission.health.READ_HEART_RATE`             | `android.permission.health.WRITE_HEART_RATE`             |
| `blood-pressure`         | `android.permission.health.READ_BLOOD_PRESSURE`         | `android.permission.health.WRITE_BLOOD_PRESSURE`         |
| `blood-glucose`          | `android.permission.health.READ_BLOOD_GLUCOSE`          | `android.permission.health.WRITE_BLOOD_GLUCOSE`          |
| `body-temperature`       | `android.permission.health.READ_BODY_TEMPERATURE`       | `android.permission.health.WRITE_BODY_TEMPERATURE`       |
| `respiratory-rate`       | `android.permission.health.READ_RESPIRATORY_RATE`       | `android.permission.health.WRITE_RESPIRATORY_RATE`       |
| `body-fat`               | `android.permission.health.READ_BODY_FAT`               | `android.permission.health.WRITE_BODY_FAT`               |
| `lean-body-mass`         | `android.permission.health.READ_LEAN_BODY_MASS`         | `android.permission.health.WRITE_LEAN_BODY_MASS`         |
| `basal-body-temperature` | `android.permission.health.READ_BASAL_BODY_TEMPERATURE` | `android.permission.health.WRITE_BASAL_BODY_TEMPERATURE` |
| `resting-heart-rate`     | `android.permission.health.READ_RESTING_HEART_RATE`     | `android.permission.health.WRITE_RESTING_HEART_RATE`     |
| `heart-rate-variability` | `android.permission.health.READ_HEART_RATE_VARIABILITY` | Not supported                                            |
| `oxygen-saturation`      | `android.permission.health.READ_OXYGEN_SATURATION`      | `android.permission.health.WRITE_OXYGEN_SATURATION`      |
| `height`                 | `android.permission.health.READ_HEIGHT`                 | `android.permission.health.WRITE_HEIGHT`                 |
| `vo2-max`                | `android.permission.health.READ_VO2_MAX`                | `android.permission.health.WRITE_VO2_MAX`                |
| `sleep`                  | `android.permission.health.READ_SLEEP`                  | `android.permission.health.WRITE_SLEEP`                  |
| `body-mass`              | `android.permission.health.READ_WEIGHT`                 | `android.permission.health.WRITE_WEIGHT`                 |
| `workout`                | `android.permission.health.READ_EXERCISE`               | `android.permission.health.WRITE_EXERCISE`               |
| `nutrition`              | `android.permission.health.READ_NUTRITION`              | `android.permission.health.WRITE_NUTRITION`              |

One `nutrition` permission covers every nutrition field. On iOS it fans out to the individual dietary quantity-type authorizations (one system-sheet row per nutrient), and `getPermissionStatuses` folds the write states worst-of: any denied nutrient reports `not-granted` for the whole grant.

Undeclared Health Connect permissions do not appear in the system permission sheet and cannot be granted. The Android privacy-policy rationale activity and provider package query are also consumer-app responsibilities; see `example/android/app/src/main/AndroidManifest.xml` for a complete reference.

Background and extended-history declarations are documented in [Background Synchronization](#background-synchronization).

## Raw Sample Model

Every raw sample returned by a `read*` method or a change upsert has required `identity`, `origin`, and `recordingMethod` fields plus optional `device` provenance and optional time-zone fields.

### Time Zone

Every write input accepts an optional `timeZone` (IANA identifier, e.g. `'Asia/Tokyo'`); omitted means the device's current zone at write time. Android stores it as the record's zone offset, resolved per instant — an interval crossing a DST shift gets differing start and end offsets. iOS stores the identifier itself as `HKMetadataKeyTimeZone` on every write. Invalid identifiers (including fixed offsets like `'+01:00'`) reject.

Reads surface what the store retains, never a fabricated value:

- `zoneOffset?` — portable UTC offset (e.g. `"+09:00"`, always `"+00:00"` rather than `"Z"`). Android returns the record's stored offset (the start offset for intervals); iOS derives it from the stored zone name at the sample's start date. Absent when the writer stored no zone.
- `timeZone?` — the IANA zone name, only available from HealthKit and only when the writer attached one. Always absent on Android, whose store keeps offsets only.

Change upserts reuse the same sample types, so both fields ride along in change tracking automatically.

### Data Origin

```ts
interface HealthDataOrigin {
  identifier: string;
  displayName?: string;
}
```

`origin.identifier` is the stable application identifier supplied by the health service: an iOS bundle identifier or Android package name. `origin.displayName` is a human-readable app name when available. HealthKit supplies the source name; Health Connect currently supplies only the package name, so Android `displayName` is normally absent.

Do not use a display name as a database key. Use `origin.identifier` for stable source grouping.

`NitroHealth.ownOrigin` exposes the calling application's own origin synchronously — the same identity the health service records for this app's writes — for "is this sample mine?" comparisons and for composing identifier lists for [origin filtering](#origin-filtering).

### Device Provenance

`origin` identifies the application that recorded a sample and is always assigned by the native health service. The optional `device` sibling describes the physical hardware asserted to have generated it:

```ts
interface HealthDeviceInfo {
  type?: HealthDeviceType;
  manufacturer?: string;
  model?: string;
}
```

Health Connect supplies `metadata.device`, including a stable device category, while HealthKit supplies `HKDevice.manufacturer` and `HKDevice.model` but no canonical category. Consequently, `device.type` is normally absent on iOS. The supported categories are `unknown`, `watch`, `phone`, `scale`, `ring`, `head-mounted`, `fitness-band`, `chest-strap`, and `smart-display`; future or unsupported Health Connect categories fold to `unknown`.

Every top-level save input accepts optional `device` provenance. Android preserves type, manufacturer, and model; a missing Android type becomes `unknown` when manufacturer or model provides useful provenance. An unknown-only Android device is omitted, whether it came from an explicit `{ type: 'unknown' }` input or from Health Connect's internal placeholder for an active or automatic record. iOS preserves manufacturer and model but cannot preserve the portable type, so a type-only device is omitted on iOS. `origin` is not writable and still identifies the app performing the save, even when that app imports data from another sensor.

`device` is omitted when the service exposes no useful projected fields. Android flattened heart-rate readings and sleep stages inherit their parent record's device. An iOS sleep session applies one supplied device to the envelope and every independently stored stage. Device values are caller-asserted provenance, not verified or stable identifiers: do not infer a missing type from model text or use manufacturer/model as a database key.

### Recording Method

`recordingMethod` describes how a sample was captured. Read samples always include it; write inputs may omit it, which requests `unknown`.

| Public value             | Meaning                       | Health Connect read/write mapping                 | HealthKit write mapping                | HealthKit read mapping                         |
| ------------------------ | ----------------------------- | ------------------------------------------------- | -------------------------------------- | ---------------------------------------------- |
| `manual`                 | User-entered data             | `RECORDING_METHOD_MANUAL_ENTRY` exactly           | `HKMetadataKeyWasUserEntered = true`   | `true` -> `manual`                             |
| `actively-recorded`      | User-initiated capture        | `RECORDING_METHOD_ACTIVELY_RECORDED` exactly      | No `HKMetadataKeyWasUserEntered` value | Not distinguishable; false/absent -> `unknown` |
| `automatically-recorded` | Passive capture               | `RECORDING_METHOD_AUTOMATICALLY_RECORDED` exactly | No `HKMetadataKeyWasUserEntered` value | Not distinguishable; false/absent -> `unknown` |
| `unknown`                | No more specific method known | `RECORDING_METHOD_UNKNOWN` exactly                | No `HKMetadataKeyWasUserEntered` value | false/absent -> `unknown`                      |

Health Connect therefore preserves all four public values on writes and reads. HealthKit only exposes positive manual-entry metadata: `false`, an absent key, or any active/automatic write reads as `unknown`. Omitting `recordingMethod` from any save input defaults to `unknown`; on iOS, requested `actively-recorded` and `automatically-recorded` also degrade to stored `unknown`.

### Record And Child Identity

```ts
type HealthSampleIdentity =
  | { kind: "record"; id: string }
  | {
      kind: "record-child";
      id: string;
      record: { kind: "record"; id: string };
    };
```

- `record` identifies an independently deletable native record.
- `record-child` identifies one flattened reading or stage owned by a parent record. Its `id` can be synthetic and unstable; `record` is the parent record identity.
- Android heart-rate readings and sleep stages are record children because Health Connect stores several readings or stages inside one record.
- iOS HealthKit samples are independently deletable records.

Use the identity tag rather than parsing an ID:

```ts
const { samples } = await NitroHealth.readHeartRate(query);

for (const sample of samples) {
  if (sample.identity.kind === "record") {
    console.log("deletable sample", sample.identity.id);
  } else {
    console.log("child", sample.identity.id, "parent", sample.identity.record.id);
  }

  console.log("recorded by", sample.origin.identifier);
}
```

Selecting a child sample's `identity.record` for deletion explicitly selects its whole parent. That removes every child reading or stage in the parent, not just the selected child.

## Reading Data

All raw reads return `{ samples, nextCursor? }`. Every listed sample also includes the common required `identity`, `origin`, and `recordingMethod` fields and may include `device`, `zoneOffset`, and `timeZone` (see [Time Zone](#time-zone)).

| Method                     | Data-specific sample fields                                                       |
| -------------------------- | --------------------------------------------------------------------------------- |
| `readSteps`                | `startDate`, `endDate`, `count`                                                   |
| `readDistance`             | `startDate`, `endDate`, `distanceMeters`, `scope`                                 |
| `readActiveEnergyBurned`   | `startDate`, `endDate`, `kilocalories`                                            |
| `readHydration`            | `startDate`, `endDate`, `milliliters`                                             |
| `readFloorsClimbed`        | `startDate`, `endDate`, `floors`                                                  |
| `readBodyMass`             | `date`, `kilograms`                                                               |
| `readHeartRate`            | `date`, `bpm`                                                                     |
| `readBloodPressure`        | `date`, `systolicMmHg`, `diastolicMmHg`                                           |
| `readBloodGlucose`         | `date`, `millimolesPerLiter`                                                      |
| `readBodyTemperature`      | `date`, `celsius`                                                                 |
| `readRespiratoryRate`      | `date`, `breathsPerMinute`                                                        |
| `readBodyFat`              | `date`, `percentage`                                                              |
| `readLeanBodyMass`         | `date`, `kilograms`                                                               |
| `readBasalBodyTemperature` | `date`, `celsius`                                                                 |
| `readRestingHeartRate`     | `date`, `bpm`                                                                     |
| `readHeartRateVariability` | `date`, `milliseconds`, `method`                                                  |
| `readOxygenSaturation`     | `date`, `percentage`                                                              |
| `readHeight`               | `date`, `meters`                                                                  |
| `readVo2Max`               | `date`, `millilitersPerKilogramPerMinute`                                         |
| `readSleepSamples`         | tagged session-envelope or stage fields                                           |
| `readWorkouts`             | workout duration, activity, labels, and metric availability                       |
| `readNutrition`            | `startDate`, `endDate`, plus optional `foodName`, `mealType`, and nutrient fields |

`readNutrition` returns one sample per eating event with the optional fields `foodName`, `mealType`, `energyKilocalories`, `proteinGrams`, `totalCarbohydrateGrams`, `totalFatGrams`, `dietaryFiberGrams`, `sugarGrams`, and `sodiumMilligrams`; absent nutrients are omitted, never zero-filled. Android maps a Health Connect `NutritionRecord` one-to-one. iOS reads food `HKCorrelation`s, so dietary samples written by other apps outside a correlation are not visible to this read. Water is never part of a nutrition entry; `hydration` remains the only water API.

`floors-climbed` is the portable API name. Android values come from Health Connect floors climbed; iOS values come from HealthKit flights climbed and are exposed unchanged as `floors`. A flight and a building floor are not guaranteed to be physically equivalent.

```ts
const page = await NitroHealth.readSteps({
  startDate: new Date("2026-01-01T00:00:00.000Z"),
  endDate: new Date("2026-01-02T00:00:00.000Z"),
  limit: 100,
  ascending: true,
});

for (const sample of page.samples) {
  console.log(sample.count, sample.identity, sample.origin, sample.device, sample.recordingMethod);
}
```

`startDate` is inclusive and `endDate` is exclusive. `limit` defaults to 1000 and `ascending` defaults to `true`. An empty successful query returns `samples: []` without `nextCursor`.

### Pagination

Pass the opaque `nextCursor` back to the same read with the same range and sort direction:

```ts
let cursor: string | undefined;

do {
  const page = await NitroHealth.readSteps({
    startDate,
    endDate,
    limit: 500,
    ascending: true,
    cursor,
  });

  await store(page.samples);
  cursor = page.nextCursor;
} while (cursor !== undefined);
```

Cursors are platform-specific, method-specific, query-specific, and short-lived. Do not parse, construct, transfer, or persist them. Invalid or foreign cursors reject with `invalid-cursor`.

Android heart-rate and sleep reads page by parent Health Connect record. One record can flatten to multiple returned samples, so a page can contain more samples than `limit`. iOS limits independent samples directly. In either case, `nextCursor` is present whenever another page remains.

### Origin Filtering

Every raw `read*` query accepts an optional `origins` filter restricting results to samples recorded by specific applications:

```ts
// Only samples this app wrote — the one portable spelling:
const mine = await NitroHealth.readSteps({ startDate, endDate, origins: "own-app" });

// Only samples from specific apps, by platform-native identifier:
const own = NitroHealth.ownOrigin;
const observed = await NitroHealth.readSteps({ startDate, endDate });
const otherApps = new Set(
  observed.samples.map((s) => s.origin.identifier).filter((id) => id !== own.identifier),
);
const theirs = await NitroHealth.readSteps({ startDate, endDate, origins: [...otherApps] });
```

The filter is include-only and applies to raw reads exclusively — `readStatistics`, `readHeartRateStatistics`, change tracking, and deletes do not accept it.

Identifiers are platform-native values: a bundle identifier on iOS, a package name on Android. The same third-party app has a different identifier on each platform, so identifiers are never portable — obtain them from `origin.identifier` on samples read on the same platform, or from `NitroHealth.ownOrigin`, and store any persisted filter preferences per platform. `origins: 'own-app'` is the only portable spelling and never touches an identifier.

An identifier that matches no data source yields empty results rather than an error — indistinguishable from that app having recorded no data in the range, and the same outcome a wrong-platform identifier or typo produces. An empty `origins` array throws. Duplicate identifiers are collapsed; order does not matter.

Pagination cursors bind the origins filter that produced them: resuming a cursor with a different `origins` value (including adding or removing the filter) rejects with an invalid-cursor error, the same as changing the date range. On Android, cursors created by library versions before origin filtering are also rejected — cursors are short-lived by contract and must never be persisted. Data sources that first appear between pages may contribute samples to later pages, just as newly written samples can.

To exclude an origin instead, read unfiltered and drop samples by `sample.origin.identifier` — Health Connect has no native exclude filter, so the library does not offer one.

### Distance Scope

Distance results state what activity coverage the native record represents:

```ts
type DistanceScope = "walking-running" | "activity-unspecified";
```

HealthKit uses the walking/running distance quantity, so iOS raw samples and statistics return `scope: 'walking-running'`. A Health Connect `DistanceRecord` does not preserve that distinction, so Android raw samples and statistics return `scope: 'activity-unspecified'`. Do not compare or merge cross-platform distance totals without considering the scope.

### Blood Pressure

One `BloodPressureSample` always carries both values in millimeters of mercury:

```ts
interface BloodPressureSample extends HealthSample {
  date: Date;
  systolicMmHg: number;
  diastolicMmHg: number;
  metadata?: {
    android?: {
      bodyPosition?: "unknown" | "standing-up" | "sitting-down" | "lying-down" | "reclining";
      measurementLocation?:
        | "unknown"
        | "left-wrist"
        | "right-wrist"
        | "left-upper-arm"
        | "right-upper-arm";
    };
  };
}
```

Android maps a Health Connect `BloodPressureRecord` one-to-one. On iOS a reading is stored as an `HKCorrelation` containing separate systolic and diastolic `HKQuantitySample` members: `saveBloodPressure()` writes the correlation and both members in one atomic call, `readBloodPressure()` returns one sample per correlation, and `identity` is the correlation record on both platforms (`kind: 'record'`). Other HealthKit consumers can see the member samples as individual systolic/diastolic readings — that is how HealthKit models blood pressure, not a duplicate write.

A malformed third-party correlation (missing or duplicated member samples) rejects the read rather than fabricating a value. Deletion by identity or time range removes the correlation together with the member samples this app wrote. Health Connect's `bodyPosition` and `measurementLocation` have no HealthKit counterpart, so they live under the typed `metadata.android` scope instead of portable top-level fields. Android reads and change upserts return both values, including explicit `unknown`; omitted write values use Health Connect's `*_UNKNOWN` constants. iOS omits this metadata and ignores Android-scoped write fields. Blood pressure statistics are not supported by `readStatistics()` yet.

```ts
await NitroHealth.saveBloodPressure([
  {
    date: new Date(),
    systolicMmHg: 118,
    diastolicMmHg: 76,
    metadata: {
      android: {
        bodyPosition: "sitting-down",
        measurementLocation: "left-upper-arm",
      },
    },
  },
]);
```

### Blood Glucose

One `BloodGlucoseSample` carries the concentration in millimoles per liter (multiply by 18.0182 for mg/dL):

```ts
interface BloodGlucoseSample extends HealthSample {
  date: Date;
  millimolesPerLiter: number;
  metadata?: {
    android?: {
      specimenSource?:
        | "unknown"
        | "interstitial-fluid"
        | "capillary-blood"
        | "plasma"
        | "serum"
        | "tears"
        | "whole-blood";
      mealType?: "unknown" | "breakfast" | "lunch" | "dinner" | "snack";
      relationToMeal?: "unknown" | "general" | "fasting" | "before-meal" | "after-meal";
    };
    ios?: {
      mealTime?: "preprandial" | "postprandial";
    };
  };
}
```

Android maps a Health Connect `BloodGlucoseRecord` one-to-one; iOS stores an `HKQuantitySample` in a composed mmol/L unit, so neither platform converts the value in JavaScript. Their nonportable fields live under typed platform scopes: Health Connect exposes `specimenSource`, `mealType`, and `relationToMeal`, while HealthKit exposes only `mealTime`. Android reads and change upserts return all three Android values, including explicit `unknown`; omitted Android write values use Health Connect's `*_UNKNOWN` constants. iOS returns `metadata.ios` only when HealthKit stored its meal-time key. Each platform ignores the other platform's explicitly scoped write fields. Blood glucose statistics are not supported by `readStatistics()`.

```ts
await NitroHealth.saveBloodGlucose([
  {
    date: new Date(),
    millimolesPerLiter: 4.9,
    metadata: {
      android: { relationToMeal: "fasting", specimenSource: "capillary-blood" },
      ios: { mealTime: "preprandial" },
    },
  },
]);
```

### Body Temperature

One `BodyTemperatureSample` carries the reading in degrees Celsius (°F = °C × 9/5 + 32):

```ts
interface BodyTemperatureSample extends HealthSample {
  date: Date;
  celsius: number;
  metadata?: BodyTemperatureMetadata;
}

type AndroidBodyTemperatureMeasurementLocation =
  | "unknown"
  | "armpit"
  | "finger"
  | "forehead"
  | "mouth"
  | "rectum"
  | "temporal-artery"
  | "toe"
  | "ear"
  | "wrist"
  | "vagina";

type IOSBodyTemperatureSensorLocation =
  | "other"
  | "armpit"
  | "body"
  | "ear"
  | "finger"
  | "gastro-intestinal"
  | "mouth"
  | "rectum"
  | "toe"
  | "ear-drum"
  | "temporal-artery"
  | "forehead";
```

Android maps a Health Connect `BodyTemperatureRecord` one-to-one; iOS stores an `HKQuantitySample` in `HKUnit.degreeCelsius()`. Measurement location is preserved through typed platform scopes because the native value sets overlap but are not identical: use `metadata.android.measurementLocation` for Health Connect and `metadata.ios.sensorLocation` for HealthKit. Omitted Android values use `unknown`; omitted iOS values attach no sensor-location metadata. Body temperature statistics are not supported by `readStatistics()`.

```ts
await NitroHealth.saveBodyTemperature([
  {
    date: new Date(),
    celsius: 37.2,
    metadata: {
      android: { measurementLocation: "mouth" },
      ios: { sensorLocation: "mouth" },
    },
  },
]);
```

### Respiratory Rate

One `RespiratoryRateSample` carries the reading in breaths per minute:

```ts
interface RespiratoryRateSample extends HealthSample {
  date: Date;
  breathsPerMinute: number;
}
```

Android maps a Health Connect `RespiratoryRateRecord` one-to-one (its `rate` field is already breaths per minute); iOS stores an `HKQuantitySample` in `count/min`, so neither platform converts the value in JavaScript. Respiratory rate statistics are not supported by `readStatistics()`.

### Body Fat

One `BodyFatSample` carries the reading in percent of total body mass:

```ts
interface BodyFatSample extends HealthSample {
  date: Date;
  percentage: number;
}
```

HealthKit stores body fat as a fraction (0-1); Health Connect stores 0-100. The JS surface is always 0-100 — iOS converts natively on read and write, so the same save round-trips to the same value on both platforms. Body fat statistics are not supported by `readStatistics()` (Health Connect exposes no aggregate metrics for `BodyFatRecord`).

### Lean Body Mass

One `LeanBodyMassSample` carries the reading in kilograms:

```ts
interface LeanBodyMassSample extends HealthSample {
  date: Date;
  kilograms: number;
}
```

Android maps a Health Connect `LeanBodyMassRecord` one-to-one; iOS stores an `HKQuantitySample` in kilograms, so neither platform converts the value in JavaScript. Lean body mass statistics are not supported by `readStatistics()`.

### Basal Body Temperature

One `BasalBodyTemperatureSample` carries the reading in degrees Celsius (°F = °C × 9/5 + 32):

```ts
interface BasalBodyTemperatureSample extends HealthSample {
  date: Date;
  celsius: number;
  metadata?: BodyTemperatureMetadata;
}
```

Android maps a Health Connect `BasalBodyTemperatureRecord` one-to-one; iOS stores an `HKQuantitySample` in `HKUnit.degreeCelsius()`. It uses the same typed `BodyTemperatureMetadata` contract as body temperature for reads, writes, and change upserts. Basal body temperature statistics are not supported by `readStatistics()`.

### VO2 Max

One `Vo2MaxSample` carries the reading in milliliters of oxygen per kilogram of body mass per minute:

```ts
interface Vo2MaxSample extends HealthSample {
  date: Date;
  millilitersPerKilogramPerMinute: number;
  metadata?: {
    android?: {
      measurementMethod?:
        | "other"
        | "metabolic-cart"
        | "heart-rate-ratio"
        | "cooper-test"
        | "multistage-fitness-test"
        | "rockport-fitness-test";
    };
    ios?: {
      testType?:
        | "max-exercise"
        | "prediction-sub-max-exercise"
        | "prediction-non-exercise"
        | "prediction-step-test";
    };
  };
}
```

Android maps a Health Connect `Vo2MaxRecord` one-to-one (its `vo2MillilitersPerMinuteKilogram` field is the same unit); iOS stores an `HKQuantitySample` in `ml/(kg·min)`, so neither platform converts the value in JavaScript. Their nonportable classifications remain separate: Health Connect's `measurementMethod` names a test protocol, while HealthKit's `HKMetadataKeyVO2MaxTestType` names a measurement class. Android reads and change upserts always return `metadata.android.measurementMethod`, including `other`; omitted Android writes use `other`. iOS returns `metadata.ios` only when HealthKit stored its test-type key, and omitted iOS writes attach no test type. Writing `prediction-step-test` requires iOS 26 or later. Each platform ignores the other platform's explicitly scoped write field. VO2 max statistics are not supported by `readStatistics()`.

```ts
await NitroHealth.saveVo2Max([
  {
    date: new Date(),
    millilitersPerKilogramPerMinute: 44,
    metadata: {
      android: { measurementMethod: "multistage-fitness-test" },
      ios: { testType: "max-exercise" },
    },
  },
]);
```

### Heart Rate Variability

`readHeartRateVariability()` returns `method: 'sdnn'` on iOS and `method: 'rmssd'` on Android. SDNN and RMSSD are different, non-comparable measures. Never mix samples with different `method` values in one average, chart, or trend. HRV is read-only because there is no portable value to write.

### Sleep Records

`readSleepSamples()` returns one flat tagged array. It preserves complete session envelopes separately from explicit stage intervals:

```ts
const { samples } = await NitroHealth.readSleepSamples({ startDate, endDate });

for (const sample of samples) {
  if (sample.kind === "session-envelope") {
    console.log(sample.startDate, sample.endDate, sample.stageData);
    // stageData: 'reported' | 'not-reported'
  } else {
    console.log(sample.startDate, sample.endDate, sample.stage);
    if (sample.identity.kind === "record-child") console.log(sample.identity.record);
  }
}
```

A session envelope has `kind: 'session-envelope'`, bounds, `stageData`, and — on Android, when stored — `metadata: { android: { title, notes } }`. It does not have a `stage`. A stage has `kind: 'stage'`, bounds, and `stage`; parent ownership is encoded by a `record-child` identity.

- Android returns one record-identity envelope for every `SleepSessionRecord`, followed by its record-child stages. `stageData` is `reported` when explicit stages exist and `not-reported` when none exist.
- iOS returns every HealthKit `inBed` interval as a session envelope and every other sleep category interval as an independent stage record. HealthKit does not link stages to their envelope, so iOS envelopes always carry `stageData: 'not-reported'` and only appear when the source app wrote an in-bed interval — stage-only apps produce no envelope.
- A session without stages remains only a session envelope. Nitro Health does not manufacture a synthetic `asleep` stage, and it does not reconstruct sessions from loose iOS stages.

Stages normalize to `awake`, `awake-in-bed`, `asleep`, `asleep-core`, `asleep-deep`, `asleep-rem`, `out-of-bed`, or `unknown`.

### Workouts

Workout reads preserve availability and mapping fidelity instead of collapsing platform differences into optional numbers:

```ts
const { samples: workouts } = await NitroHealth.readWorkouts({
  startDate,
  endDate,
  limit: 50,
  ascending: false,
});

for (const workout of workouts) {
  console.log(workout.elapsedDurationSeconds);

  if (workout.activeDurationSeconds.status === "available") {
    console.log(workout.activeDurationSeconds.value);
  }

  if (workout.activity.status === "known") {
    console.log(workout.activity.type, workout.activity.portability, workout.activity.mapping);
  } else {
    console.log("unknown native activity");
  }

  console.log(workout.displayName);
  console.log(workout.totalDistanceMeters, workout.totalActiveEnergyBurnedKilocalories);
}
```

`elapsedDurationSeconds` is always wall-clock `endDate - startDate`. `activeDurationSeconds` is pause-aware when reported. HealthKit returns it as `available`; the Health Connect exercise-session record does not expose it, so Android returns `unsupported`.

`activity` is either `{ status: 'unknown' }` or a known activity with:

- `type`: the normalized `WorkoutActivityType`.
- `portability`: `portable` when the normalized value is also accepted for cross-platform writes, otherwise `read-only`.
- `mapping`: `exact` when the normalized type preserves native meaning, or `broadened` when a more specific native activity was folded into a broader type such as treadmill running to `running`.

Unknown or future native activity values remain explicitly `unknown`; they are not silently converted to `other`.

`displayName` is the name the saving app gave the workout. Health Connect stores it as the session title. HealthKit has no title and keeps it as the workout's brand name, so for iOS workouts saved by other apps it can be a brand, such as the studio that ran a class. `origin` says which app saved the workout.

`activeDurationSeconds`, `totalDistanceMeters`, and `totalActiveEnergyBurnedKilocalories` are `HealthMetricValue` values:

```ts
type HealthMetricValue =
  | { status: "available"; value: number }
  | { status: "not-reported" }
  | { status: "unsupported" };
```

On iOS, total distance and active energy are `available` when the workout reports them and `not-reported` otherwise. Android currently returns `unsupported` for both exercise-session totals.

### Activity Summaries

On iOS, `NitroHealthIOS.readActivitySummaries()` reads the user's Activity rings and the Move, Exercise and Stand goals they already have, so your app doesn't need to ask for a second set. Health Connect has no goals, so on Android every `NitroHealthIOS` method rejects with `unsupported`:

```ts
import { Platform } from "react-native";
import { NitroHealthIOS } from "react-native-nitro-health";

if (Platform.OS === "ios") {
  await NitroHealthIOS.requestAuthorization([
    { accessType: "read", dataType: "steps" },
    { accessType: "read", dataType: "activity-summary" },
  ]);

  const summaries = await NitroHealthIOS.readActivitySummaries({ startDate, endDate });

  for (const { date, move, exercise, stand } of summaries) {
    if (move.mode === "active-energy") {
      console.log(date, move.kilocalories, move.goalKilocalories);
    } else {
      console.log(date, move.minutes, move.goalMinutes);
    }

    console.log(exercise.minutes, exercise.goalMinutes, stand.hours, stand.goalHours);
  }
}
```

`NitroHealthIOS.requestAuthorization()` takes the same permissions as `NitroHealth.requestAuthorization()` plus `activity-summary`, so ask for everything in one call and the user sees one Health sheet. Activity summaries are read-only.

You get one summary for each day the range touches, earliest first. `date` is the calendar day as `YYYY-MM-DD`, and the range is matched to days in the device's time zone. A day without a summary is left out, and a goal the user doesn't have is absent, never zero. The Move ring measures either active energy or time, which `move.mode` tells apart. An empty list can also mean the user declined access, because HealthKit doesn't disclose that.

## Aggregation

Use native aggregation rather than summing raw samples. HealthKit and Health Connect can account for overlapping sources in ways a JavaScript sum cannot.

```ts
const dailySteps = await NitroHealth.readStatistics("steps", {
  startDate: new Date("2026-01-01T00:00:00.000Z"),
  endDate: new Date("2026-01-08T00:00:00.000Z"),
  bucket: "day",
  metrics: ["sum"],
});

const heartRate = await NitroHealth.readStatistics("heart-rate", {
  startDate,
  endDate,
  bucket: "hour",
  metrics: ["avg", "min", "max"],
});

// Reproducible daily buckets, independent of where the device currently is:
const tokyoDays = await NitroHealth.readStatistics("steps", {
  startDate,
  endDate,
  bucket: "day",
  metrics: ["sum"],
  timeZone: "Asia/Tokyo",
});
```

`timeZone` is an optional IANA identifier that day, week, and month buckets are computed in; omitted means the device's current zone at query time. Every returned bucket echoes the resolved zone as `timeZone`, so results stay self-describing after the fact. Invalid identifiers (including fixed offsets like `"+01:00"`) reject; only real IANA names and `"UTC"` resolve.

**Samples recorded in another time zone** can count toward different day, week, and month buckets on each platform. For example, a drink logged at 08:00 on January 2 in Tokyo, read with `timeZone: "America/New_York"`:

- **iOS** counts it toward January 1. HealthKit uses the instant, and it was still January 1 in New York.
- **Android** counts it toward January 2. Health Connect uses the date and time on the clock where the sample was recorded, whichever zone you query in.

This only matters when a sample's zone differs from the one you query in, for example after the user travels. Hour buckets use the exact instant on both platforms.

| Data type                      | Metrics             | Unit                 |
| ------------------------------ | ------------------- | -------------------- |
| `steps`                        | `sum`               | count                |
| `distance`                     | `sum`               | meters, plus `scope` |
| `active-energy-burned`         | `sum`               | kcal                 |
| `basal-energy-burned`          | `sum`               | kcal                 |
| `total-energy-burned`          | `sum`               | kcal                 |
| `hydration`                    | `sum`               | mL                   |
| `floors-climbed`               | `sum`               | count                |
| `heart-rate`                   | `avg`, `min`, `max` | bpm                  |
| `resting-heart-rate`           | `avg`, `min`, `max` | bpm                  |
| `height`                       | `avg`, `min`, `max` | meters               |
| `body-mass`                    | `avg`, `min`, `max` | kg                   |
| `sleep`                        | `duration`          | seconds              |
| `workout`                      | `duration`          | seconds              |
| `nutrition-energy-consumed`    | `sum`               | kcal                 |
| `nutrition-protein`            | `sum`               | g                    |
| `nutrition-total-carbohydrate` | `sum`               | g                    |
| `nutrition-total-fat`          | `sum`               | g                    |
| `nutrition-dietary-fiber`      | `sum`               | g                    |
| `nutrition-sugar`              | `sum`               | g                    |
| `nutrition-sodium`             | `sum`               | mg                   |

TypeScript accepts only the metrics in this table, and each returned bucket has a value for every metric you list in the call. If you choose metrics at runtime, type them with `StatisticsMetricFor`; their values are then optional:

```ts
import type { StatisticsMetricFor } from "react-native-nitro-health";

const metrics: Array<StatisticsMetricFor<"heart-rate">> = showRange ? ["min", "max"] : ["avg"];
```

On iOS, `floors-climbed` statistics aggregate HealthKit flights climbed. See the raw-read portability note above.

`sleep` duration is time asleep per bucket, in seconds, with awake time excluded. Android uses Health Connect's native sleep-duration aggregate. HealthKit has no aggregate for category samples, so iOS computes it from raw intervals: asleep stage intervals are union-merged across sources (each minute counts once even when several apps recorded the same span), and an in-bed interval that no stage sample overlaps counts in full — matching Health Connect's rule for stage-less sessions. Because the platforms aggregate from their own stores, the same person's night can produce slightly different totals per platform when the underlying source data differs.

`workout` duration sums each workout's own declared duration (which can exclude pauses) per bucket, in seconds. Overlapping workouts are not merged, and a workout spanning a bucket boundary contributes to each bucket in proportion to its wall-clock overlap.

HRV, oxygen saturation, blood pressure, blood glucose, body temperature, respiratory rate, body fat, lean body mass, basal body temperature, and VO2 max statistics are not supported by `readStatistics()`, and neither is the raw `nutrition` type — nutrient aggregates go through the per-nutrient statistics types above. Invalid data-type/metric combinations reject before crossing the native boundary.

### Nutrition Statistics

The seven `nutrition-*` types (`NutritionStatisticsDataType`) are statistics-only: sum buckets backed by the same records as `nutrition`. They are covered by the `nutrition` permission and are never valid permission entries themselves — requesting `{ dataType: 'nutrition-protein' }` as a permission rejects in JS.

Android aggregates the corresponding `NutritionRecord` field. iOS runs statistics over the dietary quantity types, which see the whole store: unlike `readNutrition` (correlations only), these sums **include** loose dietary samples written by other apps outside a food correlation. Water is excluded as everywhere — use `hydration` statistics.

```ts
const dailyProtein = await NitroHealth.readStatistics("nutrition-protein", {
  startDate,
  endDate,
  bucket: "day",
  metrics: ["sum"],
});
```

A bucket is left out when none of its entries have the nutrient. On Android this also leaves out a bucket whose logged energy adds up to exactly 0 kcal, because Health Connect reports missing energy as 0. For the other nutrients a logged 0 is kept, unless another entry in the bucket doesn't have that nutrient.

### Basal and Total Energy

`basal-energy-burned` and `total-energy-burned` are statistics-only (`StatisticsOnlyHealthDataType`): they are accepted by `readStatistics()` and read permissions, and nothing else. There are no raw reads, writes, deletes, or change tracking, because the underlying stores disagree about what the raw data is — HealthKit stores basal energy as interval samples and has no total-energy type at all, while Health Connect stores basal metabolic rate (an instantaneous kcal/day rate) and has a first-class total-energy record.

Bucketed sums are portable, with per-platform semantics worth knowing before charting them:

- **`basal-energy-burned`** — iOS sums stored resting-energy samples, so a device with no basal-energy source returns no buckets. Android integrates stored metabolic-rate records over each bucket; when the user has no stored rate, Health Connect estimates one from body measurements, falling back to demographic defaults — a confident-looking number can be a population estimate rather than a reading about this user, and Android will practically always answer where iOS reports nothing.
- **`total-energy-burned`** — Android reads stored total-energy records, deriving from components where none exist. iOS has no total-energy type, so each bucket is composed from active plus basal energy, and a bucket is emitted only when its basal half is present: a setup where an app writes workout energy but nothing writes resting energy returns no buckets rather than passing off the active half as the whole total.

Do not compare energy totals across platforms bucket-for-bucket; compare trends within one device. A missing bucket means "no data for this window", never "zero energy burned" — do not backfill it with `0`.

On iOS a `total-energy-burned` read permission authorizes both component quantity types (active and basal energy), the same way blood pressure authorizes its two members. On Android the permissions are `READ_BASAL_METABOLIC_RATE` and `READ_TOTAL_CALORIES_BURNED`; see the permission table above.

Buckets anchor at `startDate`. Use local midnight for calendar-day buckets. `week` is a rolling seven-day interval from that anchor. The final bucket is clamped to `endDate`, empty buckets are omitted, and results are ascending. Hour buckets are fixed 3600-second intervals; day, week, and month buckets follow the resolved time zone — the query's `timeZone` when provided, otherwise the device zone at query time — so a day bucket containing a DST transition spans 23 or 25 physical hours. Every bucket echoes the resolved zone as `timeZone`.

`readHeartRateStatistics({ startDate, endDate })` remains the whole-range heart-rate aggregate and returns `{ avg?, min?, max? }`.

## Change Tracking

Change tokens are durable synchronization checkpoints. They are different from pagination cursors. Persist one token per `ChangeTrackedHealthDataType` and device/store.

Every raw-readable data type is change-tracked, including `nutrition`. Nutrition changes operate on the record that owns the entry — the food correlation on iOS, `NutritionRecord` on Android — so an upsert carries the complete current entry and a delete identifies the exact record that died, matching every other type's contract. Two nutrition-specific semantics worth knowing:

- **iOS versioned re-saves surface as a delete + upsert pair.** HealthKit replaces a synced record instead of updating it in place, so a higher-version `saveNutrition` produces a delete of the old record identity followed by an upsert with a new one (Android updates in place and keeps its record id). This is the same replacement behavior as every other type; reconcile through the record identity in each change.
- **Background wake-ups observe the seven member nutrient types.** HealthKit rejects correlation types for observer queries, so `configureBackgroundChanges(['nutrition'])` observes the dietary member types (energy, protein, carbohydrate, fat, fiber, sugar, sodium) and coalesces them into one `nutrition` notification. A loose third-party dietary sample outside any food correlation can therefore fire a spurious wake-up whose `getChanges` drain is empty — treat an empty drain as "nothing to do", never as an error.

Create the token before the initial snapshot so changes that occur while paging the snapshot are not lost:

```ts
import { NitroHealth, type HealthRecordChange } from "react-native-nitro-health";

let changesToken = await NitroHealth.createChangesToken("steps");
await replaceInitialStepSnapshot();

for (;;) {
  const result = await NitroHealth.getChanges("steps", changesToken);

  if (result.tokenExpired) {
    changesToken = await NitroHealth.createChangesToken("steps");
    await replaceInitialStepSnapshot();
    continue;
  }

  await database.transaction(async () => {
    for (const change of result.changes) {
      await applyStepChange(change);
    }

    // Commit the checkpoint only after every change in this page succeeds.
    await saveChangesToken(result.nextChangesToken);
  });

  changesToken = result.nextChangesToken;
  if (!result.hasMore) break;
}

async function applyStepChange(change: HealthRecordChange<"steps">) {
  if (change.type === "delete") {
    await removeSamplesForRecord(change.record.id);
    return;
  }

  // An upsert is the complete current content of this parent record.
  await replaceSamplesForRecord(change.record.id, change.samples);
}
```

Change identity is always record-level: every change has `record: { kind: 'record', id }`. An upsert can contain one sample, multiple record-child samples, or an empty array, and its samples carry the same optional device provenance as normal reads. Replace all locally cached samples owned by `change.record`; never append an upsert blindly. A delete removes every cached child owned by that record.

Process changes in returned order, but do not treat that order as a cross-platform event timeline. Persist `nextChangesToken` only after the page commits. Reusing the input token safely replays the page; committing the next token early can lose changes. Serialize drains per data type, or use compare-and-swap persistence, so foreground and background sync cannot commit out of order. Continue immediately while `hasMore` is true.

Tokens are opaque, platform-specific, data-type-specific, and device/store-specific. Never parse, modify, or transfer them. Health Connect tokens expire after approximately 30 days and then return `{ tokenExpired: true }`; create a new token before rebuilding the snapshot. HealthKit does not expose token expiration, though native query failures can still reject. The first iOS token creation drains existing anchored-query history internally to establish a current checkpoint and can take longer on a large store.

### Changed Days

If your app stores daily totals instead of samples, `getChangedDays()` tells you which days to read again:

```ts
const timeZone = "America/New_York";
const { days, hasUndatedChanges } = await NitroHealth.getChangedDays(result.changes, { timeZone });

if (hasUndatedChanges) {
  await refreshEveryTrackedDay();
} else {
  for (const { date, startDate, endDate } of days) {
    const [total] = await NitroHealth.readStatistics("steps", {
      startDate,
      endDate,
      bucket: "day",
      metrics: ["sum"],
      timeZone,
    });

    await saveDailySteps(date, total?.sum ?? 0);
  }
}
```

- **`days`** lists each day a created or updated sample touches, once and in order. `date` is `YYYY-MM-DD`, and `startDate` and `endDate` follow clock changes. A sample that ends at midnight doesn't touch the next day.
- **Samples recorded in another time zone** go on the same day as in `readStatistics`, which [differs by platform](#aggregation).
- **`hasUndatedChanges`** is `true` when a record was deleted, or updated to have no samples, because those changes carry no dates. Handle `{ tokenExpired: true }` the same way: re-read every day you track.
- **Edits that move a record to another day:** on iOS an edit arrives as a deletion plus an upsert, so `hasUndatedChanges` covers the old day. On Android it arrives as a plain update with only the new dates, and nothing marks the old day. Re-read recent days from time to time to pick those up.

### Physical And Logical Identity

For versioned writes, `sync.id` is the app's logical identity while `identity` remains physical native identity. A replacement may keep or change its physical record ID depending on the health service. Synchronize from record changes rather than assuming IDs survive replacement.

## Background Synchronization

Both background modes feed the same durable change-token drain described above:

- Observer mode emits only a coalesced hint containing `dataTypes`; the app drains each type's last committed token.
- Polling mode runs from an app-owned scheduler and drains those same tokens.

The app always owns token persistence, serialized drains, database transactions, retry policy, network policy, and initial/expired-token snapshots.

### Configure, Disable, And Subscribe

The typed outcome tells the app whether native observer delivery completed or app-owned polling work remains:

```ts
const configured = await NitroHealth.configureBackgroundChanges({
  dataTypes: ["steps", "sleep"],
  frequency: "hourly",
});

if (configured.status === "completed") {
  // configured.mode is 'observer'. Native observer configuration is active.
} else if (configured.status === "user-action-required") {
  // configured.mode is 'polling' and scheduling is 'app-owned'.
  if (configured.backgroundRead === "not-granted") {
    await NitroHealth.requestAdditionalAccess("background-read");
  }
  await scheduleAppOwnedHealthPolling();
} else {
  // Health data is unavailable.
}
```

Subscribe without checking the operating system:

```ts
const background = NitroHealth.subscribeToBackgroundChanges(({ dataTypes }) => {
  for (const dataType of dataTypes) {
    scheduleSerializedChangesDrain(dataType);
  }
});

if (background.mode === "observer") {
  // Keep this cleanup handle for the listener lifetime.
  background.subscription.remove();
} else if (background.mode === "polling") {
  // No listener was installed. Maintain the app-owned polling schedule.
  console.log(background.scheduling);
} else {
  console.log(`Health service unavailable: ${background.availability.reason}`);
}
```

In real startup code, retain an observer subscription until teardown rather than removing it immediately. Multiple observer listeners are supported; each returned subscription owns its cleanup. Removing a listener does not disable configured delivery.

Disable selected observer types, or pass `"all"` to disable every configured type:

```ts
const disabled = await NitroHealth.disableBackgroundChanges(["steps"]);

if (disabled.status === "user-action-required") {
  // Polling mode: cancel the corresponding app-owned scheduled work.
  await cancelAppOwnedHealthPolling(["steps"]);
}

await NitroHealth.disableBackgroundChanges("all");
```

In polling mode, configure and disable cannot create or cancel the consumer's scheduler, so both return `user-action-required`. Observer frequencies are HealthKit scheduling hints, not timing guarantees.

### iOS Observer Bootstrap And Retention

iOS observer configuration is persisted by the library and restored automatically: a load-time constructor in the pod re-registers all configured observers when the application finishes launching, so terminated-app background delivery works with no AppDelegate code, bridging header, or other consumer setup. Pending data-type hints are retained and coalesced until a JavaScript listener receives them. The library acknowledges a native delivery after the current JavaScript listeners have run. Always drain the durable token because a hint contains no records and can be delayed, duplicated, or coalesced.

The automatic bootstrap does nothing unless the app previously called `configureBackgroundChanges()` — for apps that never enable background delivery it is a single `UserDefaults` read at launch.

The only remaining consumer step is the HealthKit background-delivery entitlement on the app target (Expo prebuild apps apply it through a config plugin; this package does not currently ship one):

```xml
<key>com.apple.developer.healthkit.background-delivery</key>
<true/>
```

HealthKit exposes observer delivery as an iOS capability, but does not provide an iOS API for inspecting the host app's signed background-delivery entitlement. A missing entitlement therefore causes `configureBackgroundChanges()` to reject rather than changing the reported capability to polling.

**Upgrading from the manual bootstrap:** delete the `void NitroHealthRegisterPersistedObservers(void);` declaration (or `#import <NitroHealth/NitroHealthBackgroundDelivery.h>`) from the app's bridging header and the `NitroHealthRegisterPersistedObservers()` call from the AppDelegate — the function and its header no longer exist, and leaving the call in place fails at link time.

HealthKit can enforce slower minimum frequencies for some types, protected data can be unavailable while the device is locked, and force-quitting can prevent relaunch. Drain configured tokens on normal launch and foreground activation even when no hint was received. True server delivery and cold-launch behavior require a signed physical device; Simulator is insufficient.

### Android Polling And Additional Permissions

Android has no application-facing Health Connect change observer. The app schedules WorkManager, an Expo background task, or another scheduler and drains change tokens when that work runs.

Declare background and extended-history permissions in the consumer manifest only when those workflows are used:

```xml
<uses-permission android:name="android.permission.health.READ_HEALTH_DATA_IN_BACKGROUND" />
<uses-permission android:name="android.permission.health.READ_HEALTH_DATA_HISTORY" />
```

These permissions do not replace data-type read permissions. `getCapabilities()` distinguishes unsupported, undeclared, ungranted, and granted states through Health Connect feature checks and manifest/grant inspection. After adding a missing declaration, rebuild the app before requesting it.

Each scheduled run should recheck availability, `getCapabilities()`, and relevant per-entry read permissions, then drain every token until `hasMore` is false. Handle token expiration with the token-before-snapshot sequence. Android configure/disable results never schedule or cancel work on the consumer's behalf.

## Writing Data

Request write authorization before saving. Save methods exist for steps, distance, active energy, hydration, floors climbed, heart rate, blood pressure, blood glucose, body temperature, respiratory rate, body fat, lean body mass, basal body temperature, resting heart rate, oxygen saturation, height, VO2 max, body mass, sleep sessions, completed workouts, and nutrition entries. HRV remains read-only.

```ts
const authorization = await NitroHealth.requestAuthorization([
  { accessType: "write", dataType: "steps" },
]);

const stepsWrite = authorization.statuses.find(
  ({ permission }) => permission.accessType === "write" && permission.dataType === "steps",
);

if (stepsWrite?.status === "granted") {
  const result = await NitroHealth.saveSteps([
    {
      startDate: new Date("2026-01-01T09:00:00.000Z"),
      endDate: new Date("2026-01-01T09:30:00.000Z"),
      count: 512,
      device: { type: "watch", manufacturer: "Example", model: "Running Watch" },
      recordingMethod: "actively-recorded",
      sync: { id: "morning-walk", version: 1 },
    },
  ]);

  console.log(result.status, result.storedRecordingMethods[0]);
}
```

Every save resolves to `{ status: 'completed', storedRecordingMethods }` when the native operation succeeds. `storedRecordingMethods` has one entry per top-level input in the same order, reporting what the native store retained rather than merely echoing the request. For versioned writes, the native implementation reads the retained record back when read access is available; with write-only access, it reports the platform-normalized submitted method because neither platform exposes the retained lower-version record through its save response. `saveWorkout()` accepts one top-level workout, so its array always has length one. `saveDistance()` adds `storedScope` beside the same `storedRecordingMethods` array.

`device` can be supplied on every top-level write input. It does not change the platform-owned `origin`. For versioned writes, a higher version replaces device provenance with the replacement payload and a lower version leaves the retained device unchanged. Write results do not echo retained device metadata; read the stored sample when confirmation is required.

The main value constraints are:

- `saveSteps`: positive integer `count`, at most 1,000,000.
- `saveDistance`: non-negative `distanceMeters`, at most 1,000,000, plus required scope intent.
- `saveActiveEnergyBurned`: non-negative `kilocalories`, at most 1,000,000.
- `saveHydration`: non-negative `milliliters`, at most 100,000.
- `saveFloorsClimbed`: non-negative `floors`, at most 1,000,000.
- `saveHeartRate` and `saveRestingHeartRate`: `bpm` from 1 through 300. Android rounds to whole bpm.
- `saveBloodPressure`: `systolicMmHg` from 20 through 200 and `diastolicMmHg` from 10 through 180.
- `saveBloodGlucose`: `millimolesPerLiter` from 0.5 through 50.
- `saveBodyTemperature`: `celsius` from 20 through 45.
- `saveRespiratoryRate`: `breathsPerMinute` from 0 through 120.
- `saveBodyFat`: `percentage` from 0 through 100.
- `saveLeanBodyMass`: `kilograms` greater than 0 and at most 1,000.
- `saveBasalBodyTemperature`: `celsius` from 20 through 45.
- `saveOxygenSaturation`: `percentage` from 0 through 100.
- `saveHeight`: `meters` greater than 0 and at most 3.
- `saveVo2Max`: `millilitersPerKilogramPerMinute` from 0 through 100.
- `saveBodyMass`: `kilograms` greater than 0 and at most 1,000.
- `saveNutrition`: at least one nutrient field per entry; every nutrient is non-negative and at most 100,000 (`energyKilocalories` in kcal, `proteinGrams`/`totalCarbohydrateGrams`/`totalFatGrams`/`dietaryFiberGrams`/`sugarGrams` in grams, `sodiumMilligrams` in mg). `foodName` must be non-blank when present; `mealType` is `breakfast`, `lunch`, `dinner`, or `snack`.

Interval inputs require `startDate < endDate`; point measurements use `date`. Batch saves require a non-empty array.

Every write input can include `sync: { id, version }` for retry-safe versioned writes. Exact retries are idempotent in stored state, a higher version replaces the logical record, and a lower version is ignored. Increment `version` whenever payload changes. IDs are nonblank, case-sensitive, scoped to the app and data type, and unique within one batch.

A sleep session maps to several independent HealthKit samples, so on iOS the session's `sync.id` goes on the envelope and each stage sample stores a derived identifier (`<id>#stage0`, `<id>#stage1`, … over the chronologically sorted stages). A versioned re-save replaces every sample of the session, and stages dropped from the new payload are removed. On Android the session is one record and `sync` maps directly to its client record identity.

Avoid overlapping cumulative writes. Health Connect and HealthKit aggregate overlaps differently even though raw reads preserve every stored record.

### Write Distance

Distance writes require explicit walking/running intent:

```ts
const result = await NitroHealth.saveDistance([
  {
    scope: "walking-running",
    startDate,
    endDate,
    distanceMeters: 1250,
    recordingMethod: "manual",
    sync: { id: "walk-2026-01-01", version: 1 },
  },
]);

console.log(result.status, result.storedScope, result.storedRecordingMethods[0]);
```

The only accepted input scope is `walking-running`. The returned `{ status: 'completed', storedScope, storedRecordingMethods }` reports what the native store retained. HealthKit stores walking/running distance and returns `walking-running`. Health Connect stores a general `DistanceRecord` without activity scope and returns `activity-unspecified`. The result makes this loss of specificity explicit.

### Write Sleep Sessions

```ts
await NitroHealth.saveSleepSessions([
  {
    startDate: new Date("2026-01-11T03:00:00.000Z"),
    endDate: new Date("2026-01-11T11:30:00.000Z"),
    timeZone: "America/New_York",
    device: { type: "watch", manufacturer: "Example", model: "Sleep Watch" },
    stages: [
      {
        startDate: new Date("2026-01-11T03:15:00.000Z"),
        endDate: new Date("2026-01-11T06:30:00.000Z"),
        stage: "asleep-core",
      },
      {
        startDate: new Date("2026-01-11T06:30:00.000Z"),
        endDate: new Date("2026-01-11T08:00:00.000Z"),
        stage: "asleep-deep",
      },
    ],
  },
]);
```

Writable stages are `awake`, `asleep`, `asleep-core`, `asleep-deep`, and `asleep-rem`. Stages must have positive duration, stay inside the session, and not overlap. Gaps and adjacent intervals are allowed. `timeZone` is an optional IANA identifier and defaults to the device time zone. Device provenance belongs to the session and is applied to every stored stage; stages do not accept conflicting device fields.

Sessions accept optional platform-scoped metadata: `metadata: { android: { title, notes } }` stores the Health Connect session title and notes and is returned on the Android session envelope. HealthKit has no equivalent, so the block is ignored on iOS writes and absent from iOS envelopes.

Android writes one session record with nested stages. iOS writes one `inBed` category interval (the session envelope on read) and each explicit stage in one save operation. Reads return session envelopes and stages through the flat tagged model on both platforms; neither platform receives a synthetic `asleep` stage for an unstaged session.

### Write Workouts

```ts
const workoutResult = await NitroHealth.saveWorkout({
  startDate: new Date("2026-08-04T10:00:00.000Z"),
  endDate: new Date("2026-08-04T10:45:00.000Z"),
  activityType: "running",
  displayName: "Morning run",
  timeZone: "America/New_York",
  device: { type: "watch", manufacturer: "Example", model: "Running Watch" },
  recordingMethod: "automatically-recorded",
  sync: { id: "workout-2026-08-04-morning", version: 1 },
});

console.log(workoutResult.storedRecordingMethods[0]);
```

`activityType` accepts `WritableWorkoutActivityType`, the portable subset that reads back with the same normalized meaning. Read-only and unknown activities reject rather than silently changing meaning. Canonical writes choose one native subtype where reads broaden several variants.

`displayName` is the name shown for the workout, and reads return it in the same field. The workout interval supplies elapsed duration. This API does not write pause events, distance/energy totals, routes, segments, laps, or planned workouts.

### Write Nutrition

```ts
await NitroHealth.saveNutrition([
  {
    startDate: new Date("2026-08-04T12:00:00.000Z"),
    endDate: new Date("2026-08-04T12:30:00.000Z"),
    foodName: "Chicken salad",
    mealType: "lunch",
    energyKilocalories: 640,
    proteinGrams: 42,
    totalCarbohydrateGrams: 38.5,
    totalFatGrams: 22,
    sodiumMilligrams: 820,
    sync: { id: "lunch-2026-08-04", version: 1 },
  },
]);
```

One entry is one eating event carrying at least one nutrient. Android stores one `NutritionRecord`. iOS stores one food `HKCorrelation` wrapping one dietary sample per present nutrient, saved atomically, and a versioned re-save replaces the correlation and every member — including members whose nutrient was dropped from the newer version.

`foodName` is stored natively on both platforms (Health Connect `name`, HealthKit's standard food-type metadata key). `mealType` is native on Android; HealthKit has no standard meal-type key, so iOS retains it under the library-owned metadata key `com.nitrohealth.meal_type` — round-tripped by apps using this library, semantically opaque to other HealthKit apps.

## Deleting Records

Deletion removes only records written by the calling app and requires the matching write permission.

`deleteRecordsByIds()` accepts only independently deletable `HealthRecordIdentity` values, not strings or record-child identities:

```ts
const [sample] = (await NitroHealth.readSteps({ startDate, endDate })).samples;

if (sample?.identity.kind === "record") {
  const result = await NitroHealth.deleteRecordsByIds("steps", [sample.identity]);

  console.log(result.deletedCount.value);
}
```

The result is:

```ts
type HealthIdentityDeleteResult = {
  status: "completed";
  requestedCount: number;
  deletedCount: { status: "known"; value: number } | { status: "unverifiable" };
};

type HealthTimeRangeDeleteResult = {
  status: "completed";
  deletedCount: { status: "known"; value: number } | { status: "unverifiable" };
};
```

Delete-by-ID reports an exact iOS count, so a known no-match rejects with `not-found` and mixed matching/nonmatching identities can report a partial count. Health Connect does not expose the deleted count and can complete while ignoring identities that do not match caller-owned records, so Android returns `{ status: 'unverifiable' }`. Time-range deletion follows the same count visibility: exact on iOS and `unverifiable` on Android.

Record-child identities cannot be passed directly. To intentionally delete a child's whole parent, pass its parent record identity:

```ts
if (heartRateReading.identity.kind === "record-child") {
  // This removes the complete Health Connect HeartRateRecord and every sibling reading.
  await NitroHealth.deleteRecordsByIds("heart-rate", [heartRateReading.identity.record]);
}
```

The same implication applies to Android sleep stages: deleting `stage.identity.record` deletes the complete sleep session envelope and all sibling stages.

Records saved with a `sync` value can be deleted by its `id`, without reading them first:

```ts
await NitroHealth.deleteRecordsBySyncIds("nutrition", ["meal-42"]);
```

This removes the whole record, whichever version is stored, including every nutrient of a nutrition entry and every stage of a sleep session. The result has the same shape as `deleteRecordsByIds()`. An ID that matches nothing is skipped, so an app can safely repeat a delete, or delete a record that the person already removed in Apple Health or Health Connect. On iOS, `deletedCount` is then lower than `requestedCount`. IDs are scoped to one data type.

Skipping unknown IDs is tested on Android 16. Health Connect's own reference says such a delete can fail, and Android 13 and older are untested.

Delete caller-owned records overlapping a range with:

```ts
const result = await NitroHealth.deleteRecordsByTimeRange("steps", {
  startDate: new Date("2026-01-01T00:00:00.000Z"),
  endDate: new Date("2026-01-02T00:00:00.000Z"),
});
```

Time-range deletion always returns `completed` when the native operation succeeds. iOS reports a known exact count; Health Connect does not expose the count, so Android returns `{ status: 'unverifiable' }`. A successful no-match range is not an error.

## Error Handling

Every method fails with a `HealthError`. Branch on its `code`, which means the same on both platforms. The `message` is for logs, and its wording can change in any release:

```ts
import { HealthError, NitroHealth } from "react-native-nitro-health";

try {
  await NitroHealth.saveSteps(samples);
} catch (error) {
  if (!(error instanceof HealthError)) {
    throw error;
  }

  switch (error.code) {
    case "permission-required":
      await NitroHealth.requestAuthorization([{ accessType: "write", dataType: "steps" }]);
      break;
    case "unavailable":
      // Health data can't be used right now. On iOS the device may be locked: try again later.
      break;
    default:
      console.error(error.code, error.message, error.cause);
  }
}
```

| Code                    | Meaning                                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------------------------- |
| `invalid-argument`      | A value passed to the method is invalid. The message names it.                                          |
| `unsupported`           | The data type, metric, option or method can't be used here, or needs a newer OS version.                |
| `permission-required`   | The app lacks a permission the call needs.                                                              |
| `unavailable`           | Health data can't be used right now. Check `getAvailability()`; on iOS the device may also be locked.   |
| `not-in-foreground`     | Android can't show the permission prompt because the app has no visible Activity.                       |
| `invalid-cursor`        | The cursor doesn't belong to this read. Read again from the first page.                                 |
| `invalid-changes-token` | The changes token is malformed, or belongs to another data type or platform.                            |
| `not-found`             | `deleteRecordsByIds()` matched none of this app's own records. iOS only, because Android can't tell.    |
| `platform-error`        | HealthKit or Health Connect failed for a reason without its own code. `cause` holds the original error. |
| `internal`              | A bug in this library. Please report it.                                                                |

New codes can be added in a minor release, so keep a `default` case. Outcomes your app should expect are results, not errors: a declined permission is an entry in `statuses`, and an expired changes token is `{ tokenExpired: true }`.

## Jest Mock

The package mock models the portable workflow rather than Nitro internals. Load the shared mock in a Jest setup file:

```js
jest.mock("react-native-nitro-health", () => require("react-native-nitro-health/jest/mock"));
```

Or use the packaged setup entry:

```js
module.exports = {
  setupFilesAfterEnv: ["react-native-nitro-health/jest/setup"],
};
```

The mock exports the same `HealthError` class and rejects with the same codes. To test how your app handles one failure, make a method reject with it:

```ts
import { HealthError, NitroHealth } from "react-native-nitro-health/jest/mock";

NitroHealth.readSteps.mockImplementation(() =>
  Promise.reject(new HealthError("permission-required", "Missing permission to read steps")),
);
```

Three profiles are available:

- `polling` (default): available service, app-owned polling, background/history access `not-granted`, Health Connect permission state (see below), Health Connect-style recording-method and useful device preservation with unknown-only devices omitted, and distance writes stored as `activity-unspecified`.
- `observer`: available service, observer frequencies, included background/history access, observer subscriptions, manual permission management/revocation, HealthKit-style active/automatic degradation to `unknown`, manufacturer/model-only mock device provenance, and walking/running distance storage.
- `unavailable`: `not-supported` availability, unsupported additional access, unavailable permission/background outcomes, and polling capability shape.

Reset the exported singleton for each test and select the workflow under test:

```ts
import { NitroHealth, resetNitroHealthMock } from "react-native-nitro-health/jest/mock";

beforeEach(() => {
  resetNitroHealthMock({ profile: "observer" });
});

test("handles unavailable health data", () => {
  resetNitroHealthMock({ profile: "unavailable" });
  expect(NitroHealth.getAvailability()).toEqual({
    status: "unavailable",
    reason: "not-supported",
  });
});
```

Use `options.overrides` for one test-specific method while retaining a profile's other defaults:

```ts
resetNitroHealthMock({
  profile: "polling",
  overrides: {
    getChanges: jest.fn().mockResolvedValue({ tokenExpired: true }),
  },
});
```

`createNitroHealthMock(options)` creates an independent mock object for dependency injection. `resetNitroHealthMock(options)` mutates and returns the exported `NitroHealth` mock used by the package mock. Overrides are applied after profile defaults.

The mock also exports `NitroHealthIOS`, which follows the profile given to `resetNitroHealthMock()`. In the `observer` profile, `readActivitySummaries()` returns an empty list until a test provides summaries with `mockResolvedValue()`. In the other profiles its methods reject with `unsupported`, as on Android.

The `polling` profile keeps Health Connect's permission state, and nothing is granted at first. `requestAuthorization()` asks `permissions.allows` about each requested permission that isn't granted yet, grants the ones it allows (all of them by default), and reports the result. `permissions.revocation` sets what `revokeAllPermissions()` does: `'completed'` (the default, as on Android 9 to 13) removes every permission at once, and `'scheduled'` (Android 14 and later) keeps them granted until `healthConnect.closeApp()` ends the app's process. Use the mock's `healthConnect` handle to change access mid-test, as the user would in Health Connect's settings:

```ts
const steps = { accessType: "read", dataType: "steps" } as const;
const heartRate = { accessType: "read", dataType: "heart-rate" } as const;

const { healthConnect } = resetNitroHealthMock({
  profile: "polling",
  permissions: {
    allows: (permission) => permission.accessType === "read",
    revocation: "scheduled",
  },
});

await NitroHealth.requestAuthorization([steps]); // steps: granted
healthConnect.revoke([steps]); // the user turns it off in settings
healthConnect.grant([heartRate]); // the user turns it on in settings
healthConnect.getGranted(); // [heartRate]

await NitroHealth.revokeAllPermissions(); // { status: "scheduled" }, heartRate still granted
healthConnect.closeApp(); // nothing granted
```

The `unavailable` profile keeps the same state but reports every permission as `unverifiable` and never shows the permission sheet. The `observer` profile has none: passing `permissions` throws, and so does every `healthConnect` method.

The mock is stateful for its basic save/read path: saves append samples, later matching reads return them with generated identities, profile-specific stored recording methods, and device provenance, and pagination operates over that in-memory storage. Omitted devices remain absent in every profile. The polling profile also omits explicit unknown-only devices, while retaining useful manufacturer or model details and normalizing a missing type to `unknown`; the observer profile retains manufacturer and model only. The mock is intentionally append-only: it does not emulate sync-version replacement or change-token history, and its delete methods are workflow stubs rather than a native ownership model, so they do not remove stored samples. `resetNitroHealthMock()` creates fresh storage, clears previously saved samples, and revokes every permission. It also replaces `healthConnect`, so read it again after each reset.

Default reads start as empty pages, `readHeartRateStatistics()` returns an empty result, `createChangesToken()` returns `mock-changes-token`, and `getChanges()` returns an empty successful page. The mock enforces workflow-level requirements such as non-empty permission, background, write, and deletion inputs, but deliberately does not duplicate every sample-field validator from the facade.

`readStatistics()` computes statistics from the samples saved through the mock's `save*` methods, the way the native queries do: buckets start at `startDate`, `day`, `week` and `month` buckets follow the calendar in `query.timeZone` (so a day can last 23 or 25 hours), the last bucket ends at `endDate`, and buckets with no data are left out. A sample that spans several buckets counts toward each in proportion to the time it overlaps. Overlapping sleep sessions count once, and each counts in full because the mock doesn't keep sleep stages; workouts add up even when they overlap, as on iOS. The nutrient statistics-only types sum the matching field of saved `nutrition` samples, and `basal-energy-burned` and `total-energy-burned` return no buckets because the mock stores no samples for them. Saves work whether or not permissions are granted, so a test can seed history with them directly:

```ts
await NitroHealth.saveSteps([
  {
    startDate: new Date("2026-01-01T15:00:00.000Z"),
    endDate: new Date("2026-01-01T16:00:00.000Z"),
    count: 100,
  },
]);

await NitroHealth.readStatistics("steps", {
  startDate: new Date("2026-01-01T05:00:00.000Z"),
  endDate: new Date("2026-01-02T05:00:00.000Z"),
  bucket: "day",
  metrics: ["sum"],
  timeZone: "America/New_York",
}); // [{ startDate, endDate, sum: 100, timeZone: "America/New_York" }]
```

## Upgrading To 0.7

0.7 changes names and types across the API. TypeScript flags almost every place to update.

**Names**

Every string value is now kebab-case. A call with an old name rejects, and the message gives the new one: `'heartRate' is now 'heart-rate'`.

| Values              | Before                                | After                                     |
| ------------------- | ------------------------------------- | ----------------------------------------- |
| data types          | `heartRate`, `bodyMass`, `vo2Max`     | `heart-rate`, `body-mass`, `vo2-max`      |
| permission statuses | `notGranted`, `notDetermined`         | `not-granted`, `not-determined`           |
| sleep stages        | `asleepCore`, `asleepREM`, `outOfBed` | `asleep-core`, `asleep-rem`, `out-of-bed` |
| workout activities  | `strengthTraining`, `mindAndBody`     | `strength-training`, `mind-and-body`      |
| sample metadata     | `left_wrist`, `before_meal`           | `left-wrist`, `before-meal`               |

TypeScript can't flag old names that your app stored or gets from a server, so convert those yourself. Changes tokens, pagination cursors and the iOS background configuration from earlier versions keep working.

**Statistics**

- `readStatistics()` no longer compiles for a data type without statistics, or a metric the data type doesn't have. Those calls always rejected.
- Metrics chosen at runtime need the type `StatisticsMetricFor<"heart-rate">` instead of `StatisticsMetric`.
- A returned bucket has only the metrics you requested, and they are no longer optional. Use the `HealthStatistics` type for code that handles any metric.

| Before                                | After                          |
| ------------------------------------- | ------------------------------ |
| `readHeartRateStatistics()` `average` | `avg`                          |
| type `StatisticsBucket`               | `StatisticsBucketSize`         |
| type `AggregateOnlyHealthDataType`    | `StatisticsOnlyHealthDataType` |

**Fields and methods**

| Before                                          | After                                 |
| ----------------------------------------------- | ------------------------------------- |
| workout `title` or `brandName`                  | `displayName`, on both platforms      |
| workout `activeDuration`                        | `activeDurationSeconds`               |
| workout `totalDistance`                         | `totalDistanceMeters`                 |
| workout `totalActiveEnergyBurned`               | `totalActiveEnergyBurnedKilocalories` |
| body mass sample `startDate` and `endDate`      | `date`                                |
| `capabilities.backgroundChanges.backgroundRead` | `capabilities.backgroundRead`         |
| `disableBackgroundChanges()`                    | `disableBackgroundChanges("all")`     |

`disableBackgroundChanges(undefined)` now rejects with `invalid-argument`. Before, it turned off every data type.

`PointHealthSample` and `IntervalHealthSample` are new types for code that handles any sample with a `date`, or any with a `startDate` and `endDate`.

## Breaking Migration

This API replaces the previous surface; removed names and shapes are not compatibility aliases.

- Replace `getAvailabilityStatus()` and `isAvailable()` with `getAvailability()`; old `providerUpdateRequired` is now the typed unavailable reason `provider-install-or-update-required` with a recovery action.
- Replace `openHealthConnectInstall()` with `performAvailabilityRecovery(availability.recovery)` when `getAvailability()` supplies recovery.
- Remove `getRequestStatusForAuthorization()`. Inspect each entry returned by `getPermissionStatuses()` or `requestAuthorization()`.
- `getPermissionStatuses()` now returns a tagged `status` result; the old `availabilityStatus` field is removed.
- `requestAuthorization()` no longer returns aggregate `requestStatus`, `grantedPermissions`, `deniedPermissions`, or `unverifiablePermissions`. It returns `completed` or `unavailable` plus ordered `statuses` entries.
- Replace `openHealthSettings()` with `managePermissions()` and use `revokeAllPermissions()` for explicit revocation.
- Replace `getBackgroundReadAuthorizationStatus()` and `requestBackgroundReadAuthorization()` with `getCapabilities()` and `requestAdditionalAccess('background-read')`; history access uses `'history-read'`.
- Replace `enableBackgroundDelivery`, `disableBackgroundDelivery`, and `addOnChangeNotificationListener` with `configureBackgroundChanges`, `disableBackgroundChanges`, and `subscribeToBackgroundChanges`.
- Replace sample `uuid`, `recordUuid`, and optional `source` with tagged `identity` and required `origin`.
- Every raw read sample and change upsert now has required `recordingMethod`; handle `unknown` rather than treating the field as optional.
- Raw read samples and change upserts may include optional `device` provenance beside app-only `origin`; do not assume it is present or use it as sample identity.
- Save methods no longer resolve `void`; consume or deliberately ignore their `completed` result and ordered `storedRecordingMethods` (`saveDistance()` also returns `storedScope`).
- Replace `deleteSamplesByUuids` and `deleteSamplesByTimeRange` with `deleteRecordsByIds` and `deleteRecordsByTimeRange`; both now return typed outcomes.
- Sleep results are now `session-envelope` or `stage` records. Stage-less sessions no longer produce a synthetic `asleep` interval.
- Workout `durationSeconds`, `activityType`, `totalDistanceMeters`, and `totalEnergyBurnedKcal` are now `elapsedDurationSeconds`, `activity`, `totalDistanceMeters`, and `totalActiveEnergyBurnedKilocalories`. `activeDurationSeconds` and metric availability are explicit. The workout `title` is now `displayName`.
- Distance reads/statistics now include `scope`; distance writes require `scope: 'walking-running'` and return `storedScope`.
- Root exports no longer include `Native*` types or `NitroHealthSpec`. Platform and source subpaths are not package entry points.

## Credits

Bootstrapped with [create-nitro-module](https://github.com/patrickkabwe/create-nitro-module).

## Contributing

Pull requests are welcome. For major changes, open an issue first to discuss the intended API and native semantics.
