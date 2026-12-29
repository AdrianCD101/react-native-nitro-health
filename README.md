# react-native-nitro-health

Read and write a user's health data in Apple HealthKit (iOS) and Health Connect (Android) from one
typed React Native API, built on [Nitro Modules](https://nitro.margelo.com). Swift on iOS, Kotlin on
Android.

[![Version](https://img.shields.io/npm/v/react-native-nitro-health.svg)](https://www.npmjs.com/package/react-native-nitro-health)
[![Downloads](https://img.shields.io/npm/dm/react-native-nitro-health.svg)](https://www.npmjs.com/package/react-native-nitro-health)
[![License](https://img.shields.io/npm/l/react-native-nitro-health.svg)](https://github.com/AdrianCD101/react-native-nitro-health/blob/main/LICENSE)

The full documentation is at **[adriancd101.github.io/react-native-nitro-health](https://adriancd101.github.io/react-native-nitro-health/)**.

## Requirements

<!-- Requirements in website/content/docs/installation.mdx -->

- **React Native** 0.76+ and `react-native-nitro-modules` 0.37.2+. Nitro 1.0 isn't supported yet.
- **iOS** 16+.
- **Android** 9+ (API 28) with Health Connect available.
- **Node.js** 18+.

## Installation

<!-- install command and platform setup in website/content/docs/installation.mdx -->

```bash
bun add react-native-nitro-health react-native-nitro-modules
cd ios && pod install
```

Rebuild the app afterwards. Both platforms autolink, but each one needs some setup before it shows a
permission prompt: the HealthKit capability and usage descriptions on
[iOS](https://adriancd101.github.io/react-native-nitro-health/docs/installation/#ios), and manifest entries on
[Android](https://adriancd101.github.io/react-native-nitro-health/docs/installation/#android).

## Quick start

<!-- code in website/content/docs/quick-start.mdx -->

Read the last seven days of steps, one total per day:

```ts
import { NitroHealth } from "react-native-nitro-health";

async function readWeekOfSteps() {
  if (NitroHealth.getAvailability().status === "unavailable") return [];

  const { statuses } = await NitroHealth.requestAuthorization([
    { accessType: "read", dataType: "steps" },
  ]);
  // Android says when the user declined. iOS never does: it reports "unverifiable".
  if (statuses.some(({ status }) => status === "not-granted")) return [];

  const endDate = new Date();
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - 6);
  startDate.setHours(0, 0, 0, 0); // buckets start here, so use local midnight

  return NitroHealth.readStatistics("steps", {
    startDate,
    endDate,
    bucket: "day",
    metrics: ["sum"],
  }); // [{ startDate, endDate, sum: 8412, timeZone: "Europe/Madrid" }, ...]
}
```

Log a glass of water. `sync` makes the save safe to retry:

```ts
async function logWater(id: string, drunkAt: Date) {
  const { statuses } = await NitroHealth.requestAuthorization([
    { accessType: "write", dataType: "hydration" },
  ]);
  if (statuses.some(({ status }) => status !== "granted")) return;

  await NitroHealth.saveHydration([
    {
      startDate: drunkAt,
      endDate: new Date(drunkAt.getTime() + 60_000),
      milliliters: 250,
      recordingMethod: "manual",
      sync: { id, version: 1 },
    },
  ]);
}
```

A day without steps has no bucket, so match buckets by date rather than by position. To read single
samples instead of totals, see [Reading](https://adriancd101.github.io/react-native-nitro-health/docs/reading/).

## Documentation

<!-- pages in website/content/docs/meta.json, each with the description from its frontmatter -->

- [Introduction](https://adriancd101.github.io/react-native-nitro-health/docs/). The methods, and the rules that hold everywhere.
- [Installation](https://adriancd101.github.io/react-native-nitro-health/docs/installation/). Requirements and setup for iOS and Android.
- [Quick start](https://adriancd101.github.io/react-native-nitro-health/docs/quick-start/). Ask for access, read a week of steps, and log a glass of water.
- [Availability and capabilities](https://adriancd101.github.io/react-native-nitro-health/docs/availability/). Whether health data can be used on this device, and how background sync and older data work.
- [Permissions](https://adriancd101.github.io/react-native-nitro-health/docs/permissions/). Ask for read and write access, check what was granted, and send the user to change it.
- [Data types](https://adriancd101.github.io/react-native-nitro-health/docs/data-types/). Every data type, with its methods, fields, units and accepted values.
- [Samples](https://adriancd101.github.io/react-native-nitro-health/docs/samples/). The fields every sample has: identity, origin, device, recording method and time zone.
- [Reading](https://adriancd101.github.io/react-native-nitro-health/docs/reading/). Read samples page by page, and filter them by app.
- [Statistics](https://adriancd101.github.io/react-native-nitro-health/docs/statistics/). Totals, averages and durations per hour, day, week or month.
- [Writing](https://adriancd101.github.io/react-native-nitro-health/docs/writing/). Save samples, and make saves safe to retry.
- [Deleting](https://adriancd101.github.io/react-native-nitro-health/docs/deleting/). Delete records your app wrote, by identity, sync ID or time range.
- [Activity and energy](https://adriancd101.github.io/react-native-nitro-health/docs/activity/). Distance scope, floors, basal and total energy, and the Activity rings on iOS.
- [Vitals and body measurements](https://adriancd101.github.io/react-native-nitro-health/docs/vitals/). Blood pressure, glucose, temperature, VO2 max, heart rate variability and body fat.
- [Sleep](https://adriancd101.github.io/react-native-nitro-health/docs/sleep/). Read and write sleep sessions and stages, and get time asleep.
- [Workouts](https://adriancd101.github.io/react-native-nitro-health/docs/workouts/). Read and write completed workouts.
- [Nutrition](https://adriancd101.github.io/react-native-nitro-health/docs/nutrition/). Read and write meals, and get daily totals per nutrient.
- [Mindfulness](https://adriancd101.github.io/react-native-nitro-health/docs/mindfulness/). Read and write mindfulness sessions, and get the time spent per day.
- [Cycle tracking](https://adriancd101.github.io/react-native-nitro-health/docs/cycle-tracking/). Read and write menstrual flow.
- [Changes](https://adriancd101.github.io/react-native-nitro-health/docs/changes/). Keep a local copy in sync by asking only for what changed.
- [Background sync](https://adriancd101.github.io/react-native-nitro-health/docs/background/). Learn about changes while the app is in the background.
- [Errors](https://adriancd101.github.io/react-native-nitro-health/docs/errors/). HealthError and its codes.
- [Testing with Jest](https://adriancd101.github.io/react-native-nitro-health/docs/testing/). A mock that keeps samples and permissions in memory.
- [Upgrading](https://adriancd101.github.io/react-native-nitro-health/docs/upgrading/). What to change when you move to a newer version.

## Contributing

Pull requests are welcome. For major changes, open an issue first to discuss the intended API and
native semantics. [DEVELOPMENT.md](DEVELOPMENT.md) has the setup and the checks to run.

## Credits

Bootstrapped with [create-nitro-module](https://github.com/patrickkabwe/create-nitro-module).

## License

MIT. See [LICENSE](LICENSE).
