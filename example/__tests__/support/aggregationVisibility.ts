import { Platform } from "react-native";
import { NitroHealth } from "react-native-nitro-health";
import type { HealthStatistics } from "react-native-nitro-health";

export function sumStatistics(buckets: ReadonlyArray<HealthStatistics>): number {
  return buckets.reduce((sum, bucket) => sum + (bucket.sum ?? 0), 0);
}

// Health Connect only counts aggregates (steps, floors, energy, sleep and exercise
// durations) for apps on the user-managed priority list — and that list is per category
// (Activity, Sleep, ...), so steps visibility says nothing about sleep visibility. A real
// permission grant (local dev) registers the app on the category's list, but Harness
// provisions CI emulators with `pm grant`, which skips that flow — so the same aggregate
// query deterministically includes this app's writes locally and deterministically excludes
// them in CI. Probe each category once per run, using a dedicated 2003 date island
// (2000/2001/2002/2004/2005/2006 belong to other fixtures) and permissions every caller of
// these probes already holds. iOS aggregation has no priority list, so it always
// sees the app.
const aggregationProbeInterval = {
  startDate: new Date("2003-06-01T09:00:00.000Z"),
  endDate: new Date("2003-06-01T09:30:00.000Z"),
};

const aggregationProbeRange = {
  startDate: new Date("2003-06-01T00:00:00.000Z"),
  endDate: new Date("2003-06-02T00:00:00.000Z"),
};

const aggregationVisibilityByProbe = new Map<string, Promise<boolean>>();

function probeAggregationVisibility(key: string, probe: () => Promise<boolean>): Promise<boolean> {
  if (Platform.OS === "ios") {
    return Promise.resolve(true);
  }

  let visibility = aggregationVisibilityByProbe.get(key);

  if (visibility === undefined) {
    visibility = probe();
    aggregationVisibilityByProbe.set(key, visibility);
  }

  return visibility;
}

export function isActivityAggregationVisible(): Promise<boolean> {
  return probeAggregationVisibility("steps", async () => {
    await NitroHealth.deleteRecordsByTimeRange("steps", aggregationProbeRange);

    try {
      await NitroHealth.saveSteps([
        {
          ...aggregationProbeInterval,
          count: 1,
          sync: { id: "nitro-health-harness-aggregation-probe", version: 1 },
        },
      ]);
      const query = { ...aggregationProbeRange, bucket: "day" as const, metrics: ["sum" as const] };

      return sumStatistics(await NitroHealth.readStatistics("steps", query)) >= 1;
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("steps", aggregationProbeRange);
    }
  });
}

function sumDurations(buckets: ReadonlyArray<HealthStatistics>): number {
  return buckets.reduce((sum, bucket) => sum + (bucket.duration ?? 0), 0);
}

// A stage-less probe session counts its full length in SLEEP_DURATION_TOTAL,
// so any positive duration proves the Sleep category can see this app.
export function isSleepAggregationVisible(): Promise<boolean> {
  return probeAggregationVisibility("sleep", async () => {
    await NitroHealth.deleteRecordsByTimeRange("sleep", aggregationProbeRange);

    try {
      await NitroHealth.saveSleepSessions([
        {
          ...aggregationProbeInterval,
          sync: { id: "nitro-health-harness-sleep-aggregation-probe", version: 1 },
        },
      ]);

      const query = {
        ...aggregationProbeRange,
        bucket: "day" as const,
        metrics: ["duration" as const],
      };

      return sumDurations(await NitroHealth.readStatistics("sleep", query)) >= 1;
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("sleep", aggregationProbeRange);
    }
  });
}

export function isWorkoutAggregationVisible(): Promise<boolean> {
  return probeAggregationVisibility("workout", async () => {
    await NitroHealth.deleteRecordsByTimeRange("workout", aggregationProbeRange);

    try {
      await NitroHealth.saveWorkout({
        ...aggregationProbeInterval,
        activityType: "walking",
        sync: { id: "nitro-health-harness-workout-aggregation-probe", version: 1 },
      });

      const query = {
        ...aggregationProbeRange,
        bucket: "day" as const,
        metrics: ["duration" as const],
      };

      return sumDurations(await NitroHealth.readStatistics("workout", query)) >= 1;
    } finally {
      await NitroHealth.deleteRecordsByTimeRange("workout", aggregationProbeRange);
    }
  });
}
